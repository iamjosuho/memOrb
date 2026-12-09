---
name: m365-meeting-note
description: "Retrieve a Microsoft Teams meeting transcript through the user's connected M365 connector, turn it into an evidence-based meeting bundle, and assess its implications for the user. Use for Teams meeting notes, transcripts, meeting summaries, or requests to review a meeting. 觸發詞：會議記錄、Teams 逐字稿、會議摘要、讀取會議、整理會議、周會。Prerequisites: memorb gateway and memorb-conventions for vault writes."
---

# M365 Meeting Note

Turn a selected Teams meeting into a concise, traceable decision record and an assessment useful to the user. This skill owns the meeting bundle and, when warranted, a short work-log pointer. It never updates Daily Notes, people pages, or long-term memory as a side effect.

## Before Starting

1. Read `memorb/SKILL.md`, then `memorb-conventions/SKILL.md` before any vault write.
2. Resolve the active work context and consult an existing relevant glossary when available. When a meeting spans more than one organization or product context, consult each relevant glossary; local terminology overrides a general glossary when they conflict.
3. Use the glossary to correct ASR terms and disambiguate internal names, acronyms, systems, and ownership. Pass only the entries relevant to the selected meeting to the extraction subagent. A glossary informs interpretation; the transcript remains the evidence for what was said or decided.
4. Identify the meeting by its title and date. If the user asks for the latest matching meeting, show the candidate meetings and obtain confirmation before reading one.
5. Treat focus as an optional input. A user may supply topics, names, or questions; without them, review the whole meeting for decisions, commitments, risks, and implications for the user.
6. Use the connected M365/Teams connector as the source of record. If it is unavailable, unauthorized, or has no transcript, say which condition occurred and ask the user to reconnect it or provide the transcript. Do not create an empty meeting note or use another source without permission.

## Cost-Conscious Transcript Processing

For every non-trivial transcript, assign a low-cost subagent when the environment permits model selection. Its only job is extraction, not judgement.

Give the subagent the selected transcript and focus instructions. Require a compact evidence packet containing:

- the relevant excerpts with timestamps, speaker labels as supplied, and section or line references;
- candidate decisions, owners, commitments, risks, and unresolved questions;
- relevant references to the user, selected focus topics, or whole-meeting signals;
- ASR errors, ambiguous speaker attribution, and confidence concerns.

The primary agent reviews the packet against the transcript as needed, resolves conflicts, and owns all interpretation, recommendations, and writing. Do not delegate the final assessment or silently treat the extractor's conclusions as facts.

## Evidence and Attribution

Use these labels wherever the distinction matters:

- **Stated**: directly supported by the transcript; include a timestamp or section reference.
- **Inferred (?)**: a reasonable interpretation from context, explicitly framed as an inference.
- **Needs confirmation (?)**: attribution, wording, ownership, or a decision remains unclear.

Meeting-room recordings may attribute several people to one microphone. Never convert that into a named claim. Preserve the connector's speaker label, identify the uncertainty, and use `Needs confirmation (?)` instead of guessing.

## Write the Meeting Bundle

Resolve the destination from the active work context and existing local conventions before writing. Keep all written files inside `memorbs/`. Use a dated meeting bundle with a main note and, only when authorized, a transcript attachment. If no suitable destination is clear, ask the user before writing.

Use the connector transcript as `逐字稿.md` when the user has authorised it to be retained. Otherwise, keep source references and only the evidence necessary for the note. For a different organisation or Island, resolve an existing appropriate location; if none is clear, ask before writing.

Write the analysis in Traditional Chinese. Include only the sections that have evidence, in this order:

1. **會議資訊** — title, date/time, source, selected focus, and transcript limitations.
2. **摘要與關鍵訊號** — the few facts that change the user's understanding or next move.
3. **焦點段落／全場分析** — organise by user-provided focus, or by the meaningful meeting themes. Attach evidence labels and references.
4. **決議、未決與行動項目** — owner, due date when stated, and certainty. Do not invent owners or deadlines.
5. **the user 的影響與建議** — assess positioning, stakeholder implications, decision quality, risks, and the most useful next move. Clearly separate advice from meeting facts.
6. **ASR／歸因待確認** — only when errors or attribution uncertainty could change the conclusion.
7. **相關連結** — transcript, prior meeting records, and existing vault pages actually used.

## Work-Log Pointer

Do not write a Daily Note. Only update the work log when the meeting contains at least one material action, decision, blocker, or risk for the user.

If an existing work-log convention applies, append a compact section to the meeting date's work log. Resolve the destination from the active context; do not invent an organization-specific path. If none exists, omit the pointer unless the user requests one.

The entry contains one link to the meeting bundle and no more than three bullets for actions or risks. It must point to the full analysis rather than duplicate it. If the user requests a new work log, follow applicable local conventions and `memorb-conventions`.

## Red Flags

| Excuse                                                | Reality                                                                                                                    |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| "The title is close enough."                          | A similarly named meeting can have a different audience or purpose. Confirm the candidate when selection is not exact.     |
| "The transcript named the speaker."                   | A shared microphone and ASR can make speaker attribution unreliable. Use `(?)` rather than assigning a claim.              |
| "The glossary confirms the meeting decision."         | The glossary disambiguates terminology; only the meeting source supports what was said, decided, or assigned.              |
| "The extraction agent found it, so it is a decision." | Extraction is evidence gathering. The primary agent must verify whether a statement is a decision, proposal, or inference. |
| "The work log is useful as a second full note."       | It is a navigation and action surface. Keep it to the bundle link and at most three material bullets.                      |
| "The connector failed, so write a placeholder."       | Report the access problem and stop. A placeholder is indistinguishable from a completed meeting record.                    |
