BUILDVISION AI v0.12 — FIRST-PERSON HOME TOUR

PACKAGE FILES
- index.html
- style.css
- app.js
- README-v012.txt

WHAT CHANGED IN v0.12
- Replaced the room-by-room orbit-only Home Tour with a first-person walkthrough.
- Desktop: click inside the 3D view to capture the mouse; move the mouse to look; use W/A/S/D or arrow keys to walk; press ESC to release the mouse.
- Touch devices: drag in the view to look around and use the on-screen directional controls to move.
- Select a room to choose the starting position; Previous/Next now choose the starting room.
- Movement is constrained to the floor-plan room rectangles. Room-to-room transitions are allowed only at aligned doorway zones between adjacent rooms.
- Uses the existing localStorage floor-plan and interior settings; no existing storage keys are intentionally changed.
- Existing 3D House Studio, Floor Plan Designer, Architecture & Interior, Cost Estimator, Supplier Portal and Admin Database files/features are retained from v0.11.

INSTALL ON GITHUB PAGES
1. Open https://github.com/Mohamedkhalid240435/BuildVision-AI
2. Back up the current root files: index.html, style.css and app.js.
3. Download and extract BuildVision-AI-v012.zip.
4. Open the extracted BuildVision-AI-v012 folder.
5. Upload/replace the three files index.html, style.css and app.js in the repository ROOT (not inside another folder). Keep README-v012.txt for reference; it is optional for the site.
6. Commit to branch main.
7. In GitHub, open Actions and wait for the Pages deployment to finish successfully.
8. Open the live site and hard-refresh with Ctrl+F5.

HOW TO TEST
1. Open Floor Plan Designer and select the floor you want to explore.
2. Make sure rooms are present and saved. Rooms should touch at shared edges for walking between them. Doorway crossings are aligned around the centre of each shared edge.
3. Open 360° Home Tour and choose a starting room.
4. Click inside the 3D scene. On desktop, move the mouse to look and use W/A/S/D or arrow keys to walk. Press ESC to release the mouse.
5. On touchscreens, drag to look and tap/hold the directional buttons.
6. Test the existing 3D House Studio, Floor Plan Designer, Architecture & Interior, Cost Estimator, Supplier Portal and Admin Database.

IMPORTANT LIMITATIONS
- This is a first-person procedural architectural preview, not a photorealistic scanned home or a construction-ready BIM model. Geometry and furniture are generated in code.
- The current room plan stores room rectangles, not architect-authored wall/opening topology. Doorway transitions are inferred from adjacent room rectangles and centred doorway zones; unusual layouts, offsets, overlapping rooms, corridors, stairs, balconies and open-to-below areas may need further modelling.
- Furniture is illustrative. The current collision constraint prevents leaving room rectangles and blocks transitions outside aligned doorway zones, but does not yet provide detailed collision against individual furniture pieces.
- Realistic assets, physically accurate material maps, HDRI environments, detailed window/door placement and full building-level navigation are planned for later iterations.
- Three.js loads from jsDelivr CDN; internet access and WebGL are required.
- Verify all dimensions, structure, openings, ventilation, setbacks and building rules with a qualified architect/engineer before construction.
