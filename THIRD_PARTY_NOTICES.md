# Third-party notices

This repository includes skills written by other people. They are copied from the projects below. Each section lists what was changed.

## Skills by Emil Kowalski

- Source: https://github.com/emilkowalski/skills (commit `82d613b20ae1ef6e8c1951232d8f8edabf784f95`)
- Licence: MIT. The upstream `LICENSE` file is copied unchanged into each folder below, as `LICENSE`.
- Changes: `license: MIT` and a `metadata` map (category, tags, source, author, license) were added to the frontmatter of each `SKILL.md`. Nothing else was changed.
- Files:
  - `skills/motion/gestures`
  - `skills/motion/animation-performance`
  - `skills/motion/interrupt-ui`
  - `skills/mobile/mobile-native`
  - `skills/ui-audits/fix-layout-shift`
  - `skills/ui-audits/break-ui`

```
MIT License

Copyright (c) 2026 Emil Kowalski

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## unslop by Damir Sokolovsky

- Work: unslop
- Author: Damir Sokolovsky ([@heydamir](https://x.com/heydamir), https://heydamir.design/unslop)
- Source: https://github.com/heydamir/unslop (commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`)
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
- Licence file upstream: https://github.com/heydamir/unslop/blob/main/LICENSE
- Files: `skills/design/unslop`
- Changes: `category`, `tags` and `source` were added to the `metadata` map in the frontmatter of `SKILL.md`. The folder upstream calls `references` is named `guides` here, and the paths in `SKILL.md` that point into it were updated to match. A sentence listing these changes was added after the credit line in `SKILL.md`. Nothing else was changed, and every credit line in the files is kept as written.

The work is provided as is, without warranties, as set out in the licence.

## The catalogue website (`site/`)

The website is my own code. It is built with, or modelled on, the work below.

### dither-kit

- Work: dither-kit, a set of ordered-dither chart components
- Source: https://github.com/Boring-Software-Inc/dither-kit (commit `1e7faee`)
- Licence: the repository has no licence file at that commit. The npm package `@dither-kit/cli` 0.1.1 declares MIT in its metadata.
- Files: `site/src/dither-charts`
- Changes: the area and bar charts were rewritten for this site. The 4x4 Bayer matrix, the two-opacity dither, the soft top border and the reveal timings follow the original. Styles are StyleX, the fill is one yellow accent, and drawing writes one pixel buffer per frame.

### unslop

The site's design was reworked with the `unslop` skill by Damir Sokolovsky (CC BY 4.0), credited above.

### skills.sh

The page structure (header, hero, searchable list, skill page with an install command) is modelled on https://skills.sh. A structural clone was made with [Ditto](https://github.com/ion-design/ditto.site) as a reference and none of its code, text or assets is in this repository.

### Libraries shipped to the browser

| Library | Licence | Used for |
| --- | --- | --- |
| [Skullet](https://github.com/lochie/skullet) 0.0.3 | MIT | The loading skeleton in the Insights tab |
| [React](https://react.dev) 19.3.1 | MIT | The Insights tab |
| [d3-scale](https://github.com/d3/d3-scale) 4.0.3 | ISC | Chart scales |
| [MiniSearch](https://github.com/lucaong/minisearch) 7.2.0 | MIT | Search |
| [StyleX](https://stylexjs.com) 0.19.2 | MIT | Styles |
| [Geist and Geist Mono](https://github.com/vercel/geist-font) via Fontsource 5.3.1 | OFL-1.1 | Fonts, self-hosted |

### Libraries used only when the site is built

| Library | Licence | Used for |
| --- | --- | --- |
| [Transformers.js](https://github.com/huggingface/transformers.js) 4.3.2 | Apache-2.0 | Sentence embeddings for related skills and keywords |
| [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) | Apache-2.0 | The embedding model |
| [marked](https://github.com/markedjs/marked) 18.4.2 | MIT | Reading each SKILL.md |
| [yaml](https://github.com/eemeli/yaml) 2.9.1 | ISC | Reading frontmatter |
| [Effect](https://effect.website) 4.2.1 | MIT | Build scripts, the API functions and the install command |
