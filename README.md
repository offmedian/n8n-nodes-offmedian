# n8n-nodes-offmedian

Official n8n community node for the **[OffMedian](https://offmedian.com)** bilingual X (Twitter) outlier radar, macro trend analytics, creator directory, daily signal digest, AI perks, opportunities, and AI works API.

## Installation

### In n8n (Community Nodes)

1. Open **Settings → Community Nodes** in your n8n instance.
2. Select **Install a community node**.
3. Enter `n8n-nodes-offmedian` and confirm installation.

### Local Development

```bash
npm install
npm run build
```

## Credentials

Create an **OffMedian API** (`offmedianApi`) credential:

1. Sign in at [offmedian.com/agent](https://offmedian.com/agent) and generate a personal API key (`om_live_...`).
2. Paste the key into **API Key** and keep **Base URL** set to `https://offmedian.com` (default).
3. Click **Test** — n8n verifies the credential with `GET /api/v1/daily` using `Authorization: Bearer <apiKey>`.

## Supported Resources & Operations

- **Hot Post → Get Many** (`GET /api/v1/hot-posts`): Curated high-outlier X posts and self-reply threads with `window`, `domain`, `subDomain`, `sort`, `archetype`, `play`, `lang`, `topic`, `product`, `threadsOnly`, `q`, `following`, `limit`, and `cursor`.
- **Topics & Trends → Get Topics & Trends** (`GET /api/v1/topics`): Rising & AI-synthesized topic clusters, domain/sub-sector/product mindshare, EN-to-ZH signal lag, and format benchmarks.
- **Creator → Search Creators** (`GET /api/v1/creators`): Search and rank tracked public X creators with 9-dimensional tags, `tier`, `entityKind`, `lens`, `hasProducts`, follower/views bounds, and `hasContact`.
- **Creator → Get Creator Profile** (`GET /api/v1/creators/{handle}`): Full creator profile, 9-dimensional tags, EarlyLore portfolio, AI dossier, and top hits.
- **Creator → Match Creators** (`POST /api/v1/creators/match`): Match tracked creators from a natural-language brief or `mentionedHost` with optional filter overrides.
- **Daily Digest → Get Daily Digest** (`GET /api/v1/daily`): Compiled daily bilingual signal digest issue by UTC date (`YYYY-MM-DD`) or latest.
- **Perk → List Perks** (`GET /api/v1/perks`): Curated and X-extracted AI & developer perks (`category`, `origin`, `campaign`, `sort`, `hasPromo`, `showExpired`, `q`, `perk`, `limit`, `cursor`, `includeSourcePost`).
- **Opportunity → List Opportunities** (`GET /api/v1/opportunities`): X-sourced hiring, launch, and grant/funding opportunities (`kind`, `domain`, `subDomain`, `region`, `remoteOnly`, `hasCompensation`, `showExpired`, `q`, `limit`, `cursor`).
- **AI Work → List AI Works** (`GET /api/v1/works`): AI-generated games, images, and videos shared by X creators (`kind`, `sort`, `lang`, `role`, `tool`, `q`, `author`, `prompt`, `playable`, `ref`, `page`, `limit`).

## Ready-to-Import Workflow Templates

Import any workflow JSON from [`workflows/`](workflows/) directly in n8n (**Workflows → Import from File**):

- [`workflows/daily-x-outlier-digest.json`](workflows/daily-x-outlier-digest.json) — Daily 9AM schedule fetching the compiled OffMedian Daily Digest and top 24h outlier posts, formatted for Slack, Telegram, or email delivery.
- [`workflows/en-to-zh-signal-lag-radar.json`](workflows/en-to-zh-signal-lag-radar.json) — 6-hourly radar querying `GET /api/v1/topics` to surface English-to-Chinese signal lag topics.

## Resources

- **OffMedian Platform:** https://offmedian.com
- **Agent & API Hub:** https://offmedian.com/agent
- **OpenAPI Spec:** https://offmedian.com/openapi.json
- **Hosted MCP Server:** https://offmedian.com/mcp
- **Public Docs Repo:** https://github.com/offmedian/docs

## License

[MIT](LICENSE)
