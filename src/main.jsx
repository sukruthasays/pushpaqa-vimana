import { StrictMode, useEffect, useEffectEvent, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import { stops, plan, position, totalDistance, messenger, messengerRoute, messengerStops, messengerStory, messengerSpeed, MESSENGER_MS, SPEED_OF_SOUND } from './journey.js';
import { festivalSchedule, formatJourneyDate, supportedYears } from './calendar.js';
import { Timeline } from './Timeline.jsx';
import './timeline.css';
import marigoldUrl from './marigold.svg';
import { Community, Narration } from './festival.jsx';
import './festival.css';
import './messenger.css';
import './mobile.css';

const indiaDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const time = n => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }).format(n);
const route = stops.map(stop => stop.coords);

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fitRoute = map => map.fitBounds(L.latLngBounds(route), { padding: [45, 60] });
const splitBounds = L.latLngBounds([...messengerRoute, route.at(-1)]);
// Extra top/bottom padding keeps both blips clear of the status caption, legend, and route button.
const splitPadding = { paddingTopLeft: [40, 90], paddingBottomRight: [40, 120], maxZoom: 9 };
const fitSplit = (map, animate) => map.flyToBounds(splitBounds, { ...splitPadding, animate, duration: 1.2 });

function FlightMap({ progress, span, status, onStory, flowers, diya }) {
  const container = useRef(null);
  const layers = useRef(null);
  const openStory = useEffectEvent(onStory);
  const view = useRef('route');

  useEffect(() => {
    const map = L.map(container.current, { zoomControl: false, scrollWheelZoom: false, dragging: !L.Browser.mobile });
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', maxZoom: 19,
    }).addTo(map);
    L.polyline(route, { color: '#d2aa62', weight: 2, opacity: 0.5, dashArray: '5 8' }).addTo(map);
    const traveled = L.polyline([], { color: '#f2c779', weight: 3, opacity: 0.95 }).addTo(map);
    stops.forEach((stop, i) => {
      const marker = L.marker(stop.coords, { icon: L.divIcon({ className: 'stop-pin', html: '<span></span>', iconSize: [16, 16], iconAnchor: [8, 8] }), title: `Read the story of ${stop.name}`, keyboard: true }).addTo(map);
      marker.bindTooltip(stop.name, { permanent: true, direction: i % 2 ? 'left' : 'right', offset: [i % 2 ? -10 : 10, 0], className: 'place-label' });
      marker.on('click', () => openStory(i));
    });
    const vimana = L.marker(route[0], { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'vimana', html: '<div><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 5 40 20 40 29 51 35 55 46 9 46 13 35 24 29 24 20Z"/><path d="M18 47 14 54 50 54 46 47M21 35H43M25 22H39M32 9V2"/><path d="M25 45V36M39 45V36M32 45V30"/></svg></div>', iconSize: [52, 52], iconAnchor: [26, 26] }) }).addTo(map);
    // Bharata Alert: Hanuman's own blip and path, shown once he leaves the Vimana at Prayagraj.
    const messengerPath = L.polyline(messengerRoute, { color: '#ff9d3c', weight: 2, opacity: 0.8, dashArray: '2 6' });
    const messengerTrail = L.polyline([], { color: '#ffb35c', weight: 3, opacity: 0.95 });
    const messengerPins = L.layerGroup(messengerStops.slice(1).map(stop => L.marker(stop.coords, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'messenger-pin', html: '<span></span>', iconSize: [10, 10], iconAnchor: [5, 5] }) })
      .bindTooltip(stop.name, { permanent: true, direction: 'left', offset: [-8, 0], className: 'place-label messenger-label' })));
    const hanuman = L.marker(messengerRoute[0], { interactive: false, keyboard: false, zIndexOffset: 1100, icon: L.divIcon({ className: 'hanuman-blip', html: '<span class="ping"></span><span class="dot"></span>', iconSize: [18, 18], iconAnchor: [9, 9] }) })
      .bindTooltip('Hanuman', { permanent: true, direction: 'right', offset: [10, 0], className: 'place-label hanuman-label' });
    const messengerLayer = L.layerGroup([messengerPath, messengerTrail, messengerPins, hanuman]);
    const lights = L.layerGroup().addTo(map);
    const offerings = L.layerGroup().addTo(map);
    layers.current = { map, traveled, vimana, lights, offerings, messengerLayer, messengerTrail, hanuman };
    fitRoute(map);
    // Re-fit whatever view is active (full route, or the split radar) when the map resizes.
    const observer = new ResizeObserver(() => { map.invalidateSize(); view.current === 'split' ? map.fitBounds(splitBounds, splitPadding) : fitRoute(map); });
    observer.observe(container.current);
    return () => { observer.disconnect(); map.remove(); layers.current = null; };
  }, []);

  const { holding } = position(progress, span);
  const scout = messenger(progress, span);
  useEffect(() => {
    const { coords, leg } = position(progress, span);
    layers.current.vimana.setLatLng(coords);
    layers.current.traveled.setLatLngs([...route.slice(0, leg + 1), coords]);
    const { map, messengerLayer, messengerTrail, hanuman } = layers.current;
    const current = messenger(progress, span);
    const visible = current.phase === 'en-route' || current.phase === 'delivered';
    if (visible !== map.hasLayer(messengerLayer)) visible ? messengerLayer.addTo(map) : map.removeLayer(messengerLayer);
    if (visible) {
      hanuman.setLatLng(current.coords);
      messengerTrail.setLatLngs(current.phase === 'delivered' ? messengerRoute : [...messengerRoute.slice(0, current.leg + 1), current.coords]);
    }
  }, [progress, span]);

  useEffect(() => { layers.current.vimana.getElement()?.classList.toggle('hovering', holding); }, [holding]);
  useEffect(() => {
    const element = layers.current.hanuman.getElement();
    element?.classList.toggle('streaking', scout.phase === 'en-route');
  }, [scout.phase]);

  // Split the radar: zoom to Prayagraj–Ayodhya while two blips are tracked, then back out for the Diwali welcome.
  const split = (scout.phase === 'en-route' || scout.phase === 'delivered') && progress < 0.985;
  useEffect(() => {
    const { map } = layers.current;
    if (split) { view.current = 'split'; fitSplit(map, !reducedMotion()); }
    else if (view.current === 'split') { view.current = 'route'; fitRoute(map); }
  }, [split]);

  const welcoming = progress >= 0.985;
  useEffect(() => {
    const { lights } = layers.current;
    lights.clearLayers();
    if (welcoming) {
      for (let i = 0; i < 65; i++) {
        const angle = i * 2.4;
        const radius = Math.sqrt(i / 65) * 3.5;
        L.marker([26.793 + Math.sin(angle) * radius * 0.5, 82.199 + Math.cos(angle) * radius], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'welcome-diya', html: `<span style="animation-delay:${(i * 0.045).toFixed(2)}s"></span>`, iconSize: [10, 10] }) }).addTo(lights);
      }
    }
    return () => lights.clearLayers();
  }, [welcoming]);

  useEffect(() => {
    if (!diya) return;
    const { offerings } = layers.current;
    const marker = L.marker(diya.coords, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'personal-diya', html: '<span></span>', iconSize: [16, 16] }) }).addTo(offerings);
    const timer = setTimeout(() => offerings.removeLayer(marker), 30000);
    return () => { clearTimeout(timer); offerings.removeLayer(marker); };
  }, [diya]);

  useEffect(() => {
    if (!flowers) return;
    const { map } = layers.current;
    const marker = L.marker(flowers.coords, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'flower-shower', html: Array.from({ length: 24 }, (_, i) => `<span class="${i % 3 ? 'marigold' : 'jasmine'}" style="--x:${Math.sin(i * 2.4) * (35 + i * 3)}px;--delay:${i * 0.035}s;--turn:${i * 37}deg">${i % 3 ? `<img src="${marigoldUrl}" alt="" />` : ''}</span>`).join(''), iconSize: [0, 0] }) }).addTo(map);
    const timer = setTimeout(() => map.removeLayer(marker), 3500);
    return () => { clearTimeout(timer); map.removeLayer(marker); };
  }, [flowers]);

  return <div className="map-shell">
    <div id="map" ref={container} aria-label="Map of the journey from Sri Lanka to Ayodhya" />
    <div className="map-caption"><span className="live-dot" /><span>{status}</span></div>
    {welcoming && <div className="welcome-caption" role="status">Ayodhya lights the way. Welcome home.</div>}
    <button className="map-fit" onClick={() => { view.current = 'route'; fitRoute(layers.current.map); }}>Show full route</button>
    <div className={`map-key${split ? ' split' : ''}`}><span /> THE PATH HOME <small>Modern geographic interpretation</small>{split && <span className="messenger-key"><i /> HANUMAN’S RUN TO NANDIGRAMA</span>}</div>
  </div>;
}

