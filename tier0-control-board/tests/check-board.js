#!/usr/bin/env node
// =====================================================================
//  check-board.js
//  Checks tier0-control-board.html before a commit. Plain Node.js,
//  no packages to install, no network access.
// =====================================================================
//  Usage
//    node tests/check-board.js                 check the board
//    node tests/check-board.js --mapping       print the mapping as Markdown
//    node tests/check-board.js path/to/file.html
//
//  What it checks
//    1. File rules: no em dash, no inline style attribute, no URL, no
//       external resource, same version in history, title and footer.
//    2. Data rules: unique ids, every reference points to an existing
//       item, groups exist, effort points in range, texts present.
//    3. Behaviour: counts and locked threats for the six combinations
//       of accounts and workplace, and for the presets. The expected
//       values are in EXPECTED below. When the mapping is changed on
//       purpose, update EXPECTED in the same commit.
//
//  VERSION HISTORY
//  v1.1 (2026-12-04)
//    - Behaviour checks run only when the data rules hold, and a failure
//      of the board logic is reported as a problem instead of a crash.
//  v1.0 (2026-12-04)
//    - First version, written for board v1.9.
// =====================================================================
"use strict";
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const wantMapping = args.includes("--mapping");
const file = args.find(a => !a.startsWith("--")) || path.join(__dirname, "..", "tier0-control-board.html");
const src = fs.readFileSync(file, "utf8");

const problems = [];
const notes = [];
function check(ok, msg) { if (!ok) { problems.push(msg); } }

// expected results, all available controls selected unless stated
const EXPECTED = {
  combos: {
    "w_paw|m3":    { open: 0, red: 7,  closed: 17, locked: [] },
    "w_paw|m2":    { open: 1, red: 10, closed: 13, locked: ["R-01", "R-11", "R-13", "R-15"] },
    "w_office|m3": { open: 0, red: 9,  closed: 15, locked: ["R-13", "R-20"] },
    "w_office|m2": { open: 1, red: 11, closed: 12, locked: ["R-01", "R-11", "R-13", "R-15", "R-20"] },
    "w_room|m3":   { open: 0, red: 7,  closed: 17, locked: [] },
    "w_room|m2":   { open: 0, red: 7,  closed: 17, locked: [] }
  },
  presets: {            // three accounts, PAW workplace
    none:  { open: 20, red: 2, closed: 2 },
    quick: { open: 3,  red: 10, closed: 11 },
    all:   { open: 0,  red: 7, closed: 17 }
  }
};

