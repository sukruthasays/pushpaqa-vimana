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
test('every milestone is visited at its scheduled time', () => {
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

import { plan, messenger, messengerRoute, messengerSpeed, SPEED_OF_SOUND, PRAYAGRAJ, MESSENGER_MS } from '../src/journey.js';
import { festivalSchedule } from '../src/calendar.js';

const festivalSpan = (({ departure, arrival }) => arrival - departure)(festivalSchedule(2026));
for (const [label, span] of [['single-day schedule', undefined], ['Dussehra-to-Diwali festival flight', festivalSpan]]) {
  const { holdStart, holdEnd, messengerArrival, fractions: times } = plan(span);
  const ms = span ?? 10 * 3600000;

  test(`${label}: the Vimana hovers at Prayagraj while Hanuman runs ahead`, () => {
    assert.ok(holdStart > 0.8 && holdEnd < 1 && holdEnd > holdStart);
    for (const p of [holdStart, (holdStart + holdEnd) / 2, holdEnd - 1e-9]) {
      const here = position(p, span);
      assert.ok(here.holding);
      assert.deepEqual(here.coords, stops[PRAYAGRAJ].coords);
    }
    assert.ok(!position(holdStart - 1e-9, span).holding);
    assert.ok(!position(holdEnd, span).holding);
    assert.equal(times[PRAYAGRAJ], holdStart);
    assert.equal(times.at(-1), 1);
    assert.ok((holdEnd - holdStart) * ms <= 12 * 3600000, 'hover lasts at most overnight');
  });

  test(`${label}: Hanuman stays aboard, streaks to Nandigrama in six minutes, then delivers the message`, () => {
    assert.equal(messenger(holdStart - 1e-9, span).phase, 'aboard');
    const start = messenger(holdStart, span);
    assert.equal(start.phase, 'en-route');
    assert.deepEqual(start.coords, messengerRoute[0]);
    const mid = messenger((holdStart + messengerArrival) / 2, span);
    assert.ok(mid.remaining > 0 && mid.remaining < start.remaining);
    const done = messenger(messengerArrival, span);
    assert.equal(done.phase, 'delivered');
    assert.deepEqual(done.coords, messengerRoute.at(-1));
    assert.ok(Math.abs((messengerArrival - holdStart) * ms - MESSENGER_MS) < 1);
    assert.ok(messengerArrival < holdEnd, 'message arrives while the Vimana is still hovering');
    assert.equal(messenger(1, span).phase, 'home');
  });
}

test('Hanuman is genuinely supersonic', () => {
  assert.ok(messengerSpeed > SPEED_OF_SOUND, `${messengerSpeed} km/h`);
  assert.ok(messengerSpeed < 5 * SPEED_OF_SOUND);
});
