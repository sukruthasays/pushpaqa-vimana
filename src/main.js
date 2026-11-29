import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import { stops, fractions, schedule, position } from './journey.js';

const $ = id => document.getElementById(id);
const indiaDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const time = n => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }).format(n);
$('flight-date').value = indiaDate();
let timing = schedule($('flight-date').value);
let mode = 'live';
let replayProgress = 0;
let playing = false;
let lastFrame = performance.now();
let previousProgress = null;
let notified = new Set();

const map = L.map('map', { zoomControl: false, scrollWheelZoom: false }).setView([18, 80], 5);
L.control.zoom({ position: 'topright' }).addTo(map);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', maxZoom: 19,
}).addTo(map);
const route = stops.map(s => s.coords);
L.polyline(route, { color: '#d2aa62', weight: 2, opacity: 0.5, dashArray: '5 8' }).addTo(map);
const traveled = L.polyline([], { color: '#f2c779', weight: 3, opacity: 0.95 }).addTo(map);
const fit = () => map.fitBounds(L.latLngBounds(route), { padding: [45, 60] });
fit();
$('fit-map').addEventListener('click', fit);

function openStory(i) {
  const stop = stops[i];
  $('story-region').textContent = stop.region;
  $('story-title').textContent = stop.name;
  $('story-text').textContent = stop.story;
  $('story-culture').textContent = stop.culture;
  $('story-source').textContent = `Story reference: ${stop.source}`;
  if (!$('story').open) $('story').showModal();
}
$('story').setAttribute('aria-labelledby', 'story-title');
$('close-story').addEventListener('click', () => $('story').close());
$('story').addEventListener('click', event => { if (event.target === $('story')) { const r = $('story').getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) $('story').close(); } });

stops.forEach((stop, i) => {
  const marker = L.marker(stop.coords, { icon: L.divIcon({ className: 'stop-pin', html: '<span></span>', iconSize: [16, 16], iconAnchor: [8, 8] }), title: `Read the story of ${stop.name}`, keyboard: true }).addTo(map);
  marker.bindTooltip(stop.name, { permanent: true, direction: i % 2 ? 'left' : 'right', offset: [i % 2 ? -10 : 10, 0], className: 'place-label' });
  marker.on('click', () => openStory(i));
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.innerHTML = `<span class="stop-number">${String(i + 1).padStart(2, '0')}</span><span class="stop-name">${stop.name}</span><span class="stop-region">${stop.region.split(' · ')[0]}</span><span class="stop-time">${time(timing.departure + fractions[i] * (timing.arrival - timing.departure))}</span>`;
  button.addEventListener('click', () => openStory(i));
  item.append(button);
  $('stops').append(item);
});
const vimana = L.marker(route[0], { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'vimana', html: '<div><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 5 40 20 40 29 51 35 55 46 9 46 13 35 24 29 24 20Z"/><path d="M18 47 14 54 50 54 46 47M21 35H43M25 22H39M32 9V2"/><path d="M25 45V36M39 45V36M32 45V30"/></svg></div>', iconSize: [52, 52], iconAnchor: [26, 26] }) }).addTo(map);

function setMode(next) {
  mode = next;
  playing = false;
  $('play').textContent = 'Play replay';
  previousProgress = null;
  notified = new Set();
  for (const id of ['live', 'replay']) { const active = id === next; $(id).classList.toggle('active', active); $(id).setAttribute('aria-pressed', String(active)); }
  $('replay-controls').hidden = next !== 'replay';
  render();
}
$('live').addEventListener('click', () => setMode('live'));
$('replay').addEventListener('click', () => setMode('replay'));
$('progress').addEventListener('input', e => { replayProgress = Number(e.target.value) / 1000; previousProgress = null; notified = new Set(); render(); });
$('play').addEventListener('click', () => { if (replayProgress >= 1) { replayProgress = 0; notified = new Set(); } playing = !playing; $('play').textContent = playing ? 'Pause replay' : 'Play replay'; });
$('flight-date').addEventListener('change', () => {
  if (!$('flight-date').value || !$('flight-date').validity.valid) return;
  timing = schedule($('flight-date').value);
  previousProgress = null;
  notified = new Set();
  document.querySelectorAll('.stop-time').forEach((el, i) => { el.textContent = time(timing.departure + fractions[i] * (timing.arrival - timing.departure)); });
  render();
});

function render() {
  const now = Date.now();
  $('clock').textContent = time(now);
  const raw = mode === 'live' ? (now - timing.departure) / (timing.arrival - timing.departure) : replayProgress;
  const { coords, leg, progress } = position(raw);
  vimana.setLatLng(coords);
  traveled.setLatLngs([...route.slice(0, leg + 1), coords]);
  const arrived = progress >= 1;
  $('flight-status').textContent = raw < 0 ? 'Awaiting departure in Lanka' : arrived ? 'Home in Ayodhya' : `En route to ${stops[leg + 1].name}`;
  $('leg-label').textContent = arrived ? 'DESTINATION REACHED' : raw < 0 ? 'DEPARTING FROM' : 'NEXT DESTINATION';
  const next = arrived ? stops.at(-1) : raw < 0 ? stops[0] : stops[leg + 1];
  $('next-stop').textContent = next.name;
  $('next-detail').textContent = next.detail;
  $('arrival-time').textContent = `${time(timing.arrival)} IST`;
  const remaining = Math.max(0, timing.arrival - (mode === 'live' ? now : timing.departure + progress * (timing.arrival - timing.departure)));
  $('countdown').textContent = arrived ? 'The lights have led them home.' : `${Math.floor(remaining / 3600000)}h ${Math.floor(remaining / 60000) % 60}m until homecoming`;
  $('diyas').textContent = Math.floor(progress * 1000000).toLocaleString('en-IN');
  $('altitude').innerHTML = `${raw <= 0 || arrived ? '0' : (2 + Math.sin(progress * Math.PI) * 6).toFixed(1)} <i>yojanas</i>`;
  $('speed').textContent = raw <= 0 ? 'At rest' : arrived ? 'Home at last' : 'Mind-speed';
  $('mode-label').textContent = mode === 'replay' ? 'REPLAY · NOT LIVE' : $('flight-date').value === indiaDate() ? 'LIVE CLOCK · DAILY REHEARSAL' : 'LIVE CLOCK · SELECTED DATE';
  document.querySelectorAll('#stops li').forEach((item, i) => { item.classList.toggle('visited', progress >= fractions[i]); item.classList.toggle('current', arrived ? i === stops.length - 1 : i === leg); });
  if (previousProgress !== null && progress > previousProgress) {
    const reached = fractions.findIndex((f, i) => i > 0 && previousProgress < f && progress >= f && !notified.has(i));
    if (reached !== -1) { notified.add(reached); if (!$('story').open) openStory(reached); }
  }
  previousProgress = progress;
}
render();
setInterval(render, 1000);
function animate(now) {
  const elapsed = Math.min(now - lastFrame, 1000);
  lastFrame = now;
  if (playing && !$('story').open) {
    replayProgress = Math.min(1, replayProgress + elapsed / 120000);
    $('progress').value = String(Math.round(replayProgress * 1000));
    if (replayProgress >= 1) { playing = false; $('play').textContent = 'Play replay'; }
    render();
  } else if (mode === 'live' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const p = (Date.now() - timing.departure) / (timing.arrival - timing.departure);
    const state = position(p);
    vimana.setLatLng(state.coords);
    traveled.setLatLngs([...route.slice(0, state.leg + 1), state.coords]);
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
