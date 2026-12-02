# HIL — things only you can click

Tick them off in order. About 30 words per step. Tell Claude whenever a step hands back a value (config, UID).

## 1. [ ] Turn on GitHub Pages
Repo Settings → Pages → Build and deployment → Source: "GitHub Actions". After step 2 the workflow runs by itself (or Actions → Run workflow). The site appears at dovskyrick.github.io/i-amorim, in demo mode.

## 2. [ ] Create main from Claude's branch
The code is on claude/nifty-mccarthy-pa4kbf; main doesn't exist yet, and Pages deploys only from main. Code tab → branch menu → View all branches → New branch: name "main", source Claude's branch. That triggers the deploy.

## 3. [ ] Create the Firebase project
Firebase console → Add project → "i-amorim". Analytics is unnecessary. Keep it separate from nhecus and dovsky. Storage needs the Blaze plan; set a five-euro budget alert in Billing for peace of mind.

## 4. [ ] Register the web app
Project settings → General → Your apps → Web (</>). Name it "i-amorim-web", skip Firebase Hosting for now. Copy the firebaseConfig object and paste it to Claude; web configs are public by design.

## 5. [ ] Create Firestore and Storage
Build → Firestore Database → Create, production mode, region europe-west1. Then Build → Storage → Get started, same region. Storage holds photos only; films stay on YouTube or Vimeo, embedded by link.

## 6. [ ] Enable the admin login
Authentication → Sign-in method → Email/Password → Enable. Users → Add user with Inês's email and a strong password (or a temporary one; she can use "Set / forgot password"). Never write emails into this repo.

## 7. [ ] Send Claude the UID
Authentication → Users → copy the long User UID. Claude replaces REPLACE-WITH-ADMIN-UID in firestore.rules and storage.rules. Add your own UID too if you want to help edit. UIDs are safe publicly.

## 8. [ ] Publish the security rules
After Claude commits the UID, paste website/firestore.rules into Firestore → Rules → Publish, and website/storage.rules into Storage → Rules → Publish. Without this, saving from the back-office fails with permission-denied errors.

## 9. [ ] Authorize the login domain
Authentication → Settings → Authorized domains → Add domain: dovskyrick.github.io. Otherwise the back-office login fails with "unauthorized domain". Later, add her own domain too. Localhost is already listed, for local testing.

## 10. [ ] Smoke-test with Inês
Open dovskyrick.github.io/i-amorim/admin, sign in, fill About & contact, add one project: cover, YouTube link, text, photos. Reload the public site: it appears and the "demo content" badge disappears.

## 11. [ ] Later: Firebase Hosting and domain
When she's happy, move hosting to Firebase like nhecus (workflow + FIREBASE_SERVICE_ACCOUNT secret), buy her domain, set the BASE_PATH variable to "/" and add the domain to authorized domains.
