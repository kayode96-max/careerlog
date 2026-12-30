# Prompts for an AI coding assistant
Run in order. Start every session with:
> Read README.md, docs/PROJECT.md and src/. Work only on the named stage. Follow the project rules. Add tests, run them, then report what changed, what is untested and what I must set up. Ask before adding services or changing the schema destructively.

1. **Foundation:** Verify the webhook and schema. Add migrations and tests showing duplicate updates are ignored.
2. **Capture:** Add a pg-boss worker. Extract {type,title,organisation,status,start_date,end_date,details,suggested_skills,missing} with Zod validation and one retry. Ask at most two questions. Add skill toggle buttons and file handling with size and type checks.
3. **Drafts:** Collect tone samples. Generate short, story and achievement versions without adding facts. Support edit and redo. Keep X within 280 weighted characters and add the intent link.
4. **LinkedIn:** Build one-time connect link, OAuth with state, encrypted tokens, approval step, publishing with correct text escaping, reconnect on expiry, no double posts.
5. **CV:** Generate DOCX and PDF from confirmed records. Import an old CV only after the user confirms entries.
6. **Web app:** Implement the Stitch designs in src/web against authenticated API routes. I will attach the exported screens.
7. **Release:** Add rate limits, /delete, data export, privacy page, Dockerfile, CI and a deployment guide.
