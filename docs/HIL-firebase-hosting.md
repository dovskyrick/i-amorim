# HIL — Firebase Hosting (next to GitHub Pages)

Goal: the same site also lives at **i-amorim.web.app**, later on her own domain, while
dovskyrick.github.io/i-amorim keeps working. Both read the same Firestore and Storage, so content
edited in either back-office shows on both. Claude already wrote `.github/workflows/firebase-hosting.yml`.

## 1. [ ] Turn on Hosting
Firebase console → i-amorim project → Build → Hosting → Get started. Click through the wizard, but skip the "firebase init" and "firebase deploy" commands: the GitHub workflow does the deploying for you.

## 2. [ ] Let GitHub deploy (service-account secret)
Google Cloud console, project i-amorim → IAM & Admin → Service accounts → Create. Roles: Firebase Hosting Admin, API Keys Viewer, Cloud Run Viewer. Then Keys → Add key → JSON, downloaded to your computer.

## 3. [ ] Save the secret in GitHub
i-amorim repo → Settings → Secrets and variables → Actions → Secrets → New: name FIREBASE_SERVICE_ACCOUNT_I_AMORIM, paste the whole JSON. Then delete the JSON file. Never send it to Claude, never commit it.

## 4. [ ] First deploy
Actions → "Deploy to Firebase Hosting" → Run workflow, on the default branch. When green, open i-amorim.web.app and i-amorim.web.app/admin. GitHub Pages is untouched; every future push updates both sites together.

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
