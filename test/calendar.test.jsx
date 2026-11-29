import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { festivalDates, festivalSchedule, journeyInstant, supportedYears, calendarSources } from '../src/calendar.js';
import { Timeline } from '../src/Timeline.jsx';
import { position, stops } from '../src/journey.js';

test('Ayodhya Panchang fixtures include regional date distinctions', () => {
  assert.deepEqual(festivalDates[2024], ['2024-10-12', '2024-11-01']);
  assert.deepEqual(festivalDates[2025], ['2025-10-02', '2025-10-21']);
  assert.deepEqual(festivalDates[2026], ['2026-10-20', '2026-11-08']);
  assert.match(calendarSources(2026).diwali, /geoname-id=1278094/);
});
test('all supported flights span Dussehra sunrise to Diwali sunset in IST', () => {
  const date = value => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(value);
  supportedYears.forEach(year => {
    const timing = festivalSchedule(year);
    assert.equal(date(timing.departure), timing.dussehra);
    assert.equal(date(timing.arrival), timing.diwali);
    assert.ok(timing.arrival - timing.departure > 18 * 86400000);
    assert.ok(timing.arrival - timing.departure < 22 * 86400000);
    assert.equal(journeyInstant(timing, 0), timing.departure);
    assert.equal(journeyInstant(timing, 1), timing.arrival);
  });
  assert.throws(() => festivalSchedule(2031), RangeError);
});
test('scrubbing works in both directions with exact route endpoints', () => {
  const timing = festivalSchedule(2028);
  assert.ok(journeyInstant(timing, 0.8) > journeyInstant(timing, 0.2));
  assert.deepEqual(position(1).coords, stops.at(-1).coords);
  assert.deepEqual(position(0).coords, stops[0].coords);
  assert.equal(journeyInstant(timing, -1), timing.departure);
});
test('timeline is always available, year-selectable, and labels exploration', () => {
  const html = renderToStaticMarkup(<Timeline year={2026} timing={festivalSchedule(2026)} progress={0.5} mode="replay" playing={false} />);
  assert.match(html, /Festival year/);
  assert.match(html, /Exploring · Not live/);
  assert.match(html, /type="range"/);
  assert.match(html, /aria-valuetext=/);
  assert.match(html, /2024/);
  assert.match(html, /2030/);
});
