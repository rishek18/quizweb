# Lens of Patterns — Quiz App
## Vercel Deployment Guide

### Project Structure
```
lop-quiz/
├── vercel.json          ← routing config
├── package.json         ← dependencies
├── api/
│   ├── submit.js        ← POST /api/submit  (saves submission)
│   └── results.js       ← POST /api/results (admin: fetch all)
└── public/
    ├── index.html       ← candidate quiz page
    └── admin.html       ← admin scoreboard (PIN protected)
```

---

### Step 1 — Push to GitHub
1. Create a new GitHub repo (e.g. `lop-quiz`)
2. Upload all files keeping the folder structure above
3. Commit & push

---

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Framework Preset: **Other**
3. Root Directory: leave blank (uses root)
4. Click **Deploy**

---

### Step 3 — Add Vercel KV (database)
1. In your Vercel project dashboard → **Storage** tab
2. Click **Create Database** → choose **KV (Redis)**
3. Name it anything (e.g. `lop-quiz-kv`) → Create
4. Click **Connect to Project** → select your quiz project
5. Vercel automatically adds the KV environment variables — no manual copy needed ✅

---

### Step 4 — Set your Admin PIN
1. In Vercel project → **Settings** → **Environment Variables**
2. Add a new variable:
   - **Name:** `ADMIN_PIN`
   - **Value:** your chosen PIN (e.g. `fest2025`)
   - **Environment:** Production, Preview, Development
3. Click Save
4. Go to **Deployments** → click the 3-dot menu on latest → **Redeploy**

---

### Step 5 — Done! Share the links
- **Quiz link for candidates:** `https://your-project.vercel.app/`
- **Admin panel for team:**    `https://your-project.vercel.app/admin.html`

---

### Admin Panel Features
- PIN-protected (set via `ADMIN_PIN` env var)
- Summary stats: total entries, average score, top score, pass count
- Full ranked leaderboard with timestamps
- Click "View Details" on any candidate to see every question's answer
- Export all results as CSV

---

### Changing the Admin PIN later
Just update the `ADMIN_PIN` environment variable in Vercel Settings → Redeploy.
No code changes needed.
