BuildVision AI v0.9.1 — 3D loading fix

FIX
The exterior 3D renderer previously referenced plotW and plotD before those constants were initialised. This caused a JavaScript temporal-dead-zone ReferenceError during OrbitControls setup, so the 3D viewer displayed the generic load error even when internet and WebGL were available.

The camera maximum-distance calculation now uses the plot dimensions directly from the design input before the local scene dimensions are declared. The error panel also displays a safe technical detail if a future error occurs.

PUBLISH
1. Back up the current repository files.
2. Extract this ZIP.
3. Upload index.html, style.css and app.js into the repository root, replacing the existing files.
4. Commit to main and wait for GitHub Pages.
5. Open the website and hard-refresh with Ctrl+F5.

TEST
1. Open 3D House Studio.
2. Click Generate 2D + 3D Preview.
3. Confirm the 3D model appears.
4. Drag to orbit, scroll to zoom, and use Reset 3D View.
5. Test 50 x 40 ft plot dimensions and your balcony / boundary settings.

This is a bug-fix release based on v0.9. It does not change the intended design features or local saved design keys.
