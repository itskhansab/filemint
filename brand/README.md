# Brand folder

Everything that decides how FileMint looks, moves and speaks. The owner controls this folder. Agents read it and do not edit it.

| File | What it holds |
| --- | --- |
| [BRAND.md](BRAND.md) | The idea in one page. Start here if you are new. |
| [rules.md](rules.md) | Hard rules with codes. The brand check prints these codes. |
| [decisions.md](decisions.md) | What was tried and rejected, and what replaced it. |
| [tokens.md](tokens.md) | Colour, type, spacing, corners, with the exact class names. |
| [components.md](components.md) | Which component to use, with its props. |
| [pages.md](pages.md) | Step by step: add a tool, a page or a home section. |
| [sheets.md](sheets.md) | The mark, the tool drawings and photographs. |
| [motion.md](motion.md) | Scroll scenes, hover and timing. |
| [voice.md](voice.md) | Words, SEO and translation. |
| [checklist.md](checklist.md) | What to look at before "done". |
| [tokens.json](tokens.json) | Locked values that `npm run check:brand` reads. |
| [brand-kit.html](brand-kit.html) | The drawn version. Made by `npm run brand`, never edited by hand. |
| [logo-directions.html](logo-directions.html) | History: the logo ideas. Direction 10, "Cut leaf", won. Do not use the others. |

If two files disagree, this order decides: the owner's latest message, then `rules.md`, then `decisions.md`, then the other files here, then the code.

## For the owner

- To allow a new package, colour or a changed library file, edit `tokens.json`. This is the only place that unlocks them.
- After a decision about the look, add one row to `decisions.md`. Agents read it before each task, so they will not try the old idea again.
- `npm run test:brand` proves that the check still catches drift.