function Story({ index, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (index !== null && !element.open) element.showModal();
    if (index === null && element.open) element.close();
  }, [index]);
  const stop = index === null ? null : index === 'messenger' ? messengerStory : stops[index];
  return <dialog id="story" ref={dialog} aria-labelledby="story-title" onClose={onClose} onClick={event => {
    if (event.target !== dialog.current) return;
    const r = dialog.current.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current.close();
  }}>
    <button id="close-story" aria-label="Close story" onClick={() => dialog.current.close()}>×</button>
    <p className="eyebrow">{stop?.eyebrow ?? `RAMA'S SIGHTSEEING · ${stop?.region}`}</p><h2 id="story-title">{stop?.name}</h2>
    {stop && <Narration key={index} text={`${stop.name}. ${stop.story} ${stop.culture}`} />}<p>{stop?.story}</p>
    <h3>A sense of place</h3><p>{stop?.culture}</p><p className="source-note">Story reference: {stop?.source}</p>
    <a href="https://en.wikipedia.org/wiki/Ramayana" target="_blank" rel="noreferrer">About the epic ↗</a>
  </dialog>;
}

const at = (timing, fraction) => time(timing.departure + fraction * (timing.arrival - timing.departure));
const mach = (messengerSpeed / SPEED_OF_SOUND).toFixed(1);

