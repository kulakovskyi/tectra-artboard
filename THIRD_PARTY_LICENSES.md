# Third-party licenses

tectra Artboard is MIT licensed (see [LICENSE](LICENSE)). It ships or builds on the following third-party work.

## Bundled into the site

| Project                                                                                                 | License                      | Notice                                                                                         |
| ------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------- |
| [tectra](https://tectra-ng.com) (`@tectra-ng/*`), including the mascot sprite                           | MIT                          | [github.com/kulakovskyi/tectra-ng](https://github.com/kulakovskyi/tectra-ng/blob/main/LICENSE) |
| [three.js](https://threejs.org)                                                                         | MIT                          | [licenses/three-MIT.txt](licenses/three-MIT.txt)                                               |
| [Lenis](https://lenis.dev)                                                                              | MIT                          | [licenses/lenis-MIT.txt](licenses/lenis-MIT.txt)                                               |
| [GSAP](https://gsap.com) with ScrollTrigger                                                             | Standard "No Charge" License | [gsap.com/standard-license](https://gsap.com/standard-license)                                 |
| [Big Shoulders](https://github.com/xotypeco/big_shoulders) (via `@fontsource/big-shoulders-display`)    | SIL Open Font License 1.1    | [licenses/big-shoulders-OFL.txt](licenses/big-shoulders-OFL.txt)                               |
| [Instrument Serif](https://github.com/Instrument/instrument-serif) (via `@fontsource/instrument-serif`) | SIL Open Font License 1.1    | [licenses/instrument-serif-OFL.txt](licenses/instrument-serif-OFL.txt)                         |
| [Caveat](https://github.com/googlefonts/caveat) (via `@fontsource/caveat`)                              | SIL Open Font License 1.1    | [licenses/caveat-OFL.txt](licenses/caveat-OFL.txt)                                             |
| [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (via `@fontsource/jetbrains-mono`)                 | SIL Open Font License 1.1    | [licenses/jetbrains-mono-OFL.txt](licenses/jetbrains-mono-OFL.txt)                             |
| [Inter](https://rsms.me/inter/) (via `@fontsource-variable/inter`)                                      | SIL Open Font License 1.1    | [licenses/inter-OFL.txt](licenses/inter-OFL.txt)                                               |
| [Angular](https://angular.dev) (`@angular/*`)                                                           | MIT                          | [angular.dev/license](https://angular.dev/license)                                             |
| [RxJS](https://rxjs.dev)                                                                                | Apache 2.0                   | [github.com/ReactiveX/rxjs](https://github.com/ReactiveX/rxjs/blob/master/LICENSE.txt)         |
| [tslib](https://github.com/microsoft/tslib)                                                             | 0BSD                         | [github.com/microsoft/tslib](https://github.com/microsoft/tslib/blob/main/LICENSE.txt)         |

`npm run build` also writes `3rdpartylicenses.txt` with the license text of every JavaScript package in the bundle. It and the files in `licenses/` are published with the site.

## Development tools

Nx, ESLint, Prettier and TypeScript build and check the project and are not shipped to visitors.