// ---------------------------------------------------------------- 1. file rules
check(!src.includes(String.fromCharCode(8212)), "em dash character (U+2014) found");
check(!/\sstyle="/.test(src), "inline style attribute found");
check(!/https?:\/\//.test(src), "URL found, the page must not reference the network");
check(!/<script[^>]+src=|<link\b|<img\b|<iframe\b|@import|fetch\(|XMLHttpRequest/.test(src), "external resource or network call found");
const vHist = src.match(/VERSION HISTORY\s+v(\d+\.\d+)/);
const vFoot = src.match(/<!-- Version: v(\d+\.\d+) -->\s*$/);
const vTitle = src.match(/<title>[^<]*v(\d+\.\d+)<\/title>/);
check(vHist && vFoot && vTitle, "version not found in history, title or footer");
if (vHist && vFoot && vTitle) {
  check(vHist[1] === vFoot[1] && vHist[1] === vTitle[1],
    "version differs: history v" + vHist[1] + ", title v" + vTitle[1] + ", footer v" + vFoot[1]);
}
const version = vFoot ? vFoot[1] : "?";

// ---------------------------------------------------------------- 2. load data and logic
const scriptMatch = src.match(/<script>([\s\S]*)<\/script>/);
if (!scriptMatch) { console.error("FAILED: no script block found"); process.exit(1); }
const script = scriptMatch[1];
const from = script.indexOf("var MODELS"), to = script.indexOf("var ctrlEls");
if (from < 0 || to < 0) { console.error("FAILED: data block markers not found (var MODELS ... var ctrlEls)"); process.exit(1); }
const B = new Function(script.slice(from, to) +
  "\nreturn {MODELS:MODELS, WORKPLACES:WORKPLACES, CGROUPS:CGROUPS, CONTROLS:CONTROLS, GROUPS:GROUPS, THREATS:THREATS," +
  " FIXED:FIXED, PRESETS:PRESETS, ALL:ALL, FULL:FULL, available:available, lockReason:lockReason," +
  " threatState:threatState, score:score, pickSet:pickSet};")();

const allIds = B.ALL.map(c => c.id);
const controlIds = B.CONTROLS.map(c => c.id);
function dup(list) { return list.filter((x, i) => list.indexOf(x) !== i); }
function shown(t) { return t.rid || t.id; }

// ---------------------------------------------------------------- 3. data rules
check(dup(allIds).length === 0, "duplicate switch or control id: " + dup(allIds).join(", "));
check(dup(B.THREATS.map(t => t.id)).length === 0, "duplicate threat id: " + dup(B.THREATS.map(t => t.id)).join(", "));
const shownIds = B.THREATS.map(shown);
B.FIXED.forEach(f => {
  check(shownIds.indexOf(f.id) < 0, "fixed item " + f.id + " uses the ID of a threat");
  check(f.name && f.tip && f.rest, "fixed item " + f.id + ": name, tip or rest missing");
});
B.CONTROLS.forEach(c => {
  check(B.CGROUPS.some(g => g.id === c.g), "control " + c.id + ": unknown group " + c.g);
  check(Number.isInteger(c.cost) && c.cost >= 0 && c.cost <= 3, "control " + c.id + ": effort must be 0 to 3");
  check(c.name && c.sm && c.tip, "control " + c.id + ": name, sm or tip missing");
  (c.needs || []).forEach(n => check(controlIds.indexOf(n) >= 0, "control " + c.id + ": needs unknown control " + n));
  if (c.when) {
    check(["silo", "paw", "room"].indexOf(c.when) >= 0, "control " + c.id + ": unknown condition " + c.when);
    check(!!c.lockNote, "control " + c.id + ": lockNote missing");
  }
});
Object.keys(B.PRESETS).forEach(p => B.PRESETS[p].forEach(id =>
  check(controlIds.indexOf(id) >= 0, "preset " + p + ": unknown control " + id)));
const used = {};
B.THREATS.forEach(t => {
  check(B.GROUPS.some(g => g.id === t.g), "threat " + t.id + ": unknown group " + t.g);
  check(t.name && t.tip && t.rest, "threat " + t.id + ": name, tip or rest missing");
  ["by", "by2", "byO", "byR"].forEach(f => {
    if (t[f] === undefined) { return; }
    Object.keys(t[f]).forEach(id => {
      used[id] = true;
      check(allIds.indexOf(id) >= 0, "threat " + t.id + "." + f + ": unknown id " + id);
      check(t[f][id] === "C" || t[f][id] === "R", "threat " + t.id + "." + f + "." + id + ": value must be C or R");
    });
  });
  check(t.by !== undefined, "threat " + t.id + ": by missing");
  (t.allOf || []).forEach(set => {
    check(Array.isArray(set), "threat " + t.id + ": allOf must be a list of lists");
    (Array.isArray(set) ? set : []).forEach(id => { used[id] = true; check(allIds.indexOf(id) >= 0, "threat " + t.id + ".allOf: unknown id " + id); });
  });
});
B.CONTROLS.forEach(c => { if (!used[c.id]) { notes.push("control " + c.id + " acts on no threat"); } });

// ---------------------------------------------------------------- 4. behaviour
// only meaningful when the data rules hold, otherwise the board logic itself may fail
const dataProblems = problems.length;
function situation(wp, acc, ids) {
  const sel = {}; ids.forEach(id => { sel[id] = true; });
  return { sel: sel, acc: acc, wp: wp };
}
function sameList(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }
const rows = [];
try {
if (dataProblems === 0) {
Object.keys(EXPECTED.combos).forEach(key => {
  const parts = key.split("|"), x = situation(parts[0], parts[1], B.FULL), e = EXPECTED.combos[key];
  const sc = B.score(x);
  const locked = B.THREATS.filter(t => B.lockReason(t, x)).map(shown);
  rows.push({ key: key, sc: sc, locked: locked });
  check(sc.open === e.open && sc.red === e.red && sc.closed === e.closed,
    key + ": expected " + e.open + "/" + e.red + "/" + e.closed + " (open/reduced/closed), got " + sc.open + "/" + sc.red + "/" + sc.closed);
  check(sameList(locked, e.locked), key + ": expected locked [" + e.locked.join(", ") + "], got [" + locked.join(", ") + "]");
  B.THREATS.forEach(t => {
    if (B.lockReason(t, x)) {
      check(B.threatState(t, x) !== "closed", key + ": " + shown(t) + " is marked as not closable but shows closed");
    }
  });
});
Object.keys(EXPECTED.presets).forEach(p => {
  const sc = B.score(situation("w_paw", "m3", B.PRESETS[p])), e = EXPECTED.presets[p];
  check(sc.open === e.open && sc.red === e.red && sc.closed === e.closed,
    "preset " + p + ": expected " + e.open + "/" + e.red + "/" + e.closed + ", got " + sc.open + "/" + sc.red + "/" + sc.closed);
});
} else {
  notes.push("behaviour checks skipped until the problems above are fixed");
}
} catch (err) {
  problems.push("board logic failed while checking behaviour: " + err.message);
}

// ---------------------------------------------------------------- mapping as Markdown
function names(ids) { return ids.map(id => { const c = B.ALL.find(a => a.id === id); return c.ln || c.name; }).join(", "); }
function mapping() {
  const L = [];
  const eff = ["none", "low", "medium", "high"];
  L.push("# Mapping of controls to threats");
  L.push("");
  L.push("Generated from board v" + version + " by `node tests/check-board.js --mapping`. Do not edit by hand.");
  L.push("");
  L.push("## Switches");
  L.push("");
  L.push("| Switch | Option | Description |");
  L.push("|---|---|---|");
  B.MODELS.forEach(m => L.push("| Accounts | " + m.name + " | " + m.sm + " |"));
  B.WORKPLACES.forEach(w => L.push("| Workplace | " + w.name + " | " + w.sm + " |"));
  L.push("");
  L.push("## Controls");
  L.push("");
  L.push("| Group | Control | Effort | Needs | Available |");
  L.push("|---|---|---|---|---|");
  const when = { silo: "three accounts, or secured room", paw: "PAW workplace", room: "secured room" };
  B.CGROUPS.forEach(g => B.CONTROLS.filter(c => c.g === g.id).forEach(c =>
    L.push("| " + g.name + " | " + c.name + " | " + eff[c.cost] + " | " + (c.needs.length ? names(c.needs) : "") + " | " + (c.when ? when[c.when] : "always") + " |")));
  L.push("");
  L.push("## Threats");
  L.push("");
  L.push("Base mapping (three accounts, PAW). Some threats have variants for two accounts, the office computer or the secured room. They are in the DATA block of the board.");
  L.push("");
  L.push("| ID | Threat | Closed by | Closed only together | Reduced by | Cannot be closed |");
  L.push("|---|---|---|---|---|---|");
  B.THREATS.forEach(t => {
    const keys = Object.keys(t.by);
    const c = keys.filter(id => t.by[id] === "C"), r = keys.filter(id => t.by[id] === "R");
    const sets = (t.allOf || []).map(names).join(" / or: ");
    const lock = [t.lock2 ? "with two accounts" : "", t.lockOffice ? "from an office computer" : ""].filter(Boolean).join("; ");
    L.push("| " + shown(t) + " | " + t.name + (t.crit ? " (critical)" : "") + " | " + names(c) + " | " + sets + " | " + names(r) + " | " + lock + " |");
  });
  L.push("");
  L.push("## Always open, not counted");
  L.push("");
  B.FIXED.forEach(f => L.push("- **" + f.id + " " + f.name + ".** " + f.rest));
  L.push("");
  L.push("## Results per combination");
  L.push("");
  L.push("Every available control selected.");
  L.push("");
  L.push("| Workplace | Accounts | Open | Reduced | Closed | Cannot be closed |");
  L.push("|---|---|---|---|---|---|");
  rows.forEach(row => {
    const parts = row.key.split("|");
    L.push("| " + B.WORKPLACES.find(w => w.id === parts[0]).name + " | " + B.MODELS.find(m => m.id === parts[1]).name + " | " +
      row.sc.open + " | " + row.sc.red + " | " + row.sc.closed + " | " + row.locked.join(", ") + " |");
  });
  return L.join("\n") + "\n";
}

// ---------------------------------------------------------------- report
if (wantMapping) {
  process.stdout.write(mapping());
  process.exit(problems.length ? 1 : 0);
}
if (problems.length) {
  console.error("FAILED: " + problems.length + " problem(s) in " + path.basename(file));
  problems.forEach(p => console.error("  - " + p));
  notes.forEach(n => console.error("note: " + n));
  process.exit(1);
}
console.log("OK: board v" + version + ", " + B.CONTROLS.length + " controls, " + B.THREATS.length + " threats, " +
  B.FIXED.length + " fixed item(s), " + rows.length + " combinations and " + Object.keys(EXPECTED.presets).length + " presets checked.");
notes.forEach(n => console.log("note: " + n));
// Version: v1.1
