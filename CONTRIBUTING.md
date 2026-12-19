# Contributing to Artboard

Thanks for wanting to make Artboard better — new blocks, better recolouring, accessibility and fixes are all welcome.

## Run it

```bash
git clone https://github.com/kulakovskyi/tectra-artboard.git
cd tectra-artboard
npm install
npm start
```

The dev server runs on http://127.0.0.1:4700.

## Before you open a pull request

```bash
npm run check
```

runs the structure check, lint (module boundaries, Angular rules, Prettier) and a production build. CI runs the same.

## Where things go

- **`libs/artboard-engine/*`** — three.js code, no Angular: the voxel mascot and its dust.
- **`libs/artboard-pages/*`** — Angular. A feature never imports another feature; shared code goes into a `shared/` library.
- Read [ARCHITECTURE.md](ARCHITECTURE.md) for the library rules.

## Blocks

A new block of the artboard is a component in `libs/artboard-pages/features/canvas`; mark it with `artLayer` and add it to `EDITOR_LAYERS` so the tree and the inspector know it. New third-party code, fonts or assets need a line in `THIRD_PARTY_LICENSES.md` and their license in `licenses/`.

## Commits

Conventional commits (`feat: …`, `fix: …`), signed off with `git commit --signoff`.
