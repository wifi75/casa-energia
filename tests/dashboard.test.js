import { test } from "node:test";
import assert from "node:assert/strict";
import { addCard, CARD_TYPE } from "../custom_components/casa_energia/frontend/dashboard.js";

test("la card va in cima e il resto della plancia resta identico", () => {
  const old = { title: "x", views: [{ type: "sections", sections: [{ cards: [{ type: "a" }] }] }, { cards: [{ type: "b" }] }] };
  const copy = structuredClone(old);
  const one = addCard(old, 0).config, two = addCard(old, 1).config;
  assert.deepEqual(old, copy);
  assert.deepEqual(one.views[0].sections[0].cards, [{ type: CARD_TYPE }]);
  assert.deepEqual(one.views[0].sections.slice(1), copy.views[0].sections);
  assert.deepEqual(one.views[1], copy.views[1]);
  assert.deepEqual(two.views[1].cards, [{ type: CARD_TYPE }, { type: "b" }]);
});

test("non scrive dove non si può o dove c'è già", () => {
  for (const [config, i] of [[null, 0], [{ strategy: {} }, 0], [{ views: [] }, 0], [{ views: [{ strategy: {} }] }, 0], [{ views: [{ type: "panel", cards: [] }] }, 0], [{ views: [{ cards: [{ type: "stack", cards: [{ type: CARD_TYPE }] }] }] }, 0]]) {
    const r = addCard(config, i);
    assert.ok(r.error && !r.config, JSON.stringify(config));
  }
});

test("si può scegliere la colonna: la card va in cima a quella, le altre card restano", () => {
  const old = { views: [{ type: "sections", sections: [{ cards: [{ type: "a" }] }, { cards: [{ type: "b" }] }] }] };
  const next = addCard(old, 0, 1).config;
  assert.deepEqual(next.views[0].sections, [{ cards: [{ type: "a" }] }, { cards: [{ type: CARD_TYPE }, { type: "b" }] }]);
});
