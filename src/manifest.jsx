import { useId, useState } from 'react';

// "Who's On Board?" Character notes paraphrase Valmiki's Ramayana; see `source` on each card.
export const passengers = [
  {
    id: 'rama', name: 'Rama', title: 'Prince of Ayodhya', glyph: 'रा',
    why: 'His fourteen years of exile are over. He is going home to his mothers, to Bharata, and to the throne he gave up to keep his father’s word.',
    role: 'He led the alliance that crossed the ocean and defeated Ravana. From the Vimana he points out to Sita the places of their long journey.',
    source: 'Yuddha Kanda, the return flight',
  },
  {
    id: 'sita', name: 'Sita', title: 'Princess of Mithila', glyph: 'सी',
    why: 'Rescued from Lanka, she returns to Ayodhya at Rama’s side to be crowned queen.',
    role: 'Held captive in Ravana’s Ashoka grove, she never gave in. On the flight she asks that the vanara wives come too, so the Vimana stops at Kishkindha.',
    source: 'Sundara and Yuddha Kandas',
  },
  {
    id: 'lakshmana', name: 'Lakshmana', title: 'Rama’s brother', glyph: 'ल',
    why: 'He chose to share Rama’s exile from the first day, and now shares the homecoming.',
    role: 'He guarded Rama and Sita through fourteen years in the forest and fought beside Rama in Lanka, where Hanuman’s healing herbs saved his life.',
    source: 'Ayodhya and Yuddha Kandas',
  },
  {
    id: 'vibhishana', name: 'Vibhishana', title: 'New king of Lanka', glyph: 'वि',
    why: 'He offered Rama the Pushpaka Vimana, and comes to Ayodhya to see Rama crowned.',
    role: 'Ravana’s younger brother, he urged Ravana to return Sita. When Ravana refused, he crossed over to Rama, who crowned him king of Lanka after the war.',
    source: 'Yuddha Kanda',
  },
  {
    id: 'sugriva', name: 'Sugriva', title: 'King of Kishkindha', glyph: 'सु',
    why: 'Rama’s sworn friend, he travels with his ministers to witness the coronation.',
    role: 'Rama helped him regain his kingdom; in return Sugriva sent the vanara army searching for Sita in every direction and led it into battle.',
    source: 'Kishkindha and Yuddha Kandas',
  },
  {
    id: 'hanuman', name: 'Hanuman', title: 'Rama’s messenger', glyph: 'ह',
    why: 'Devoted to Rama, he rides along to the end. At Prayagraj Rama sends him ahead to tell Bharata they are coming home.',
    role: 'He leapt the ocean, found Sita in Lanka, set the city ablaze, and carried a mountain of healing herbs to save Lakshmana.',
    source: 'Sundara and Yuddha Kandas',
  },
  {
    id: 'jambavan', name: 'Jambavan', title: 'King of the bears', glyph: 'जा',
    why: 'The eldest of the allies, he comes with the vanara and bear host to honour Rama’s return.',
    role: 'A wise elder counsellor, he reminded Hanuman of his own strength so that Hanuman could make the great leap to Lanka.',
    source: 'Kishkindha and Yuddha Kandas',
  },
  {
    id: 'vanara-wives', name: 'The Vanara wives', title: 'Tara, Ruma & companions', glyph: 'ता',
    why: 'Sita asked that they share in the celebration, so the Vimana stops at Kishkindha for Tara, Ruma, and the other vanara women.',
    role: 'Tara, wise queen and mother of Angada, counselled peace between Sugriva and Lakshmana. Ruma is Sugriva’s queen, restored to him with Rama’s help.',
    source: 'Kishkindha and Yuddha Kandas',
  },
];

// `scout` is Hanuman's messenger state from journey.js (phase: aboard | en-route | delivered | home).
export function Manifest({ scout }) {
  const [open, setOpen] = useState(null);
  const base = useId();
  const away = scout?.phase === 'en-route' || scout?.phase === 'delivered';
  const status = id => id === 'hanuman' && away ? (scout.phase === 'en-route' ? 'Racing to Nandigrama' : 'Ahead at Nandigrama') : scout?.phase === 'home' ? 'In Ayodhya' : 'Aboard';
  const person = passengers.find(p => p.id === open);
  return <section className="manifest" aria-label="Who's on board? Passenger manifest">
    <p className="eyebrow">WHO’S ON BOARD?</p>
    <p className="manifest-hint">Tap a traveller to meet them.</p>
    <ul className="manifest-list">
      {passengers.map(p => <li key={p.id}>
        <button className={`passenger${open === p.id ? ' open' : ''}${p.id === 'hanuman' && away ? ' away' : ''}`} aria-expanded={open === p.id} aria-controls={`${base}-card`} onClick={() => setOpen(open === p.id ? null : p.id)}>
          <span className="passenger-glyph" aria-hidden="true">{p.glyph}</span>
          <span className="passenger-name">{p.name}</span>
          <span className="passenger-status">{status(p.id)}</span>
        </button>
      </li>)}
    </ul>
    <div id={`${base}-card`} className="passenger-card" role="region" aria-live="polite" aria-label={person ? `${person.name} character card` : 'Character card'} hidden={!person}>
      {person && <>
        <div className="passenger-card-head"><span className="passenger-glyph" aria-hidden="true">{person.glyph}</span><div><h4>{person.name}</h4><small>{person.title}</small></div>
          <button className="passenger-close" aria-label={`Close ${person.name}'s card`} onClick={() => setOpen(null)}>×</button></div>
        <h5>Why they’re flying to Ayodhya</h5><p>{person.why}</p>
        <h5>Their part in the journey</h5><p>{person.role}</p>
        {person.id === 'hanuman' && away && <p className="passenger-away">Right now Hanuman is off the Vimana, carrying Rama’s message to Bharata.</p>}
        <small className="passenger-source">{person.source}</small>
      </>}
    </div>
    <small className="manifest-note">A storytelling roster of featured travellers. The epic’s Vimana also carries the vanara and bear host.</small>
  </section>;
}
