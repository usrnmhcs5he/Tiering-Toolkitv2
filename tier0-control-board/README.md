# Tier 0 control board

Interactive one-page explainer for people who decide about Active Directory
administration: security controls on the left, threats on the right. Two
switches and a set of controls show which threats are closed, reduced or still
open, which ones a chosen way of working can never close, and what remains for
the risk register.

The scope is the Tier 0 design built on authentication policy silos, Kerberos
armoring, Protected Users, user rights assignment (URA GPO), privileged access
workstations (PAW) and management machines.

One file, `tier0-control-board.html`. No installation, no external
dependencies, no network calls. Open it in any current browser.

## Repository layout

| Path | Content |
|---|---|
| `tier0-control-board.html` | the board: markup, style, data and logic in one file |
| `README.md` | this file |
| `CHANGELOG.md` | what changed in every version |
| `CLAUDE.md` | working rules for changes to this folder |
| `docs/DESIGN.md` | how the board works and why it is built this way |
| `docs/MAPPING.md` | controls, threats and their mapping as tables (generated) |
| `docs/SOURCES.md` | which statements are backed by which documentation |
| `docs/BACKLOG.md` | open points and ideas |
| `tests/check-board.js` | check to run before every commit |

## How it works

- Two switches come first:
  1. Accounts: two or three (default three).
  2. Workplace of the administrator: PAW (default), secured room, office
     computer.
- The combination decides which controls are available. A locked control has a
  dashed frame and states the reason.
  - The authentication policy silo is not available with two accounts, except
    in the secured room, where there is no first hop.
  - The PAW control exists only for the PAW workplace, the room control only
    for the secured room.
- Threats the combination cannot close are marked: "Cannot be closed with two
  accounts" (R-01, R-11, R-13, R-15) or "Cannot be closed from an office
  computer" (R-13, R-20). A red line under the switches names them.
- In the secured room the accounts switch has no effect and is greyed.
- Click a control to select it. Each threat shows OPEN, REDUCED or CLOSED.
- A threat is CLOSED when at least one selected control closes it, REDUCED when
  selected controls only reduce it, OPEN otherwise. A threat with `allOf` is
  also CLOSED when all controls of one of its sets are selected together.
- A control with a missing prerequisite is marked and does not count
  (authentication policy silo needs Kerberos armoring, network restriction
  needs the management machine).
- The group "If Protected Users is not used" holds the single settings that
  replace the group. They are not part of the full target design, so selecting
  them in addition raises the effort above the target design.
- While "Applied in every domain of the forest" is not selected, a note states
  that closed threats are closed only in the covered domains.
- Below the board, the section "Not solved by anything on this board" holds
  items that no switch and no control changes (R-21), each with its
  explanation as plain text. They are always open and are not part of the
  counts or the bars.
- The section "Outside this design, to be handled separately" follows it.
- Pointing at an item shows a short explanation in the bar at the bottom and
  outlines the related items on the other side.
- Presets: Nothing, Quick wins only, Full target design. The first two keep the
  switches. Full target design sets three accounts and the PAW workplace.
- Two bars give a visual reference without numbers: threat coverage and effort
  for administrators. The hatched part of the coverage bar cannot be reached
  with the chosen combination. A red effort bar means more effort than the
  full target design.
- The text box at the bottom lists what remains. "Select text for copying"
  marks it for copy and paste into a risk register.

## Threat IDs

The IDs on the threats (R-01 to R-21) are stable, so that a findings list or
a risk register kept elsewhere can refer to them. They are never renumbered.
The five risks that remain by design all carry R-19. A new threat gets the next free ID.

## Editing the content

Everything is in the DATA block at the top of the script:

- `MODELS` (accounts: `m2`, `m3`) and `WORKPLACES` (`w_paw`, `w_room`,
  `w_office`): the options of the two switches. They act on threats like
  controls and can be named in `by`.
- `CONTROLS`: `id`, `name`, `sm` (one line), `tip` (explainer), `cost`
  (effort 0 to 3), `needs` (prerequisite ids), `when` (`silo`, `paw` or `room`:
  the condition under which the control is available) with `lockNote`.
- `THREATS`: `id`, `rid` (ID shown, if different), `g` (group), `name`, `tip`,
  `by` (id mapped to `"C"` closes or `"R"` reduces), `allOf` (optional: one or
  more sets of controls that close the threat only together), `rest` (sentence
  for the remaining-risk text), `lock2` (cannot be closed with two accounts),
  `lockOffice` (cannot be closed from an office computer), `crit`, and variants
  of `by`, `tip` and `rest` with the suffix `O` (office computer), `2` (two
  accounts) or `R` (secured room).
- `FIXED`: the always-open items (`id`, `name`, `tip`, `rest`).
- `CGROUPS` (control groups), `GROUPS` (threat groups), `PRESETS`,
  `OUTSIDE_ITEMS` and `OUTSIDE_WHY` (the two paragraphs of the "Outside this
  design" section).

`docs/DESIGN.md` explains the rules behind these fields.

## Check before a commit

```
node tests/check-board.js
```

It needs Node.js and nothing else. It checks the file rules (no em dash, no
inline style attribute, no URL, same version in history, title and footer),
the data (unique ids, valid references) and the behaviour (counts and locked
threats for the six combinations and the three presets).

Expected output:

```
OK: board v2.0, 17 controls, 24 threats, 1 fixed item(s), 6 combinations and 3 presets checked.
```

When the mapping is changed on purpose, update `EXPECTED` in the check and
regenerate the mapping document in the same commit:

```
node tests/check-board.js --mapping > docs/MAPPING.md
```

## Sharing a copy

For mail or a file share, copy the board with its version in the file name,
for example `tier0-control-board-v2.0.html`. Such copies are ignored by git.

## Storage and hygiene

- Both switches and the current selection are kept in the browser's
  localStorage under the key `tier0-control-board-v4`, with an in-memory
  fallback. Nothing leaves the browser.
- The file contains no organisation names, hostnames, addresses or
  credentials.
- No inline style attributes, so the file can be served under a strict
  Content Security Policy after splitting style and script into files.

<!-- Version: v2.0 -->
