import test from 'node:test';
import assert from 'node:assert/strict';
import { stops, fractions, position, schedule, totalDistance } from '../src/journey.js';

test('route includes all seven stops in order', () => {
  assert.deepEqual(stops.map(s => s.name), ['Lanka', 'Rameswaram', 'Kishkindha', 'Panchavati', 'Chitrakoot', 'Prayagraj', 'Ayodhya']);
  assert.ok(totalDistance > 2500 && totalDistance < 4000);
});
test('positions clamp to departure and arrival', () => {
  assert.deepEqual(position(-1).coords, stops[0].coords);
  assert.deepEqual(position(2).coords, stops.at(-1).coords);
});
test('every milestone is visited at its distance-weighted position', () => {
  fractions.forEach((f, i) => {
    const actual = position(f).coords;
    actual.forEach((n, axis) => assert.ok(Math.abs(n - stops[i].coords[axis]) < 1e-8));
    if (i > 0) assert.ok(f > fractions[i - 1]);
  });
});
test('flight lasts ten hours and arrives at Ayodhya sunset', () => {
  const { departure, arrival } = schedule('2026-11-08');
  assert.equal(arrival - departure, 10 * 3600000);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(arrival));
  assert.ok(hour >= 16 && hour <= 18);
  assert.equal(schedule('2026-11-08').arrival, arrival);
});
test('sunset changes with the selected season', () => {
  const winter = schedule('2026-12-01').arrival;
  const summer = schedule('2026-06-01').arrival;
  assert.notEqual(new Date(winter).toISOString().slice(11, 16), new Date(summer).toISOString().slice(11, 16));
  assert.throws(() => schedule('not-a-date'));
});