// Hanuman's Advance Messenger Tracker, a.k.a. Bharata Alert.
function BharataAlert({ scout, timing, onStory }) {
  const { phase } = scout;
  const { holdStart, messengerArrival } = plan(timing.arrival - timing.departure);
  const heading = { aboard: 'STANDING BY', 'en-route': 'EN ROUTE TO NANDIGRAMA', delivered: 'BHARATA ALERTED', home: 'REUNITED IN AYODHYA' }[phase];
  return <section className={`bharata-alert ${phase}`} aria-label="Hanuman's Advance Messenger Tracker">
    <p className="eyebrow">HANUMAN’S ADVANCE MESSENGER · BHARATA ALERT</p>
    <strong className="alert-state" role="status"><span className="alert-dot" />{heading}</strong>
    {phase === 'aboard' && <p>Hanuman rides aboard the Vimana. At Prayagraj, Rama will send him ahead to Nandigrama to tell Bharata, who vowed to enter the fire if Rama did not return as the exile ended. Dispatch {formatJourneyDate(timing.departure + holdStart * (timing.arrival - timing.departure))} IST.</p>}
    {phase === 'en-route' && <>
      <div className="alert-metrics">
        <div><span>TO NANDIGRAMA</span><b>{Math.ceil(scout.remaining)} <i>km</i></b></div>
        <div><span>SPEED</span><b>Mach {mach}</b><small>{Math.round(messengerSpeed).toLocaleString('en-IN')} km/h</small></div>
        <div><span>ETA</span><b>{at(timing, messengerArrival)}</b></div>
      </div>
      <p>{scout.leg === 0 ? 'Streaking upriver to tell Guha at Shringaverapura first.' : 'Past Shringaverapura, racing for Nandigrama before Bharata lights the pyre.'} The Vimana hovers at Prayagraj.</p>
    </>}
    {phase === 'delivered' && <p>Hanuman reached Nandigrama at {at(timing, messengerArrival)}, {Math.round(MESSENGER_MS / 60000)} minutes after leaving Prayagraj. Bharata knows Rama is coming home, and the city prepares to welcome him.</p>}
    {phase === 'home' && <p>Hanuman’s message arrived in time. Bharata and the people of Ayodhya welcome Rama home.</p>}
    {phase !== 'aboard' && <button className="alert-story" onClick={onStory}>Read the Bharata Alert story</button>}
  </section>;
}

