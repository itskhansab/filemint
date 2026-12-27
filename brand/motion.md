# Motion

Paper is dealt, printed, folded and opened. If a movement is not something paper or ink can do, leave it out.

## Scenes that exist

| Place | What happens |
| --- | --- |
| Loader | A page fills with real progress, a leaf is cut out, the mark flies to the header |
| Hero to tools | The ring opens past the reader and the tools are dealt out inside it |
| Jobs | A line is ruled, then its words are printed along it |
| How it works | A mint sheet grows into the page. One demo runs through the three steps |
| Inside a file | A page is read layer by layer, from the top down |
| Bench | The tools work on what the reader types |
| Questions | A page slides over. The row line is drawn, then the question settles on it |
| Footer | Sheets drop into the folder. The name prints letter by letter |

A new scene must be different from its two neighbours.

## Hover

| Thing | Effect | How |
| --- | --- | --- |
| Tool sheet | The corner peels, and the job plays once | Put `<Sheet>` inside an `<a>` |
| Row that is a link | Ink spreads from the pointer | `ink-row` on the link |
| Link in text | The underline is drawn | `ink-line` |
| Button | The large and small corners swap | Built in |

Text inside an `ink-row` needs `group-hover:text-pine group-focus-visible:text-pine` if it is muted.

## Rules

- Curve: `cubic-bezier(0.22, 1, 0.36, 1)`. Hover 0.2 to 0.45s, entrance up to 0.8s.
- Scroll scenes use `useScrub` in `src/lib/scroll.ts`, or CSS `animation-timeline: view()`. Write to the element, not to React state.
- Move only `transform`, `translate`, `rotate`, `scale`, `opacity` and `clip-path`.
- A pinned scene shows its full content in the middle of the scroll and holds it there. It must work in a window that is 502px high.
- The content must be there without the animation. A slow phone or an old browser shows the finished state.
- With `prefers-reduced-motion` nothing is pinned and nothing moves. Use `reducedMotion()` in `src/lib/scroll.ts`.
- Not allowed: the same fade-up on each block, bounce, ping, floating, parallax backgrounds, text that types itself, a cursor effect.
