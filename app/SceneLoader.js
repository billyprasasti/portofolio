"use client";
import dynamic from "next/dynamic";

// three.js is loaded after first paint so the hero text and photo appear immediately.
const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

export default function SceneLoader() {
  return <Scene3D />;
}
