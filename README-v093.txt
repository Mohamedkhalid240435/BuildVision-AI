BUILDVISION AI v0.9.3 — 3D PERFORMANCE UPGRADE

This patch updates app.js only. It preserves existing localStorage keys and the existing floor-plan, balcony, plot, boundary, gate, driveway and landscaping logic.

Performance changes:
- Removes the costly RoomEnvironment/PMREM setup from exterior startup.
- Caps renderer pixel ratio at 1.5 and disables MSAA antialiasing for this preview.
- Reduces directional shadow map from 2048 to 1024 and uses PCF shadows.
- Stops rendering continuously while the model is idle; the scene renders initially and when OrbitControls changes or the canvas resizes.
- Avoids rebuilding the exterior when the same design and floor-feature data are requested again.
- Avoids starting exterior rendering when the Studio tab is not active.

PUBLISH STEPS
1. Download the ZIP and extract it.
2. Open your GitHub repository: Mohamedkhalid240435/BuildVision-AI.
3. Open the root-level app.js, choose Edit, select all, and replace it with this app.js.
4. Commit directly to main.
5. Wait for GitHub Pages deployment, then open the live site and hard-refresh with Ctrl+F5.
6. Open 3D House Studio and test Generate Preview, rotate, zoom, Reset Camera, balcony placement, plot boundary, gate and driveway.

IMPORTANT
This is a performance-focused patch, not a photorealism upgrade. The current model remains procedural/conceptual geometry. It does not yet contain detailed real-world 3D assets for every construction component. Test the live result after deployment; actual speed depends on the browser, graphics hardware and network.
