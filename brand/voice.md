# Words, search text and languages

## Voice

A calm person at a print shop who knows the machine. Short, exact, friendly.

- Short sentences, up to about 20 words. One idea in each.
- Common words. "Use", not "utilize". "Make smaller", not "optimize".
- Speak to the reader: "your file", "you get".
- Say what happens, then the limit. "Text stays selectable. Bookmarks are not carried over."
- Numbers beat adjectives. "Up to 100 MB", not "large files".
- An error says what happened and what to do next. It never blames the reader.
- Buttons are verbs: "Process file", "Download ZIP".

| Wrong | Right |
| --- | --- |
| Seamlessly compress your PDFs in seconds! | Type a limit such as 200 KB. You get the clearest version that fits. |
| Bank-level security you can trust | Your file never leaves this tab. |
| Oops! Something went wrong | This PDF is password-protected. Unlock it first. |
| Trusted by thousands | (leave it out) |

Not allowed: long dashes, exclamation marks, emoji, all caps, hype words, questions as headings only to sound friendly, "not just X, but Y".

## Search text for a tool

In `src/data/guides.ts`. Each line must be true for the tool as it works today.

| Field | Rule |
| --- | --- |
| `title` | Up to 62 characters. Starts with the words people type: "Compress PDF to 200 KB". No site name |
| `description` | Up to 162 characters. What it does, one detail, free, no upload |
| `answer` | Two or three sentences that answer "what is this" without the rest of the page |
| `steps` | Exactly three. Each starts with a verb. Use the words on the buttons |
| `note` | The most important limit, in plain words |
| `faqs` | Four real questions, as people ask them. The answer is in the first sentence |

- Do not repeat keywords. Do not write one page for each number or city.
- Do not copy text from another tool page with one word changed.
- When a tool changes, its guide and data sheet change in the same commit.
- `CONTENT_UPDATED` in `src/data/seo.ts` changes when the text of pages changes.
- The search engine sees the page from `scripts/prerender.ts`. Text that is only drawn by JavaScript is not enough.

## Languages

- English, Urdu, Arabic, Spanish, French. Change all five in the same commit.
- Translate the meaning. Keep it as short as the English, because it has to fit the same button.
- File formats, units and FileMint stay in Latin letters.
- Do not join parts of a sentence in code. Use one key with `{{count}}` or `{{name}}`.
- Then look at the page in Arabic. A long word or a turned number shows only there.
