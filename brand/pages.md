# Recipes

Follow the steps in order. Do not skip one because it looks small.

## Add a tool

Best example to copy: `src/tools/pdf/WatermarkPdf.tsx` for a PDF tool, `src/tools/image/HeicToJpg.tsx` for an image tool.

1. **Is it real?** The tool must work completely in the browser. If it needs a server, stop and tell the owner.
2. **Work.** Put the function in `src/lib`. It takes a file or bytes and returns a `Blob`.
3. **Screen.** Create `src/tools/<group>/<Name>.tsx` with a default export. Use `PdfTool`, or `Workbench` with the parts in [components.md](components.md).
   The order is always: file, settings, main button, result, privacy line.
4. **Registry.** Add the slug to `src/tools/registry.ts` with `lazy()`.
5. **List.** Add the entry to `src/data/tools.ts`: formats, maximum size, keywords.
6. **Sheet.** Draw it in `src/brand/sheets.ts`. See [sheets.md](sheets.md).
7. **Names.** Add `tools.<slug>.name` and `tools.<slug>.desc` in all five files in `src/i18n/locales`. Add other visible text under `toolUi`.
8. **Data sheet.** Add the slug to `src/data/specs.ts`: what comes out, what stays, what changes, three uses, the settings.
9. **Guide.** Add the slug to `src/data/guides.ts`: title, description, answer, three steps, one note, four questions. See [voice.md](voice.md).
10. **Dropped files.** Add the slug to `src/data/fileMatches.ts` if people should see it when they drop that kind of file.
11. **Counts.** Run `npm run check:brand`. It names each place where the number of tools is wrong.
12. **Pictures.** Run `npm run brand`, then `node scripts/share-image.mjs` with the preview running.
13. **Test.** Add one to `scripts/e2e.mjs`. It must download the file and check what is inside.
14. Follow [checklist.md](checklist.md).

The page around the tool (title, facts, steps, questions, related tools), the sitemap and the search text come from this data. Never build a tool page by hand.

## Add an information page

Best example to copy: `src/pages/SecurityPage.tsx`.

1. Use `InfoPage` with `title`, `intro` and `sections`. It gives the heading, the side list and the text column.
2. A picture beside the heading goes in as children of `InfoPage`, see `src/pages/AboutPage.tsx`. A page with its own layout starts with `PageHead` from `src/components/layout/InfoPage` inside `container-page pt-28 sm:pt-36`, see `src/pages/FaqPage.tsx`.
3. Put the text in all five language files.
4. Add the route in `src/App.tsx`, the title and description in `src/data/seo.ts`, and the content in `infoSections` in `scripts/prerender.ts`. Without the last one, search engines see no text.
5. Add a link in the footer. The header links are fixed.
6. Open the page in a browser. A page can pass the brand check and the type check and still be blank.

## Add a section to the home page

Ask the owner first. The home page has a fixed order: hero ring, tools, jobs, how it works, inside a file, bench, questions.

If the owner says yes:

1. Say in one sentence what the section proves. If it only repeats a claim, do not build it.
2. Show something real: a tool that runs, a file that opens, a list that people can use.
3. Choose an entrance that is different from both neighbours. See [motion.md](motion.md).
4. Start with `<h2 className="section-title">` and one short text. No small label above it.
5. Add the text to the home page part of `scripts/prerender.ts`.

## Change an existing page

1. Read the whole file and find where each part is used.
2. Change only what was asked.
3. Look at the page before and after, at the same size. Nothing else may move.

## Wrong and right

A list of benefits, as a template does it:

```tsx
<div className="grid grid-cols-3 gap-6">
  <div className="rounded-2xl bg-white p-6 shadow-lg">
    <div className="rounded-xl bg-blue-100 p-3"><Shield /></div>
    <h3 className="font-bold">Secure</h3>
    <p>Your files are safe!</p>
  </div>
</div>
```

The FileMint way, printed rows that lead somewhere:

```tsx
<ul className="mt-8 grid gap-x-[5%] lg:grid-cols-2">
  {items.map((tool) => (
    <li key={tool.slug} className="border-t border-line">
      <Link to={`/tools/${tool.slug}`} className="ink-row group flex items-center gap-4 py-4">
        <Sheet slug={tool.slug} className="w-11 shrink-0" />
        <span className="font-display text-xl font-medium tracking-[-0.03em]">{t(tool.nameKey)}</span>
      </Link>
    </li>
  ))}
</ul>
```
