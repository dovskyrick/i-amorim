# HIL — Firebase Hosting (next to GitHub Pages)

Goal: the same site also lives at **i-amorim.web.app**, later on her own domain, while
dovskyrick.github.io/i-amorim keeps working. Both read the same Firestore and Storage, so content
edited in either back-office shows on both. Claude already wrote `.github/workflows/firebase-hosting.yml`.

## 1. [ ] Turn on Hosting
Firebase console → i-amorim project → Build → Hosting → Get started. Click through the wizard and skip its commands; steps 2–4 below do it from your WSL terminal instead, with no service-account clicking.

## 2. [ ] Clone the repo in WSL
In your WSL terminal (already logged in to Firebase), clone the repo and install. Check the login is the Google account that owns the i-amorim project.

```bash
git clone https://github.com/dovskyrick/i-amorim.git && cd i-amorim/website && npm ci
```

```bash
npx firebase-tools login:list
```

## 3. [ ] One command creates the deploy secret
Run this inside `website/`. It opens a GitHub login, creates the service account, and saves the secret FIREBASE_SERVICE_ACCOUNT_I_AMORIM in the repo. No JSON file ever touches your disk.

```bash
npx firebase-tools init hosting:github --project i-amorim
```

Answers: repo `dovskyrick/i-amorim` · build script before deploy: **No** · auto-deploy on merge: **No**.
It may still write workflow files; Claude's workflow already exists, so throw them away:

```bash
git status --short && git checkout -- . && git clean -fd ../.github
```

## 4. [ ] First deploy
Actions → "Deploy to Firebase Hosting" → Run workflow. Or straight from WSL, inside `website/`, as below. Then open i-amorim.web.app and its /admin. GitHub Pages stays untouched.

```bash
npm run build && npx firebase-tools deploy --only hosting --project i-amorim
```

**Bonus:** rules no longer need copy-pasting into the console. After Claude changes them:

```bash
git pull && npx firebase-tools deploy --only firestore:rules,storage --project i-amorim
```

## 5. [ ] Check the login domains
Authentication → Settings → Authorized domains should list i-amorim.web.app and i-amorim.firebaseapp.com (Firebase adds them itself) plus dovskyrick.github.io. Firestore and Storage need no changes: their rules don't care which site asks.

## 6. [ ] Test both sites
Sign in at i-amorim.web.app/admin, change one small thing, save. Reload both sites: the change shows on each. Same database, same photos, so Inês never sees her website down during the move.

## 7. [ ] Later: buy and connect her domain
Buy the domain (e.g. Namecheap). Firebase → Hosting → Add custom domain, plus the www version redirecting to it. Copy Firebase's TXT and A records into the registrar's DNS. HTTPS can take a few hours.

## 8. [ ] Authorize the new domain
Authentication → Settings → Authorized domains → add her domain and its www version. Otherwise the back-office login on the new address fails with "unauthorized domain". The other addresses keep working meanwhile.

## 9. [ ] Finally: switch off GitHub Pages (optional)
Once her domain works and she uses it, ask Claude to delete the Pages workflow and update links. Then repo Settings → Pages → Unpublish. You can also keep both forever; it costs nothing.
