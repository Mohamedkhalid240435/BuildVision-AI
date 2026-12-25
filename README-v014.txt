BUILDVISION AI v0.14 — ASSET LIBRARY + CONTINUOUS SITE WALKTHROUGH

PACKAGE FILES
- index.html
- style.css
- app.js
- README-v014.txt

WHAT'S NEW
- Replaces one-off GLB import controls with a reusable browser-local 3D Asset Library.
- Save hosted GLB URLs into categories such as Living room, Bedroom, Kitchen, Bathroom, Doors & windows, Lighting, Decor and Outdoor & gate.
- Choose a room, placement anchor (centre, back/front/left/right wall, or custom), X/Z offsets, rotation, object scale and colour tint.
- Hosted model placements are saved in localStorage and restored when Home Tour is reopened.
- Adds an outside starting point, plot ground and boundary/fence/gate representation to the Home Tour scene.
- WASD / arrow keys allow continuous movement around the plot and through room openings; no automatic room-to-room slideshow or forced room switching.
- Retains wall/floor texture upload and existing app modules and storage keys.

INSTALL
1. Back up the current GitHub repository files.
2. Extract this ZIP.
3. Replace index.html, style.css and app.js in the repository root with the files in this folder.
4. Commit to main and wait for GitHub Pages to deploy.
5. Open the live site and hard-refresh with Ctrl+F5.

BUILT-IN ASSET LIBRARY
The project now includes an assets/ folder, an assets/assets.json catalogue, and starter GLB models stored under assets/models/. In the 360° Home Tour, use “Choose from BuildVision assets” to select a bundled model. The selection fills the model URL and category automatically. Choose the room and placement anchor. You can still import your own hosted GLB URL or a temporary local GLB file.

HOW TO USE THE ASSET LIBRARY
1. Open 360° Home Tour.
2. Select a model from “Choose from BuildVision assets”, or enter your own hosted .glb URL / local .glb file.
3. Choose the room and placement anchor. Use X/Z offsets for fine positioning, rotation for direction, size for scale, and finish/tint for colour.
5. Select Add to my home. Use Save to my library to store a reusable hosted model entry.
6. Bundled models are hosted inside this GitHub repository and can be reloaded after refresh. Their placements are saved on this browser. Local file imports are temporary and need a hosted URL to persist after refresh.

PLACEMENT NOTES
- Wall anchors are room-relative positioning presets, not a full CAD wall-snapping or collision-aware placement system.
- The scale control multiplies the model's automatic preview fit. Check the actual model dimensions before using it for design decisions.
- The finish/tint control multiplies the GLB material colour. It does not replace texture maps or provide physically accurate material editing.
- The library and placements are saved in localStorage on the current browser/device; they do not sync between devices or users.

WALKTHROUGH NOTES
- The Home Tour now starts outside, within the plot, and uses the same scene for the plot and current floor's room layout.
- Walk with WASD/arrow keys and look with the mouse (ESC releases pointer lock). On touch devices, use drag-look and on-screen movement controls.
- The current prototype is for the selected floor plan. Multi-storey stair traversal, precise doorway/window topology, full architectural facade detailing, robust collision detection, and professional photorealistic lighting are future milestones.
- This is a visual planning prototype, not BIM, approved architectural drawings, structural calculations, or a construction specification.

TECHNICAL / LICENCE
- Three.js and GLTFLoader are loaded from jsDelivr; internet access and WebGL are required.
- Hosted GLB servers must permit browser CORS requests. Self-contained .glb files are recommended.
- Use only models whose licence allows your intended use. Keep licence and attribution records with redistributed assets.
- Existing localStorage keys for designs, floor plans, rates, quotations and interior settings are retained. New keys: bv14_asset_library and bv14_asset_placements. Built-in catalogue: assets/assets.json; bundled models: assets/models/*.glb.

BUNDLED STARTER MODEL NOTE
The included GLB objects are lightweight starter geometry to validate the complete local asset-to-Home-Tour workflow. They are not high-detail photorealistic furniture. Replace or expand them with appropriately licensed, higher-quality GLB models as the asset library grows. Keep the assets.json file paths in sync with each model.
