# Known Limitations & Scope Boundaries

1. **Heuristic Signals Are Not Proof of Malice:** `MaintainerFlip`, `InstallScript`, and `Bot-Mask` highlight structural supply-chain shifts that merit human inspection; legitimate packages routinely publish `postinstall` scripts or add co-maintainers.
2. **Unavailable Data Is Not Proof of Safety:** When `deps.dev`, `osv.dev`, or `registry.npmjs.org` times out or returns incomplete history, PulseCrypt marks those signals `unavailable` instead of treating them as healthy.
3. **Ecosystem Scope:** Current MVP parses npm `package-lock.json` (v1/v2/v3) manifests; PyPI, Cargo, and Go lockfiles are out of scope.
4. **Runtime Remediation Isolation:** Runtime test execution of untrusted third-party dependencies requires an active container sandbox (Docker). When container isolation is unavailable, the companion remediation CLI generates static migration diffs and marks runtime verification as unavailable.
