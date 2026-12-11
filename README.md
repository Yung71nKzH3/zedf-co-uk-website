# Fons (`fons.zedf.co.uk`)

The Open Source Build Studio extension site for [zedf.co.uk](https://www.zedf.co.uk).

- **Free Product Build:** We design and build your web app, site, or tool completely free — you get full ownership of the code and can self-host anytime.
- **Paid Managed Hosting & Upkeep:** For folks who don't want to touch servers, domains, or deployments, we handle hosting, SSL, monitoring, and updates for a simple monthly fee.

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

If `NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL` is left empty, the 4-step Project Intake Form automatically runs in **Local Preview Mode** and displays the captured JSON brief so you can test the full flow without a backend.

---

## Connect to Google Sheets in 60 Seconds

1. Create a new Google Sheet (e.g. **Fons Project Briefs**).
2. Open **Extensions → Apps Script**.
3. Delete any starter code and paste the entire contents of [`apps_script_webhook.gs`](./apps_script_webhook.gs).
4. Click **Deploy → New deployment**:
   - **Select type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, authorize the script when prompted, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
6. Paste that URL into `.env.local` (and your hosting provider's environment variables):
   ```env
   NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```
7. Restart `npm run dev` or redeploy. On the first submission, the script automatically creates bold frozen headers in Row 1 and appends each brief as a new row.

---

## Build & Typecheck

```bash
npx tsc --noEmit
npm run build
```

`next.config.ts` uses `output: 'export'`, producing a static site in `out/` ready for Cloudflare Pages, Vercel, Netlify, or any static host.
