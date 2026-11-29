import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Community, Narration, Soundscape } from '../src/festival.jsx';

test('unconfigured community counter is explicitly local', () => {
  const html = renderToStaticMarkup(<Community onLight={() => {}} />);
  assert.match(html, /local preview, not a global count/);
  assert.match(html, /Light a diya/);
});

test('sitar music is opt-in: no SoundCloud embed until play is pressed', () => {
  const html = renderToStaticMarkup(<Soundscape terrain="Ocean crossing" quiet={false} />);
  assert.match(html, /aria-pressed="false"/);
  assert.match(html, /Play sitar music/);
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /Sitar music volume/);
  assert.match(html, /Shiv Kailash \(Live in Mumbai\)/);
  assert.match(html, /Rishab Rikhiram Sharma/);
  assert.match(html, /href="https:\/\/soundcloud\.com\/rishabsmusic\/shiv-kailash-live-in-mumbai-rishab-rikhiram-sharma"/);
});

test('narration requires an explicit click and identifies paraphrased content', () => {
  const html = renderToStaticMarkup(<Narration text="The journey home" />);
  assert.match(html, /Listen to this story/);
  assert.match(html, /not a Sanskrit recitation/);
});
