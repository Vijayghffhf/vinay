# Vinay Garg — Creative Producer & Storyteller Portfolio

Interactive multi-suite portfolio (`Premiere Pro`, `After Effects`, `DaVinci Resolve`, `Custom`) with built-in automated message delivery to `vinaygarg2004@gmail.com`.

## Contact Channels Connected

- **Email:** `vinaygarg2004@gmail.com`
- **Instagram:** `@vg.vinay` (`https://www.instagram.com/vg.vinay/`)
- **LinkedIn:** `in/vinay-garg-` (`https://www.linkedin.com/in/vinay-garg-/`)

---

## Deploying to GitHub (`Vijayghffhf/vinayGarg`) + Static / Serverless Backend

Because macOS Xcode Command Line Tools (`git` / `gh`) are not installed on this machine, upload the folder directly via GitHub Web or install Git first, then connect one of the deployment options below:

### Option A: Upload to GitHub & Host on Vercel (Recommended — Dedicated Backend `/api/contact`)
1. Open `https://github.com/Vijayghffhf/vinayGarg` -> click **uploading an existing file** (or **Add file -> Upload files**) and drag all files and folders from this directory (`index.html`, `styles.css`, `script.js`, `vercel.json`, `netlify.toml`, `api/`, `netlify/`, `assets/`, `README.md`), then click **Commit changes**.
2. Go to [vercel.com](https://vercel.com), import `Vijayghffhf/vinayGarg`, and deploy (no build step needed).
3. In Vercel -> **Project Settings -> Environment Variables**, add **one** of:
   - `RESEND_API_KEY` (get a free key at [resend.com](https://resend.com)) — optional `RESEND_FROM_EMAIL` & `CONTACT_TO_EMAIL` (defaults to `vinaygarg2004@gmail.com`), **OR**
   - `WEB3FORMS_ACCESS_KEY` (free access key tied to `vinaygarg2004@gmail.com` at [web3forms.com](https://web3forms.com)).
4. Redeploy once. Every **Send to Vinay →** submission posts to `/api/contact` and arrives in `vinaygarg2004@gmail.com` automatically.

### Option B: Netlify (`/.netlify/functions/contact` mapped to `/api/contact`)
1. Import `Vijayghffhf/vinayGarg` into [netlify.com](https://netlify.com) (`netlify.toml` is preconfigured).
2. Add `RESEND_API_KEY` or `WEB3FORMS_ACCESS_KEY` in **Site configuration -> Environment variables**.

### Option C: GitHub Pages (Zero Backend Setup)
1. Upload the files to `Vijayghffhf/vinayGarg` and enable **Settings -> Pages -> Deploy from a branch (`main` / `root`)**.
2. Open the live site, submit one test message in **Send to Vinay**, and click the **one-time FormSubmit activation link** sent to `vinaygarg2004@gmail.com`. After activation, future messages from your live site arrive in `vinaygarg2004@gmail.com` automatically.
