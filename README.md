# Course notes workspace

Generic layout for exam-prep notes and mock exams from uploaded course materials.

| Path | Contents |
|---|---|
| `resource/` | Raw original materials |
| `extracted/` | Extracted, low-redundancy source pack |
| `generated/brief/` | Brief HTML notes |
| `generated/quick/` | Quick HTML notes |
| `generated/extended/` | Extended HTML notes |
| `generated/mock/` | Mock exam HTML |
| `shared/` | Shell, skeletons, KaTeX tools |
| `prompts/` | `extract.txt`, `note.txt`, `exam.txt` |

Fill the header fields in a prompt, then generate into the matching folder. Course-specific titles belong in generated content and prompt headers only — not in `shared/` tooling.
