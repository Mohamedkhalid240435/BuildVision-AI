BUILDVISION AI v0.10 — 3D RELIABILITY + UI REFRESH

FILES TO REPLACE IN THE ROOT OF YOUR GITHUB REPOSITORY
- index.html
- style.css
- app.js

WHAT THIS UPDATE DOES
- Fixes a 3D preview cache bug: the old code cleared the 3D container before checking whether the existing scene could be reused. That detached the WebGL canvas and could leave a blank preview on repeated generations.
- Keeps the existing 3D scene attached when the same design is generated again.
- Shows a loading state while the Three.js scene is being prepared.
- Keeps the current floor-plan, balcony, open-to-below, plot, boundary, gate and driveway features and localStorage keys.
- Refreshes the interface with a modern workspace header, sticky navigation, cleaner cards and fields, responsive layout, and a darker 3D preview viewport.

INSTALL
1. Download and extract BuildVision-AI-v010.zip.
2. Open your GitHub repository: Mohamedkhalid240435/BuildVision-AI.
3. Back up the current index.html, style.css and app.js.
4. Upload these three files into the repository root, replacing the existing files.
5. Commit to the main branch and wait for GitHub Pages to deploy.
6. Open the live website and hard-refresh with Ctrl+F5.

TEST
1. Open Floor Plan Designer and edit a room or floor feature.
2. Click the button to open the synced 3D House Studio.
3. Confirm the 3D model loads and shows the plot, house and exterior features.
4. Click Generate 2D + 3D Preview again. Confirm the model does not disappear.
5. Rotate, zoom and reset the camera.
6. Change a house dimension or exterior colour and generate again.

LIMITATIONS
- JavaScript syntax is checked, but the live GitHub Pages deployment and your browser/GPU still need to be tested.
- Three.js is loaded from jsDelivr, so internet access and WebGL are required.
- The model remains a procedural conceptual model, not yet photorealistic. A true photo-level result requires detailed architectural assets, material maps, realistic lighting and further modelling.
- The floor-plan room layout is used by the room/interior preview; exterior geometry currently reflects the house footprint, floors and exterior features, not every internal partition.
- This is not an approved architectural, structural or building-permission drawing.
