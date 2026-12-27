# Components

Use these. Do not build a second one. If a prop is not listed, open the file and read it. Do not guess.

## Instead of the browser

| You need | Use | From |
| --- | --- | --- |
| Button | `<Button variant="accent" size="lg">` | `src/components/ui/Button` |
| Dropdown | `<Select value onChange options>` | `src/components/ui/Controls` |
| Two to five choices | `<Segmented value onChange label options>` | `src/components/ui/Field` |
| On or off | `<Toggle checked onChange label hint>` | `src/components/ui/Field` |
| Tick box | `<Checkbox checked onChange>` | `src/components/ui/Controls` |
| Number on a line | `<Slider min max step value onChange>` | `src/components/ui/Controls` |
| Colour | `<ColorField label value onChange>` | `src/components/ui/Controls` |
| Text field | `<input className="input">` inside `<Field>` | class in `index.css` |
| Long text | `<textarea className="textarea">` | class in `index.css` |
| Tooltip | `data-tip="Text"` on the element | shown by `Tips` |
| Message, error | `<Alert variant="error">` | `src/components/ui/Alert` |
| Progress | `<ProgressBar value label>` | `src/components/ui/ProgressBar` |
| Menu, dialog, side panel, popover | glasscn | `src/components/glass` |

`options` is always `{ value, label }[]`. A `<Field label hint htmlFor>` goes around each control and gives it its name.

## Button

| Variant | Look | Use |
| --- | --- | --- |
| `accent` | Filled | The one main action |
| `secondary` | Pale fill | Other actions. This is the default |
| `ghost` | No fill | Quiet action, icon button |
| `danger` | Pale red | Removes something for good |

A link or a label that must look like a button uses the classes. This `Button` has no `asChild`:

```tsx
<Link to="/#tools" className="btn btn-accent btn-lg">{t('home.browseAll')}</Link>
```

There is a second `Button` in `src/components/glass/button`. The header, footer and home page use it, with other variant names. In tools and new pages, use the one from `src/components/ui/Button`.

## Inside a tool

| Part | Component |
| --- | --- |
| One PDF in, settings, one PDF out | `PdfTool` in `src/components/tools` does everything except the settings |
| PDF input alone | `PdfSource` |
| One image | `ImageSource` |
| Many images | `ImagesSource`. It also opens iPhone photos |
| Other files | `FileDrop` |
| Frame | `Workbench`, `WorkbenchSection`, `SettingsCard` |
| Largest file size in KB | `SizeLimit` |
| Pages to pick by looking | `PageGrid` |
| One large page with something on top | `PageStage` |
| One result | `ResultCard` |
| Several results and a ZIP | `MultiResultCard`, or `ImageResults` for images |
| "Nothing is uploaded" line | `LocalNote` |
| Running a job with progress and errors | `useProcess` in `src/lib` |
| Reading page count and password state | `usePdfDocument` in `src/lib` |

Work on PDF files goes in `src/lib/pdf.ts` or `src/lib/stamp.ts`. Work on images goes in `src/lib/image.ts`. A tool file holds only the screen.

## Icons

lucide-react, 16 to 20px, in the text colour, with `aria-hidden="true"`. An icon stands next to a word or inside a button with an `aria-label`.
Never put an icon in a tinted square or circle above a title. The picture of a tool is its sheet, not an icon.
