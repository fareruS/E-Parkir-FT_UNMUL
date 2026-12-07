# Design — E-Parkir FT UNMUL (Web)

A locked design system for the E-Parkir Fakultas Teknik Universitas Mulawarman web app. Every screen reads this file before emitting code.

## Genre
`modern-minimal` (`designed-as-app`, multi-page locked system)

## Macrostructure family
- App primary tabs (`Beranda`, `Jam Sibuk`): **Stat-Led** — oversized tabular-numeral figures paired cleanly with contextual copy and structured hairline rows.
- Campus navigation (`Peta`): **Map / Diagram** — spatial SVG/isometric architectural plan with interactive status pins and a docked summary sheet.
- Slot inspection (`Detail Area`): **Workbench** — directional header, spatial block diagram, interactive slot tiles, and live inspector bar.
- Settings & support (`Akun`, `Pusat Bantuan`, `Hubungi Admin`, `Tentang`): **Index-First** & **Conversational FAQ**.
- Bottom navigation: **N5 Floating pill** (`GlassLens` segmented dock across 4 routes).

## Theme (Light & Dark OKLCH)
- `--color-paper` (light): `oklch(97.8% 0.005 70)` / dark: `oklch(16.5% 0.008 55)`
- `--color-paper-2` (light): `oklch(94.8% 0.008 68)` / dark: `oklch(21.0% 0.010 55)`
- `--color-surface` (light): `oklch(99.2% 0.003 70)` / dark: `oklch(24.5% 0.011 55)`
- `--color-ink` (light): `oklch(20.5% 0.012 50)` / dark: `oklch(95.5% 0.006 70)`
- `--color-ink-2` (light): `oklch(45.5% 0.014 55)` / dark: `oklch(73.0% 0.010 65)`
- `--color-rule` (light): `oklch(88.5% 0.010 65)` / dark: `oklch(32.5% 0.012 55)`
- `--color-accent` (FT UNMUL burnt orange, light): `oklch(55.5% 0.195 39)` / dark: `oklch(67.5% 0.185 40)`
- `--color-complement` (engineering slate-cobalt): `oklch(45.0% 0.080 240)`
- `--color-focus`: `oklch(55.5% 0.195 39)`
- Semantic status tokens:
  - Available (`Tersedia`): `--color-ok: oklch(48.0% 0.145 148)` on `--color-ok-bg: oklch(93.5% 0.045 148)` (dark `oklch(72.0% 0.145 148)` on `oklch(25.5% 0.045 148)`)
  - Warning (`Hampir Penuh`): `--color-warn: oklch(56.0% 0.145 72)` on `--color-warn-bg: oklch(94.5% 0.055 78)` (dark `oklch(78.0% 0.145 78)` on `oklch(27.5% 0.045 72)`)
  - Full (`Penuh`): `--color-full: oklch(52.0% 0.190 26)` on `--color-full-bg: oklch(94.0% 0.045 24)` (dark `oklch(72.0% 0.170 26)` on `oklch(26.5% 0.055 26)`)

## Typography
- Display: `"Plus Jakarta Sans"`, weight 700–800, `font-style: normal` (roman only — italic headers are forbidden).
- Body: `"Plus Jakarta Sans"`, weight 400–600.
- Mono: `"JetBrains Mono"`, weight 400–500 (`tabular-nums` for NIM, slot counts, times, and percentages).
- Display tracking: `-0.03em`.

## Motion
- Easings: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`
- Directional tab transitions: GPU-only `transform: translate3d(...)` + `opacity` over `240ms`.
- Liquid Glass surfaces/popups: native spring physics from optimized WebGL2 engine (`engine.ts`, `glass-popup.tsx`, `controls/glass/runtime.ts`).
- Reduced-motion fallback: opacity-only, `<= 120ms`.

## Strict Guardrails
- Zero CSS or SVG gradients (`linear-gradient`, `radial-gradient`, `conic-gradient` forbidden in app code and styles).
- Zero fake browser/phone bezels (Hallmark gate 47) — mobile-first `430px` centered canvas cleanly on desktop, edge-to-edge on phones.
- Root `html, body { overflow-x: clip; }`; clickable button/tab text stays single-line (`whitespace-nowrap`); minimum `44px` hit targets.
- Never use raw `#000000` / `#ffffff`, `transition-all`, or CSS `backdrop-blur` in app styles.
