import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Community, Narration } from '../src/festival.jsx';

test('unconfigured community counter is explicitly local', () => {
  const html = renderToStaticMarkup(<Community onLight={() => {}} />);
  assert.match(html, /local preview, not a global count/);
  assert.match(html, /Light a diya/);
});

test('narration requires an explicit click and identifies paraphrased content', () => {
  const html = renderToStaticMarkup(<Narration text="The journey home" />);
  assert.match(html, /Listen to this story/);
  assert.match(html, /not a Sanskrit recitation/);
});
