import { calendarSources, formatJourneyDate, journeyInstant, supportedYears } from './calendar.js';

export function Timeline({ year, timing, progress, mode, playing, onYear, onScrub, onMode, onPlay }) {
  const sources = calendarSources(year);
  return <section className="year-timeline" aria-label="Yearly festival flight timeline">
    <div className="timeline-heading"><div><p className="eyebrow">DUSSEHRA TO DIWALI · AYODHYA CALENDAR</p><h2>Travel through the festival season.</h2></div><label>Festival year <select value={year} onChange={event => onYear(Number(event.target.value))}>{supportedYears.map(value => <option key={value} value={value}>{value}</option>)}</select></label></div>
    <p>Explore the entire Lanka-to-Ayodhya flight anytime. Dates automatically follow Ayodhya's Panchang observances for your selected year.</p>
    <div className="mode-buttons"><button aria-pressed={mode === 'live'} className={mode === 'live' ? 'active' : ''} onClick={() => onMode('live')}>Live clock</button><button aria-pressed={mode === 'replay'} className={mode === 'replay' ? 'active' : ''} onClick={() => onMode('replay')}>Explore selected year</button></div>
    <label className="timeline-label" htmlFor="festival-progress">{mode === 'live' ? 'Live journey position' : 'Exploring · Not live'}<strong>{formatJourneyDate(journeyInstant(timing, progress))} IST</strong></label>
    <input id="festival-progress" type="range" min="0" max="10000" step="1" value={Math.round(progress * 10000)} aria-valuetext={`${formatJourneyDate(journeyInstant(timing, progress))} IST, ${Math.round(progress * 100)} percent of the journey`} onChange={event => onScrub(Number(event.target.value) / 10000)} />
    <div className="timeline-endpoints"><span><strong>Lanka · Dussehra</strong>{formatJourneyDate(timing.departure)} IST</span><span><strong>Ayodhya · Diwali</strong>{formatJourneyDate(timing.arrival)} IST</span></div>
    <button className="timeline-play" onClick={onPlay}>{playing ? 'Pause journey' : 'Play journey'}</button>
    <p className="calendar-note">Verified year range: 2024–2030. Ayodhya, Uttar Pradesh · Asia/Kolkata. Sources: <a href={sources.dussehra} target="_blank" rel="noreferrer">Dussehra</a> and <a href={sources.diwali} target="_blank" rel="noreferrer">Diwali / Lakshmi Puja</a> (Drik Panchang). Dates may differ from other regional calendars. Stretching the flight across this festival interval is a storytelling choice, not a duration stated in Valmiki's text.</p>
  </section>;
}
