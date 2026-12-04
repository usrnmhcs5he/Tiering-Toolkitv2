# Backlog

State on 2026-12-04, board v2.0.

## Open before the board is relied on for a decision

### 1. Lab test: LDAP simple bind with a silo account (decides R-01)

Question: can a stolen Tier 0 password be used from any computer by a plain
LDAP sign-in, despite the silo? Documentation says the behaviour is not
established (see `SOURCES.md`).

Run on a machine that is not a silo member. The source machine does not matter
for this test, because the domain controller checks the password itself.
Replace the placeholders.

```powershell
Add-Type -AssemblyName System.DirectoryServices.Protocols
function Test-SimpleBind($User, $Server = "<dc-fqdn>", $Port = 389) {
    $pw   = Read-Host "Password for $User" -AsSecureString
    $cred = New-Object System.Net.NetworkCredential($User, $pw)
    $id   = New-Object System.DirectoryServices.Protocols.LdapDirectoryIdentifier($Server, $Port)
    $c    = New-Object System.DirectoryServices.Protocols.LdapConnection($id, $cred, [System.DirectoryServices.Protocols.AuthType]::Basic)
    $c.SessionOptions.ProtocolVersion = 3
    if ($Port -eq 636) { $c.SessionOptions.SecureSocketLayer = $true }
    try   { $c.Bind(); "$User : BIND ACCEPTED" }
    catch { "$User : REFUSED - " + $_.Exception.InnerException.Message
            $_.Exception.InnerException.ServerErrorMessage }
    finally { $c.Dispose() }
}
```

This function has not been run by its author. Run 1 proves that it works.

| Run | Account | Expected | Purpose |
|---|---|---|---|
| 1 | not in the silo, not in Protected Users | accepted | proves the test itself works |
| 2 | in Protected Users only | refused, `data 52f` | reported by a vendor |
| 3 | in the silo and in Protected Users | refused | target state |
| 4 | in the silo, not in Protected Users | unknown | decides R-01 |

Reading the output:

| Output | Meaning |
|---|---|
| `BIND ACCEPTED` | the password works by plain LDAP sign-in for that account |
| `data 52f` | refused because of account restrictions |
| `data 52e` | wrong password or name, repeat the run |
| "Strong authentication is required" | the domain controller refuses simple binds on port 389 for everyone. Repeat with `-Port 636` |

Result of run 4:

- Refused: R-01 stays "closed by the silo". Record the result in `SOURCES.md`.
- Accepted: the silo alone does not close R-01. Change the mapping (silo
  reduces, silo together with Protected Users closes, if run 3 is refused) and
  the tip text.

### 2. Lab test: NTLM with a silo account that is not in Protected Users

From a silo member machine: `net use \\<dc-ip-address>\c$ /user:<domain>\<account>`.
Using the IP address forces NTLM. Expected: refusal, and the policy failure
event for NTLM on the domain controller. Before the test, confirm that the
NTLM exception of the policy is off (attribute
`msDS-UserAllowedNTLMNetworkAuthentication` empty or False).

If NTLM is accepted, R-05 and R-06 change: the silo no longer closes them.

### 3. Review of the effort points

The points are hidden on the page but drive the effort bar. They are an
estimate and have not been reviewed by practising administrators. Values are
in `docs/MAPPING.md`.

### 4. Dry run with a first-time reader

Six combinations and 24 threats are a lot. Watch a first-time reader use the
page for ten minutes and note where they get lost.

### 5. Assumption behind R-20

R-20 is "closed by the PAW" only if the sign-in on the PAW uses a second
factor and a device check before the path to the management machine opens.
This has to be confirmed for every environment the board is used for.

## Documents that refer to the threat IDs

A findings list or a risk register that uses the threat IDs has to follow the
board. `CHANGELOG.md` lists what changed in every version.

Idea: generate such a list from the DATA block of the board, so that the two
cannot drift apart.

## Ideas, not decided

| Idea | Note |
|---|---|
| One line next to the counts, "plus 1 always open: R-21" | R-21 is below the board and off screen until someone scrolls |
| Administrators of the office computers in the tip of R-13 | whoever administers the office computers can read memory and sessions on them |
| Smart card at the console as a control for the secured room | would close R-20 there. The current mapping says "reduced" |
| Control "Armoring required on the client" | the setting "Fail authentication requests when Kerberos armoring is not available" on management machines and domain controllers |
| A "one account for everything" starting position | the lowest state on the board is two accounts with no controls |
| A second language for the texts | the DATA block would need a language layer |
| Confirm "RC4 and DES switched off by policy" as a full substitute | weakly sourced, see `SOURCES.md` |

## Decisions that were taken and should not be reopened without a reason

They are listed with their reasons in `docs/DESIGN.md`: no percentages, no
criticality weighting, R-21 not counted, outside items not on the board, R-19
shared by five items.

## Repository

- The check script covers data and behaviour, not layout. A browser test would
  need an extra tool and is not set up.
