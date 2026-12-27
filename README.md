# FileMint

A free, private, all-in-one document toolkit that runs in the browser. No account, no uploads, no paywalls: every listed tool is genuinely implemented and tested.

## What is included

- **PDF:** merge, split, compress, rotate, delete pages, extract pages, protect (AES-256), unlock, sign, page numbers, watermark, PDF→Word, PDF→Images, Images→PDF, Word→PDF
- **Image:** compress (by quality or to a size in KB), resize, convert, HEIC→JPG, JPG→PNG, PNG→JPG, WebP convert, crop, rotate/flip
- **Document:** text extractor, page counter, text comparison, file format information
- **Productivity:** QR code, barcode, word counter, character counter, text case converter, JSON formatter, CSV viewer
- **Platform:** responsive light/dark UI, command-palette search, recent tools, PWA install + offline support, five languages (English, Urdu, Arabic, Spanish, French) with RTL for Urdu/Arabic

## Running locally

```bash
npm install
npm run dev
```

Production build and preview:

```bash
npm run build
npm run preview
```

## Verification

The repository contains a real end-to-end harness that drives Chrome with generated PDF, DOCX, image, CSV and JSON sample files and inspects downloaded output (page counts, ZIP entries, image dimensions, DOCX structure, checksums):

```bash
npm run build
npm run preview -- --port 4173
npm run test:e2e
npm run test:visual
```

Visual checks confirm zero horizontal overflow at 375 to 1440px in LTR and RTL.

## Working with a coding agent

Open the project in your agent and say: "Pull from main and follow the instructions in AGENTS.md." The agent updates the project and installs the [universal working rules](agents/universal.md) for you, next to the personal rules you already have. `npm run setup:agent -- --remove` takes them out again.

## Brand

The look, motion and words are fixed. Read [AGENTS.md](AGENTS.md) and the [brand folder](brand/README.md) before you change a page. `npm run check:brand` runs before every build and stops it when the code drifts; `npm run test:brand` proves that the check works.

The visual kit is [brand/brand-kit.html](brand/brand-kit.html). Both the site and the kit draw from `src/brand/sheets.ts`. After a change run `npm run build && npm run brand`, and `npm run icons` if the mark changed.

## Privacy model

All document processing happens in the browser tab. Files are read into memory, converted with JavaScript/Canvas/WebAssembly libraries and downloaded back to the device. FileMint operates no document upload endpoint and stores only the chosen theme, language and recently used tool slugs in `localStorage`. Passwords used for PDF protection/unlocking are never transmitted or stored.

## Honest limitations

- **Compress PDF** keeps text by default and reduces only the JPEG photos inside. Turning that off redraws each page as one picture, so text stops being selectable. It never returns a larger file.
- **Sign PDF** adds a picture of a signature, not a certificate-based digital signature.
- **PDF→Word** extracts selectable text page by page. It does not reconstruct original layout or images, and scanned PDFs need OCR, which is not included.
- **Word→PDF** renders DOCX through a browser print-style layout; very complex documents may shift slightly.
- **Unlock PDF** requires the correct password or authorized permission. FileMint cannot recover lost passwords.
- File size limits (30 to 100 MB) exist because processing uses device memory, not because of a paid tier.
