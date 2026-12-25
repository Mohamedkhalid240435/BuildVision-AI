BuildVision AI v0.8 — Realistic Exterior Engine

BUILDS ON YOUR EXISTING v0.7 PROJECT. Existing calculator, connected floor-plan designer, interior studio, supplier portal and admin demo are retained.

PACKAGE FILES
- index.html
- style.css
- app.js

WHAT'S NEW
- Balcony rooms in the shared 2D floor-plan data generate matching 3D exterior balcony geometry.
- Balcony location is inferred from the nearest floor-plan edge: front, rear, left or right.
- Balcony room width and depth determine the balcony dimensions. The exterior creates a slab, finished fascia, railing and a matching glass balcony-door feature.
- Railing options: clear glass, modern metal or solid concrete parapet.
- Support options: cantilever concept or visual support columns.
- Exterior finish options: smooth plaster, sand-textured look, stone accent panels or wood-look accents.
- Window frame options: modern aluminium, wood-look or slim black.
- Added front, right, rear, left and top camera views.
- Front facade is assembled from wall sections around actual door/window openings.
- Existing localStorage keys are preserved so saved designs and floor plans in the same browser should remain available.

HOW TO ADD A BALCONY
1. Open Floor Plan Designer.
2. Choose Balcony in the Add a room dropdown.
3. Click + Add Room. It is placed near the front edge by default.
4. Drag it to the intended outside edge and resize it to the required width and depth.
5. Save Floor Plan.
6. Open 3D House Studio. The exterior is regenerated using the shared floor-plan data.
7. Select railing and support options, then inspect the Front/Right/Rear/Left views.

PUBLISH TO GITHUB PAGES
1. Extract this ZIP file.
2. Back up your current v0.7 files in your GitHub repository before replacing anything.
3. Upload/replace index.html, style.css and app.js in the repository root (same folder).
4. Commit to the main branch and wait for GitHub Pages to deploy.
5. Open https://mohamedkhalid240435.github.io/BuildVision-AI/ and hard-refresh (Ctrl+Shift+R on Windows).

IMPORTANT LIMITATIONS
- Requires internet access for the Three.js CDN and browser WebGL support.
- Balcony mapping assumes a Balcony room is placed along an outside edge. If placed in the middle, the nearest edge is selected; move it to the intended edge.
- The balcony support setting is visual only. This software does not calculate structural safety, reinforcement, loads, foundations or building-code compliance. A qualified structural engineer must design and approve real balcony supports.
- Room dimensions remain conceptual. Check orientation, wall thickness, door swings, ventilation, setbacks and Tamil Nadu local building requirements with a licensed architect/engineer.
- Supplier quotations, admin actions and saved designs remain browser-local; there is no cloud sync or secure authentication in this prototype.
