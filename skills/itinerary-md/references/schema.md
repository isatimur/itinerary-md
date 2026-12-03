# Trip JSON

One trip is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any other field is an error.

## Top level

| Field | Required | What it holds |
| --- | --- | --- |
| `trip` | yes | `title`, `start`, `end` (YYYY-MM-DD), and optional `subtitle`, `travellers` (names), `tz` (default IANA zone). |
| `days` | yes | One entry per date, in date order. |
| `packing` | no | Strings, or groups: `{ "group": "Clothes", "items": ["Rain jacket"] }`. |
| `documents` | no | Strings, or `{ "item", "note", "done" }`. |
| `contacts` | no | `{ "name", "role", "phone", "email", "note" }`. Up to 12. |
| `notes` | no | Free text for the last page (up to 1200 characters). |
| `theme` | no | `luggage`, `minimal`, `field`, `luxe` or `roadtrip`. Default `luggage`. |
| `paper` | no | `a5` or `a4` for the booklet; `a4` or `letter` for the summary. |
| `lang` | no | Language tag for the page labels, such as `en`, `pt-PT`, `ar`. Default `en`. |

## Day

`date` (required), `title`, `place`, `tz` (zone for this day), `items`.

## Item

| Field | Notes |
| --- | --- |
| `kind` | Required. `flight`, `train`, `hotel`, `activity`, `meal`, `transfer`, `note`. |
| `title` | Required. |
| `start`, `end` | `HH:MM` (24 hour) or `YYYY-MM-DDTHH:MM`. Optional: an item with no time shows a dash. |
| `tz` | Zone of the start. Falls back to the day, then the trip. |
| `end_tz` | Zone of the end, when it differs (a flight, a drive across a zone line). |
| `place`, `to` | Where it starts and where it ends. Shown as "place → to". |
| `address`, `ref`, `contact`, `price`, `note` | Shown as given. `ref` is a booking reference. |
| `map` | A link that starts with `https://`. Only a link the user gave. |

Hotels with an end on a later date show "N nights". Other items show their duration.

## How times work

- A time is a wall-clock time in a named IANA zone. The engine turns it into an exact instant with the real time zone database.
- A bare `end` is the first time after `start` that the clock shows that time. It can fall on the next day (an overnight flight) or the day before the start's date (a flight over the date line).
- The page shows `+1` or `−1` when the end falls on another date, and the zone name and offset when a time is not in the day's zone.
- A time the clocks skip (spring forward) is an error. A time that happens twice (fall back) is a warning, read as the first one.

## Limits

Trip title 100 characters, subtitle 140, item title 120, address 200, booking reference 40, note 400. Up to 31 days, 30 items a day, 12 travellers. Length counts characters, not bytes.
