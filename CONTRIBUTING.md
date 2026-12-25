# Working on Plan Pakki

`npm ci`, then `npm run dev`. The [README](README.md) lists all the checks. CI runs the same ones.

## Where things are

- `src/lib`: everything that decides something. No React, and tested in `tests` with real SQLite
  files.
- `src/app`: pages and server actions. An action reads the form, checks who is asking, calls `lib`
  and refreshes the page.
- `src/components`: what people see. Files with `"use client"` also run in the browser.
- `e2e`: whole journeys in a real browser, with several phones at once.

## Things to keep in mind

- **A rule that matters is checked in the SQL statement itself.** Two friends can press a button at
  the same moment, so a check before the statement is not enough.
- **Never change an old migration** in `src/lib/schema.ts`. Add a new one at the end.
- **A new table** has to be cleaned up in `deletePlan`. The test for deleting fails until it is.
- **Do not bind values to a form action.** Forms would stop working without JavaScript. Use a
  hidden field.
- **Never send the host token or payments to other visitors.** Props of client components are
  visible in the page.
- **Money is a whole number of rupees, dates and times are plain text** in Pakistani time.
- Forms have to work without JavaScript, on a screen 320 pixels wide, and in dark mode.
