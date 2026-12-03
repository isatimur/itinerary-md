# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `itinerary-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a trip JSON file, validates it, shows theme previews and renders the outputs. It never invents bookings, times, addresses or prices.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Four outputs: a printed booklet (A5 or A4, one page a day, padded to a multiple of four pages), a one-page summary (A4 or US Letter), an offline phone page with day tabs and a now/next highlight, and an `.ics` calendar file.
- Time handling with real IANA zones: overnight day changes, zone changes, daylight saving, the date line, durations and hotel nights. A time the clocks skip is an error.
- Five themes: `luggage`, `minimal`, `field`, `luxe` and `roadtrip`.
- Six fictional example trips, one in Portuguese and one in Arabic.
- Labels in English, Portuguese, Spanish, French, German, Arabic and Japanese. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/itinerary-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/itinerary-md/releases/tag/v0.1.0
