# HIL — her domain → Firebase Hosting

`herdomain.com` = the domain she bought. **You** = Firebase console. **She** = Namecheap.

## 1. You — add the domain in Firebase
Hosting → **Add custom domain** → `herdomain.com` → Continue. Firebase shows a few records (TXT + A). Send them to her.
Then add `www.herdomain.com` too, ticking **redirect to herdomain.com**; send its records as well.

## 2. She — paste them in Namecheap
Domain List → **Manage** → **Advanced DNS**:
- **Delete** the default parking records (CNAME `www` → parkingpage…, URL Redirect `@`).
- **Add** each Firebase record. *Host*: `@` for herdomain.com, `www` for www (never the full domain). *Value*: copy exactly. TTL: Automatic.

## 3. You — wait for "Connected"
Click **Verify** in Firebase. Usually minutes, sometimes hours; the HTTPS certificate can take up to 24 h. Meanwhile the old addresses keep working.

## 4. You — allow login on the new address
Authentication → Settings → **Authorized domains** → add `herdomain.com` and `www.herdomain.com`.

## 5. Tell Claude the domain
Claude updates README / links. Done: site at herdomain.com, back-office at herdomain.com/admin.
