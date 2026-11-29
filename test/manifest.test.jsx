import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Manifest, passengers } from '../src/manifest.jsx';

const names = ['Rama', 'Sita', 'Lakshmana', 'Vibhishana', 'Sugriva', 'Hanuman', 'Jambavan', 'The Vanara wives'];

test('manifest lists every featured traveller as a closed, tappable button', () => {
  const html = renderToStaticMarkup(<Manifest scout={{ phase: 'aboard' }} />);
  for (const name of names) assert.match(html, new RegExp(`<span class="passenger-name">${name}</span>`));
  assert.equal((html.match(/aria-expanded="false"/g) || []).length, names.length);
  assert.match(html, /class="passenger-card"[^>]*hidden/);
});

test('every passenger card explains why they travel and what they did', () => {
  assert.deepEqual(passengers.map(p => p.name), names);
  for (const p of passengers) {
    assert.ok(p.why.length > 30, `${p.id} why`);
    assert.ok(p.role.length > 30, `${p.id} role`);
    assert.ok(p.source, `${p.id} source`);
  }
});

test('Hanuman is marked away while he races ahead to Nandigrama', () => {
  const racing = renderToStaticMarkup(<Manifest scout={{ phase: 'en-route' }} />);
  assert.match(racing, /passenger away/);
  assert.match(racing, /Racing to Nandigrama/);
  assert.equal((racing.match(/>Aboard</g) || []).length, names.length - 1);
  const home = renderToStaticMarkup(<Manifest scout={{ phase: 'home' }} />);
  assert.doesNotMatch(home, /passenger away/);
  assert.equal((home.match(/>In Ayodhya</g) || []).length, names.length);
});
