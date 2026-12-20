# Live Oak House

[Browse all 48 patio studies](https://aeae1.github.io/live-oak-icf/?v=2&view=Ideas) · [Walk up from the lawn](https://aeae1.github.io/live-oak-icf/?v=2&view=Lawn) · [Look out from the dining table](https://aeae1.github.io/live-oak-icf/?v=2&view=Dining) · [Read the upper floor plan](https://aeae1.github.io/live-oak-icf/?v=2&view=Plan)

An interactive study of a two-level Hill Country home with insulated concrete form (ICF) exterior walls. A wide garden stair leads up to a timber deck that turns around an upstairs kitchenette and dining room. Two walls of glass and high transoms bring the trees into view. A shaded lounge and outdoor table sit below. The main floor has an open kitchen and living area, a primary suite, flexible space and a side-entry three-car garage.

![Illustrative backyard rendering](yard.png)

## Choose a design

1. Open **Ideas** and compare **From the yard** with **Upstairs**. Filter by roof, shade or kitchenette. The sketches use the 3D model with two upper bedrooms. They load as lightweight stills and do not need WebGL.
2. Heart your choices and choose **Favorites** to compare them. **Copy favorites** gives you the numbers, parameters and direct links to paste into a chat. Your favorites stay in your browser.
3. Open a card to preview its geometry in 3D and floor plans. **Keep** saves the current design on this device. **Revert** returns to the design you had before previewing ideas. Your pins stay in place.
4. **Design options** lets you mix features. Try one upper bedroom with a sitting area or two bedrooms, three kitchenette layouts, four roofs, three guard styles, four shade treatments and different deck and dining wing dimensions. The Concept tab is a fixed illustration. Use the model and plans for exact changes.

## Explore and give feedback

- Drag to orbit, right-drag to pan, and scroll to zoom. On touch screens, use two fingers to pan or pinch. The camera strip scrolls horizontally. **Deck** shows the wraparound and stair. **Dining** and **Kitchenette** look in opposite directions across the table.
- Select **Main floor** or **Upstairs** for a 3D cutaway. In **Floor plans** select a room to see its dimensions. Several rooms also have a shortcut to their camera view.
- The sun button opens rendering settings. **Set back** is the default position of the woods. **Near** and **Far** change the apparent distance in the panorama. The clearing and the nearby modeled trees are illustrative. The controls do not measure a site or move individual trees.
- **Add pin** records a suggestion on a model surface or plan. **Notes** lets you revisit pins and copy feedback. Pin coordinates remain fixed when geometry changes. The browser address can point to a numbered study and camera. To share custom changes, copy **Project JSON**. It includes options, camera and notes. Applying JSON replaces the current local project and the last import can be undone during the session. Version 1 files from the earlier layout use defaults for new options.

## Rendering

The interactive preview uses Three.js. After the camera stops, Auto chooses progressive GPU path tracing or a lighter series of soft shadow samples depending on device timing and capabilities. Cinema requests 192 samples per pixel on a compatible GPU. A 64-sample CPU renderer runs in background workers on slower devices or when selected in the rendering panel. Resolution, duration and achievable detail depend on the device. Preview has the lowest GPU demand. The rendering panel can save a PNG without controls.

## Area and limitations

The 80 × 40 ft main block has a 12 × 5 ft recessed entry. The 36 × 32 ft upper block includes the stair opening. The corner dining wing adds 16 × 8, 10 or 12 ft. Gross design area ranges from 4,420 to 4,484 ft². Study 01 has 3,140 ft² downstairs and 1,344 ft² upstairs. The 936 ft² garage, 456 ft² wraparound deck, 35 ft² stair landing and 648 ft² patio are separate. Room labels give planning dimensions including walls.

This is a schematic study. ICF thickness, window bucks, lintels, upper floor and roof support, stair geometry, guards, fire separation, drainage, foundations and site conditions need architectural and engineering review before construction.

## Development

The repository is a static site published from main. Run a local HTTP server such as `python3 -m http.server 8000` in the repository root and visit `http://localhost:8000`. No build is needed. Use Node 22.18 or later to run `node verify.mjs` for layout and gallery checks.

- `house.js` contains the shared room, wall, opening and furniture data in feet. Positive X is right when facing the front door, positive Z points to the street and Y is elevation.
- `architecture.js`, `shade.js`, `garden.js`, `dining.js` and `furnish.js` create the model. `viewer.js` handles cameras, the woodland panorama and progressive rendering.
- `plans.js` and `symbols.js` draw the floor plans. `app.js` handles project state, notes and JSON. `studies.js` defines the stable gallery numbers. `gallery.js` displays the study cards.
- To regenerate the stills on Linux with g++ and libwebp development files installed, run `node tools/render.mjs yard` and `node tools/render.mjs upper`. The renderer projects the model triangles, adds shadows and ink outlines and saves WebP previews.
- `vendor/` contains Three.js r160 and OrbitControls. `tracing/` includes the GPU path tracing module based on three-gpu-pathtracer 0.0.23 and three-mesh-bvh 0.7.8. The CPU renderer uses a separate JavaScript triangle hierarchy. Third-party license notices are in those directories.
