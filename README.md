# EasyTP Frontend

The web interface for [EasyTP](https://easytp.melekabderrahmane.com), a platform that runs desktop lab software in containers and shows it in the browser. TP is short for *travaux pratiques*, French for lab work.

From here you can sign in or continue as a guest, start and stop apps, and manage the files those apps can see. Admins also get a user activity log.

It is an updated version of the original [EasyTP](https://github.com/TheDhm/EasyTP) project.

## Repositories

- **EasyTP-Frontend**: this one
- [EasyTP-Backend](https://github.com/TheDhm/EasyTP-Backend): Django REST API, session handling and app Dockerfiles
- [EasyTP-Infra](https://github.com/TheDhm/EasyTP-Infra): Kubernetes manifests, applied by Flux

## Running it locally

You need Node.js 20.19+ or 22.12+ (required by Vite 7) and a running [backend](https://github.com/TheDhm/EasyTP-Backend).

```bash
git clone https://github.com/TheDhm/EasyTP-Frontend.git
cd EasyTP-Frontend
npm install
cp .env.example .env
npm run dev
```

`.env.example` sets two variables:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend address, `http://127.0.0.1:8000` by default |
| `VITE_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key. The example is Cloudflare's test key, which always passes |

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Stack

React 19, TypeScript, Vite 7, Tailwind CSS 4 and Radix UI primitives. Zustand holds the signed-in user, TanStack Query fetches data, and React Hook Form with Zod handles forms.

## Layout

```
public/theme.js        Sets the light or dark theme before first paint
src/
├── App.tsx            Routes
├── index.css          Colour, radius and font tokens for both themes
├── components/
│   ├── apps/          App pieces shared by the Apps page and the landing page
│   ├── auth/          Route guards
│   ├── landing/       Walkthrough shown on the landing page
│   ├── layout/        Header, page layout, theme toggle
│   └── ui/            Buttons, inputs, dialogs, menus
├── hooks/
├── lib/               API client, config, theme
├── pages/             One file per route, admin pages in admin/
├── store/             Auth state
└── types/             API response types
```

Colours come from the tokens in `src/index.css`. Use classes such as `bg-card` or `text-muted-foreground` instead of Tailwind palette colours, so both themes keep working. For bright solid fills use `bg-pop-1` to `bg-pop-5` with `text-pop-ink`.

Fonts are bundled from Fontsource: Sora for headings, Geist for text, Geist Mono for code.

The hero on the landing page plays an animated walkthrough until there is a recorded one. To use a video, save it as `public/demo.mp4` and set `DEMO_VIDEO` in `src/components/landing/Demo.tsx`.

Production builds include a Content-Security-Policy, set in `vite.config.ts`. It blocks inline scripts and third-party hosts other than the API and Turnstile.

## How it is hosted

The apps and the API run on a k3s cluster on Hetzner Cloud, behind Cloudflare and Traefik. The manifests are in [EasyTP-Infra](https://github.com/TheDhm/EasyTP-Infra).

## License

MIT, see [LICENSE](LICENSE).
