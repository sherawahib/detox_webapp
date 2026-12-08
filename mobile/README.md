# Health Challenge Test Mobile App

Professional React Native (Expo) patient app — connected to the same backend and doctor portal as the web app.

## Features

| Screen | Description |
|--------|-------------|
| **Introduction** | Onboarding slides |
| **Sign up / Login** | Patient accounts (JWT auth) |
| **Forgot password** | Email reset code via SMTP |
| **Dashboard** | Quick actions, latest score, upcoming sessions |
| **Detox Challenge** | Full 63-question flow with category intros, scroll-on-next, review & submit |
| **Book Session** | Therapy appointment booking + push confirmation |
| **AI Chat** | Live OpenAI chat (smart fallback without API key) |
| **Clinic Location** | Address, hours, open in Maps |
| **Profile** | Edit name & phone |
| **Contacts** | Import phone contacts |
| **Settings** | Account & sign out |
| **Push notifications** | Session reminders & booking confirmations |

## Setup

```bash
cd mobile
npm install
cp .env.example .env   # set EXPO_PUBLIC_API_URL
npm start
```

Scan the QR code with **Expo Go** (iOS/Android) or press `a` / `i` for emulator.

Generate branded icon & splash from the web logo:

```bash
# from repo root
npm run mobile:assets
```

## API connection

Default production API: `https://detoxchallange.vercel.app`

Mobile endpoints:

- `POST /api/mobile/auth/register`
- `POST /api/mobile/auth/login`
- `GET  /api/mobile/auth/login` (Bearer token)
- `POST /api/mobile/auth/forgot-password`
- `POST /api/mobile/auth/reset-password`
- `GET  /api/mobile/patient/dashboard`
- `POST /api/mobile/patient/sessions`
- `POST /api/mobile/patient/push-token`
- `POST /api/mobile/chat`
- `GET  /api/mobile/clinic`
- `GET  /api/mobile/questionnaire`

Challenge submit uses existing `POST /api/submit` (thank-you + doctor emails).

## Backend env (Vercel)

Add to production:

```
PATIENT_SESSION_SECRET=long-random-string
OPENAI_API_KEY=sk-...          # optional, enables live AI chat
EXPO_ACCESS_TOKEN=...            # optional, Expo push API auth
```

Run database migration after pulling:

```bash
npm run db:push
```

## EAS Build (App Store / Play Store)

1. Install EAS CLI globally: `npm install -g eas-cli`
2. Log in: `eas login`
3. Link project (writes `projectId` into `app.json`):

   ```bash
   cd mobile
   eas init
   ```

4. Build:

   ```bash
   npm run build:preview    # internal APK / simulator
   npm run build:prod       # store-ready iOS + Android
   ```

5. Submit (after updating `eas.json` with Apple Team ID & Play service account):

   ```bash
   npm run submit:ios
   npm run submit:android
   ```

**Push notifications** require a physical device and a production/preview EAS build (not Expo Go).

## Doctor portal

All mobile patient data appears in the existing doctor portal at `/portal/patients` — same Neon database.
