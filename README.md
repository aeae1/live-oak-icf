# Live Oak House

[Explore the gallery](https://aeae1.github.io/live-oak-icf/?v=3&view=Ideas) · [Compare street elevations](https://aeae1.github.io/live-oak-icf/?v=3&view=Ideas&angle=front) · [Compare deck sunlight](https://aeae1.github.io/live-oak-icf/?v=3&view=Ideas&angle=sun)

A browser-based design study for a Texas Hill Country home with insulated concrete form (ICF) exterior walls. North is the front door and street. South is the yard. Looking at the house from the yard, west is on the left and east is on the right.

[![Study 49B from the garden](previews/yard/49B.webp)](https://aeae1.github.io/live-oak-icf/?v=3&idea=49B&view=Deck)

## Start with the rear terrace

- [49](https://aeae1.github.io/live-oak-icf/?v=3&idea=49&view=Deck) pairs a west garden stair with an east dining wing and two inward sloping roofs. The glazed dining room projects 12 feet past the main rear wall. The lounge steps back 4 feet.
- [49B](https://aeae1.github.io/live-oak-icf/?v=3&idea=49B&view=Plan) adds a 10 × 18 ft east terrace off the dining room, a 19 × 12 ft south seating area and an island kitchenette. [Look out across the table](https://aeae1.github.io/live-oak-icf/?v=3&idea=49B&view=Dining) or [see the entrance](https://aeae1.github.io/live-oak-icf/?v=3&idea=49B&view=Front). The upper bedrooms step back 8 feet from the main wall.
- [57](https://aeae1.github.io/live-oak-icf/?v=3&idea=57&view=Sun) has a central stair between two garden-facing deck extensions and a sawtooth roof. Try **East** and **West** in the Sun view.

The new series includes 49 through 72 plus 49B. The original 01 through 48 retain their numbers. Use **Ideas** to compare yard, front and upper-floor images, or see estimates of sunlight. The gallery uses small stills generated from the 3D models. Only the **Concept** tab uses a fixed illustration.

## Review and share

1. Use the hearts to save a shortlist in this browser. **Copy favorites** copies the numbers and links. Open a card to preview it. **Keep** saves it locally. **Revert** returns to the previous design.
2. Drag to orbit, right-drag to pan and scroll to zoom. On a phone use two fingers to pan or pinch. Scroll the camera strip sideways. The compass rose rotates with your heading. Floor plans keep the street at the bottom, with the north arrow pointing down.
3. **Design options** includes one or two upper bedrooms, roof profile, kitchenette layout, rails, finishes, tree distance, sunlight and rendering quality. In the new series the study number sets the footprint and stair configuration. The original series also has deck depth, wrap width, projection and shade options.
4. **Main floor** and **Upstairs** show cutaways. Select a room in **Floor plans** for its approximate dimensions. Use **Add pin** to attach suggestions to the model or drawing. **Notes** lets you revisit a saved view and copy suggestions. Coordinates stay fixed across design changes.
5. **Project JSON** includes options, orientation, camera and notes. Copy it to share edits or paste a project to restore it. Import replaces local settings and notes with one level of undo. Earlier version 1 files retain their original footprint. A URL identifies a study and view. Use JSON to share custom changes.

## Sun and rendering

The **Sun** camera compares direct light on the upper deck. Gold marks direct light and blue marks shade. Each sample represents a 6 × 6 in square. The gallery compares east and west separately with the sun 45° above the horizon. Change the sun height and clockwise azimuth in **Design options**. The model projects shadows from opaque building surfaces and overhead structures. It omits guardrails, furniture, glass, trees, terrain and weather. Results are instantaneous geometric estimates, not hours of sunlight or a site survey.

**Render** starts a detailed image only when requested. The preview remains usable while background workers trace light. The finished image appears in the same window. **Stop**, camera motion or changing views cancels the job. Use **Back to 3D** after completion. Quick, Fine and Highest use 4, 16 and 64 samples per pixel with device-dependent resolution and final denoising. High quality may take several minutes. **Save current view** is available in Design options. Rendering is disabled on the analytical Sun diagram.

## Areas and scope

The open main level is 3,140 ft², including the primary suite and flex space. Study 49B has 1,252 ft² upstairs and 4,392 ft² gross. The 936 ft² side-entry garage and 808 ft² upper deck are separate. Gross area is measured at the outside walls and includes the stair opening. Deck totals in the gallery include the upper landing.

This is a schematic study. ICF details, support for the projecting rooms and roofs, openings, stairs, guards, drainage, foundations and site conditions need architectural and engineering review before construction.

## Development

The repository is a static site published from main. Run `python3 -m http.server 8000` in this directory and visit `http://localhost:8000`. No build is needed.

- `house.js`, `forms.js`, `alternatives.js` and `interior.js` describe walls, floor areas, decks and rooms. Positive X points west, positive Z north and Y up. Model units are feet.
- `architecture.js`, `roofs.js`, `stairs.js`, `front.js`, `garden.js`, `furnish.js` and `dining.js` generate the scene. `viewer.js` handles cameras, preview and manual rendering. `app.js` handles notes, navigation and JSON.
- `studies.js` defines stable IDs. `plans.js` and `symbols.js` draw the plans. `suncheck.js` and `sunview.js` compute and display sunlight. Run `node tools/stats.mjs` after geometry changes.
- With Node 22.18 or later, g++ and libwebp development files, generate images with `node tools/render.mjs yard`, `node tools/render.mjs front` and `node tools/render.mjs upper`. Append `new` to limit a run to the new series. Run `node verify.mjs` for model, stair, furniture, plan and image checks.
- `vendor/` contains Three.js and OrbitControls. `tracing/cpu*.js` contains the on-demand renderer. The former GPU integrator remains in the repository for reference and is never loaded by the viewer. Third-party notices are in the corresponding directories.
