# ZEDF (`zedf.co.uk`)

Personal website, digital garden, and interactive experiments by **w1ll0w**.

## Stack

- **Framework:** Next.js App Router compiled & deployed via [Vinext](https://github.com/cloudflare/vinext) on **Cloudflare Workers**
- **Database & Realtime:** Cloudflare **D1** (`gaben_global_stats`, `calc67`, `woody-tinny`) & **Durable Objects** (`RoomDurableObject` WebSockets)
- **Styling & 3D:** Tailwind CSS v4, Motion, Three.js / React Three Fiber, Leaflet

## Notable Pages

- `/` — Personal dashboard & digital garden
- `/gaben` — Gaben.tv Reborn (miracle loop, live global praise hours, wallet sacrifices & yacht fleet tracker, GPU canvas discount rain)
- `/calc67`, `/woody-tinny`, `/play`, `/uni`, `/showcase`, `/directory`, `/quotes`

## Local Development

```bash
npm install
npm run dev:vinext
```

### Build & Deploy

```bash
npm run build:vinext
npm run deploy:vinext
```

---

*Built and maintained with **Google Gemini** (Antigravity).*
