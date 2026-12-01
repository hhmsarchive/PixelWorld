// Tests for the Express API (needs: npm install)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

let hasExpress = true;
try { require.resolve("express"); } catch (e) { hasExpress = false; }

test("API and static files", { skip: hasExpress ? false : "run npm install first" }, async function () {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "plave-api-"));
  process.env.DATA_FILE = path.join(dir, "votes.json");
  process.env.QUIZ_FILE = path.join(dir, "quiz.json");
  const app = require("../server");
  const server = app.listen(0);
  const base = "http://127.0.0.1:" + server.address().port;
  const post = function (body) {
    return fetch(base + "/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  };

  try {
    let res = await fetch(base + "/api/votes");
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).total, 0);

    res = await post({ member: "nobody" });
    assert.strictEqual(res.status, 400);

    res = await post({ member: "bamby" });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).votes.bamby, 1);

    res = await post({ member: "bamby" }); // too fast from the same address
    assert.strictEqual(res.status, 429);

    res = await fetch(base + "/api/votes");
    assert.strictEqual((await res.json()).total, 1);

    // quiz results
    res = await fetch(base + "/api/quiz");
    assert.strictEqual((await res.json()).total, 0);

    res = await fetch(base + "/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member: "nobody" })
    });
    assert.strictEqual(res.status, 400);

    res = await fetch(base + "/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member: "noah" })
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).votes.noah, 1);

    res = await fetch(base + "/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member: "noah" })
    });
    assert.strictEqual(res.status, 429);

    // the vote and the quiz are counted separately
    res = await fetch(base + "/api/votes");
    assert.strictEqual((await res.json()).total, 1);

    res = await fetch(base + "/health");
    assert.strictEqual((await res.json()).status, "ok");

    res = await fetch(base + "/index.html");
    assert.strictEqual(res.status, 200);
  } finally {
    server.close();
  }
});
