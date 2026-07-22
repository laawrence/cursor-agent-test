# Field & Track marketing — Notion workspace

**Canonical review surface for humans.** Draft copy, approval status, outreach tracking, and agency targets all live in Notion. Do not maintain parallel markdown copies of draft content in this repo.

## Hub

[Marketing Pipeline](https://app.notion.com/p/3a52fc20d14f8191a74be58022319e55) — under **Field & Track** in Notion.

Also linked from [Field & Track - Context](https://app.notion.com/p/39b2fc20d14f80c197feecb550ea13f8).

## Databases

| Database | URL | Use for |
|----------|-----|---------|
| **Outreach Drafts** | https://app.notion.com/p/b138bc5338e54f1a867957ac90cf4b60 | Agency outreach messages. Lawrence marks **Sent** and updates **Status** when dispatched. |
| **Content Pipeline** | https://app.notion.com/p/e4bdb89ae4564a3b9eed1695c096353e | Case studies, LinkedIn posts, blog drafts. Full copy on each page; **Status** tracks approval and publish state. |
| **Agency Partner Targets** | https://app.notion.com/p/827a05ee8ee34f0a9df4cac0b93fb6b9 | Researched partner list with tiers, pitch angles, and contact status. |

## Agent rules

1. **Read before drafting** — query or fetch the relevant Notion database before creating new outreach or content rows. Avoid duplicates.
2. **Write drafts to Notion** — new outreach messages, case studies, and LinkedIn posts go into the appropriate database with full copy in the page body.
3. **Update status in Notion** — when Lawrence approves, kills, or publishes something, reflect that in the database (or ask him to, if the change came via Slack).
4. **Slack updates link to Notion** — daily HoM reports should link to the hub or specific rows, not paste full draft copy into Slack.
5. **This repo holds role instructions and strategy** — not the operational pipeline. See `ROLE.md` and `GROWTH_STRATEGY.md`.

## Notion MCP

When running in an environment with Notion MCP access, use:

- `notion-fetch` on database URLs to read schema and rows
- `notion-create-pages` to add new outreach or content rows
- `notion-update-page` to update status, notes, or copy
- `notion-query-database-view` or `notion-query-data-sources` to list items awaiting approval
