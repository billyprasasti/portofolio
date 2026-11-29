"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYAN = 0x3de0ff;
const INDIGO = 0x7c8cff;
const LED = 0x2fd27f;
const AMBER = 0xffb454;

function makeGlow() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export default function Scene3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      return; // no WebGL: the CSS background stays as the fallback
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = window.innerWidth;
    let H = window.innerHeight;
    const small = W < 760;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x081f2a, 0.03);
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 220);
    camera.position.set(0, 0, 9);

    const disposables = [];
    const track = (o) => {
      disposables.push(o);
      return o;
    };
    const glow = track(makeGlow());

    /* ---------- Network: nodes, links, data packets ---------- */
    const COUNT = small ? 120 : 240;
    const nodes = [];
    while (nodes.length < COUNT) {
      const x = (Math.random() - 0.5) * 34;
      const y = (Math.random() - 0.5) * 20;
      const z = 6 - Math.random() * 80;
      if (z > -14 && Math.hypot(x - 3, y) < 5.5) continue; // keep the hero area clear for the core
      nodes.push(new THREE.Vector3(x, y, z));
    }

    const nPos = new Float32Array(COUNT * 3);
    const nCol = new Float32Array(COUNT * 3);
    const tmp = new THREE.Color();
    nodes.forEach((p, i) => {
      p.toArray(nPos, i * 3);
      const r = Math.random();
      tmp.set(r < 0.72 ? CYAN : r < 0.88 ? LED : INDIGO);
      tmp.toArray(nCol, i * 3);
    });
    const nGeo = track(new THREE.BufferGeometry());
    nGeo.setAttribute("position", new THREE.BufferAttribute(nPos, 3));
    nGeo.setAttribute("color", new THREE.BufferAttribute(nCol, 3));
    const nMat = track(
      new THREE.PointsMaterial({
        size: 0.55,
        map: glow,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const nodePoints = new THREE.Points(nGeo, nMat);
    nodePoints.frustumCulled = false;
    scene.add(nodePoints);

    const edges = [];
    const deg = new Uint8Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        if (deg[i] >= 3 || deg[j] >= 3) continue;
        if (nodes[i].distanceTo(nodes[j]) < 8) {
          edges.push([i, j]);
          deg[i]++;
          deg[j]++;
        }
      }
    }
    const ePos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      nodes[a].toArray(ePos, i * 6);
      nodes[b].toArray(ePos, i * 6 + 3);
    });
    const eGeo = track(new THREE.BufferGeometry());
    eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
    const eMat = track(
      new THREE.LineBasicMaterial({
        color: CYAN,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const lines = new THREE.LineSegments(eGeo, eMat);
    lines.frustumCulled = false;
    scene.add(lines);

    // amber data packets travelling along the links
    const PULSES = edges.length ? (small ? 30 : 70) : 0;
    const pulses = Array.from({ length: PULSES }, () => ({
      e: Math.floor(Math.random() * edges.length),
      t: Math.random(),
      s: 0.25 + Math.random() * 0.55,
      flip: Math.random() < 0.5,
    }));
    const pPos = new Float32Array(PULSES * 3);
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = track(
      new THREE.PointsMaterial({
        size: 0.7,
        map: glow,
        color: AMBER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const packets = new THREE.Points(pGeo, pMat);
    packets.frustumCulled = false;
    scene.add(packets);

    // small wireframe "devices" sitting on some nodes
    const boxGeo = track(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.7, 0.7, 0.7)));
    const boxMat = track(new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.75 }));
    const devices = [];
    const DEV = small ? 10 : 26;
    for (let i = 0; i < DEV; i++) {
      const m = new THREE.LineSegments(boxGeo, boxMat);
      m.position.copy(nodes[(i * 7) % COUNT]);
      m.userData.spin = (Math.random() - 0.5) * 0.9;
      scene.add(m);
      devices.push(m);
    }

    /* ---------- Core: the hero object ---------- */
    const core = new THREE.Group();
    scene.add(core);

    const shellGeo = track(new THREE.IcosahedronGeometry(2.3, 1));
    const shell = new THREE.Mesh(
      shellGeo,
      track(new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.32 }))
    );
    const inner = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(1.55, 1)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x0b3b5e,
          metalness: 0.75,
          roughness: 0.28,
          flatShading: true,
          emissive: 0x0a2c48,
          emissiveIntensity: 0.7,
        })
      )
    );
    const verts = new THREE.Points(
      shellGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.42,
          map: glow,
          color: CYAN,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    const halo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: glow,
          color: CYAN,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    halo.scale.setScalar(11);
    core.add(shell, inner, verts, halo);

    const rings = [];
    [
      [3.3, 0.2, 0.4, 0],
      [4.0, 1.1, -0.3, 1],
      [4.7, -0.5, 0.9, 2],
    ].forEach(([r, rx, ry, k]) => {
      const tilt = new THREE.Group();
      tilt.rotation.set(rx, ry, 0);
      const spin = new THREE.Group();
      const torus = new THREE.Mesh(
        track(new THREE.TorusGeometry(r, 0.014, 8, 200)),
        track(new THREE.MeshBasicMaterial({ color: k === 1 ? INDIGO : CYAN, transparent: true, opacity: 0.55 }))
      );
      const satColor = k === 2 ? AMBER : 0xffffff;
      const sat = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.16)),
        track(new THREE.MeshBasicMaterial({ color: satColor }))
      );
      sat.position.set(r, 0, 0);
      const satGlow = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: glow,
            color: k === 2 ? AMBER : CYAN,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        )
      );
      satGlow.scale.setScalar(1.2);
      satGlow.position.copy(sat.position);
      spin.add(torus, sat, satGlow);
      tilt.add(spin);
      core.add(tilt);
      rings.push({ spin, speed: (0.35 + k * 0.12) * (k % 2 ? -1 : 1) });
    });

    scene.add(new THREE.AmbientLight(0x6f9ccc, 0.9));
    const l1 = new THREE.PointLight(CYAN, 90, 40);
    l1.position.set(-4, 3, 5);
    const l2 = new THREE.PointLight(INDIGO, 70, 40);
    l2.position.set(5, -3, 3);
    core.add(l1, l2);

    /* ---------- Layout, input, loop ---------- */
    let base = { x: 3.1, y: 0.2, s: 1 };
    const layout = () => {
      const a = W / H;
      base = a > 1.15 ? { x: Math.min(3.4, a * 1.75), y: 0.2, s: 1 } : { x: 0, y: -1.4, s: 0.72 };
    };
    layout();

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollT = 0;
    let scroll = 0;
    let time = 0;
    let raf = 0;
    let last = performance.now();

    const readScroll = () => {
      if (reduce) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollT = max > 0 ? clamp01(window.scrollY / max) : 0;
    };

    const a = new THREE.Vector3();
    const b = new THREE.Vector3();

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      scroll += (scrollT - scroll) * 0.06;

      // the camera flies down the network as the page scrolls
      camera.position.set(
        mouse.x * 0.9 + Math.sin(scroll * Math.PI * 3) * 2.4,
        -mouse.y * 0.55 + Math.cos(scroll * Math.PI * 2.2) * 1.4,
        9 - scroll * 66
      );
      camera.lookAt(camera.position.x * 0.35, camera.position.y * 0.35, camera.position.z - 12);

      // the core stays ahead of the camera, then shrinks away into the distance
      const vis = 1 - smooth(clamp01(scroll / 0.17));
      core.visible = vis > 0.01;
      core.scale.setScalar(Math.max(0.001, base.s * (0.25 + 0.75 * vis)));
      core.position.set(base.x + camera.position.x * 0.85 + (1 - vis) * 4, base.y - (1 - vis) * 1.5, camera.position.z - 9);

      shell.rotation.y += dt * 0.18;
      shell.rotation.x += dt * 0.07;
      verts.rotation.copy(shell.rotation);
      inner.rotation.y -= dt * 0.25;
      inner.rotation.z += dt * 0.1;
      rings.forEach((r) => (r.spin.rotation.z += dt * r.speed));
      halo.material.opacity = 0.38 + Math.sin(time * 1.6) * 0.07;
      devices.forEach((d) => {
        d.rotation.x += dt * d.userData.spin;
        d.rotation.y += dt * d.userData.spin * 1.3;
      });

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.t += dt * p.s;
        if (p.t >= 1) {
          p.e = Math.floor(Math.random() * edges.length);
          p.t = 0;
          p.flip = Math.random() < 0.5;
        }
        const [ia, ib] = edges[p.e];
        a.copy(nodes[p.flip ? ib : ia]);
        b.copy(nodes[p.flip ? ia : ib]);
        a.lerp(b, p.t).toArray(pPos, i * 3);
      }
      if (pulses.length) pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const loop = (now) => {
      frame(now);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === W && Math.abs(h - H) < 120) return; // ignore mobile address-bar jitter
      W = w;
      H = h;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      layout();
      readScroll();
      if (reduce) frame(performance.now());
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!reduce && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    readScroll();
    if (reduce) {
      frame(performance.now()); // one still frame
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose && d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="scene" aria-hidden="true" />;
}
