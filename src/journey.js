import SunCalc from 'suncalc';

export const stops = [
  { name: 'Lanka', region: 'SRI LANKA', coords: [6.93, 79.86], detail: 'The journey begins', story: 'After the war in Lanka, the Pushpaqa Vimana carries Rama, Sita, Lakshmana, and their companions toward Ayodhya. As they fly, Rama points out places that shaped their long journey.', culture: 'Lanka is traditionally associated with Sri Lanka. This departure pin near Colombo is illustrative: the epic does not establish a modern airport or an agreed modern location for Ravana’s capital.', source: 'Yuddha Kanda, the departure and aerial homeward journey.' },
  { name: 'Rameswaram', region: 'TAMIL NADU', coords: [9.288, 79.313], detail: 'Across the ocean bridge', story: 'Looking down over the sea, Rama shows Sita the bridge built by the vanara army to reach Lanka. The flight retraces the crossing that made their reunion possible.', culture: 'Rameswaram is a major pilgrimage town. The chain of shoals between India and Sri Lanka is traditionally called Rama Setu; the map traces an interpretive crossing, not a navigable flight corridor.', source: 'Yuddha Kanda, the bridge recalled on the return flight.' },
  { name: 'Kishkindha', region: 'HAMPI · KARNATAKA', coords: [15.335, 76.46], detail: 'The land of friendship', story: 'Kishkindha recalls Rama’s alliance with Sugriva and the devotion of Hanuman. In the return-flight narrative, Sita asks that the vanara companions’ wives join the journey.', culture: 'The rocky landscape around Hampi and Anegundi is traditionally associated with Kishkindha. Hampi is also known for the much later monuments of the Vijayanagara empire.', source: 'Kishkindha Kanda; Yuddha Kanda, the return journey.' },
  { name: 'Panchavati', region: 'NASHIK · MAHARASHTRA', coords: [20.006, 73.791], detail: 'Memories beside the Godavari', story: 'Panchavati recalls the forest home of Rama, Sita, and Lakshmana, and the events leading to Sita’s abduction. On the aerial journey Rama remembers the hermitage and the places of their exile.', culture: 'Panchavati in modern Nashik is a traditional identification of this setting. The Godavari river and its ghats remain central to the city’s sacred geography.', source: 'Aranya Kanda; Yuddha Kanda, recollections of the forest.' },
  { name: 'Chitrakoot', region: 'UTTAR PRADESH / MADHYA PRADESH', coords: [25.178, 80.865], detail: 'A reunion remembered', story: 'Chitrakuta was an early refuge during exile and the setting of Bharata’s moving appeal for Rama to return. Rama held to his promise; Bharata took his sandals as a symbol of the absent king.', culture: 'Modern Chitrakoot straddles the Uttar Pradesh and Madhya Pradesh region. Its Mandakini riverfront and Kamadgiri hill are important pilgrimage places.', source: 'Ayodhya Kanda; Yuddha Kanda, Chitrakuta seen on the return.' },
  { name: 'Prayagraj', region: 'UTTAR PRADESH', coords: [25.435, 81.846], detail: 'At the meeting of rivers', story: 'Before the final homecoming, Rama visits the hermitage of the sage Bharadvaja. Hanuman goes ahead to bring Bharata the news that Rama is returning.', culture: 'Prayagraj is associated with Bharadvaja’s hermitage and the confluence of the Ganga and Yamuna, with the Sarasvati present in sacred tradition.', source: 'Yuddha Kanda, Bharadvaja’s hermitage and Hanuman’s message.' },
  { name: 'Ayodhya', region: 'UTTAR PRADESH', coords: [26.793, 82.199], detail: 'Home, at last', story: 'The exile ends with reunion in Ayodhya and Rama’s coronation. This tracker imagines the final approach at sunset, with a growing constellation of lamps welcoming the travelers home.', culture: 'Many Deepavali traditions celebrate Rama’s return to Ayodhya through the lighting of diyas. That festival association and our sunset schedule are devotional storytelling, not a date or flight timetable stated in Valmiki’s text.', source: 'Yuddha Kanda, the homecoming and coronation; later Deepavali tradition.' },
];

const radians = n => n * Math.PI / 180;
export function distance(a, b) {
  const dLat = radians(b[0] - a[0]);
  const dLon = radians(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
export const lengths = stops.slice(1).map((stop, i) => distance(stops[i].coords, stop.coords));
export const totalDistance = lengths.reduce((sum, length) => sum + length, 0);
export const fractions = [0];
lengths.forEach(length => fractions.push(fractions.at(-1) + length / totalDistance));
fractions[fractions.length - 1] = 1;

export function schedule(date) {
  const noon = new Date(`${date}T12:00:00+05:30`);
  if (!Number.isFinite(noon.getTime())) throw new Error('Invalid flight date');
  const arrival = SunCalc.getTimes(noon, ...stops.at(-1).coords).sunset.getTime();
  return { departure: arrival - 10 * 3600000, arrival };
}

export function position(progress) {
  const p = Math.max(0, Math.min(1, progress));
  let leg = lengths.length - 1;
  for (let i = 0; i < lengths.length; i++) {
    if (p < fractions[i + 1]) { leg = i; break; }
  }
  const local = (p - fractions[leg]) / (fractions[leg + 1] - fractions[leg]);
  const a = stops[leg].coords;
  const b = stops[leg + 1].coords;
  return { coords: a.map((n, i) => n + (b[i] - n) * local), leg, progress: p };
}
