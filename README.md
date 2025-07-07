# Plan Pakki

Pick a plan with friends, without the endless group chat. The host suggests a few outings, friends
vote through a link, and the plan is _pakki_: settled.

- Options have an activity, a place, a date, a time and a cost per person in rupees.
- Friends vote yes, maybe or no. They need the link, but no account and no app.
- The page shows which option works for the most people.
- A wheel breaks ties. The server picks the winner, once per tie.
- The host confirms the plan and shares it on WhatsApp.

## Run it

You need Node.js 22 or newer.

```
npm ci
npm run dev
```

Then open http://localhost:3000. Plans are kept in `data/planpakki.db`. To try it on your phone, run
`npm run build` and `npm run start`, and open the address of your computer on the same Wi-Fi.

## Settings

All settings are optional. Copy `.env.example` to `.env.local` to change them.

| Name                  | What it does                                                     |
| --------------------- | ---------------------------------------------------------------- |
| `APP_URL`             | The public address, used in shared links. Set this when hosting. |
| `DATABASE_URL`        | A file such as `file:data/planpakki.db`, or a hosted libSQL URL. |
| `DATABASE_AUTH_TOKEN` | The token for a hosted database.                                 |

[Hosting](docs/hosting.md) explains how to put the app on the internet.

## Who can do what

There are no accounts. Whoever has the link of a plan can see it and vote. The browser that made
the plan is its host, and the private host link adds another device. Lose both and nobody can
confirm that plan any more.

The address of a visitor is only used to limit floods. Behind a proxy, make sure that the proxy
adds the visitor's address to `X-Forwarded-For`.

[Security](SECURITY.md) explains how plans are protected.

## Checks

```
npm run lint
npm run typecheck
npm test
npm run build
npm run e2e
```

The last one opens a real browser and needs the build before it. On Windows it uses Edge. Elsewhere,
run `npx playwright install chromium` once. `npm run format` fixes the formatting for you.
