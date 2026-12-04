# Mapping of controls to threats

Generated from board v2.0 by `node tests/check-board.js --mapping`. Do not edit by hand.

## Switches

| Switch | Option | Description |
|---|---|---|
| Accounts | Two accounts | One Tier 0 account opens the management machine and does all Tier 0 work. |
| Accounts | Three accounts | An entry account without rights opens the management machine. The Tier 0 account is used only there. |
| Workplace | PAW | Dedicated, cloud-managed workstation. Person and device are checked before the path opens. Works from anywhere. |
| Workplace | Secured room | Console of the management machine in a guarded room. No remote administration. Meant as the break-glass path. |
| Workplace | Office computer | The daily computer with mail and web opens a remote session to the management machine. |

## Controls

| Group | Control | Effort | Needs | Available |
|---|---|---|---|---|
| Access path | PAW | high |  | PAW workplace |
| Access path | Room access control and surveillance | high | Management machine | secured room |
| Access path | Management machine | medium |  | always |
| Kerberos and account protection | Kerberos armoring | none |  | always |
| Kerberos and account protection | Authentication policy silo | medium | Kerberos armoring | three accounts, or secured room |
| Kerberos and account protection | Protected Users group | medium |  | always |
| Host and network rules | URA GPO, outgoing: Tier 0 kept out of lower tiers | low |  | always |
| Host and network rules | URA GPO, incoming: lower tiers kept out of Tier 0 | low |  | always |
| Host and network rules | Remote Credential Guard with NLA | low |  | always |
| Host and network rules | Network restriction | low | Management machine | always |
| Operations | Applied in every domain of the forest | high |  | always |
| Operations | Tier 0 account hygiene | low |  | always |
| Operations | Monitoring in the SIEM | none |  | always |
| If Protected Users is not used: single settings | RC4 and DES switched off by policy | high |  | always |
| If Protected Users is not used: single settings | Delegation blocked per account | low |  | always |
| If Protected Users is not used: single settings | Cached logons set to zero | low |  | always |
| If Protected Users is not used: single settings | Plain-text credential caching switched off | low |  | always |

## Threats

Base mapping (three accounts, PAW). Some threats have variants for two accounts, the office computer or the secured room. They are in the DATA block of the board.

| ID | Threat | Closed by | Closed only together | Reduced by | Cannot be closed |
|---|---|---|---|---|---|
| R-01 | Stolen Tier 0 password used from another computer (critical) | Authentication policy silo |  | Three accounts, Network restriction, Monitoring in the SIEM | with two accounts |
| R-02 | Tier 0 credentials left on a server or workstation | URA GPO, outgoing: Tier 0 kept out of lower tiers, Authentication policy silo |  | Protected Users group |  |
| R-03 | Password handed to the target during Remote Desktop | Remote Credential Guard with NLA |  | Monitoring in the SIEM |  |
| R-04 | Stolen Kerberos ticket reused |  |  | Protected Users group, Authentication policy silo, Remote Credential Guard with NLA |  |
| R-05 | NTLM used by Tier 0 accounts | Protected Users group, Authentication policy silo |  |  |  |
| R-06 | Pass-the-hash with a Tier 0 account | Protected Users group, Authentication policy silo |  | URA GPO, outgoing: Tier 0 kept out of lower tiers |  |
| R-07 | Old encryption (RC4, DES) for Tier 0 sign-in | Protected Users group, RC4 and DES switched off by policy |  |  |  |
| R-08 | Impersonation through delegation | Protected Users group, Delegation blocked per account |  |  |  |
| R-09 | Cached logon credentials left on machines | Protected Users group, Cached logons set to zero |  |  |  |
| R-10 | Plain-text password kept in memory | Protected Users group, Plain-text credential caching switched off |  | Remote Credential Guard with NLA |  |
| R-11 | Tier 0 sign-in captured on the network and cracked offline | Kerberos armoring |  | Protected Users group, Network restriction | with two accounts |
| R-12 | Kerberoasting of privileged service accounts |  |  | Tier 0 account hygiene |  |
| R-13 | Tier 0 work done from a daily office computer (critical) |  | Authentication policy silo, PAW, Network restriction / or: Authentication policy silo, Room access control and surveillance, Network restriction | Authentication policy silo, PAW, Room access control and surveillance, Management machine, Network restriction | with two accounts; from an office computer |
| R-14 | One account for daily work and Tier 0 | Two accounts, Three accounts |  |  |  |
| R-15 | The first-hop account has directory rights | Three accounts, Secured room as workplace |  |  | with two accounts |
| R-16 | Lower-tier administrators log on to DCs or management machines | URA GPO, incoming: lower tiers kept out of Tier 0 |  | Network restriction, Tier 0 account hygiene |  |
| R-17 | Admin interfaces of DCs reachable from the whole network | Network restriction |  | Management machine |  |
| R-20 | The Tier 0 path opens without a check of person and device | PAW |  | Room access control and surveillance, Monitoring in the SIEM | from an office computer |
| R-18 | Controls applied in some domains of the forest only | Applied in every domain of the forest |  |  |  |
| R-19 | First hop to the management machine is not bound to a device | Secured room as workplace |  | Three accounts, Network restriction, Protected Users group, Monitoring in the SIEM |  |
| R-19 | Break-glass Administrator is outside the policies |  |  | Tier 0 account hygiene, Monitoring in the SIEM |  |
| R-19 | Accounts that cannot join Protected Users or the silo |  |  | Tier 0 account hygiene, Monitoring in the SIEM |  |
| R-19 | URA GPO does not reach a machine |  |  | Authentication policy silo, Monitoring in the SIEM |  |
| R-19 | Mistake or misuse by a legitimate Tier 0 administrator |  |  | Monitoring in the SIEM |  |

## Always open, not counted

- **R-21 A shared platform under Tier 0.** Where virtualisation, storage, backup, patching or security tooling of the domain controllers, or the management of the PAWs and management machines, is shared with lower tiers, its administrators can reach the directory around every control on this board, for example through the console of a virtual domain controller. No control on this board changes that. Way out: a platform dedicated to Tier 0, or shielded virtual machines.

## Results per combination

Every available control selected.

| Workplace | Accounts | Open | Reduced | Closed | Cannot be closed |
|---|---|---|---|---|---|
| PAW | Three accounts | 0 | 7 | 17 |  |
| PAW | Two accounts | 1 | 10 | 13 | R-01, R-11, R-13, R-15 |
| Office computer | Three accounts | 0 | 9 | 15 | R-13, R-20 |
| Office computer | Two accounts | 1 | 11 | 12 | R-01, R-11, R-13, R-15, R-20 |
| Secured room | Three accounts | 0 | 7 | 17 |  |
| Secured room | Two accounts | 0 | 7 | 17 |  |
