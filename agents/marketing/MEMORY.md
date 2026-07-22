# Agent memory — Field & Track HoM

## 2026-07-22 — Notion migration

Lawrence requested moving marketing review off GitHub markdown files into Notion.

**Done:**

- Created [Marketing Pipeline](https://app.notion.com/p/3a52fc20d14f8191a74be58022319e55) under Field & Track in Notion
- Three databases: Outreach Drafts, Content Pipeline, Agency Partner Targets
- Migrated existing drafts from Slack / prior runs into Notion rows
- Updated repo role files to point to Notion as canonical review surface
- Deprecated `CONTENT_PIPELINE.md`, `OUTREACH_DRAFTS.md`, `AGENCY_PARTNER_TARGETS.md` as stubs

**Agent behaviour going forward:**

- Write new drafts to Notion, not markdown pipeline files
- Link to Notion in Slack daily reports; do not paste full copy
- Lawrence marks Sent / Approved / Published in Notion

## Standing process gaps

- Website / LinkedIn publish not automated (Web Publisher role not built)
- Branch continuity: merge marketing PRs to main promptly so runs pick up state
- HoM automation repo may differ from other Cursor agent repos in the same Slack channel — confirm scope before acting on steer meant for another project
