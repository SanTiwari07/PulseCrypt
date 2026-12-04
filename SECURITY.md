# Security Policy

## Reporting a Vulnerability

If you discover a security defect in PulseCrypt, please open a GitHub Security Advisory or contact the maintainer via GitHub (`@SanTiwari07`) rather than disclosing exploits publicly before a patch is available.

## Security Boundaries

- PulseCrypt never executes `npm install`, `eval()`, `new Function()`, or lifecycle scripts from uploaded lockfiles on the web server.
- Lockfile scanning transmits only package names and resolved versions to public registry APIs (`api.deps.dev`, `api.osv.dev`, `registry.npmjs.org`). Private source code never leaves the client or local workspace.
- Untrusted registry fields (`description`, `deprecated`, `scripts.postinstall`) are escaped through React text nodes and never injected as HTML.
- Remediation verification inside the companion Kiro Crew CLI separates static diff generation from runtime test execution and never executes suspicious third-party lifecycle scripts on the host.
