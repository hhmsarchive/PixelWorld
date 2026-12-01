// PLAVE World web server (Node.js + Express)
//  - serves the website files in the "public" folder
//  - API: GET /api/votes  -> member vote results
//         POST /api/vote  -> add one vote for a member
//         GET /api/quiz   -> how many visitors got each member in the quiz
//         POST /api/quiz  -> add one quiz result

const express = require("express");
const path = require("path");
const { createStore, MEMBERS } = require("./votes");

const app = express();
const PORT = process.env.PORT || 3000; // the cloud host sets PORT by itself
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "data", "votes.json");
const QUIZ_FILE = process.env.QUIZ_FILE || path.join(__dirname, "data", "quiz.json");

const voteStore = createStore(DATA_FILE); // member votes
const quizStore = createStore(QUIZ_FILE); // quiz results (same counting code, different file)

// A simple limit: the same IP address can send once every "waitMs" milliseconds
function makeLimiter(waitMs) {
  const last = new Map(); // IP address -> time of the last request
  return function allow(ip) {
    const now = Date.now();
    last.forEach(function (time, key) { // forget old entries
      if (now - time > waitMs) last.delete(key);
    });
    if (last.has(ip)) return false;
    last.set(ip, now);
    return true;
  };
}
const voteLimiter = makeLimiter(30 * 1000);
const quizLimiter = makeLimiter(10 * 1000);

app.disable("x-powered-by");
app.set("trust proxy", 1); // behind the cloud host's proxy, use the real visitor IP
app.use(express.json({ limit: "1kb" })); // read JSON sent by the page

// 1) The website (HTML, CSS, JavaScript, images, videos)
app.use(express.static(path.join(__dirname, "public")));

// 2) Member vote
app.get("/api/votes", function (req, res) {
  res.set("Cache-Control", "no-store");
  res.json(voteStore.getVotes());
});

app.post("/api/vote", function (req, res) {
  const member = req.body && req.body.member;
  if (!MEMBERS.includes(member)) {
    return res.status(400).json({ error: "invalid member" });
  }
  if (!voteLimiter(req.ip)) {
    return res.status(429).json({ error: "please wait a moment" });
  }
  res.set("Cache-Control", "no-store");
  res.json(voteStore.addVote(member));
});

// 3) Quiz results ("which member are you?")
app.get("/api/quiz", function (req, res) {
  res.set("Cache-Control", "no-store");
  res.json(quizStore.getVotes());
});

app.post("/api/quiz", function (req, res) {
  const member = req.body && req.body.member;
  if (!MEMBERS.includes(member)) {
    return res.status(400).json({ error: "invalid member" });
  }
  if (!quizLimiter(req.ip)) {
    return res.status(429).json({ error: "please wait a moment" });
  }
  res.set("Cache-Control", "no-store");
  res.json(quizStore.addVote(member));
});

// 4) Health check (the cloud host can use it to see that the server is running)
app.get("/health", function (req, res) {
  res.json({ status: "ok" });
});

// Start the server only when this file is run directly (not when tests load it)
if (require.main === module) {
  app.listen(PORT, function () {
    console.log("PLAVE World is running on port " + PORT);
  });
}

module.exports = app;
