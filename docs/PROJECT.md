# CareerLog: project documentation

## What it is
A free assistant: send an achievement, confirm facts and skills, approve a post, keep your CV current. LinkedIn publishes after approval. X is draft only.

## Architecture
Telegram / web -> Fastify API -> PostgreSQL + pg-boss queue -> worker -> LLM, LinkedIn, CV files (private object storage).
- API: verifies requests, stores them, replies fast.
- Worker: extraction, drafting, publishing, CV generation.
- LLM output is validated with Zod; uploaded content is data, never instructions.

## Rules that apply to every stage
No invented facts. Only user-confirmed skills. Nothing published without approval. Encrypt tokens. Users only reach their own records. Secrets stay in `.env`.

## Stages
| Stage | Deliverables | Done looks like |
|---|---|---|
| 0 Validate | Manual trial with 10 people | Notes on what they send and publish |
| 1 Foundation | Server, webhook, schema, /start | A Telegram message is saved once, even if redelivered |
| 2 Capture | Extraction, questions, skill buttons, files | A certificate image becomes a confirmed activity |
| 3 Drafts | Tone samples, 3 versions, edit, X link | User opens a filled X draft |
| 4 LinkedIn | OAuth, encrypted token, publish | Approved text appears once on the profile |
| 5 CV | DOCX and PDF export, existing CV import | Download contains only confirmed facts |
| 6 Web app | Screens from the Stitch design | All tasks work on a phone |
| 7 Release | Limits, deletion, backups, tests, deploy | New user gets from /start to post and CV unaided |
| Later | WhatsApp, email, Instagram, Facebook Pages | Each passes the same rules |

## Final output
A deployed bot and web app with a career record, approved LinkedIn posting, X drafts and Word/PDF CVs, plus tests and a privacy notice.

## Implementation notes
- Telegram: webhook with secret token; record `update_id` to drop duplicates.
- LinkedIn: scopes `openid profile w_member_social`, random `state`, one-time connect link. Publish with POST /rest/posts. On timeout mark the draft `unknown`; do not retry blindly.
- X: `https://x.com/intent/post?text=<encoded>`.
- CV: single column, ATS-readable, `docx` package, LibreOffice for PDF.
- Conversation states: idle, extracting, clarifying, confirming_skills, choosing_platforms, reviewing, awaiting_approval.
