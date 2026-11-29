# Billy Prasasti, portfolio

Next.js 15 + three.js (satu dependency baru, tanpa library animasi lain).

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

Struktur `app/`:
- `Scene3D.js`    scene WebGL: jaringan node, paket data amber, core ikosahedron + ring orbit
- `SceneLoader.js` memuat three.js setelah first paint
- `Motion.js`     Rise, Reveal, Tilt (3D hover), Magnetic, HeroStage (parallax)
- `Nav.js`        nav melayang + progress bar scroll
- `Experience.js` filter + timeline yang terisi saat scroll
- `page.js`       konten (edit data di bagian atas file)
