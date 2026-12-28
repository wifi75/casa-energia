import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { CATALOG, LANGS, setLang, tr } from "../custom_components/casa_energia/frontend/i18n.js";
import { LOOKS, CHART_KINDS, SKIES, SECTIONS, KINDS, TEXT_GROUPS, computeModel, normalizeConfig, fmtPower, duration } from "../custom_components/casa_energia/frontend/model.js";

import { NEWS, GUIDE } from "../custom_components/casa_energia/frontend/help.js";

const dir = new URL("../custom_components/casa_energia/frontend/", import.meta.url);

test("ogni frase usata ha le quattro traduzioni, con gli stessi segnaposto", () => {
  const used = new Set([...Object.values(TEXT_GROUPS).flat(), ...[LOOKS, CHART_KINDS, SKIES, SECTIONS, KINDS].flatMap((list) => list.map(([, label]) => label))]);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".js") && f !== "i18n.js")) {
    for (const [, text] of readFileSync(new URL(file, dir), "utf8").matchAll(/\b(?:tr\(|say\(\w+, )\s*(?:[\w.]+ === "\w+" \? )?"((?:[^"\\]|\\.)*)"/g)) used.add(text.replaceAll("\\'", "'"));
    for (const [, a, b] of readFileSync(new URL(file, dir), "utf8").matchAll(/\b(?:tr\(|say\(\w+, )[\w.]+(?: === "\w+")? \? "([^"]*)" : "([^"]*)"/g)) used.add(a).add(b);
  }
  assert.ok(used.size > 150, `trovate solo ${used.size} frasi`);
  assert.deepEqual([...used].filter((t) => !CATALOG[t]), []);
  for (const [key, row] of Object.entries(CATALOG)) {
    assert.equal(row.length, LANGS.length - 1, key);
    const marks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    for (const text of row) assert.equal(marks(text), marks(key), `${key} -> ${text}`);
  }
});

test("lingua dell'utente, inglese se non prevista, numeri e nomi predefiniti", () => {
  assert.equal(setLang("fr-CA"), "fr");
  assert.equal(tr("Impianto {n}", { n: 2 }), "Installation 2");
  assert.equal(fmtPower(1500).n, "1,50");
  assert.equal(setLang("pl"), "en");
  assert.equal(fmtPower(1500).n, "1.50");
  assert.equal(duration(72), "3 days");
  const m = computeModel(normalizeConfig({ solar: [{ entity: "sensor.a" }], loads: [{ kind: "wash", power: "sensor.b" }] }), {}, 0);
  assert.deepEqual([m.solar[0].name, m.loads[0].name], ["Array 1", "Washing machine"]);
  setLang("it");
  assert.equal(tr("Salva"), "Salva");
});

test("nessun segnaposto resta chiuso fra apici, dove non viene sostituito", () => {
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".js") && f !== "art.js")) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), "utf8"), /'[^'`\n]*\$\{(tr|say)\([^'\n]*'/, file);
  }
});

test("novità aggiornate alla versione del manifest, e tradotte come la guida", () => {
  const { version } = JSON.parse(readFileSync(new URL("../manifest.json", dir), "utf8"));
  assert.equal(NEWS[0][0], version, "aggiungi le novità di questa versione in help.js");
  const phrases = [...NEWS.flatMap(([, items]) => items), ...GUIDE.flatMap(([title, items]) => [title, ...items])];
  assert.deepEqual(phrases.filter((t) => !CATALOG[t]), []);
});
