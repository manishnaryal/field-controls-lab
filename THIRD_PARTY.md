# Sources and third-party notices

[Project terms](LICENSE) apply to original work only. The source tree does not bundle installed npm packages, a server image, textbook PDFs or external notebooks.

## Software and fonts

[package-lock.json](package-lock.json) identifies the resolved npm versions, integrity hashes and declared licenses. Run `npm run export:notices` after `npm ci` to create an inventory with versioned package links, installed runtime license files and available bundled notices. Development startup and production builds perform this step automatically. The footer links to [the generated text](http://127.0.0.1:3000/third-party-notices.txt). Check the notices for the target installation before distributing built files.

| Component | Source and terms | How it is used |
| --- | --- | --- |
| React, React DOM and Next.js | [React](https://github.com/facebook/react) and [Next.js](https://github.com/vercel/next.js), MIT with additional notices for bundled dependencies | Rendering and routing |
| Inter | [Inter project](https://github.com/rsms/inter), SIL Open Font License 1.1 | Locally served variable font via Fontsource |
| KaTeX | [KaTeX](https://github.com/KaTeX/KaTeX), MIT for the renderer. [Math font notices](docs/licenses/katex-fonts.txt) from the bundled font files, [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/) | Equations |
| Tailwind CSS | [Tailwind Labs](https://github.com/tailwindlabs/tailwindcss/blob/v3.4.19/LICENSE), MIT | Preflight base styles and utilities in the stylesheet |
| core-js | [Denis Pushkarev, v3.38.1](https://github.com/zloirock/core-js/blob/v3.38.1/LICENSE), [MIT notice](docs/licenses/core-js-3.38.1.txt) | Browser compatibility code bundled with Next.js |
| Lucide React | [Lucide](https://github.com/lucide-icons/lucide), ISC with Feather portions under MIT | Interface icons |
| Recharts and Victory vendor | [Recharts](https://github.com/recharts/recharts) and [Victory](https://github.com/FormidableLabs/victory), MIT with separate D3 notices | Interactive plots |
| MDX, remark-math and rehype-katex | [MDX](https://github.com/mdx-js/mdx) and [remark-math](https://github.com/remarkjs/remark-math), MIT | Compiling trusted lessons |
| Sharp and libvips | [Sharp](https://github.com/lovell/sharp) and [libvips](https://github.com/libvips/libvips), platform-dependent Apache and LGPL terms | Optional native dependencies installed by Next.js |

The project uses the packages as installed. It overrides dependency resolution for PostCSS and KaTeX. For packages missing a top-level license file, the notice generator includes the React license for its client marker and upstream texts for [remark-math and rehype-katex](docs/licenses/remark-math.txt) and [Victory](docs/licenses/victory.txt). These texts come from the [remark-math repository](https://github.com/remarkjs/remark-math/blob/main/license) and [Victory v37.3.6](https://github.com/FormidableLabs/victory/blob/v37.3.6/LICENSE.txt). Upstream attributions are retained.

[Preflight](https://v3.tailwindcss.com/docs/preflight) builds on [modern-normalize](https://github.com/sindresorhus/modern-normalize). Its [MIT notice](docs/licenses/modern-normalize.txt) credits Nicolas Gallagher, Jonathan Neal and Sindre Sorhus. The [core-js URL helper](https://github.com/zloirock/core-js/blob/v3.38.1/packages/core-js/internals/string-punycode-to-ascii.js) credits [Punycode.js](https://github.com/mathiasbynens/punycode.js) by Mathias Bynens. Both upstream notices are included in the generated file.

The platform packages for libvips list the bundled libraries and their terms in the package README. The generator includes that notice from the installed `@img/sharp-libvips-*` package or from `@img/sharp-win32-*` on Windows. It also retains the sharp license file.

The inventory is a starting point for checking a specific distribution. A bundled server, browser build or hosted service needs a separate review of the actual files, notices and any source obligations. Do not distribute the local dependency tree or Next.js caches.

## Course and artwork

The [reading sources](docs/sources.md) identify the books, editions, previews and notebook collection. The [coverage guide](docs/curriculum-coverage.md) identifies textbook chapters, notebook numbers and PDF page locations. Page numbers include the cover and can differ across editions. Original worked examples and numerical simulations are teaching interpretations. They are independent of any publisher or equipment manufacturer.

The [homepage diagram](docs/illustration.md) plots the course model using SVG paths and gradients. The [course preview](docs/course-preview.jpg) is a local browser capture with synthetic data. It shows the root locus lab with simulated inputs, no account and zero course progress. The screenshot uses [Inter](docs/licenses/inter.txt) and [Lucide 0.468.0](docs/licenses/lucide-0.468.0.txt). The running app uses the [current Lucide and Feather notices](docs/licenses/lucide.txt) from the locked package.

The [notebook verification notes](docs/notebook-verification.md) describe separate runs of third-party material. No rights to the cited books, third-party notebooks, trademarks or software are granted by the project notice.
