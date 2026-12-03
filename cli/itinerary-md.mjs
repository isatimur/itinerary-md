#!/usr/bin/env node
// Entry point for `npx itinerary-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/itinerary-md/scripts/itinerary-md.mjs';

main();
