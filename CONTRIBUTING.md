# Contributing to PulseCrypt

Contributions are welcome via standard pull requests.

## Local Development

```bash
npm install
npm run typecheck
npm run lint
npm run test
npm run build
```

## Guidelines

- Keep deterministic risk-engine logic independent from React UI components.
- Never bypass Zod validation on `/api/scan` inputs or external registry responses.
- Preserve accessibility (WCAG 2.1 AA contrast, keyboard focus rings, and semantic `LedgerTable` parity).
