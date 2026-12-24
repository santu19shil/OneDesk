# OneDesk Deployment Guide - Vercel

## Option 1: Vercel Dashboard (Recommended - No CLI Required)

### Step 1: Prepare Your GitHub Repository
Make sure your code is pushed to GitHub:
```bash
git remote add origin https://github.com/santu19shil/OneDesk.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Vercel
1. Go to https://vercel.com and sign in (or create a free account)
2. Click "Add New Project" → "Import Git Repository"
3. Select your `santu19shil/OneDesk` repository

### Step 3: Vercel Configuration
The auto-detected settings should be correct:
- **Framework Preset:** Next.js (auto-detected)
- **Root Directory:** `/` (default, correct)
- **Build Command:** `npm run build` (auto-detected)
- **Output Directory:** Leave blank (Vercel handles App Router automatically)

### Step 4: Environment Variables (Not Needed)
OneDesk is 100% browser-based with no API keys or external services, so no environment variables are required.

### Step 5: Deploy
Click "Deploy". Vercel will:
- Install dependencies (`npm install`)
- Build the project (`npm run build`)
- Deploy the site globally

### Step 6: Verify Deployment
Once deployed, Vercel provides a URL like `onedesk.vercel.app`. Visit it to confirm everything works.

### Step 7: Enable HTTPS
Vercel provides free HTTPS certificates automatically. Your site will be available at `https://onedesk.vercel.app`.

---

## Option 2: Vercel CLI Deployment

### Install Vercel CLI
```bash
npm install -g vercel
```

### Login
```bash
vercel login
```

### Deploy
```bash
vercel
# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Your account name
# - Link to existing project? No
# - What is your project's name? onedesk
# - In which directory is your code? ./ (current directory)
# - Want to override settings? No
```

### Deploy as Production
```bash
vercel --prod
```

---

## Vercel Configuration Notes

### Why This Works on Vercel

Your Next.js 16 + App Router project is Vercel-compatible because:

1. **App Router Mode:** Vercel fully supports the Next.js App Router (`/app` directory). No `pages/` directory needed.

2. **No Custom Server:** OneDesk doesn't use a custom server or API routes, so Vercel's serverless function model works fine.

3. **Static-Friendly:** All tools are client-side (PDF processing, image manipulation, calculators, QR generation). No server-side dependencies.

4. **No API Routes:** No `next/` API routes to configure.

5. **No Environment Variables:** No secrets, API keys, or config env vars needed.

### Build Output
Vercel will produce a serverless function-based deployment. The `.next/standalone` directory created by `next build` contains the necessary files.

### Potential Issues & Fixes

**Issue: "Invalid next.config.js options" warning**
- Already fixed: Removed `experimental.appDir` and `swcMinify` from next.config.js
- Current config is minimal and Vercel-compatible

**Issue: Image optimization**
- Vercel's default Next.js image handler may try to process images
- Since OneDesk doesn't use `<Image>` components with external domains, this is fine
- If you see warnings, add `images: { domains: [] }` to next.config.js

**Issue: File size limits**
- Vercel Hobby plan: 1GB bandwidth, 100GB traffic/month
- OneDesk is lightweight (PDF processing client-side, no large uploads)
- Well within free tier limits

**Issue: Cold starts**
- Vercel serverless functions have cold start latency (typically 100-500ms)
- Since OneDesk loads all tools upfront, the initial page load may be 2-5 seconds
- Subsequent tool navigations are faster (incremental regeneration)

---

## Recommended Vercel Settings

After deploying, you may want to configure:

1. **Domain:** Add a custom domain (e.g., `onedesk.example.com`) in Vercel → Domain Settings

2. **Preview Reviews:** Enable so pull requests get temporary URLs for testing

3. **Analytics:** Turn on Vercel Analytics (privacy-friendly, no cookies for non-logged-in users)

4. **Function Timeout:** Keep default (max 10 seconds). OneDesk doesn't have long-running functions.

5. **Redirects:** If you want `/` to redirect elsewhere, add to `vercel.json`:

```json
{
  "redirects": [
    { "source": "/", "destination": "/", "permanent": true }
  ]
}
```

---

## Post-Deployment Verification

After deployment, verify:

1. ✅ Homepage loads at `https://onedesk.vercel.app`
2. ✅ Navigation works (all section links)
3. ✅ PDF Tools page accessible
4. ✅ Photo & Signature page accessible
5. ✅ Calculators functional
6. ✅ No console errors in browser DevTools
7. ✅ Mobile responsive (toggle device toolbar)
8. ✅ Privacy policy page accessible
9. ✅ About page accessible

---

## Free Tier Limits (Vercel Hobby Plan)

| Resource | Limit | OneDesk Usage |
|----------|-------|---------------|
| Bandwidth | 100GB/month | Negligible (static HTML/CSS/JS) |
| Build Minutes | 1000/minute | Single build on deploy |
| Storage | 1GB | .next/standalone folder |
| Concurrent Deployments | 5 | One at a time |
| Custom Domains | Unlimited | Add as needed |

**OneDesk is well within free tier limits.** The entire platform is static HTML/JS with client-side processing only.

---

## Quick Deploy Checklist

- [ ] Code pushed to GitHub (main branch)
- [ ] Vercel account created/linked
- [ ] Repository imported to Vercel
- [ ] Build command: `npm run build`
- [ ] Output: Automatic (App Router)
- [ ] No environment variables needed
- [ ] Deploy button clicked
- [ ] HTTPS confirmed (automatic)
- [ ] Custom domain (optional, later)

---

## Alternative: Netlify Deployment

If Vercel has issues, OneDesk also works on Netlify:

1. Connect GitHub repo to Netlify
2. Build command: `npm run build`
3. Publish directory: `.next/standalone`
4. Same privacy guarantees apply

Netlify typically has slightly different UI but similar capabilities. The Next.js App Router support is excellent on both platforms.

---

## OneDesk's Vercel Advantages

1. **No API Keys:** Zero external services - easiest deployment possible
2. **No Database:** No Persistent storage to configure
3. **No Auth:** No user management to set up
4. **Client-Side Only:** All processing in browser - Vercel just serves static assets
5. **Privacy by Design:** No data flows through the server - Vercel sees only HTTP requests for HTML/JS/CSS

---

**Ready to deploy?** Go to https://vercel.com, import your GitHub repository `santu19shil/OneDesk`, and click deploy. The site should be live in 1-2 minutes.

Need help with specific Vercel step? Ask and I can provide detailed guidance for that step.