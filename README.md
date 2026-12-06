# PocketPro — audio series platform (cloud content)

Creator upload karta hai, listener sunta hai. Kuch episodes free, baaki coins se unlock.
Audio files **object storage (Cloudflare R2 / AWS S3 / B2)** me jaati hain, app sirf URL stream karta hai.

## 1. Chalane ka tarika (2 minute)

```bash
npm install
cp .env.example .env      # optional: S3 keys daalne ke liye
npm start                 # http://localhost:8080
```

Bina kisi key ke ye **local mode** me chalta hai — files `./data/media` me jaati hain, DB `./data/db.json`.
Demo catalogue pehli baar chalane par khud ban jaata hai.

## 2. Cloud storage (R2) se jodna

1. Cloudflare dashboard → R2 → bucket banao (jaise `pocketpro-audio`).
2. R2 → *Manage API Tokens* → Object Read & Write token banao.
3. `.env` me daalo:

```
S3_BUCKET=pocketpro-audio
S3_REGION=auto
S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
```

Restart karo. Ab upload flow badal jaata hai:
browser ko server se **presigned PUT URL** milta hai aur file seedha browser → R2 jaati hai
(server se hoke nahi, isliye 200 MB file bhi server par load nahi daalti).
Sunne ke waqt `/media/:id` 302 karke ek **presigned GET URL** par bhej deta hai — bucket private rehta hai.

AWS S3 ke liye `S3_ENDPOINT` khali chhodo aur `S3_REGION` (jaise `ap-south-1`) daalo.

## 3. Hosting

Koi bhi Node host chalega — Render, Railway, Fly.io, EC2, VPS:

- Build: `npm install`
- Start: `npm start`
- Env: `.env` wale saare variables + `DATA_DIR` ko persistent disk par set karo (Render disk / Railway volume),
  warna redeploy par JSON DB udd jayegi.

Production me DB ko Postgres par shift karo — `schema.sql` me ready tables hain, `lib/store.js` ka interface
chhota hai (`get/save/id`), usko `pg` se replace karna kaafi hai.

## 4. API

| Method | Path | Kaam |
|---|---|---|
| POST | `/api/auth/login` | `{name}` → `{token}` (naam se login, demo auth) |
| GET | `/api/bootstrap` | user + saari series + episodes (`unlocked` flag ke saath) |
| POST | `/api/series` | nayi series (auth) |
| POST | `/api/episodes` | episode draft + `upload` (presigned URL ya local PUT target) |
| PUT | `/api/episodes/:id/file` | local mode upload |
| POST | `/api/episodes/:id/publish` | draft → published |
| DELETE | `/api/episodes/:id` | episode delete (sirf owner) |
| POST | `/api/unlock` | `{episodeId, method:"coins"|"token"}` |
| POST | `/api/coins` | `{packId}` demo top-up |
| POST | `/api/play/:id` | play count |
| GET | `/media/:id` | audio stream (Range support) / S3 redirect |
| GET | `/api/health` | storage mode + counts |

## 5. Abhi kya nahi hai

- Payment gateway nahi (coins demo top-up se aate hain) — Razorpay add karna ho to `POST /api/coins` me
  order create + webhook verify lagana hoga, baaki flow ready hai.
- Auth demo hai: naam se login, token server par. OTP/Google login add karna ho to `users` table me phone/email.
- Audio transcoding nahi — jo file upload hoti hai wahi stream hoti hai (mp3/m4a recommended).
- Moderation, DMCA, payout system nahi — public launch se pehle chahiye.
