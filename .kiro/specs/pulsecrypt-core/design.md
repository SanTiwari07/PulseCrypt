# PulseCrypt Core Technical Design

## Architecture Summary

- **Frontend:** Next.js 15 App Router, TypeScript, Tailwind CSS v4, Haunted Storybook tokens (`#221E1D`, `#E95D06`, `#FEEDCD`, `#FFCE34`, `#1B1615`), custom inline SVG Crypt (`CryptCanvas.tsx`), and accessible `LedgerTable.tsx`.
- **Backend Route:** `POST /api/scan` (`src/app/api/scan/route.ts`) orchestrating Zod input validation, `src/server/parsers/`, `src/server/services/`, `src/server/risk-engine/`, and `src/lib/cache/`.
- **Signal Separation:** Risk scoring runs deterministically inside `src/server/risk-engine/` with zero React dependencies and zero probabilistic LLM scoring. Missing telemetry is explicitly marked `unavailable` and never treated as proof of safety.
