# Hosting Plan Pakki

## On your own server

You need Docker and a domain name that points to the server.

1. Copy this project to the server and create a file named `.env` next to `compose.yaml`:

   ```
   APP_URL=https://plans.example.com
   ```

2. Run `docker compose up -d --build`.

3. Put a proxy with HTTPS in front. With [Caddy](https://caddyserver.com) this is the whole
   configuration:

   ```
   plans.example.com {
     reverse_proxy 127.0.0.1:3000
   }
   ```

The proxy has to pass on the `Host` header and add the visitor's address to `X-Forwarded-For`.
Caddy does both by itself. Without the address, everybody shares the same limit for making plans.

### Updates and backups

- Update: get the new version of the code, then run `docker compose up -d --build` again. The
  database is updated when the app starts.
- Backup: `docker compose exec app node scripts/backup.mjs`. The copies are in the `backups` folder
  of the volume. Copy them to another computer with `docker compose cp app:/app/data/backups .`
- Restore: replace `NAME` with the file name of a backup. The old database moves to the folder `old`,
  so nothing is lost. If that folder already exists, the command stops; rename the folder first.

  ```
  docker compose stop app
  docker compose run --rm app sh -c "mkdir data/old && mv data/planpakki.db* data/old/ && cp data/backups/NAME data/planpakki.db"
  docker compose start app
  ```

## On a platform without a disk

Platforms such as Vercel do not keep files. Create a hosted libSQL database, for example with
[Turso](https://turso.tech), and set these variables:

- `DATABASE_URL`: starts with `libsql://`
- `DATABASE_AUTH_TOKEN`
- `APP_URL`: the public address of the app

## Good to know

- Without HTTPS the app works, but anyone on the same network can read the cookies.
- `GET /health` answers `ok` as long as the app can read its database.
