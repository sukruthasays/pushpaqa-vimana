import { useEffect, useRef, useState } from 'react';

export const TRACK = {
  title: 'Kautilya (Tour Version)',
  artist: 'Rishab Rikhiram Sharma',
  url: 'https://soundcloud.com/rishabsmusic/kaultilya-tour-version',
  artistUrl: 'https://soundcloud.com/rishabsmusic',
  api: 'https://api.soundcloud.com/tracks/soundcloud%3Atracks%3A1939212788',
};
const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(TRACK.api)}&auto_play=true&visual=false&show_comments=false&show_reposts=false&show_teaser=false&hide_related=true`;

let widgetApi;
function loadWidgetApi() {
  if (window.SC?.Widget) return Promise.resolve(window.SC);
  widgetApi ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.onload = () => window.SC?.Widget ? resolve(window.SC) : reject(new Error('SoundCloud unavailable'));
    script.onerror = () => { widgetApi = undefined; script.remove(); reject(new Error('SoundCloud unavailable')); };
    document.head.append(script);
  });
  return widgetApi;
}

// The SoundCloud player is only embedded after the visitor opts in.
// Pass `enabled` and `onEnabledChange` to control playback from outside (e.g. Play Journey).
export function Soundscape({ quiet = false, enabled: controlled, onEnabledChange }) {
  const [uncontrolled, setUncontrolled] = useState(false);
  const enabled = controlled ?? uncontrolled;
  const setEnabled = value => { const next = typeof value === 'function' ? value(enabled) : value; setUncontrolled(next); onEnabledChange?.(next); };
  const [volume, setVolume] = useState(25);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const frame = useRef(null);
  const widget = useRef(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    loadWidgetApi().then(SC => {
      if (!active || !frame.current) return;
      const player = SC.Widget(frame.current);
      widget.current = player;
      player.bind(SC.Widget.Events.READY, () => { if (active) setReady(true); });
      player.bind(SC.Widget.Events.PLAY, () => { if (active) setPlaying(true); });
      player.bind(SC.Widget.Events.PAUSE, () => { if (active) setPlaying(false); });
      player.bind(SC.Widget.Events.FINISH, () => { if (active) setPlaying(false); });
    }).catch(() => { if (active) { setError('SoundCloud could not load. Please try again later.'); setEnabled(false); } });
    // Removing the iframe stops playback. Don't call the widget here: by the time this
    // cleanup runs the iframe is already detached and widget calls throw, crashing the app.
    return () => { active = false; widget.current = null; setReady(false); setPlaying(false); };
  }, [enabled]);
  useEffect(() => { if (ready) send(player => player.setVolume(volume)); }, [volume, ready]);
  useEffect(() => {
    if (ready) send(player => quiet ? player.pause() : player.play());
  }, [quiet, ready]);
  function send(command) {
    if (!widget.current || !frame.current?.isConnected) return;
    try { command(widget.current); } catch { /* Player went away mid-call; nothing left to control. */ }
  }
  function toggle() { setError(''); setEnabled(value => !value); }
  const status = error || (enabled && quiet ? 'Music paused for story.' : enabled && ready && !playing ? 'If the track does not start, press play in the SoundCloud player.' : '');
  return <div className="soundscape">
    <button aria-pressed={enabled} onClick={toggle}>{enabled ? 'Stop sitar music' : 'Play sitar music'}</button>
    <label>Volume <input aria-label="Sitar music volume" type="range" min="0" max="100" value={volume} onChange={event => setVolume(Number(event.target.value))} /></label>
    {enabled && <iframe ref={frame} className="soundcloud-player" title={`${TRACK.title} by ${TRACK.artist} on SoundCloud`} src={embedUrl} height="166" allow="autoplay; encrypted-media" loading="eager" />}
    <small><a href={TRACK.url} target="_blank" rel="noreferrer">{TRACK.title}</a> · <a href={TRACK.artistUrl} target="_blank" rel="noreferrer">{TRACK.artist}</a>, via SoundCloud. Loads from SoundCloud only after you press play. Pauses while story cards are open.</small>
    <small role="status">{status}</small>
  </div>;
}

export function Narration({ text }) {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, [text]);
  function toggle() {
    if (!window.speechSynthesis) { setError('Narration is unavailable. Read the story below.'); return; }
    window.speechSynthesis.cancel();
    if (speaking) { setSpeaking(false); return; }
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-IN'; speech.rate = 0.85;
    speech.onend = () => setSpeaking(false);
    speech.onerror = () => { setSpeaking(false); setError('Narration could not play. The full text is below.'); };
    setSpeaking(true); window.speechSynthesis.speak(speech);
  }
  return <div className="narration"><button onClick={toggle}>{speaking ? 'Stop narration' : 'Listen to this story'}</button><small role="status">{error || 'Optional browser narration · English paraphrase, not a Sanskrit recitation'}</small></div>;
}

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const connected = Boolean(url && key);
async function rpc(name, body = {}) {
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Community service unavailable');
  const result = await response.json();
  if (!Number.isSafeInteger(result) || result < 0) throw new Error('Invalid counter');
  return result;
}

export function Community({ onLight }) {
  const [count, setCount] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!connected) {
      try { setCount(Math.max(0, Number(localStorage.getItem('pushpaqa-diyas')) || 0)); } catch { setCount(0); }
      return;
    }
    let active = true;
    const refresh = () => rpc('diya_count').then(value => { if (active) setCount(value); }).catch(() => { if (active) setMessage('Community count unavailable. Please try again.'); });
    refresh(); const interval = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(interval); };
  }, []);
  async function light() {
    if (busy) return;
    setBusy(true);
    try {
      let value;
      if (connected) {
        let token = sessionStorage.getItem('pushpaqa-visitor');
        if (!token) { token = crypto.randomUUID(); sessionStorage.setItem('pushpaqa-visitor', token); }
        value = await rpc('light_diya', { visitor: token });
      } else {
        value = (count ?? 0) + 1;
        try { localStorage.setItem('pushpaqa-diyas', String(value)); } catch { /* The diya still works for this visit when storage is blocked. */ }
      }
      setCount(value); onLight(); setMessage('Your diya is glowing on the path home.');
    } catch { setMessage('Could not light a diya. Please wait a moment and try again.'); }
    finally { setBusy(false); }
  }
  return <div className="community"><p className="eyebrow">ONE SMALL LIGHT. A SHARED WELCOME.</p><h2>Light the way home.</h2><p><strong>{count === null ? '—' : count.toLocaleString('en-IN')}</strong> {connected ? 'community diyas · refreshes every 15 seconds' : 'diyas on this browser · local preview, not a global count'}</p><button disabled={busy} onClick={light}>{busy ? 'Lighting your diya…' : 'Light a diya'}</button><p role="status">{message}</p></div>;
}
