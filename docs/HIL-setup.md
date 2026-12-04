# HIL — setup (GitHub Pages + Firebase)

Tick them off in order. About 30 words per step. Tell Claude whenever a step hands back a value (config, UID).

## 1. [x] Turn on GitHub Pages
Repo Settings → Pages → Build and deployment → Source: "GitHub Actions". After step 2 the workflow runs by itself (or Actions → Run workflow). The site appears at dovskyrick.github.io/i-amorim, in demo mode.

## 2. [x] Create main (done) — optional: make main the deploy branch
Pages deploys only from the default branch (now Claude's branch, which works). To use main: Settings → General → Default branch → main, then Settings → Environments → github-pages → add main.

## 3. [x] Create the Firebase project
Firebase console → Add project → "i-amorim". Analytics is unnecessary. Keep it separate from nhecus and dovsky. Storage needs the Blaze plan; set a five-euro budget alert in Billing for peace of mind.

## 4. [x] Register the web app
Project settings → General → Your apps → Web (</>). Name it "i-amorim-web", skip Firebase Hosting for now. Copy the firebaseConfig object and paste it to Claude; web configs are public by design.

## 5. [x] Create Firestore and Storage
Build → Firestore Database → Create, production mode, region europe-west1. Then Build → Storage → Get started, same region. Storage holds photos only; films stay on YouTube or Vimeo, embedded by link.

## 6. [x] Enable the admin login
Authentication → Sign-in method → Email/Password → Enable. Users → Add user with Inês's email and a strong password (or a temporary one; she can use "Set / forgot password"). Never write emails into this repo.

## 7. [x] Send Claude the UID
Authentication → Users → copy the long User UID. Claude replaces REPLACE-WITH-ADMIN-UID in firestore.rules and storage.rules. Add your own UID too if you want to help edit. UIDs are safe publicly.

## 8. [x] Publish the security rules
After Claude commits the UID, paste website/firestore.rules into Firestore → Rules → Publish, and website/storage.rules into Storage → Rules → Publish. Without this, saving from the back-office fails with permission-denied errors.

## 9. [x] Authorize the login domain
Authentication → Settings → Authorized domains → Add domain: dovskyrick.github.io. Otherwise the back-office login fails with "unauthorized domain". Later, add her own domain too. Localhost is already listed, for local testing.

## 10. [x] Smoke-test with Inês
Open dovskyrick.github.io/i-amorim/admin, sign in, fill About & contact, add one project: cover, YouTube link, text, photos. Reload the public site: it appears and the "demo content" badge disappears.

## 11. [ ] Firebase Hosting and her domain
Next: follow docs/HIL-firebase-hosting.md. The site also goes live at i-amorim.web.app, next to GitHub Pages, both showing the same content. Later her own domain points there.

---
**Status:** steps 1–10 done — the GitHub Pages site and back-office work. Only step 11 remains.
