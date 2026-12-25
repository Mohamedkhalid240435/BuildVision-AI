BuildVision AI v0.8 — Floor-specific balcony and open-to-below prototype

FILES
- index.html
- style.css
- app.js

WHAT IS NEW
- In Floor Plan Designer, select a floor and configure a balcony for that floor.
- Set balcony width, projection and front position (left, centre or right).
- On the floor above, enable Open-to-below and set its depth.
- The 2D floor plan marks the balcony and open-to-below area.
- The 3D exterior creates a balcony slab and railing on the selected floor, cuts a corresponding void from the floor slab above, and adds a guardrail around the void.
- The sliding door is shifted to align with a left/centre/right balcony selection.
- Settings are saved locally in this browser under bv07_floor_features and included in the shared house model.

PUBLISH
1. Download and extract BuildVision-AI-v08.zip.
2. Back up the current repository files.
3. Upload index.html, style.css and app.js to the root of the BuildVision-AI GitHub repository, replacing the old versions.
4. Commit to the main branch and wait for GitHub Pages deployment.
5. Open the live site and hard-refresh it (Ctrl+F5 on Windows).

TEST THE EXAMPLE
1. In 3D House Studio, set plot width/depth to 50 ft × 40 ft and set the house footprint (for example 40 ft × 30 ft) to dimensions that fit inside the plot.
2. In Floor Plan Designer, select First floor. Tick Balcony on this floor. Example: width 12 ft, projection 5 ft, position Front centre. Click Apply floor features.
3. Select Second floor. Tick Open-to-below on this floor. Set open-space depth to 6 ft. Click Apply floor features.
4. Open 3D House Studio. Make sure the building has three levels (Ground, First, Second). Generate or refresh the model if needed.
5. Orbit the model and inspect the first-floor balcony and the second-floor void. Zoom in and use a high camera angle to inspect the opening.

IMPORTANT LIMITATIONS
This is a conceptual geometry prototype. The void is a rectangular front-side opening aligned to the balcony width, not a fully editable arbitrary atrium polygon. It does not calculate beams, columns, slab reinforcement, drainage, waterproofing, code-compliant guards or structural loads. A qualified architect/structural engineer must validate all dimensions and structural details before construction. Three.js loads from a CDN, so internet access and WebGL are required.
