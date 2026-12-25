BuildVision AI v0.7 — Connected 2D + 3D prototype

FILES
- index.html
- style.css
- app.js

PUBLISH
1. Download and extract BuildVision-AI-v07.zip.
2. Open your GitHub repository: Mohamedkhalid240435/BuildVision-AI.
3. Back up the current v0.6 files.
4. Upload/replace index.html, style.css and app.js in the repository root (same folder).
5. Commit to the main branch and wait for GitHub Pages to deploy.
6. Open the live site and hard-refresh (Ctrl+Shift+R on Windows).

WHAT CHANGED
- Floor Plan Designer is now the shared source for house width/depth and room layouts.
- Editing or resizing rooms refreshes the connected 3D room preview and saves the shared design model locally.
- House width/depth and floor count are synchronised to the 3D House Studio.
- Opening 3D House Studio regenerates its exterior from the latest shared dimensions.
- The Architecture & Interior Studio reads the same active floor-plan room data.
- Existing calculator, rates, supplier portal and admin demo are retained.

IMPORTANT LIMITATIONS
This is a connected procedural 3D prototype, not yet photorealistic or construction-ready. Interior room changes do not change the outside silhouette unless they change the building footprint, floor count, or exterior features. The current 3D exterior is still a procedural model; high-detail architectural assets, physically modelled doors/windows, HDRI lighting, and a first-person walkthrough remain future upgrades. The app stores data in this browser's localStorage; it does not yet sync between different devices or users.

REQUIRES internet access for the Three.js CDN and browser WebGL support.
