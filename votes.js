// Vote storage: reads and writes the vote counts in a JSON file.
// (No Express here, so it can be tested by itself.)

const fs = require("fs");
const path = require("path");

// The five members that can be voted for (the keys are sent by the web page)
const MEMBERS = ["yejun", "noah", "bamby", "eunho", "hamin"];

function emptyData() {
  const votes = {};
  MEMBERS.forEach(function (m) { votes[m] = 0; });
  return { votes: votes, updatedAt: null };
}

// Read the file. If it does not exist or is broken, start with zero votes.
function load(filePath) {
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const data = emptyData();
    MEMBERS.forEach(function (m) {
      const n = raw && raw.votes ? raw.votes[m] : 0;
      data.votes[m] = Number.isInteger(n) && n > 0 ? n : 0;
    });
    data.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
    return data;
  } catch (e) {
    return emptyData();
  }
}

// Write to a temporary file first, then rename it,
// so a crash in the middle never leaves a half-written file.
function save(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, filePath);
}

function createStore(filePath) {
  let data = load(filePath);

  // The answer sent to the web page: counts, total, and update time
  function snapshot() {
    const votes = Object.assign({}, data.votes);
    const total = MEMBERS.reduce(function (sum, m) { return sum + votes[m]; }, 0);
    return { votes: votes, total: total, updatedAt: data.updatedAt };
  }

  return {
    getVotes: snapshot,
    // Add one vote. Returns null if the member name is not valid.
    addVote: function (member) {
      if (!MEMBERS.includes(member)) return null;
      data.votes[member] += 1;
      data.updatedAt = new Date().toISOString();
      save(filePath, data);
      return snapshot();
    }
  };
}

module.exports = { createStore, MEMBERS };
