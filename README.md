# Terraza Pineda – Frontend

The website for [terrazapineda.com](https://terrazapineda.com): public pages, online booking, customer accounts and the staff panel.

Built with Vue 3, Vite, Tailwind CSS and Pinia. The API is a separate Django project (`TerrazaPineda_Backend`).

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone git@github.com:nicreasquemiguel/TerrazaPineda_Frontend.git
cd TerrazaPineda_Frontend
npm ci
cp .env.example .env
npm run dev
```

The site opens at <http://localhost:3000>. Press `Ctrl + C` to stop it.

`.env.example` expects the Django backend on port 8000. Fill in the other three values in `.env` to use payments and Google or Facebook sign-in. The live values are in Netlify, under **Environment variables**.

> **Careful:** if `VITE_API_BASE_URL` is `https://api.terrazapineda.com`, you are using the live API. Bookings, accounts and payments you make locally are real.

After changing `.env`, restart `npm run dev`. Git ignores this file, so your values stay on your computer.

## Environment variables

| Variable | What it is |
| --- | --- |
| `VITE_API_BASE_URL` | Address of the backend API, without a trailing `/` |
| `VITE_MERCADOPAGO_PUBLIC_KEY` | MercadoPago **public** key |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in client ID |
| `VITE_FACEBOOK_APP_ID` | Facebook login app ID |

Locally they go in `.env`. On the live site they are set in Netlify, and all four are required there.

Everything that starts with `VITE_` ends up in the public website. Never put a secret key or password here.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Creates the production site in `dist/` |
| `npm run preview -- --port 3000` | Opens the production build locally (stop `npm run dev` first) |

## Deploy

The site is hosted on Netlify. The settings are in `netlify.toml`: Netlify runs `npm run build` and publishes `dist/`.

1. Check that the production build works:

   ```bash
   npm run build
   npm run preview -- --port 3000
   ```

2. If the change needs a newer backend, deploy the backend first.
3. Commit your changes and push them to `main`:

   ```bash
   git add <files you changed>
   git commit -m "Describe the change"
   git push origin main
   ```

4. In Netlify, open the site's **Deploys** tab and wait for the deploy to show **Published**. If no deploy started, run one with **Trigger deploy**.
5. Open [terrazapineda.com](https://terrazapineda.com) and check the home page, prices and the booking steps.

**If something breaks:** in **Deploys**, open the last good deploy and choose **Publish deploy**. The previous version goes back online without a new build.

**Changing a variable:** change it in Netlify, under **Environment variables**, then deploy again. If `VITE_API_BASE_URL` is missing there, the site connects to an old backend address.

## Project structure

```text
src/
  views/          Pages (admin/ = staff, auth/ = account and bookings)
  components/     Shared parts: menu, footer, photo carousel (admin/ = staff panel)
  ReservarForm/   Booking steps: calendar, packages, extras, description
  stores/         Shared state: session, venue settings (hours, deposit)
  services/       API connection
  router/         Page addresses and access rules
  assets/         Photos
public/           Files served as they are (logo, main photo, _headers)
```

Staff change these in the panel, not in the code:

- **Catálogo:** packages, extras, places, rules and coupons
- **Configuración:** opening hours, deposit, and cancellation and date-change days

## Alerts on phones

People turn alerts on in **Perfil → Notificaciones**. `src/utils/push.js` signs the device up and `public/sw.js` shows the alert. Every notification the backend creates is also sent to the user's devices.

- The backend needs `WEBPUSH_PUBLIC_KEY` and `WEBPUSH_PRIVATE_KEY` in its `.env`. Without them the site hides the option. Create them once with `python manage.py create_push_keys`: new keys would turn alerts off on every device.
- On iPhone, alerts only work after adding the site to the home screen (iOS 16.4 or newer).
- They only work over HTTPS or on `localhost`.

## Common problems

| Problem | Solution |
| --- | --- |
| Packages or prices don't load locally | Check the port. The API only accepts `localhost:3000` and `localhost:5173`. If 3000 is busy, Vite uses 3001, which is blocked: close the other program and start again. |
| `/auth/...` pages show a 404 when reloaded locally | The development server sends `/auth` to the backend. Open the page from a link inside the site instead. This doesn't happen on the live site. |
| A sign-in, map or payment script is blocked only on the live site | Add its address to `Content-Security-Policy` in `public/_headers`. |
| `npm ci` fails | Check `node -v` (20 or newer), then run it again. |
