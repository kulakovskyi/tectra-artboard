# tectra Artboard

**A landing page for the [tectra](https://tectra-ng.com) Angular UI kit that pretends to be a design editor.**

The four pages are four boards laid out side by side on one canvas, and the scroll drives a camera over them. Each page goes through the same beats: the camera flies to the board and lands with it tilted back, the board waits as a plain grey draft while the camera turns slowly, the companion mascot does its trick and the real design spreads out from the point of impact; then the camera straightens, zooms in and reads the board top to bottom — leaning as it moves, stopping where something plays — and charges up with a nervous zoom before it flies on. The three tricks are different: the mascot rolls into the second board, splits into three and merges again on the third, and pops into confetti over the fourth. After the last page the kit calls it a day.

**Live:** <https://artboard.tectra-ng.com>

![The first artboard tilted on a peach canvas with the editor panels around it](docs/screens/hero.jpg)

## What it does

**Four scenes**

- **Hello** — the page starts as an empty white template. A taste switch flies in from the side and lands in its slot, and as you scroll the real design spreads out from it in a circle while the headline types itself and the mascot gathers out of dust. Then the numbers count up, two ribbons slide against the scroll and a dark band closes the page. The same switch strips the whole editor down to grey, square and Times.
- **Build** — six `tx-skeleton` cards that a second cursor fills in with real components while the camera holds; _the running total_, chunky stickers that drop into a grid; then _component families_, a carousel that slides sideways as you scroll down, with its own tint and a ghost word for every slide.
- **Taste** — a dark board: word stickers fly into dashed slots next to _One kit. any taste._, a fan of live cards spreads next to accent, style and mode controls (every theme change ripples out in a circle). Then a 3D model of the kit rebuilds itself step by step — tokens, parts, blocks, themes, ship — and comes apart while you hold it; three rule cards walk in on little legs and take their slots.
- **Say hello** — the front page of _The tectra times_: a red circle drawn around the main ad, a handwritten _this one!_, a _Shipped_ stamp, and an install coupon and links that walk out of their slots on little legs.
- **The end** — a warm dusk with slow rays and sparks, _Okay. Back to work?_ letter by letter and the mascot, big.

**An editor that works**

- **Your own cursor**, like a multiplayer canvas: an arrow labelled _You_ in the accent colour that turns into a pointing hand over anything clickable.
- **Tools** in the bottom bar, each with its own cursor: **Select** (V) shows a moving selection box with handles and size; **Hand** (H) drags the whole canvas and springs back; **Pen** (P) draws strokes that fade away; **Colour picker** (I) shows the colour under it and, on a click, recolours the kit with the nearest accent.
- **Pages** jump between scenes (or press **1–4**), **Layers** is a `tx-tree` of the current scene, the **inspector** shows the real position, size, state and type of what you hover or select, and **Fill / Style / Mode** restyle the kit live through `TxThemeService`.
- **The timeline** follows the story; drag it to scrub, or press **Play** — its ring fills as the page plays itself.
- Smooth scroll with Lenis and GSAP; everything respects `prefers-reduced-motion`.

| Building itself                                                                                             | One kit, any taste                                                                         | Say hello                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| ![The Build page with skeleton cards, stickers and the component families carousel](docs/screens/build.jpg) | ![The Taste page with the 3D model of the kit stacked into blocks](docs/screens/taste.jpg) | ![The Say hello page as the front page of a newspaper](docs/screens/hey.jpg) |

| The mascot                                                                | Between pages                                                                   | The end                                                                      |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![The Hello page with the voxel mascot assembled](docs/screens/hello.jpg) | ![The camera flying from one artboard to the next](docs/screens/transition.jpg) | ![The finale: Okay. Back to work? over a warm dusk](docs/screens/finale.jpg) |

<img src="docs/screens/phone.jpg" alt="The artboard on a phone: the panels fold away and the timeline becomes one row" width="260" />

## Run it

```bash
npm install
npm start
```

Open <http://127.0.0.1:4720>. Node 22.12 or later.

| Command          | What it does                                                               |
| ---------------- | -------------------------------------------------------------------------- |
| `npm start`      | dev server on port 4720                                                    |
| `npm run build`  | production build into `dist/apps/artboard/browser`, with the license files |
| `npm run check`  | structure check, lint, production build                                    |
| `npm run format` | Prettier on the whole repository                                           |

## Make it yours

- **Copy:** chapters, layers and accents live in `libs/artboard-pages/shared/editor/src/lib/data/editor.data.ts`; the facts, ribbons, cards and team in `libs/artboard-pages/features/canvas/src/lib/data/canvas.data.ts`; the texts in the scene templates under `libs/artboard-pages/features/canvas/src/lib/modules`.
- **A new layer:** add it to `EDITOR_LAYERS` and put `artLayer="its-id"` on the element; it shows up in the tree and the inspector.
- **A new scene:** add a chapter to `EDITOR_CHAPTERS`, a scene component under `features/canvas`, and an `art-board` for it in the canvas page. Put `data-pin` and `data-hold` on anything the camera should stop at while it plays.
- **Brand:** the starting accent and surface are in `libs/artboard-pages/shared/app-core/src/lib/data/app-core.data.ts`.

## Built with

Angular 22 (zoneless, signals), Nx, [tectra](https://tectra-ng.com), [three.js](https://threejs.org), [GSAP](https://gsap.com) and [Lenis](https://lenis.dev). Display type is Big Shoulders, accents are Instrument Serif and Caveat, labels are JetBrains Mono, text is Inter. See [ARCHITECTURE.md](ARCHITECTURE.md) for how the code is laid out and [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) for the licenses.

## License

MIT — see [LICENSE](LICENSE).
