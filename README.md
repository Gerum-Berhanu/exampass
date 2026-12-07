# Course notes workspace

Generic layout for exam-prep notes and mock exams from uploaded course materials.

| Path | Contents |
|---|---|
| `resource/` | Raw original materials |
| `extracted/` | Extracted, low-redundancy source pack |
| `generated/brief/` | Brief HTML notes |
| `generated/quick/` | Quick HTML notes |
| `generated/extended/` | Extended HTML notes |
| `generated/ultra/` | Ultra combined notes (`notes.html`) |
| `generated/mini-ultra/` | Mini-Ultra combined notes (`notes.html`) |
| `generated/mock/` | Mock exam HTML |
| `shared/` | Shell, skeletons, KaTeX tools |
| `prompts/` | `context.txt` (course settings), `extract.txt`, `note.txt`, `exam.txt` |

Fill `prompts/context.txt` (course, mode, chapters, question types, exam size, primary source). Mode is `extended`, `brief`, `quick`, `ultra`, or `mini-ultra`. Ultra and Mini-Ultra intentionally omit less-common detail so common items stick. Keep `extract.txt`, `note.txt`, and `exam.txt` course-agnostic — they read context. Course-specific titles belong in generated content and `context.txt` only — not in `shared/` tooling.
