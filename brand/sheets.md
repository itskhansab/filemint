# Mark, sheets and photographs

## Mark

- "Cut leaf": a page with one cut corner and a leaf cut out of it.
- Use `<Mark className="h-8" />` from `src/components/brand/Sheet`. Its colour is the text colour.
- One colour: pine on light, white on dark. The leaf is a hole. The background shows through.
- No second colour, gradient, outline, shadow, tilt or box around it.
- Clear space on each side: the height of the cut corner. Smallest size: 16px.
- App icons come from `npm run icons`. Never draw a new one.

## Sheets

A sheet is the picture of a tool. Use `<Sheet slug="merge-pdf" className="w-11" />`. With `live` it plays its job once.

A new sheet goes in `src/brand/sheets.ts`:

```ts
'my-tool': {
  bg: blueWash,
  fold: blue,
  art:
    page(20, 34, 80, 108, paper, blueWash) +
    rows(31, 62, [58, 58, 40], pine, 11) +
    mv({ x: -18 }, box(62, 98, 46, 22, amber, 3)),
},
```

- The canvas is 120 wide and 160 high. Keep the art between y 30 and y 142 and at least 14 from the sides. The top right corner folds, so leave it free.
- `bg` is the paper and `fold` is the back of the paper. They must contrast.
- Use only the colours at the top of the file. PDF jobs lean to red, image jobs to blue, documents to amber, data to green.
- Build with the helpers: `page` (a small page), `rows` (printed lines), `box`, `word`, `photo`, `arrow`, `lock`.
- Put the part that moves in `mv({ x, y, r, s }, art)`. It starts displaced and settles into place. The end must show the finished job.
- Show the job with objects, not with a symbol. Good: a pen that ends a signature. Bad: a tick in a circle.
- Neighbours in the list should have a different `bg`.
- Check it at 44px and at 160px. At 44px the job must still be clear.

## Photographs

- Real places and real things, calm and natural. No people from stock sites, no offices, no hands on laptops.
- The licence must allow free use. Add the credit to the list in `src/pages/TermsPage.tsx`.
- Inside a sheet use the `photo` helper. The pictures are in `src/brand/photos.ts`.
- The maker's photograph is `public/images/maker.webp`. Do not edit the person.
