// Imports the package by its own name, as an ES module, so Node picks
// index.mjs through the "import" condition of the exports map.
import test from 'node:test';
import assert from 'node:assert';
import React from 'react';
import TestRenderer from 'react-test-renderer';
import ScrollObserver, { useScrollObserver } from '@thisnamespace/scrollobserver';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act || TestRenderer.act;

let observers = [];

class FakeIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.targets = [];
    this.disconnected = false;
    observers.push(this);
  }
  observe(target) {
    this.targets.push(target);
  }
  disconnect() {
    this.disconnected = true;
  }
  fire(isIntersecting) {
    this.callback([{ isIntersecting }]);
  }
}

test.beforeEach(() => {
  observers = [];
  globalThis.IntersectionObserver = FakeIntersectionObserver;
});

test('the ES module build exports the component and the hook as functions', () => {
  assert.strictEqual(typeof ScrollObserver, 'function');
  assert.strictEqual(typeof useScrollObserver, 'function');
});

test('the ES module build renders a div, observes it and disconnects on unmount', () => {
  let renderer;
  act(() => {
    renderer = TestRenderer.create(React.createElement(ScrollObserver, {}), {
      createNodeMock: () => ({})
    });
  });
  assert.strictEqual(renderer.toJSON().type, 'div');
  assert.strictEqual(observers.length, 1);
  assert.strictEqual(observers[0].targets.length, 1);
  act(() => {
    renderer.unmount();
  });
  assert.strictEqual(observers[0].disconnected, true);
});
