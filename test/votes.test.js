// Tests for the vote storage (run with: npm test)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createStore, MEMBERS } = require("../votes");

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "plave-"));
  return path.join(dir, "data", "votes.json");
}

test("starts with zero votes", function () {
  const store = createStore(tempFile());
  const result = store.getVotes();
  assert.strictEqual(result.total, 0);
  MEMBERS.forEach(function (m) { assert.strictEqual(result.votes[m], 0); });
});

test("addVote adds one vote and saves the file", function () {
  const file = tempFile();
  const store = createStore(file);
  const result = store.addVote("noah");
  assert.strictEqual(result.votes.noah, 1);
  assert.strictEqual(result.total, 1);
  assert.ok(fs.existsSync(file));
});

test("a member name that does not exist is rejected", function () {
  const store = createStore(tempFile());
  assert.strictEqual(store.addVote("nobody"), null);
  assert.strictEqual(store.addVote(undefined), null);
  assert.strictEqual(store.getVotes().total, 0);
});

test("a new store reads the votes saved before", function () {
  const file = tempFile();
  const first = createStore(file);
  first.addVote("hamin");
  first.addVote("hamin");
  first.addVote("yejun");
  const second = createStore(file);
  assert.strictEqual(second.getVotes().votes.hamin, 2);
  assert.strictEqual(second.getVotes().total, 3);
});

test("a broken file starts again from zero", function () {
  const file = tempFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, "this is not json");
  const store = createStore(file);
  assert.strictEqual(store.getVotes().total, 0);
});
