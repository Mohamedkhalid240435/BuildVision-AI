BUILDVISION AI v0.6 — REALISTIC 3D STUDIO

Files:
- index.html: website structure
- style.css: all page styling
- app.js: application logic and Three.js 3D scene

PUBLISHING TO GITHUB PAGES
1. Download and extract all files from BuildVision-AI-v06.zip.
2. Open your existing BuildVision-AI GitHub repository.
3. Back up the current index.html, app.js and style.css if present.
4. Upload index.html, style.css and app.js to the repository root (same folder).
5. Commit changes to the main branch.
6. Wait for GitHub Pages to deploy, then hard-refresh the website (Ctrl+F5).

IMPORTANT
- Keep all three files in the same repository folder.
- The 3D renderer loads Three.js 0.160.0 from jsDelivr, so an internet connection is required.
- WebGL must be enabled in the browser. Performance depends on the device GPU.
- v0.6 uses procedural Three.js geometry, physically based materials, environment reflections, soft shadows, facade details and landscaping. It is a substantial visual improvement, but it is not yet a photorealistic BIM/architectural renderer. The next phase should add high-quality licensed GLB furniture/architectural assets, HDRI environments and physically modelled room openings.
- All layouts and estimates remain conceptual and must be reviewed by a qualified local architect/engineer before construction.
