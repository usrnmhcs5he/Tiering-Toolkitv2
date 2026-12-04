# Sources

Which statements on the board are backed by which source, checked on
2026-12-02 for board v1.5 and extended for later versions.

Status values:

- **Documented**: stated in vendor documentation or a protocol specification.
- **Reported**: stated in a support article or a test report by a third party.
- **Design logic**: follows from how the design works. No single source.
- **Unverified**: not confirmed by documentation or by a test.
- **Lab test pending**: documentation is unclear or contradictory. A test
  decides.

## Statements

| Statement on the board | Status | Source |
|---|---|---|
| Protected Users: no NTLM, no DES or RC4 in pre-authentication, no delegation, 4 hour ticket without renewal, no cached logon, no plain-text caching | Documented | [1] |
| Protected Users is not for service or computer accounts ("Never add accounts for services and computers") | Documented | [1] |
| The built-in Administrator is always exempt from authentication policies | Documented | [1] |
| A ticket issued under an authentication policy is not renewable ("returns a non-renewable TGT with the configured lifetime") | Documented | [2] |
| Restricting a user to devices needs Kerberos armoring | Documented | [2] |
| Silo users "should always be members of the Protected Users security group" | Documented | [2] |
| NTLM is refused for an account with a device restriction, unless the NTLM exception of the policy is on ("MUST return STATUS_ACCOUNT_RESTRICTION") | Documented (protocol specification) | [3], [4] |
| Event text for that refusal: "NTLM authentication failed because access control restrictions are required, and those restrictions cannot be applied to NTLM" | Documented | [2] |
| Silos "do not block NTLM" (summary line of a Microsoft guide, in conflict with the two rows above) | Lab test pending | [5] |
| LDAP simple bind for a silo account: behaviour "is not established" | Lab test pending | [5] |
| Protected Users members are refused on LDAP bind with error data 52f | Reported | [6] |
| Armoring protects sign-in data against offline dictionary attack and authenticates error messages of the domain controller | Documented | [7] |
| Client setting "Fail authentication requests when Kerberos armoring is not available" exists | Documented | [7] |
| Armoring does not prevent Kerberoasting from a domain-joined machine | Reported | [8], [9] |
| Kerberoasting can be done by any user with directory credentials | Documented | [10] |
| Group managed service accounts use random passwords of 120 characters | Documented | [10] |
| Remote Credential Guard: credentials are "never passed over the network to the target device" | Documented | [11] |
| Remote Credential Guard: an attacker on the target can act for the user only while the session is open | Documented | [11] |
| Remote Credential Guard is used together with Network Level Authentication | Design logic | |
| Five deny rights for Domain Admins on member servers and workstations | Documented | [12] |
| Operator groups may log on locally to domain controllers by default | Documented | [13] |
| "The forest is the ultimate security boundary, not the domain" | Documented | [14] |
| Ticket renewal default of 7 days | Documented | [15] |
| Ticket lifetime default of 10 hours | Unverified | common knowledge, page not checked |
| Windows Digest is off by default on current Windows | Unverified | common knowledge, page not checked |
| An encryption type that is not selected in the Kerberos policy "won't be allowed" | Documented | [16] |
| That policy on domain controllers is a full substitute for Protected Users against RC4 pre-authentication | Unverified | follows from [16], not confirmed |
| Domain controllers move to AES by default for accounts without an explicit setting (2026 updates) | Documented | [17], [18] |
| "You should never administer a trusted system from a less-trusted host" | Documented | [19] |
| An attacker who controls the originating device "can impersonate users on it or steal their credentials", which "undermines other assurances on the account, intermediaries like jump servers" | Documented | [20] |
| Virtual domain controllers should "run on physical hosts that are separate from other virtual machines" | Documented | [21] |
| Storage should be separated "to prevent storage administrators from accessing the virtual machine files" | Documented | [21] |
| Shielded virtual machines protect against "malicious or uninformed fabric administrators" at "a level of security that's equal to that of a dedicated physical server" | Documented | [21] |
| "Compromise of the systems management software can be used to compromise or destroy all infrastructure components managed by that software" | Documented | [21] |
| Two accounts: the Tier 0 account signs in on a machine that cannot armor, so the silo cannot be enforced | Design logic | a machine that is not a domain member has no computer ticket to armor with |
| Secured room: no first hop, the silo works with any number of accounts | Design logic | not run in a lab as a separate case |
| R-13 needs silo, trusted workplace and network restriction together | Design logic | principle in [19], [20] |
| R-20 is closed by the PAW | Design logic | assumes cloud sign-in with a second factor and a device check before the tunnel opens |
| Three accounts, entry account without rights, management machine, network restriction | Design logic | |

