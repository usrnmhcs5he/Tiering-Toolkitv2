# Design of the board

## Purpose and audience

The board supports a discussion about how Active Directory is administered,
between those who propose a Tier 0 design and those who operate the directory
and decide how administrators work. A complete design costs effort, and parts
of it are often left out for reasons of effort or usability. The board shows
what each choice costs in remaining risk, in terms a manager can follow, and
produces a text for a risk register.

It is an explainer, not an assessment tool. It shows how the controls of one
specific design relate to a fixed list of threats. It does not measure an
environment.

## What a reader should take away

1. Two decisions come before everything else: how many accounts an
   administrator uses, and where the administrator sits. They set a ceiling
   that no later control can lift.
2. One group membership (Protected Users) gives six protections. Without it,
   each one needs its own setting.
3. The controls depend on each other. The silo needs armoring. Shutting out
   office computers needs three things together.
4. Even the complete design leaves risks open. They are named, not hidden.

## Page structure

| Part | Content |
|---|---|
| Switches | 1. Accounts (two, three). 2. Workplace of the administrator (PAW, secured room, office computer) |
| Notes under the switches | red lines that name the threats the combination cannot close |
| Presets | Nothing, Quick wins only, Full target design |
| Summary | counts (open, reduced, closed) and two bars (threat coverage, effort) |
| Left column | controls in groups, each with effort dots |
| Right column | threats in groups, each with its ID and state |
| Not solved by anything on this board | fixed items (R-21) with their explanation as text |
| Outside this design | items that are not part of the design, with the reason |
| Remaining risk | generated text for copy and paste |
| Info bar | explanation of the item under the pointer, fixed at the bottom |

## Evaluation rules

A situation is the pair of switch positions plus the set of selected controls.

**Availability of a control** (`when`)

| `when` | Available |
|---|---|
| `silo` | three accounts, or secured room |
| `paw` | workplace is PAW |
| `room` | workplace is secured room |
| not set | always |

A control that is not available is shown locked and never counts, even when it
was selected before.

**Prerequisites** (`needs`): a selected control whose prerequisite is not
selected is marked and does not count.

**State of a threat**

1. CLOSED when all controls of one `allOf` set are active.
2. Otherwise CLOSED when an active control or switch option is mapped `"C"`.
3. Otherwise REDUCED when an active one is mapped `"R"`.
4. Otherwise OPEN.

Switch options act like controls: they are active when chosen and can appear
in `by`.

**Locks**

| Flag | The threat cannot be closed when |
|---|---|
| `lock2` | two accounts are chosen and the workplace is not the secured room |
| `lockOffice` | the workplace is the office computer |

A lock is a label, not a rule of its own: the mapping must already make the
threat unclosable in that situation. The check script verifies this.

**Variants**: `by`, `tip` and `rest` of a threat can have variants. The first
match wins: suffix `O` for the office computer, `2` for two accounts outside
the secured room, `R` for the secured room, then the base value.

**Fixed items** are always open. They are not in the counts or the bars.

## Summary values

The page shows no percentages. The bars are computed like this:

- Coverage = (closed + half of reduced) / number of threats.
- Ceiling = coverage with every available control selected in the current
  combination. The hatched part of the coverage bar is 1 minus the ceiling.
- Effort = (effort points of the selected and available controls + points of
  the accounts option + points of the workplace option) / (points of the
  "Full target design" preset + points of three accounts). In the secured room
  the accounts option adds nothing.
- The effort bar is capped at full width and turns red above the target
  design.

Effort points are indicative weights for discussion (0 none to 3 high for
controls). They are not measurements.

## Decisions and reasons

| Decision | Reason |
|---|---|
| Three states with a text label on every threat | colour alone is not readable for everyone and does not survive a printout |
| The board never ends all green | a page that ends green would be read as "done". The group for R-19 and the fixed item R-21 keep the limits visible |
| Protected Users split into one threat per protection, with a control group "If Protected Users is not used" | shows one membership against several single settings with more effort |
| Kerberoasting (R-12) is reduced at best | armoring does not stop it: the attacker is a legitimate client. Single accounts can be closed, the environment cannot |
| The silo closes the NTLM threats | the protocol specification requires the domain controller to refuse NTLM for an account with a device restriction, unless the NTLM exception of the policy is switched on |
| R-13 needs silo, a trusted workplace and the network restriction together | the silo stops the Tier 0 account on an office computer, but that computer could still remote-control the management machine |
| R-11 is closed by armoring only when the Tier 0 account signs in on an armoring machine | with two accounts the account signs in on the first machine of the path, which cannot armor |
| Accounts are a switch, not controls | the number of accounts sets a ceiling: with two accounts the silo is not available |
| Workplace is a second switch, independent of accounts | they answer different questions. Accounts decide what the directory can enforce. The workplace decides whether the first keyboard can be trusted |
| The secured room reaches the same counts as the target design | at the console there is no first hop, so the silo works with any number of accounts. Its price is shown by a note, a red effort bar and the greyed accounts switch |
| Percentages, formula text and the balance graph were removed | fewer numbers are easier to follow. The hatched part of the bar makes the point without one |
| No weighting by criticality | it does not change the picture enough. Lock labels and the notes under the switches carry the message |
| Forest coverage is a control with a standing note | the forest is the security boundary. Closed threats are closed only in covered domains |
| R-21 is fixed and not counted | no control changes it. Counting it would lower every combination by the same amount and flatten the differences |
| The "Outside this design" items are not threats on the board | no control acts on them. They decide who else holds Tier 0 power, which is a question of scope |
| The five remaining risks share R-19 | they are accepted together with the design, as one item |
| "Nothing" keeps the switch positions | a way of working is always chosen. There is no "one account for everything" position |

## Limits of the model

- One control closing a threat is enough for CLOSED. Real environments need
  the control to be applied everywhere, which only the forest control and its
  note express.
- The mapping reflects one design. Another design needs another DATA block.
- The page cannot show partial rollout of a single control.
- Layout and wording are not covered by the check script. They need a look in
  a browser.