function App() {
  const [year, setYear] = useState(() => Math.max(supportedYears[0], Math.min(supportedYears.at(-1), Number(indiaDate().slice(0, 4)))));
  const [now, setNow] = useState(Date.now);
  const [mode, setMode] = useState('live');
  const [replay, setReplay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [story, setStory] = useState(null);
  const [flowers, setFlowers] = useState(null);
  const [diya, setDiya] = useState(null);
  const previous = useRef(null);
  const notified = useRef(new Set());
  const timing = festivalSchedule(year);
  const raw = mode === 'live' ? (now - timing.departure) / (timing.arrival - timing.departure) : replay;
  const span = timing.arrival - timing.departure;
  const { fractions, holdStart, messengerArrival } = plan(span);
  const { leg, progress, route: covered, holding } = position(raw, span);
  const scout = messenger(progress, span);
  const arrived = progress >= 1;
  const next = arrived ? stops.at(-1) : raw < 0 ? stops[0] : stops[leg + 1];
  const remaining = Math.max(0, timing.arrival - (mode === 'live' ? now : timing.departure + progress * (timing.arrival - timing.departure)));
  const status = raw < 0 ? 'Awaiting departure in Lanka' : arrived ? 'Home in Ayodhya'
    : holding ? (scout.phase === 'en-route' ? 'Hovering at Prayagraj · Hanuman racing ahead' : 'Hovering at Prayagraj · Bharata alerted')
    : `En route to ${next.name}`;
  const terrain = leg < 1 ? 'Ocean crossing' : leg < 4 ? 'Forest country' : 'Cities and river plains';

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!playing || story !== null || mode !== 'replay') return;
    let last = performance.now();
    let frame;
    const tick = current => {
      const delta = Math.min(current - last, 1000);
      last = current;
      // Whole flight replays in 2 minutes; Hanuman's dash is slowed to about 6 seconds so it can be watched.
      setReplay(value => Math.min(1, value + (value >= holdStart && value < messengerArrival ? delta / 6000 * (messengerArrival - holdStart) : delta / 120000)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, story, mode, holdStart, messengerArrival]);

  useEffect(() => {
    if (progress >= 1) setPlaying(false);
    if (previous.current !== null && progress > previous.current && story === null) {
      const reached = fractions.findIndex((f, i) => i > 0 && previous.current < f && progress >= f && !notified.current.has(i));
      if (reached !== -1) { notified.current.add(reached); setStory(reached); }
      else if (previous.current < messengerArrival && progress >= messengerArrival && !notified.current.has('messenger')) { notified.current.add('messenger'); setStory('messenger'); }
    }
    previous.current = progress;
  }, [progress, story, fractions, messengerArrival]);

  function resetMilestones() { previous.current = null; notified.current = new Set(); }
  function changeMode(value) { resetMilestones(); setPlaying(false); setMode(value); }

  return <>
    <a className="skip" href="#journey">Skip to journey stops</a>
    <header><div className="brand-group"><img className="brand-image" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREsRH71A-Yo4iov5rjOM4eX1pIAMN-rvJKg1SmNDrwHvuOlFGMSZ-LFa4&s=10" alt="" /><a className="brand" href="./"><span>Pushpaqa Vimana tracker<small>The Journey of Darkness to Light</small></span></a></div><div className="header-note">An epic journey. A million lines of diyas.</div><span className="edition">A RAMAYANA JOURNEY</span></header>
    <main>
      <section className="intro"><div><p className="eyebrow">FROM LANKA TO THE HEARTS OF BILLIONS</p><h1>Every light leads <em>home.</em></h1><p className="intro-copy">This Diwali season, track the live location of Pushpaqa Vimana</p></div><div className="clock-block"><span className="eyebrow">INDIA STANDARD TIME</span><time id="clock">{time(now)}</time><span id="mode-label">{mode === 'replay' ? `EXPLORING ${year} · NOT LIVE` : `LIVE CLOCK · ${year} FESTIVAL FLIGHT`}</span></div></section>
      <section className="tracker" aria-label="Flight tracker">
        <FlightMap progress={progress} span={span} status={status} onStory={setStory} flowers={flowers} diya={diya} />
        <aside className="flight-panel"><p className="eyebrow">THE CELESTIAL FLIGHT</p><div className="flight-heading"><h2>Pushpaqa Vimana</h2></div><p className="flight-description">Carrying hope, heading home.</p>
          <div className="destination"><span>{arrived ? 'DESTINATION REACHED' : raw < 0 ? 'DEPARTING FROM' : 'NEXT DESTINATION'}</span><h3>{next.name}</h3><p>{next.detail}</p></div>
          <div className="arrival"><span>AYODHYA ARRIVAL · DIWALI SUNSET</span><strong>{formatJourneyDate(timing.arrival)} IST</strong><small>{arrived ? 'The lights have led them home.' : `${Math.floor(remaining / 86400000)}d ${Math.floor(remaining / 3600000) % 24}h ${Math.floor(remaining / 60000) % 60}m ${mode === 'replay' ? 'of journey remaining' : 'until homecoming'}`}</small></div>
          <div className="metrics"><div><span>DISTANCE TO AYODHYA</span><strong>{Math.ceil(totalDistance * (1 - covered)).toLocaleString('en-IN')} <i>km</i></strong><small>Remaining along our interpretive route</small></div><div><span>ALTITUDE</span><strong>{raw <= 0 || arrived ? '0' : (holding ? 0.5 : 2 + Math.sin(covered * Math.PI) * 6).toFixed(1)} <i>yojanas</i></strong></div><div><span>CRUISING SPEED</span><strong>{raw <= 0 ? 'At rest' : arrived ? 'Home at last' : holding ? 'Hovering' : 'Speed of thought'}</strong></div></div>
          <p className="terrain">{arrived ? 'On the ground in Ayodhya' : holding ? 'Above Bharadvaja’s ashram, at the meeting of rivers' : leg === 3 ? 'Above the Vindhya region' : terrain}</p>
          <BharataAlert scout={scout} timing={timing} onStory={() => setStory('messenger')} />
          <details className="passengers"><summary>Passenger manifest · 6 featured companions</summary><p>Rama, Sita, Lakshmana, Vibhishana, Sugriva, and Hanuman</p><small>A storytelling roster, not an exhaustive live manifest. Hanuman travels ahead to announce Rama's return.</small></details><p className="metric-note">Altitude and speed are imaginative. Distance follows the modern mapped route, not a historical measurement.</p>
        </aside>
      </section>
      <section className="festival" aria-label="Festival activities"><Community onLight={() => setDiya({ coords: position(progress, span).coords, id: Date.now() })} /><div className="festival-actions"><p className="eyebrow">A CELESTIAL CELEBRATION</p><h2>Let joy take flight.</h2><button onClick={() => setFlowers({ coords: position(progress, span).coords, id: Date.now() })}>Pushpa Vrishti · Shower flowers</button><p>Marigold and jasmine petals fall over the Vimana's current location.</p></div></section>
      <Timeline year={year} timing={timing} progress={progress} mode={mode} playing={playing}
        onYear={value => { resetMilestones(); setStory(null); setPlaying(false); setYear(value); setReplay(0); setMode('replay'); }}
        onScrub={value => { resetMilestones(); setStory(null); setPlaying(false); setMode('replay'); setReplay(value); }}
        onMode={changeMode}
        onPlay={() => { resetMilestones(); setMode('replay'); if (mode === 'live' || replay >= 1) setReplay(0); setPlaying(!playing); }} />
      <section id="journey" className="journey"><div className="section-heading"><div><p className="eyebrow">A ROUTE WOVEN WITH STORIES</p><h2>Seven stops. One homecoming.</h2></div><p>Select a stop to discover its story.</p></div><ol id="stops">{stops.map((stop, i) => <li key={stop.name} className={[progress >= fractions[i] ? 'visited' : '', (arrived ? i === stops.length - 1 : i === leg) ? 'current' : ''].join(' ')}><button onClick={() => setStory(i)}><span className="stop-number">{String(i + 1).padStart(2, '0')}</span><span className="stop-name">{stop.name}</span><span className="stop-region">{stop.region.split(' · ')[0]}</span><span className="stop-time">{time(timing.departure + fractions[i] * (timing.arrival - timing.departure))}</span></button></li>)}</ol></section>
      <footer><p>Inspired by Valmiki's Ramayana. Made for the wonder of the journey.</p><p>The route uses traditional modern identifications, not a claim of historical certainty. Deepavali's homecoming association is a living tradition; the epic does not date this flight to Deepavali.</p><a href="https://en.wikipedia.org/wiki/Ramayana" target="_blank" rel="noreferrer">Learn about the Ramayana ↗</a></footer>
    </main><Story index={story} onClose={() => setStory(null)} />
  </>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
