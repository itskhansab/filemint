# Hard rules

Each rule has a code. **Auto** means that `npm run check:brand` finds it and stops the build. **Look** means that you must check it with your eyes.
There are no exceptions "for this one page".

## Colour

**C1. Only FileMint colours.** Auto.
Use the class names in [tokens.md](tokens.md). No other hex value and no default Tailwind colour.
- Wrong: `bg-slate-50`, `text-gray-500`, `bg-blue-600`, `#7c3aed`
- Right: `bg-canvas`, `text-muted`, `bg-primary`, `border-line`

**C2. File colours stay inside drawings.** Look.
Red, blue and amber belong to the tool sheets. They never colour a button, link, heading, band or background.
The only other place is a small sign for a thing that is removed, such as a deleted page.

**C3. Status red and amber only in alerts.** Auto.
Use `<Alert variant="error">` or `<Alert variant="warning">`. Do not build your own red box.

**C4. Flat only.** Auto.
No gradient, glow, neon, mesh, particles, blur or shine. The header has the only transparent surface, and it is flat.

**C5. No shadows.** Auto.
Not on cards, buttons, images, menus or text. Space and a hairline (`border-line`) separate things.

**C6. Light and dark both work.** Look.
Light is the default, also on a computer set to dark. Every new part needs a check in both.

## Type

**T1. Three fonts.** Auto.
Funnel Display for headings, Funnel Sans for text, Noto Sans Arabic for Arabic and Urdu. They are installed. Add no other.

**T2. Never heavier than semibold.** Auto.
Headings are `font-medium` (500). Labels and buttons are `font-semibold`. No bold, extrabold or black.

**T3. Sentence case.** Auto for classes, Look for words.
No all caps, no wide letter spacing, and no small label above each heading.
- Wrong: `<p className="uppercase tracking-widest">Features</p>` above a heading
- Right: only the heading

## Layout

**L1. No generic cards and no plain sections.** Look.
No row of three boxes with an icon, a title and a text. No section that is only a centred heading over a grid.
Lists are printed rows between hairlines. A section shows something real: a tool that works, a drawing of the job or a file that is opened.
A numbered list of benefits, "Five reasons to choose us", is the same template lying on its side. Words alone are not a section. A new page has at least one thing to look at or try, such as tool sheets or a running demo. Legal pages are the only exception.

**L2. Leaf corners.** Auto for the class names.
Panels: `rounded-leaf` or `rounded-leaf-lg`. Inputs and small parts: `rounded-control`. Buttons get their shape from the component.
`rounded-md`, `rounded-lg` and `rounded-xl` in old files are leftovers. Do not copy them.

**L3. One filled button in a view.** Look.
The main action is `<Button variant="accent">`. All others are `secondary` or `ghost`.
The footer already ends every page with "Browse all tools". Do not add another call to action above it.

**L4. Left and right swap.** Auto for classes, Look for pictures.
Arabic and Urdu run from right to left. Use `ms me ps pe start end text-start text-end`. Arrows get `rtl:-scale-x-100`.
Numbers with a unit, such as 54.2 KB or 800 × 600 px, go in `<bdi dir="ltr">`, or they turn around.

**L5. Nothing overlaps, clips or scrolls sideways.** Look.
Check 320, 390, 768, 1024, 1208 × 669, 1440 and 1920. Also check a short window, 906 × 502. Moving parts never cover text that people read.

**L6. No empty holes.** Look.
Align to the page grid (`container-page`). No large empty side, no lonely last row, no text far from what it explains.

## Controls

**K1. No browser controls.** Auto.
No `<select>`, native checkbox, radio, range, colour or date field, `title=` tooltip, `alert()` or `confirm()`.
The replacement for each is in [components.md](components.md).

**K2. Use the existing component.** Look.
Look in [components.md](components.md) first. A second version of a button, field, upload area or result is always wrong.

**K3. One border.** Look.
A selected or focused thing never shows two outlines or a border inside a border.

**K4. No scrollbar in a menu.** Look.
Menus, dropdowns and the tool list show no scrollbar. They are as tall as their content, or they scroll without a bar.

**K5. The frame is finished.** Look.
Header, hero ring, loader, footer and mark are done. Do not change them unless the owner names them.
The header shows all links at all times. It does not shrink, hide or change on scroll. Its glass is flat.

**K6. The library is locked.** Auto.
`src/components/glass`, `src/styles/glass.css` and `src/lib/glass*` are glasscn as installed. Our brand is the overrides in `src/styles/index.css`.

**K7. Approved packages only.** Auto.
Icons are lucide-react. Motion is CSS and `src/lib/scroll.ts`. Dialogs and menus are glasscn. Do not add another library.

## Pictures

**I1. Every tool has a sheet.** Auto.
The sheet shows the job of that tool. It does not show a symbol for the idea. See [sheets.md](sheets.md).

**I2. Real photographs, real screens.** Look.
No stock people, no generated pictures, no blobs, no 3D shapes. Photographs need a free licence and a credit on the terms page.
The maker's photograph is a real person. Do not change that person's face, body or clothes.

**I3. The mark does not change.** Auto.

## Motion

**M1. Motion explains.** Look.
A thing moves because paper moves: it is dealt, printed, folded or opened. No fade-up on each block, no bounce, no floating.

**M2. A section leads to the next one.** Look.
Two neighbouring sections never use the same transition. Each one finishes before the next begins.

**M3. Respect reduced motion.** Look.
With reduced motion everything shows its finished state and nothing is pinned.

## Words

**W1. Plain marks.** Auto.
No long dashes, exclamation marks or emoji.

**W2. No hype.** Auto.
Banned words are in `tokens.json`. Say what the tool does, with a number if there is one.

**W3. Only what is true.** Look.
Each sentence must match the code. No invented users, ratings, awards, speed or law. State a limit before the button, not after the error.

**W4. Five languages.** Auto.
Visible text lives in `src/i18n/locales`: en, ur, ar, es, fr. All five change together.
The exceptions are `guides.ts` and `specs.ts`, which are English only for now.

**W5. Search text fits.** Auto.
Title up to 62 characters, description up to 162. See [voice.md](voice.md).

## Product

**P1. A tool is complete or it is not there.** Auto.
Component, sheet, guide, data sheet and names in five languages. No "coming soon".

**P2. Counts are true.** Auto.
A new tool changes the number of tools in several places. The check names each one.

**P3. Files stay on the device.** Look.
No upload, no analytics on content, no account, no watermark, no paid level.
