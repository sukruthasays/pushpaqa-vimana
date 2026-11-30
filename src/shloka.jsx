// The verse Rama speaks to Sita over this place, shown in each stop's story card.
export function Shloka({ verse }) {
  const [first, second] = verse.sa.split(' । ');
  const [roman, roman2] = verse.iast.split(' | ');
  return <section className="shloka" aria-label={`Shloka, ${verse.ref}`}>
    <h3>Rama’s words from the Vimana</h3>
    <p className="shloka-sa" lang="sa"><span>{first} ।</span><span>{second}</span></p>
    <p className="shloka-iast" lang="sa-Latn"><span>{roman} |</span><span>{roman2}</span></p>
    <p className="shloka-meaning">{verse.meaning}</p>
    <small className="shloka-ref">Valmiki Ramayana, {verse.ref}</small>
  </section>;
}
