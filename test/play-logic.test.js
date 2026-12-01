// Tests for the quiz, card draw, pair keys, and dictionary search (run with: npm test)
const test = require("node:test");
const assert = require("node:assert");
const data = require("../public/play-data.js");
const logic = require("../public/play-logic.js");

const order = data.MEMBERS.map(function (m) { return m.key; });

test("a person who answers with one member's letters gets that member", function () {
  data.MEMBERS.forEach(function (m) {
    const l = m.mbti.split("");
    const answers = [l[0], l[0], l[1], l[1], l[2], l[2], l[3], l[3]];
    assert.strictEqual(logic.scoreQuiz(data.MEMBERS, answers)[0].member.key, m.key);
  });
});

test("the quiz ranking has all five members", function () {
  const ranking = logic.scoreQuiz(data.MEMBERS, ["E", "N", "T", "P"]);
  assert.strictEqual(ranking.length, 5);
  assert.ok(ranking[0].score >= ranking[4].score);
});

test("every question gives two different letters of the same pair", function () {
  data.QUESTIONS.forEach(function (q) {
    assert.notStrictEqual(q.a.letter, q.b.letter);
    assert.ok(["EI", "IE", "SN", "NS", "TF", "FT", "JP", "PJ"].includes(q.a.letter + q.b.letter));
  });
});

test("card ids are unique and every pair name exists", function () {
  const ids = data.CARDS.map(function (c) { return c.id; });
  assert.strictEqual(new Set(ids).size, ids.length);
  for (let i = 0; i < order.length; i++) {
    for (let j = i + 1; j < order.length; j++) {
      assert.ok(data.PAIRS[order[i] + "-" + order[j]], order[i] + "-" + order[j]);
    }
  }
});

test("card draw can collect every card", function () {
  let seed = 7;
  const random = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const owned = [];
  for (let n = 0; n < 1000 && owned.length < data.CARDS.length; n++) {
    const card = logic.pickCard(data.CARDS, owned, random);
    if (!owned.includes(card.id)) owned.push(card.id);
  }
  assert.strictEqual(owned.length, data.CARDS.length);
});

test("pairKey does not depend on the order of the two names", function () {
  assert.strictEqual(logic.pairKey(order, "hamin", "yejun"), "yejun-hamin");
  assert.strictEqual(logic.pairKey(order, "yejun", "hamin"), "yejun-hamin");
});

test("dictionary search and category filter", function () {
  assert.ok(logic.filterWords(data.WORDS, "플리", "").length >= 1);
  assert.ok(logic.filterWords(data.WORDS, "", "별명").every(function (w) { return w.cat === "별명"; }));
  assert.strictEqual(logic.filterWords(data.WORDS, "zzzz-nothing", "").length, 0);
});
