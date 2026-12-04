# Changelog

All versions of `tier0-control-board.html`. The same history is kept in the
comment at the top of the file. Newest first.

## v2.0 (2026-12-04)

- Wording revised. R-21 is named "A shared platform under Tier 0" and its
  remaining-risk text states the condition under which it applies ("Where ...
  is shared").
- The column titles are "Controls to choose from" and "Threats to remove". The
  group of R-19 is labelled "one ID: R-19".
- Secured room: the texts say that a second factor at the console is not part
  of that option. PAW: the texts speak of a check of person and device in
  front of the tunnel.
- The footer points to the explanations on the page.
- No change to controls, threats, mapping or behaviour.

## v1.9 (2026-12-02)

- R-21 (a shared platform under Tier 0) has its own section below the board,
  with its explanation shown as plain text.
- "Outside this design" is a separate section after it.

## v1.8 (2026-12-02)

- The two user-rights controls are named "URA GPO, outgoing" and "URA GPO,
  incoming", the commonly used terms.
- New fixed item R-21 (a shared platform under Tier 0). It is always open, is
  not counted and appears in the remaining-risk text.
- The "Outside this design" note no longer lists the platform and states what
  the remaining items have in common.

## v1.7 (2026-12-02)

- Second switch: workplace of the administrator (PAW, secured room, office
  computer), next to the accounts switch (two or three).
- Controls are available or locked according to the combination. Threats that
  the combination cannot close are marked with the reason (two accounts, or
  office computer).
- New threat R-20 (the Tier 0 path opens without a check of person and device)
  and new control "Room access control and surveillance" for the secured room.
- In the secured room there is no first hop: the silo is available with any
  number of accounts and the accounts switch has no effect. The effort bar
  turns red when the effort exceeds the target design.
- Internal ids of the five R-19 items renamed to R-19a to R-19e.

## v1.6 (2026-12-02)

- Account model switch at the top: two accounts or three accounts (default).
  It replaces the controls "Three-account model" and "Entry account without
  rights".
- With two accounts the silo is not available, and the threats R-01, R-11,
  R-13 and R-15 are marked "cannot be closed".
- Summary simplified: counts and two bars without percentages. The hatched
  part of the coverage bar is out of reach with the chosen account model. The
  balance graph and the formula text are removed.

## v1.5 (2026-12-02)

- Texts and mapping checked against Microsoft documentation (see
  `docs/SOURCES.md`).
- R-13 (Tier 0 work from an office computer) is closed only by the silo, the
  PAW and the network restriction together. Each alone reduces it. New
  optional threat field `allOf`.
- Wording made exact for: silo (NTLM exception, ticket lifetime), Remote
  Credential Guard, armoring, user rights, forest, managed service accounts,
  RC4 policy, plain-text caching, break-glass account, accounts outside
  Protected Users.

## v1.4 (2026-12-02)

- The five risks that remain by design share one ID, R-19.

## v1.3 (2026-12-02)

- R-11 is scoped to Tier 0 sign-in and is closed by Kerberos armoring. The
  unarmored sign-in on the PAW hop is stated in R-19.
- R-12 (Kerberoasting) text states that armoring does not prevent it and what
  takes single accounts out of reach.

## v1.2 (2026-12-02)

- Threats carry stable IDs.
- Protected Users is split into one threat per protection. New control group
  with the single settings that replace the group when it is not used.
- New control "Applied in every domain of the forest" and threat R-18. A note
  is shown while that control is not selected.
- The silo also closes the two NTLM threats (NTLM is refused for accounts
  under an enforced authentication policy).
- New gaps: accounts that cannot join Protected Users or the silo, user-rights
  rules that do not reach a machine.
- "Compromise underneath the directory" moved to an "Outside this design"
  note. Controls are shown in groups.

## v1.1 (2026-12-02)

- Control name and its one-line description are shown on separate lines.

## v1.0 (2026-12-02)

- First release. 13 controls, 20 threats in 4 groups, prerequisite handling,
  presets, hover and tap explainers with cross-highlighting, coverage and
  effort meters, balance graph, remaining-risk text.
- Single file, no external dependencies, no network calls, no inline style
  attributes. Selection is kept in localStorage with an in-memory fallback.
- All content (texts, mapping, effort weights) is in the DATA block at the top
  of the script.

## Tools

### tests/check-board.js

- v1.1 (2026-12-04): behaviour checks run only when the data rules hold, and a
  failure of the board logic is reported as a problem instead of a crash.
- v1.0 (2026-12-04): first version, written for board v1.9.
