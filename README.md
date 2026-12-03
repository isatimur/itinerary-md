# itinerary-md

[![CI](https://github.com/isatimur/itinerary-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/itinerary-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/itinerary-md)](https://github.com/isatimur/itinerary-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0c1826)](https://isatimur.github.io/itinerary-md/)

Tell your agent about the trip, get a day-by-day itinerary for your pocket and your phone.

![A booklet day page in the luggage tag theme, in Portuguese](site/shots/day-luggage.jpg)

itinerary-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/itinerary-md/

## What it does

- Turns a trip into a small JSON file: days, timed items (flight, train, hotel, activity, meal, transfer, note), packing list, documents and emergency contacts.
- Makes four outputs: a printed booklet (A5 or A4, one page a day), a one-page summary, an offline phone page with day tabs and a now/next highlight, and an `.ics` calendar file.
- Gets times right. Every time is a wall-clock time in a named IANA zone. Overnight flights, zone changes and daylight saving come out correct, and a time the clocks skip is an error.
- Never invents bookings, times, addresses or prices.
- Ships five themes: luggage tag, minimal, field guide, luxury and family road trip.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/itinerary-md
/plugin install itinerary-md@itinerary-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/itinerary-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/itinerary-md render trip.json --format all --out-dir trip
```

## Ask your agent

> We fly London to Tokyo on 26 March at 10:55, back on the 30th. Hotel Kasumi Garden, three nights. Make me an itinerary.

The skill will:

1. Ask for the details it does not have yet, including the time zone of each booking.
2. Write a small JSON file next to your notes.
3. Validate it against the real time zone rules and fix every problem.
4. Show the trip in three themes, so you can pick one.
5. Render the booklet, the summary, the phone page and the calendar file.

## Themes

| | | |
| --- | --- | --- |
| ![Luggage](site/shots/day-luggage.jpg) **luggage** | ![Minimal](site/shots/day-minimal.jpg) **minimal** | ![Field guide](site/shots/day-field.jpg) **field** |
| ![Luxe](site/shots/day-luxe.jpg) **luxe** | ![Road trip](site/shots/day-roadtrip.jpg) **roadtrip** | ![Phone page](site/shots/phone-minimal.jpg) the phone page |

More in [skills/itinerary-md/references/themes.md](skills/itinerary-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/itinerary-md.mjs <command>`.

```text
itinerary-md validate <trip.json>
itinerary-md render   <trip.json> [--format booklet|summary|phone|ics|all] [--theme <id>] [--paper a5|a4|letter]
                      [--out <file> | --out-dir <folder>]
itinerary-md preview  <trip.json> [--themes a,b,c] [--out previews.html]
itinerary-md pdf      <booklet.html> [--out booklet.pdf]    # only when Playwright is installed
itinerary-md themes
```

The booklet takes `a5` (default) or `a4`. The summary takes `a4` (default) or `letter`. To test the phone page's now/next highlight, add `?now=2026-03-28T02:30:00Z` to its address.

The input format is in [skills/itinerary-md/references/schema.md](skills/itinerary-md/references/schema.md) and [schema/itinerary-md.schema.json](schema/itinerary-md.schema.json). The six trips in [examples/](examples/) are fictional, and one is in Portuguese.

## Develop

```bash
npm test             # time, engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right page count (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
