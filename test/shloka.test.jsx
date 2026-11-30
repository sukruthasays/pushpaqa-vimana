import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { stops } from '../src/journey.js';
import { shlokas } from '../src/shlokas.js';
import { Shloka } from '../src/shloka.jsx';

test('every landmark has a Yuddha Kanda shloka, in route order', () => {
  assert.deepEqual(shlokas.map(s => s.stop), stops.map(s => s.name));
  for (const s of shlokas) {
    assert.match(s.ref, /^Yuddha Kanda 6\.126\.\d+/);
    assert.match(s.sa, /^[ऀ-ॿ\s]+ । [ऀ-ॿ\s]+ ॥$/, `${s.stop} Devanagari couplet`);
    assert.match(s.iast, /^[^|]+ \| [^|]+ \|\|$/, `${s.stop} transliteration`);
    assert.ok(s.meaning.length > 40);
  }
});

test('shloka card shows the verse, transliteration, meaning, and reference', () => {
  const html = renderToStaticMarkup(<Shloka verse={shlokas[6]} />);
  assert.match(html, /lang="sa"/);
  assert.match(html, /अयोध्यां कुरु वैदेहि प्रणामं पुनरागता ॥/);
  assert.match(html, /ayodhyāṃ kuru vaidehi/);
  assert.match(html, /bow to Ayodhya/);
  assert.match(html, /Valmiki Ramayana, Yuddha Kanda 6\.126\.55–56/);
});
