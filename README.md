# Live Oak House

[Open the 3D viewer](https://aeae1.github.io/live-oak-icf/)

An interactive study of a two-level Hill Country home built around an insulated concrete form (ICF) exterior. The recessed entry, metal roofs, glazed upper lounge, timber deck and open garden stair connect a sheltered outdoor dining space to the upper floor.

![Backyard concept illustration](yard.png)

## Review the design

- Drag to orbit, right-drag to pan, and scroll to zoom. On touch screens, use two fingers to pan or pinch. The camera buttons include exterior and interior views.
- Select **Main floor** or **Upstairs** for a 3D cutaway. Switch to **Floor plans** to see room names, planning dimensions and furniture. Select a room for more detail.
- Under **Design options**, switch between one and two upper bedrooms, change the depth of the terrace and adjust finishes and sun direction. The Concept tab is a fixed illustration.
- **Add pin** records a suggestion on a model surface or plan. **Notes** lets you revisit pins and copy the suggestions into a chat. **Project JSON** exports or imports options, the camera and all notes. Notes and options remain in the browser until you choose to share them. Applying JSON replaces the current local project. The last import can be undone in the same session.

## Rendering

Select the sun and sample counter on the canvas to choose Preview, Auto or Cinema. The interactive preview uses Three.js. After the camera stops, Auto chooses progressive GPU path tracing or a lighter series of soft shadow samples depending on device capabilities and timing. Cinema requests 192 samples per pixel on a compatible GPU. A 64-sample CPU renderer runs in background workers on slower devices or when selected in the rendering panel. The resolution, duration and achievable detail depend on the device. Use Preview for the lowest GPU demand. The rendering panel can save a PNG without the controls.

## Scale and limitations

The 80 × 40 ft main block has a 12 × 5 ft recessed entry. The 36 × 32 ft upper block includes the stair opening. Gross design area is 3,140 + 1,152 = 4,292 ft². The 26 × 36 ft side-entry garage, deck, landing and terrace are separate. Room labels give planning dimensions including walls. The landscape models an illustrative site.

This is a schematic study. Actual ICF thickness, window bucks, lintels, floor and roof support, stair geometry, guard details, fire separation, drainage and site conditions need design and engineering review before construction.

## Development

All files are static. Serve the repository root using an HTTP server, such as `python3 -m http.server 8000`, then open `http://localhost:8000`. No build step or external assets are required. Run `node verify.mjs` with Node 22+ to check the layout variants. The main branch publishes to GitHub Pages.

- `house.js` contains the shared room, wall, opening and furniture data in feet. Positive X is right when facing the front door, positive Z points to the street, and Y is elevation.
- `architecture.js`, `garden.js` and `furnish.js` create the 3D model. `viewer.js` handles cameras and progressive rendering.
- `plans.js` and `symbols.js` draw the floor plans. `app.js` handles project state, notes and JSON.
- `vendor/` contains Three.js r160 and OrbitControls. `tracing/` includes the GPU path tracing module based on three-gpu-pathtracer 0.0.23 and three-mesh-bvh 0.7.8. The CPU renderer uses a separate JavaScript triangle hierarchy. Third-party license notices are in those directories.
