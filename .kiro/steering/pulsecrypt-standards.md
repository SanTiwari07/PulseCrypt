# PulseCrypt Engineering & Design Steering Rules

- Follow the Haunted Storybook visual system (`#221E1D` warm charcoal, `#2D2725` crypt surface, `#E95D06` burnt orange with `#1B1615` dark ink on buttons, `#FEEDCD` bone parchment, `#FFCE34` marigold).
- Strictly avoid purple-blue gradients, glassmorphism, neon glow clutter, generic 3-column feature grids, fake metrics, and emojis in UI chrome.
- Keep `src/server/` completely decoupled from client React components.
- Never represent heuristic signals (`MaintainerFlip`, `InstallScript`, `Bot-Mask`) as confirmed malicious attacks.
- Never claim missing telemetry means a package is safe.
