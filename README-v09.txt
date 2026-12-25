BuildVision AI v0.9 — Full plot 360-degree site view and recessed balcony default

FILES
- index.html
- style.css
- app.js

WHAT IS NEW
- The 3D scene now uses the entered plot width and length, not a small generic apron around the house.
- The house is centred within the plot, leaving visible front, rear and side setback/open-space areas.
- The 3D camera can orbit around the full plot to inspect all four sides.
- Compound boundary options: concrete wall, metal fence, mixed wall/fence, or none.
- Adjustable conceptual boundary height and front vehicle gate width.
- A driveway connects the front gate toward the house.
- Recessed balcony is now the default; its slab and railing are placed within the house footprint.
- Projecting balcony remains an optional style and is limited by the available front setback in the 3D preview.
- The 2D plan labels recessed versus projecting balconies.
- Existing floor-specific balcony and open-to-below settings remain saved in local browser storage.

PUBLISH
1. Download and extract BuildVision-AI-v09.zip.
2. Back up your current GitHub repository files.
3. Upload index.html, style.css and app.js into the repository root, replacing the old files.
4. Commit to the main branch and wait for GitHub Pages deployment.
5. Open the live site and hard-refresh with Ctrl+F5.

TEST
1. Set plot width 50 ft and plot length 40 ft.
2. Set house width/depth to dimensions smaller than the plot, for example 40 ft × 30 ft.
3. Select Ground + 2 floors.
4. In Floor Plan Designer, choose First floor, enable balcony and leave style as Recessed. Apply features.
5. Select Second floor and enable Open-to-below. Apply features.
6. Return to 3D House Studio and generate the preview.
7. Drag around the model to inspect front, rear, left and right sides. Confirm the boundary wall/fence, front gate, driveway and open setback strips are visible.
8. Try the Projecting balcony option and compare the result.

IMPORTANT
- Setbacks shown are geometric spaces based on the difference between plot and house dimensions. This prototype centres the house and therefore distributes the difference evenly on both sides and front/rear. It does not yet provide independently editable front/rear/left/right setback values or arbitrary house placement.
- Default balcony mode is recessed, but this is a conceptual 3D treatment, not a detailed architectural wall-opening/slab model.
- The model is not a survey, approval drawing, structural design or code-compliance check. Setbacks, boundary-wall height, gate access, balcony projection, fire access and structural details must be checked against current local rules and by a licensed architect/structural engineer in Tamil Nadu.
- Three.js loads from a CDN; internet access and WebGL are required.
