# Architecture

An Nx workspace with one app and five libraries. Every project has one `type:*` tag and one `scope:*` tag; `eslint.config.mjs` enforces which may import which, and `scripts/check-structure.mjs` checks the layout below.

```
apps/artboard                         type:app      bootstrap, global styles, fonts, public files
libs/artboard-engine/mascot           type:util     MascotSwarm: the voxel mascot in three.js, its dust, colours from the theme;
                                                    ProcessModel: the 3D model of the kit on the Taste page
libs/artboard-pages/shell             type:shell    routes; the editor layout: canvas, tilted artboard, pages and layers panel,
                                                    inspector, timeline, the second cursor; Lenis + GSAP scroll
libs/artboard-pages/features/canvas   type:feature  the four scenes, the travelling mascot, split text
libs/artboard-pages/shared/editor     type:shared   EditorStateService, scene motion, the artboard frame and selection box,
                                                    the artLayer directive, chapters, layers, tools and accents
libs/artboard-pages/shared/app-core   type:shared   provideArtboardCore: router, tectra theme, icons
```

Dependencies only point down: app → shell → feature → shared → util.

## How it fits together

- **The story is a camera path.** All boards sit on one canvas (`[data-world]`), 1120 px wide (560 on phones) with 952 px between them. `buildStory` turns the measured boards and their pins (`[data-pin]` with `data-hold`) into segments along the scroll — intro or draft, straighten, move and hold, charge, fly, finale — and `storyAt` gives the camera pose and every page's phase for any scroll position. The layout eases the real camera towards that pose every frame, leans it while it catches up, shakes it while it charges, and writes one `transform` on the canvas.
- **`art-board`** places one board on the canvas, reports its height and pins, shows the grey draft until the page is swept, and plays the circular reveal from the point the companion hit.
- **The companion** is a second `MascotSwarm` above the stage, coloured like the page. It follows the active board, charges with the camera, and runs a trick when a page sits in its draft: roll, split into three clones and merge, or pop into confetti; then it marks the page swept.
- **`EditorStateService`** is provided by the editor layout: position, active scene, world colour, hovered and selected layer, the tool, the taste switch, the mascot state and which Build cards are forced. Theme changes go through `TxThemeService`, wrapped in a View Transition that reveals the new theme in a circle from the last pointer position.
- **`[artLayer]`** registers an element as a layer; the inspector and the selection box measure it by offsets, so the 3D tilt does not distort the numbers.
- **The hero mascot** on the first board is another `MascotSwarm`, gathering itself from dust during the intro. three.js is loaded only in the browser, as its own chunk.
- **The process model** is a `ProcessModel`: four instanced meshes (slabs, balls, pills, rings) and five poses. On a step change every visible part flies to the nearest free place in the next pose, bottom up; parts that are not needed shrink away where they stand. Holding it spreads the parts out evenly from the centre, so they never overlap. The page shows the steps one at a time, even when the scroll jumps past several.
- **The finale** sits outside the canvas, so the last board never shows through it; the canvas fades out when the finale starts.
- **Tools** live in the shell: the cursor layer draws your cursor per tool, the pen layer draws strokes and does the colour picking, and the layout pans the stage while the hand is held down.
