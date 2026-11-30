# Pushpaqa Vimana tracker

The Journey of Darkness to Light

A React 19 + Vite app inspired by the homeward journey in Valmiki's Ramayana. Follow a golden vimana across a real-world Leaflet map from Lanka through Rameswaram, Kishkindha (Hampi), Panchavati (Nashik), Chitrakoot, and Prayagraj to Ayodhya. React owns the interface, controls, playback state, and story dialogs; Leaflet layers are managed through effects with cleanup.

## Run locally

Requires Node.js 20.19+ or 22.12+.

The test suite also requires Bun (JSX component rendering tests): `bun test`.

```sh
npm install
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

## The experience

- Live position calculated from the actual clock, with distance-weighted route segments.
- Festival flight from Dussehra sunrise to Diwali sunset in Ayodhya, calculated by SunCalc using that year's Panchang observance dates.
- Select a year (2024–2030) and scrub forward or backward through the entire route at any time of year. Changing year or moving the timeline enters exploration mode and pauses playback. Live clock mode compares the selected season with the actual time. All dates and times use India Standard Time, independently of the viewer's timezone.
- Separate, clearly labeled replay with a scrubber and two-minute playback. Story cards open as milestones are crossed; playback waits while a card is open. Scrubbing is silent so users can explore without repeated interruptions.
- Clickable map markers and keyboard-accessible stop cards with epic context, cultural facts, and source notes.
- Symbolic diya counts, altitude in yojanas, and mind-speed. These are not measurements or claims from the epic.
- Mobile layout, native modal dialogs, and keyboard controls. Live position updates once per second without decorative motion; replay animation starts only on request.

## Interpretation and sources

The departure and return-flight recollections are inspired by the Yuddha Kanda; other stories draw on the Ayodhya, Aranya, and Kishkindha Kandas. Learn more about the epic at https://en.wikipedia.org/wiki/Ramayana (chapter numbering varies between editions of the text).

Modern place identifications are traditional and sometimes contested. The Colombo departure pin is illustrative, not a claimed identification of Ravana's capital. Straight segments connect waypoints; this is not a reconstruction of an exact historical flight path. Deepavali's association with Rama's homecoming is a later living tradition, not a festival date stated for this journey in Valmiki's text. Stretching the flight from Dussehra sunrise to Diwali sunset is a creative festival schedule, not a duration asserted by the epic.

## Yearly Hindu calendar

`src/calendar.js` contains sourced Ayodhya-specific Vijayadashami and Lakshmi Puja dates for 2024–2030, automatically selected by year. These are Panchang observances, not fixed Gregorian dates, an assumed 20-day offset, or a new-moon-only calculation. Source links for both festivals are available in the timeline. Drik Panchang identifies Ayodhya as Ajodhya, Uttar Pradesh, geoname ID `1278094`.

The Dussehra year pages and 2024–2026 Lakshmi Puja pages were checked individually. The 2027–2030 Lakshmi Puja dates were checked against the Ayodhya-specific upcoming-date list on its 2026 page. Notable regional choices are November 1, 2024 and October 21, 2025 for Lakshmi Puja; these can differ from widely listed national holiday dates. This is a bounded, curated calendar, not a general-purpose lunar calculation engine. Years outside the supported range are rejected rather than guessed; extend only after checking both Ayodhya observances with a reliable Panchang.

Maps: OpenStreetMap contributors and standard tiles, with visible attribution. Sunsets: SunCalc. Fonts: Google Fonts (Cormorant Garamond and DM Sans), with system fallbacks. Map tiles and web fonts require an internet connection; no API key or backend is needed. External providers receive normal browser requests. Follow https://operations.osmfoundation.org/policies/tiles/ and use a suitable commercial tile provider before a high-traffic launch.

Bun is also supported: `bun install`, `bun --bun run dev`, `bun test`, and `bun --bun run build`.

## Deployment

Deploy as a static Vite site on Vercel, Netlify, or Cloudflare Pages: build command `npm run build`, output `dist`. For GitHub Pages under a repository subpath, run `npm run build -- --base=/pushpaqa-vimana/` and publish `dist`.

Illustrations are intentionally deferred.

## Festival features

Sightseeing cards open at milestones and offer optional English browser speech synthesis. They contain paraphrases, not quoted Sanskrit. Narration availability and voices depend on the browser; all content remains readable. Closing a card stops narration.

**Shlokas from the Vimana.** Each stop's story card shows the verse Rama speaks to Sita as they fly over that place, from Valmiki's Yuddha Kanda, Sarga 126 (IIT Kanpur numbering): Devanagari, IAST transliteration, a short English meaning, and the verse reference. Word breaks were added and a few source typos corrected; the meanings are paraphrases.

**Hanuman's Advance Messenger Tracker (Bharata Alert).** In the Yuddha Kanda, Rama stops at the sage Bharadvaja's ashram in Prayagraj and sends Hanuman ahead, first to Guha at Shringaverapura and then to Bharata at Nandigrama. Bharata had vowed to enter the fire if Rama did not return when the exile ended. On reaching Prayagraj the Vimana hovers for up to 12 hours (overnight at the ashram), and the radar splits into two blips: Hanuman streaks to Nandigrama in 6 minutes, about 1,556 km/h (Mach 1.3), while the map zooms in to follow him. The flight panel tracks his distance, speed, and ETA, and a "Bharata Alert" story opens when he arrives. Replay slows down during the dash so it can be watched. The arrival at Diwali sunset doesn't change; the other legs fly slightly faster to make room for the hover. Shringaverapura and Nandigrama pins are traditional identifications, and the supersonic speed is a playful figure, not one from the text.

The telemetry panel shows route distance remaining, symbolic altitude and speed, landscape context, and a "Who's On Board?" interactive manifest: tap Rama, Sita, Lakshmana, Vibhishana, Sugriva, Hanuman, Jambavan, or the Vanara wives to open a short character card on why they are flying to Ayodhya and the part they played in the journey. Hanuman's chip shows when he has gone ahead to Nandigrama. It is a storytelling roster, not an exact live manifest.

On the final approach (98.5% of the journey), lamps spread around Ayodhya on the map. Replay can preview the celebration. Flower showers use the Vimana's coordinates at the moment of the click. Personal lamp markers remain for 30 seconds and flower showers for 3.5 seconds; these visual markers are not persisted or broadcast to other visitors. Both effects respect reduced-motion preferences.

## Community counter setup

Without backend configuration, the diya button stores a personal count in this browser and clearly labels it a local preview. It never substitutes a local count for a failing configured global service.

1. Create a Supabase project and run `supabase/migrations/001_community_diyas.sql` in its SQL editor.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, using `.env.example` as the reference. Use only the public anon key, never a service-role key. These Vite values are public browser configuration.
3. Restart the dev server or rebuild the deployment. The global total refreshes every 15 seconds; successful clicks update it immediately.

The database increments atomically and blocks direct table access. Each session-generated visitor token has a five-second write cooldown. This is a lightweight deterrent, not abuse protection: clients can generate new tokens. Before a public/high-traffic launch, put writes behind a server/Edge Function with CAPTCHA and server-side rate limits. Visitor tokens and timestamps are stored in Supabase; configure retention/cleanup before launch. The count measures taps, not unique people. Backend behavior requires integration testing against your project; no Supabase instance is provisioned by this repository.
