import { useEffect, useRef, useState } from 'react';
import { startSitar } from './sitar.js';

export function Soundscape({ quiet = false }) {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(25);
  const [error, setError] = useState('');
  const context = useRef(null);
  const music = useRef(null);
  useEffect(() => {
    if (!enabled || quiet) return;
    const player = startSitar(context.current, 0);
    music.current = player;
    return () => { player.stop(); music.current = null; };
  }, [enabled, quiet]);
  useEffect(() => { music.current?.setVolume(volume / 100); }, [volume, enabled, quiet]);
  useEffect(() => () => { context.current?.close(); }, []);
  async function toggle() {
    if (enabled) { setEnabled(false); return; }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Audio unavailable');
      if (!context.current || context.current.state === 'closed') context.current = new Audio();
      await context.current.resume();
      setError(''); setEnabled(true);
    } catch { setError('Music is unavailable in this browser.'); }
  }
  return <div className="soundscape">
    <button aria-pressed={enabled} onClick={toggle}>{enabled ? 'Stop sitar music' : 'Play sitar music'}</button>
    <label>Volume <input aria-label="Sitar music volume" type="range" min="0" max="100" value={volume} onChange={event => setVolume(Number(event.target.value))} /></label>
    <small>Original synthesized sitar-inspired melody and drone. No streaming account needed. Pauses while story cards are open.</small>
    <small role="status">{error || (enabled && quiet ? 'Music paused for story.' : '')}</small>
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
