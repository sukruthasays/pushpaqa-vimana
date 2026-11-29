# Pushpaqa: The Journey Home

A live Pushpaka Vimana tracker inspired by the homeward journey in Valmiki's Ramayana. Follow a golden vimana across a real-world map from Lanka through Rameswaram, Kishkindha (Hampi), Panchavati (Nashik), Chitrakoot, and Prayagraj to Ayodhya.

## Run locally

Requires Node.js 20.19+ or 22.12+.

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
- Ten-hour flight ending at astronomical sunset in Ayodhya, calculated by SunCalc for the selected date.
- Today is a daily rehearsal by default. Select the Deepavali date observed by your community; no festival date is inferred or hardcoded. All displayed times use India Standard Time, independently of the viewer's timezone. The selected date resets to today on reload.
- Separate, clearly labeled replay with a scrubber and two-minute playback. Story cards open as milestones are crossed; playback waits while a card is open. Scrubbing is silent so users can explore without repeated interruptions.
- Clickable map markers and keyboard-accessible stop cards with epic context, cultural facts, and source notes.
- Symbolic diya counts, altitude in yojanas, and mind-speed. These are not measurements or claims from the epic.
- Mobile layout, native modal dialogs, keyboard controls, and reduced-motion support for live animation.

## Interpretation and sources

The departure and return-flight recollections are inspired by the Yuddha Kanda; other stories draw on the Ayodhya, Aranya, and Kishkindha Kandas. Read the text and translations at https://www.valmikiramayan.net/ (chapter numbering varies between editions).

Modern place identifications are traditional and sometimes contested. The Colombo departure pin is illustrative, not a claimed identification of Ravana's capital. Straight segments connect waypoints; this is not a reconstruction of an exact historical flight path. Deepavali's association with Rama's homecoming is a later living tradition, not a festival date stated for this journey in Valmiki's text. The flight's sunset arrival and ten-hour duration are creative choices.

Maps: OpenStreetMap contributors and standard tiles, with visible attribution. Sunsets: SunCalc. Fonts: Google Fonts (Cormorant Garamond and DM Sans), with system fallbacks. Map tiles and web fonts require an internet connection; no API key or backend is needed. External providers receive normal browser requests. Follow https://operations.osmfoundation.org/policies/tiles/ and use a suitable commercial tile provider before a high-traffic launch.

Bun is also supported: `bun install`, `bun --bun run dev`, `bun test`, and `bun --bun run build`.

## Deployment

Deploy as a static Vite site on Vercel, Netlify, or Cloudflare Pages: build command `npm run build`, output `dist`. For GitHub Pages under a repository subpath, run `npm run build -- --base=/pushpaqa-vimana/` and publish `dist`.

Illustrations are intentionally deferred.