## Links

1. [Protected Users Security Group](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/protected-users-security-group)
2. [Authentication Policies and Authentication Policy Silos](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/authentication-policies-and-authentication-policy-silos)
3. [MS-APDS: NTLM Network Logon](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-apds/a6969cdd-5441-4cf9-bcaa-4b7ffbf792b7)
4. [MS-APDS: NTLM Interactive Logon](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-apds/639c2244-b6d5-4ca3-8ca0-74fe787cbae6)
5. [Auth Silos Operations Guide, Active Directory Tier Model](https://microsoft.github.io/ActiveDirectoryTierModel/auth-silos-operations-guide/)
6. [Dell: Active Directory user cannot log in, LDAP error code 49 data 52f](https://www.dell.com/support/kbdoc/en-uk/000221735/active-directory-user-cannot-log-in-to-networker-nmc)
7. [What's New in Kerberos Authentication](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/hh831747(v=ws.11))
8. [MIT Kerberos: Addressing dictionary attack risks](https://web.mit.edu/KERBEROS/krb5-1.21/doc/admin/dictionary.html)
9. [TrustedSec: I Wanna Go Fast, Really Fast, like (Kerberos) FAST](https://trustedsec.com/blog/i-wanna-go-fast-really-fast-like-kerberos-fast)
10. [Microsoft's guidance to help mitigate Kerberoasting](https://www.microsoft.com/security/blog/2024/10/11/microsofts-guidance-to-help-mitigate-kerberoasting)
11. [Remote Credential Guard](https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard)
12. [Appendix F: Securing Domain Admins Groups in Active Directory](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/appendix-f--securing-domain-admins-groups-in-active-directory)
13. [Allow log on locally](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/allow-log-on-locally)
14. [Specifying Security and Administrative Boundaries](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2003/cc755979(v=ws.10))
15. [Maximum lifetime for user ticket renewal](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/maximum-lifetime-for-user-ticket-renewal)
16. [Network security: Configure encryption types allowed for Kerberos](https://learn.microsoft.com/fr-fr/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/network-security-configure-encryption-types-allowed-for-kerberos)
17. [KB5073381: Kerberos KDC usage of RC4](https://support.microsoft.com/en-us/kb/5073381)
18. [Beyond RC4 for Windows authentication](https://microsoft.com/en-us/windows-server/blog/2025/12/03/beyond-rc4-for-windows-authentication)
19. [Implementing Secure Administrative Hosts](https://learn.microsoft.com/en-sg/windows-server/identity/ad-ds/plan/security-best-practices/implementing-secure-administrative-hosts)
20. [Securing devices as part of the privileged access story](https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-devices)
21. [Securing Domain Controllers Against Attack](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/securing-domain-controllers-against-attack)

## Note on the conflict about NTLM

Two Microsoft sources disagree. The protocol specification [3] and the event
description in [2] say that NTLM is refused for an account with a device
restriction. The summary of the tier model guide [5] says that silos do not
block NTLM. The board follows the specification and names the condition (the
NTLM exception of the policy stays off). The lab test in `docs/BACKLOG.md`
settles it.
