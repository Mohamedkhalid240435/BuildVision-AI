BUILDVISION AI v0.13 — REALISTIC ASSET-READY HOME TOUR

PACKAGE FILES
- index.html
- style.css
- app.js
- README-v013.txt

WHAT IS NEW
- Keeps the v0.12 first-person WASD/mouse/touch walkthrough and existing app modules.
- Adds GLB/GLTF model importing in the Home Tour using Three.js GLTFLoader. GLB is recommended because it normally packages its textures.
- Adds wall and floor image-texture uploads for the Home Tour, Architecture & Interior preview and exterior wall/floor materials in scenes created afterwards.
- Adds more detailed room dressing, window curtains, room lighting and improved material response.
- Preserves the existing localStorage design, floor-plan, estimator and supplier/admin data keys.
- Adds Poly Haven and ambientCG asset-source credits in the Home Tour interface.

INSTALL ON GITHUB PAGES
1. Open https://github.com/Mohamedkhalid240435/BuildVision-AI
2. Back up the current root files: index.html, style.css and app.js.
3. Extract BuildVision-AI-v013.zip.
4. Upload/replace index.html, style.css and app.js in the repository ROOT.
5. Commit to branch main and wait for the Pages deployment to finish.
6. Open the live website and hard-refresh with Ctrl+F5.

HOW TO ADD REAL 3D FURNITURE
1. Download a furniture/fixture model in GLB format from a source that permits your intended use.
2. Open 360° Home Tour and choose the room where you want to place it.
3. Under “Bring real-world assets into your home”, choose the .glb file.
4. Click “Add 3D furniture to current room”. The model is scaled to a practical preview size and placed in the selected room.
5. You can add multiple GLB models. Click “Clear imported 3D models” to remove imported models from the current scene.
6. For reuse after refresh, upload the .glb to your own GitHub repository (for example an /assets/ folder), then paste its direct raw file URL into “Or paste a hosted .GLB URL”.

HOW TO ADD REAL IMAGE TEXTURES
1. Download a JPG/PNG texture image (for example a plaster, wood, tile or stone texture).
2. Choose it under Wall texture image and/or Floor texture image.
3. Click “Apply uploaded wall / floor textures”.
4. The image is mapped onto the current tour's walls or floors. This upload is temporary for the current browser session.

ASSET SOURCES
- Poly Pizza Furniture Kit: https://poly.pizza/bundle/Furniture-Kit-NoG1sEUD1z — 100+ starter furniture/building GLB/GLTF models, CC0. Some are low-poly, so use them as a starter library rather than photorealistic assets.
- Poly Haven: https://polyhaven.com/models — higher-detail models, HDRIs and textures are CC0; the live API requires visible credit and a unique User-Agent for API calls.
- ambientCG: https://ambientcg.com/ — CC0 PBR textures, HDRIs and models. Example plaster texture: https://ambientcg.com/view?id=Plaster001. Example concrete texture: https://ambientcg.com/view?id=Concrete046.
- Verify each asset's licence and file format before redistributing it or using it in a commercial release.

IMPORTANT LIMITATIONS
- This is an asset-ready visualisation prototype, not a finished photorealistic BIM engine. The imported model and image maps currently affect the Home Tour scene. The exterior and other 3D panels still use their existing procedural geometry; later work should connect the same asset/material library to those renderers.
- GLB import works best with self-contained .glb files. A .gltf file that references separate textures or .bin files may fail unless those dependencies remain accessible at their expected paths and allow CORS.
- Local file uploads are temporary and are not stored in localStorage. To reuse a model after refresh, host it in your repository and paste its direct URL. Hosted model URLs are saved in this browser for the next Home Tour session.
- Texture uploads apply to the current Home Tour scene only and are not persisted after reloading.
- Imported GLB furniture is not yet included in furniture collision detection or the construction cost estimate.
- The floor-plan still stores room rectangles; doors, windows, wall openings, stairs and vertical floor-to-floor navigation are not yet a full BIM topology.
- Three.js and GLTFLoader load from jsDelivr. Internet access and WebGL are required.
- Verify dimensions, openings, structure, ventilation, setbacks and building rules with a qualified architect/engineer before construction.
