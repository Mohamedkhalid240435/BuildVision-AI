BUILDVISION AI v0.11 — GUIDED 360° HOME TOUR + RICHER 3D DETAIL

FILES
- index.html
- style.css
- app.js

INSTALL
1. Back up your current repository files.
2. Extract this package.
3. Replace index.html, style.css and app.js in the repository root.
4. Commit all three files to the main branch.
5. Wait for GitHub Pages to deploy, then hard-refresh with Ctrl+F5.

NEW IN v0.11
- Dedicated 360° Home Tour navigation tab.
- Select a room and move Previous / Next through the active floor plan.
- Orbit around each room to inspect door, window, floor finish and illustrative furniture.
- Added readable 3D callout labels for exterior main entry door, front/side windows and balcony.
- Improved floor-level 3D preview with tiled floor texture, plaster texture, skirting, door/window frames and room-specific furniture details.
- Improved Architecture & Interior 360 view with richer finishes, glazing, lighting and furniture details.
- Tour and interior previews use the existing browser-saved floor-plan data; no existing localStorage keys are intentionally changed.

TEST
1. Open Floor Plan Designer and choose Ground floor. Ensure it contains rooms.
2. Add or edit a bedroom, living room and kitchen, then save/apply the plan.
3. Open the 360° Home Tour tab. Select rooms from the dropdown and use Previous / Next.
4. Drag inside the viewer to orbit 360°, scroll to zoom, and use Reset 360 view.
5. Open Architecture & Interior and apply settings. Inspect the room arrangement, furniture, doors and windows.
6. Open 3D House Studio and orbit the exterior. Look for MAIN ENTRY DOOR, FRONT WINDOW, SIDE WINDOW and BALCONY labels.

IMPORTANT LIMITATIONS
- The Home Tour is a guided room-by-room 360° orbit viewer, not yet a collision-based first-person walk-through.
- Geometry and furnishings are procedural visual references. They are more detailed than the previous preview but are not photorealistic assets or construction drawings.
- Three.js loads from jsDelivr CDN; internet access and WebGL are required.
- Check browser console if a 3D viewer fails.
- Have all dimensions, openings, structure, ventilation, setbacks and building rules checked by a qualified architect/engineer before construction.
