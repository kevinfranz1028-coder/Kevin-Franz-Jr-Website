const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { formatStatLine, jvPlayerLine, jvGameUrl } = require("../lib/jvPlayerLine");

const root = path.join(__dirname, "..");

function readFrontMatter(file) {
  const text = fs.readFileSync(file, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = {};
  if (!match) return data;
  match[1].split(/\r?\n/).forEach(function(line) {
    const idx = line.indexOf(":");
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  });
  return data;
}

function loadLogs() {
  return fs.readdirSync(path.join(root, "src/games"))
    .filter(function(name) { return name.endsWith(".md"); })
    .map(function(name) {
      const slug = name.replace(/\.md$/, "");
      return {
        data: readFrontMatter(path.join(root, "src/games", name)),
        url: "/games/" + slug + "/"
      };
    });
}

test("omits blank categories and keeps a recorded zero", function() {
  assert.equal(formatStatLine({ points: "9", rebounds: "8", assists: "5" }), "9 PTS, 8 REB, 5 AST");
  assert.equal(formatStatLine({ points: "0", rebounds: "2", assists: "1" }), "0 PTS, 2 REB, 1 AST");
  assert.equal(formatStatLine({ points: "4", rebounds: "", assists: "1", steals: "2" }), "4 PTS, 1 AST, 2 STL");
  assert.equal(formatStatLine({ points: "", rebounds: "", assists: "" }), "");
  assert.equal(formatStatLine({}), "");
});

test("joins each 2025-26 JV result to the recorded game file only", function() {
  const schedule = JSON.parse(fs.readFileSync(path.join(root, "src/_data/bvswJv202526.json"), "utf8"));
  const logs = loadLogs();
  const lines = schedule.games.map(function(game) {
    return {
      date: game.date,
      opp: game.opp,
      result: game.result,
      line: jvPlayerLine(game, logs)
    };
  });

  const withStats = lines.filter(function(game) { return game.line; });
  const withoutStats = lines.filter(function(game) { return !game.line; });

  assert.equal(lines.length, 21);
  assert.equal(withStats.length, 19);
  assert.deepEqual(
    withoutStats.map(function(game) { return game.date + " " + game.opp; }),
    ["Feb 26 Bishop Miege", "Feb 27 Blue Valley West"]
  );
  assert.equal(
    lines.find(function(game) { return game.date === "Feb 11"; }).line,
    "9 PTS, 8 REB, 5 AST"
  );
  assert.equal(
    lines.find(function(game) { return game.date === "Dec 5"; }).line,
    "0 PTS, 2 REB, 1 AST"
  );
  assert.equal(
    lines.find(function(game) { return game.date === "Feb 13"; }).line,
    "7 PTS, 7 REB, 5 AST"
  );
  assert.equal(
    lines.find(function(game) { return game.date === "Feb 14"; }).line,
    "4 PTS, 2 REB, 1 AST"
  );
  assert.equal(
    lines.find(function(game) { return game.date === "Dec 16"; }).line,
    "7 PTS, 4 REB, 0 AST"
  );

  lines.forEach(function(game) {
    assert.equal(game.line.includes("STL"), false);
    assert.equal(game.line.includes("BLK"), false);
  });
});

test("links each 2025-26 JV row to its game page, including games with no stats", function() {
  const schedule = JSON.parse(fs.readFileSync(path.join(root, "src/_data/bvswJv202526.json"), "utf8"));
  const logs = loadLogs();
  const rows = schedule.games.map(function(game) {
    return {
      date: game.date,
      opp: game.opp,
      loc: game.loc,
      line: jvPlayerLine(game, logs),
      url: jvGameUrl(game, logs)
    };
  });

  assert.equal(rows.length, 21);
  const urls = rows.map(function(game) { return game.url; });
  assert.equal(new Set(urls).size, 21);
  urls.forEach(function(url) {
    assert.match(url, /^\/games\/[a-z0-9-]+\/$/);
    assert.equal(url.includes("2026-02-21"), false);
  });

  const dec9 = rows.find(function(game) { return game.date === "Dec 9"; });
  assert.equal(dec9.opp, "Wyandotte");
  assert.equal(dec9.loc, "Away");
  assert.equal(dec9.url, "/games/2025-12-09-wyandotte/");
  assert.equal(dec9.line, "5 PTS, 5 REB, 2 AST");

  const feb13 = rows.find(function(game) { return game.date === "Feb 13"; });
  const feb14 = rows.find(function(game) { return game.date === "Feb 14"; });
  assert.equal(feb14.opp, "Blue Valley");
  assert.equal(feb14.loc, "Home");
  assert.equal(feb13.url, "/games/2026-02-13-blue-valley/");
  assert.equal(feb14.url, "/games/2026-02-14-blue-valley/");

  const feb26 = rows.find(function(game) { return game.date === "Feb 26"; });
  const feb27 = rows.find(function(game) { return game.date === "Feb 27"; });
  assert.equal(feb26.line, "");
  assert.equal(feb27.line, "");
  assert.equal(feb26.url, "/games/2026-02-26-bishop-miege/");
  assert.equal(feb27.url, "/games/2026-02-27-blue-valley-west/");

  assert.equal(jvGameUrl({ date: "Feb 11", opp: "Metro Academy", result: "L 85-35" }, logs), "");
  assert.equal(jvGameUrl({ date: "Feb 21", opp: "EKL", result: "W 1-0" }, logs), "");
});

test("does not attach a line when the result or opponent does not match", function() {
  const logs = [{
    data: {
      opponent: "Metro Academy",
      date: "2026-02-11T17:30:00.000Z",
      result: "W 85-35",
      points: "9",
      rebounds: "8",
      assists: "5",
      season: "2025-2026",
      team: "JV"
    }
  }];
  assert.equal(jvPlayerLine({ date: "Feb 11", opp: "Metro Academy", result: "L 85-35" }, logs), "");
  assert.equal(jvPlayerLine({ date: "Feb 11", opp: "Blue Valley", result: "W 85-35" }, logs), "");
  assert.equal(jvPlayerLine({ date: "Feb 12", opp: "Metro Academy", result: "W 85-35" }, logs), "");
});
