# Tokens

The values live in `src/styles/index.css` and are locked. Use the class names. Do not type hex values in a component.

## Colour

| Class | Light | Dark | Use |
| --- | --- | --- | --- |
| `bg-canvas` | #ffffff | #0c281e | Page |
| `bg-soft` | #eff8f3 | #113226 | Upload area, quiet panel, frame around a preview |
| `bg-surface` | #ffffff | #143a2c | Input with focus, menu |
| `bg-fill`, `bg-fill-strong` | pale green | pale green | Input, secondary button, and its hover |
| `text-ink` | #12372a | #eefbf4 | Text and headings |
| `text-ink-soft` | #274238 | #cfe3d9 | Labels |
| `text-muted` | #50675d | #9db8ab | Help text, facts |
| `border-line` | #dbe7e0 | white 12% | Every hairline |
| `bg-primary` + `text-primary-foreground` | pine + white | mint + pine | The one filled button, the selected choice |
| `bg-brand-300` + `text-pine` | #b9e4cd | #b9e4cd | The one mint band of a page |
| `text-brand-700 dark:text-brand-300` | #216b47 | #b9e4cd | Links in text |

These classes change by themselves in dark mode. Add `dark:` only when you see a problem.
Text on the mint band is always `text-pine`, in light and in dark.

Only inside a drawing: `file-pdf` #cf4a34, `file-image` #2b5cb8, `file-doc` #e2a53a, `file-data` #2b8257.

## Type

| Use | Class |
| --- | --- |
| Page title | `type-display max-w-[15ch] text-[2.75rem] sm:text-[clamp(3.5rem,6.4vw,6rem)]` |
| Tool title | `type-display text-[2.1rem] sm:text-5xl` |
| Section title | `section-title` |
| Small heading | `font-display text-xl font-medium tracking-[-0.03em]` |
| Lead text | `text-lg leading-8 text-muted sm:text-xl` |
| Text | `text-[17px] leading-7`, at most about 42em wide |
| Label, button | `text-sm font-semibold`, or the class `label` |
| Help text | class `hint`, or `text-sm text-muted` |

Nothing that people must read is smaller than 13px. Headings balance their lines by themselves.
Arabic and Urdu get their own font and more line height by themselves. On your own tight headings add `rtl:leading-[1.6]`.

## Space

- Page frame: `container-page`. It sets the width (1240px) and the sides. Never set your own page width.
- Top of a page under the header: `pt-28 sm:pt-36`.
- Between sections: `mt-20 sm:mt-28`, or `pb-24 sm:pb-36` on the home page.
- Between groups inside a tool: `mt-5`, with `border-t border-line pt-5`.
- Columns: `gap-x-[6%]`. Text is the narrow side, the thing people use is the wide side.
- Touch targets are at least 40px high, main ones 44px (`h-11`).

## Corners

| Class | Shape | Use |
| --- | --- | --- |
| `rounded-leaf` | 20px, 6px, 20px, 6px | Panel, preview |
| `rounded-leaf-lg` | 40px, 12px, 40px, 12px | Upload area, large panel |
| `rounded-control` | 12px | Input, small tile, menu row |
| `folded` | Cut corner with a fold | A page of paper. Set `--fold-color` |
| `rounded-full` | Circle | Only a tick, a dot or a number |
