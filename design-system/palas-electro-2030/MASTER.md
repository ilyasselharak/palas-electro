# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Palas Electro 2030
**Generated:** 2026-11-29 20:27:25
**Category:** E-commerce Luxury
**Token files:** `tokens.json` (W3C Design Tokens Community Group JSON).
**CSS variables:** `tokens.css` (`:root` custom properties).
Token files are master-level only; `--page` overrides do not emit tokens.
**Design Dials:** Variance 7/10 (Balanced / Modern) | Motion 7/10 (Standard) | Density 5/10 (Standard)

---

## ★ Palas 2030 refinement (authoritative — overrides the generated tables below)

Generated with UI UX Pro Max (`--design-system`, variance 7 / motion 7 / density 5). Queries run:
1. The brief's exact query ("Futuristic premium Moroccan home appliances ecommerce, immersive 3D electronics
   showroom, cinematic product storytelling, high conversion shopping") → *Luxury/Premium Brand*, light stone +
   gold, Cormorant/Montserrat. **Rejected:** fashion luxury, not an electronics showroom.
2. "dark mode premium electronics ecommerce showroom cinematic" (persisted here) → *E-commerce Luxury*, dark
   slate surfaces (#0F172A / #111827 / #F8FAFC) + gold, Cormorant. **Kept:** the dark surface hierarchy.
   **Replaced:** gold accent and Cormorant (fashion signature).
3. Targeted searches: style "futuristic dark electronics showroom" `--rtl` → *Dark Mode (OLED)* (midnight
   #0A0E27, rtl full) kept; *Cyberpunk* rejected (neon/glitch = brief's "cheap neon"); *3D Product Preview*
   rejected for products (no real 3D models exist; inventing them = "fake 3D"). Color "dark luxury tech retail
   electric cyan" → electric cyan #22D3EE (EV palette) kept as the single light accent. Typography: Orbitron
   (crypto), Space Grotesk (SaaS) rejected; Google Fonts data → **Unbounded** (wide geometric display, rank 67)
   and **Noto Kufi Arabic** (geometric Kufi, 100–900). GSAP domain → presets and rules in "Motion".

Implemented in `src/app/globals.css` under `.theme-2030` (storefront, checkout, account; admin stays light).

### Surfaces (dark, layered by light, not by shadow)

| Token | Value | Use |
|---|---|---|
| `--background` | `#050B18` | Page — midnight, blue-tinted (deeper than generated #0F172A for cinematic contrast) |
| `--card` | `#0A1427` | Cards, panels |
| `--popover` | `#0F1C35` | Menus, drawers, elevated panels |
| `--muted` | `#111F3A` | Inputs, chips, quiet fills |
| `--border` | `rgb(148 180 220 / 14%)` | Hairlines (metallic, not grey) |
| `--ink` | `#030812` | Announcement strip, footer |

### Light & accents

| Token | Value | Rule |
|---|---|---|
| `--foreground` | `#F2F6FC` | Crisp white text (≈18:1 on background) |
| `--muted-foreground` | `#9FB0C8` | Secondary text (≈8:1 on cards) |
| `--primary` | `#22D3EE` electric cyan | Buying actions only (add to cart, main CTA). Text on it `#04111F` (≈11:1). |
| `--brand-strong` | `#67E8F9` | Links, active states, icons on dark |
| `--promo` | `#F59E0B` | Genuine discounts only, dark text |
| `--metal` | silver gradient `#E6EDF7 → #8EA1BC → #F4F7FB → #7D8FA9` | 1px hairlines on hero/feature panels, logo — never fills |
| `--stage` | radial white → `#D9E2EE` | **Product plinth**: product photos are white-background cut-outs, so they stand on a lit stage inside dark cards instead of floating as white boxes |

Cyan discipline: at most one cyan glow per viewport (hero), no cyan text blocks, no purple, no multi-colour gradients.

### Typography

- Display (h1, h2, hero numbers): **Unbounded** 500–700, tracking −0.02em, max 2 lines in hero, never all-caps paragraphs.
- Body / UI / prices: **Manrope** (brand continuity), tabular figures for prices.
- Arabic: headings **Noto Kufi Arabic**, body **Cairo**; no letter-spacing on Arabic.
- Eyebrows: Manrope 600, 12px, uppercase (Latin only), tracking 0.18em, numbered ("01 — Offres").

### Shape & depth

- Radius: cards 10px, buttons 8px, pills only for chips (brief: no excessively rounded cards).
- **Never put `.glass` (backdrop-filter) around a `position: fixed` element** (sticky purchase bar, floating buttons): backdrop-filter makes it the containing block. The product buy box uses `bg-card/80` + metallic edge instead.
- Glass (`.glass`): `background: rgb(10 20 39 / 60%)` + `backdrop-filter: blur(16px)` + metallic hairline. **Selective:** sticky header, hero info panel, product buy box, mega menu. Never on product grids.
- Depth from light: soft cyan radial glows behind hero products, plinth reflections; drop shadows minimal.

### Motion (GSAP domain presets)

| Use | Tech | Timing |
|---|---|---|
| Hero intro (headline lines, CTA, plinths) | GSAP timeline | 400–700ms, `expo.out`, stagger 60–90ms, headline < 8 words |
| Section reveals | GSAP ScrollTrigger, scoped per section | 300–600ms, `power2.out`, y 12–24px, ≤ 8 staggered children, `play none none none` |
| Micro-interactions (add to cart, wishlist, cart count) | Motion for React (`LazyMotion` + `domAnimation`) | 150–250ms springs |
| Ambient showroom (hero background) | Three.js, lazy-loaded after idle | Slow drift, pointer parallax ≤ 3° |

Rules: content is server-rendered and visible without JS (reveals only start after hydration, with a CSS
failsafe); `prefers-reduced-motion` disables timelines, parallax and WebGL; y-axis motion only, so RTL needs no
mirroring; no animation on price or buy-button position; WebGL pauses off-screen and when the tab is hidden,
and is skipped on Save-Data or < 4 CPU cores.

### Accessibility & responsive

- WCAG AA: all text pairs above ≥ 4.5:1 (verified values in the tables); focus ring 2px cyan + 2px offset.
- Touch targets ≥ 44px; bottom nav on mobile; sticky purchase bar on product pages.
- Breakpoints 375 / 768 / 1024 / 1440; no horizontal scroll; bento collapses to 2 columns on phones.
- RTL: logical properties only (`ms-`, `pe-`, `start-`); marquee direction reverses in RTL; numbers stay LTR.

### Next.js implementation

- Server Components render all content; client islands only for: hero stage (GSAP + lazy Three.js), reveals, cart/wishlist interactions.
- `next/font`: Unbounded (latin, preload), Manrope, Cairo + Noto Kufi Arabic (arabic, not preloaded on French pages).
- Three.js via dynamic `import("three")` inside the hero island after `requestIdleCallback`; never blocks LCP.

---

## Generated baseline (superseded where the refinement above differs)

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#1C1917` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#44403C` | `--color-secondary` |
| On Secondary | `#FFFFFF` | `--color-on-secondary` |
| Accent/CTA | `#A16207` | `--color-accent` |
| On Accent/CTA | `#FFFFFF` | `--color-on-accent` |
| Background | `#0F172A` | `--color-background` |
| Foreground | `#F8FAFC` | `--color-foreground` |
| Card | `#111827` | `--color-card` |
| Card Foreground | `#F8FAFC` | `--color-card-foreground` |
| Muted | `#1E293B` | `--color-muted` |
| Muted Foreground | `#CBD5E1` | `--color-muted-foreground` |
| Border | `#334155` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Ring | `#A16207` | `--color-ring` |

**Color Notes:** Premium dark + gold accent [Accent adjusted from #CA8A04]

### Typography

- **Heading Font:** Cormorant
- **Body Font:** Montserrat
- **Mood:** luxury, high-end, fashion, elegant, refined, premium
- **Google Fonts:** [Cormorant + Montserrat](https://fonts.googleapis.com/css2?family=Cormorant:wght@400;500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant:wght@400;500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap');
```

### Spacing Variables

*Density: 5/10 — Standard*

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #A16207;
  color: #FFFFFF;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #F8FAFC;
  border: 2px solid #1C1917;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #0F172A;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #1C1917;
  outline: none;
  box-shadow: 0 0 0 3px #1C191720;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Liquid Glass

**Keywords:** dynamic material, optical glass, translucency, lensing, refraction, fluid morphing, system navigation

**Best For:** Apple-platform navigation, controls, and system-aligned app chrome

**Key Effects:** Lensing and refraction, adaptive translucency, and fluid morph transitions aligned to Apple platform behavior

### Page Pattern

**Pattern Name:** Feature-Rich Showcase

- **Conversion Strategy:** Clear feature hierarchy. One key message per card. Strong CTA repetition.
- **CTA Placement:** Hero (sticky) + After features + Bottom
- **Section Order:** Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA

---

## Motion

**Stagger List** (Standard) — Trigger: load or scroll | Duration: 300-450ms | Easing: `back.out(1.4)`

```js
gsap.from('.grid-item', { opacity: 0, scale: 0.92, y: 16, duration: 0.4, stagger: { each: 0.06, from: 'start', grid: 'auto' }, ease: 'back.out(1.4)' });
```

**Framework notes:** grid: 'auto' lets GSAP infer rows/columns from a CSS grid layout for a natural wave stagger; Use matchMedia('(prefers-reduced-motion: reduce)') to skip non-essential motion and render the final state immediately

- ✅ Combine with from: 'center' for a bento-grid layout to draw the eye inward first
- ❌ Don't use back.out on dense data tables; the overshoot reads as sloppy on informational UI
- ⚡ Group DOM writes; avoid interleaving layout reads (getBoundingClientRect) between staggered tweens

---

## Anti-Patterns (Do NOT Use)

- ❌ Vibrant & Block-based
- ❌ Playful colors

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
