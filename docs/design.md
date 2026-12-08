# Auto VIT — design plan

Phase 2 deliverable. Visual rules for Phases 3–7. Where this file and `docs/plan.md` disagree on **looks**, this file wins; on **behaviour**, the plan wins.

## 1. Concept: lights on in a dark garage

The subject is a man who goes abroad and brings back the exact car you asked for. The page should feel like the logo: a silver car in total darkness, then the headlights come on. Calm, expensive, trustworthy, not loud.

**The one memorable thing:** the hero headlights. The video lights up the logo, and the page lights up with it. Ice-blue light spills out of the video panel onto the black page, flickering in sync with the headlights. After that the page goes quiet.

**Light as the interaction language.** Ice-blue never appears as a flat fill. It is light: a glow, a focus ring, a lit edge. Interactive things "light up" when you point at them or focus them, like a dashboard. This is motion that answers the person, so it is allowed everywhere. Ambient motion happens only once, in the hero.

**What this page is not** (from the brief's "Things to avoid" and the rejected references):
- no stock car photos, fake reviews, star ratings or invented numbers ("50+ cars", "100% authentic")
- no grid of identical shadowed cards; no shadows at all (shadows are invisible on black anyway)
- no `01 / 02 / 03` except in "Cum lucrăm", which really is a sequence
- no tracked all-caps label above headings, no `→` on links, no middle-dot meta strings
- no fade-in on scroll, no parallax, no carousel autoplay
- no red areas: red is one thin line and one button style

## 2. Color

| Token | Hex | Role |
|---|---|---|
| `black` | `#000000` | Page. Pure black, as in the logo. The video's black must merge with the page invisibly, so no tinted near-black. |
| `graphite` | `#39434B` | Raised surfaces only: the form panel, car cards, inputs, the open mobile menu. |
| `steel` | `#59636B` | Hairlines and borders **on black only**. Never text. |
| `field-line` | `#8A949C` | Input borders on graphite (3.27:1, passes the 3:1 rule for controls). |
| `silver` → `silver-light` | `#C6CBCF` → `#F8F9F9` | Secondary text (silver). Headings (silver-light). The metallic gradient (top silver-light → bottom silver) only on the hero headline and the logo. |
| `headlight` | `#A9D4FF` | Light: glows, focus rings, links, active states, step numbers. |
| `signal-red` | `#D0021B` | Primary button ("Sună acum", "Trimite cererea") and the single thin rule in the footer. One functional exception: a form field with an error gets a red border (3.71:1 on black) and a small red dot before its message; the message text itself stays white, because red text on black fails AA. |
| `white` | `#FFFFFF` | Body text. |

**Glow recipe** (the only "effect" on the page):
- Ambient (hero only): two hot spots `radial-gradient(closest-side, rgb(169 212 255 / .3) → .12 → .03 → transparent)` centred on the headlights (measured: 30% / 70% across, 46% down in the frame), plus one wide faint wash (`/ .1`) between them that spills onto the page; `mix-blend-mode: screen`; clipped at the hero's edges.
- Interactive (`:focus-visible`, and `:hover` only on devices with a real pointer, so it never sticks after a tap): `box-shadow: 0 0 0 1px #A9D4FF, 0 0 24px rgb(169 212 255 / .35)` replaces the default outline (one ring, not two); on the red button the ring stays ice-blue (light on a red object), so focus is always the same colour.

**Contrast** (measured by `tests/unit/contrast.test.ts`, all exact to 2 decimals):

| Pair | Ratio | Use | Result |
|---|---|---|---|
| white / black | 21.00 | body | AA ✓ |
| silver / black | 12.84 | secondary text | AA ✓ |
| headlight / black | 13.55 | links, numbers | AA ✓ |
| white / graphite | 10.10 | text in panels | AA ✓ |
| silver / graphite | 6.18 | hints in panels | AA ✓ |
| headlight / graphite | 6.52 | links in panels | AA ✓ |
| white / signal-red | 5.67 | button label | AA ✓ |
| steel / black | 3.42 | borders only | 3:1 ✓, text ✗ |
| field-line / graphite | 3.27 | input borders | 3:1 ✓ |
| steel / graphite | 1.65 | — | not used |

## 3. Type

**Montserrat** (the logo's face) for headings, buttons and the language switch. **Inter** for everything you read. Both self-hosted, variable, with Latin Extended (ș ț ă î â) and Cyrillic.

The wordmark is set wide; the hero headline echoes it with positive tracking instead of capitals, so a full Romanian or Russian sentence stays readable. Tracking drops as size drops.

Scale: ratio 1.25 on mobile, 1.333 on desktop (perfect fourth), base 16 → 18 px.

| Role | Face | Weight | 360 px | 1440 px | Line height | Tracking |
|---|---|---|---|---|---|---|
| H1 (hero only) | Montserrat | 600 | 34 px | 60 px | 1.08 | +0.06em |
| H2 (section) | Montserrat | 600 | 28 px | 42 px | 1.15 | +0.01em |
| H3 (step, card, FAQ question) | Montserrat | 600 | 19 px | 22 px | 1.3 | 0 |
| Lead | Inter | 400 | 18 px | 21 px | 1.55 | 0 |
| Body | Inter | 400 | 16 px | 18 px | 1.6 | 0 |
| Small (hints, meta) | Inter | 400 | 14 px | 15 px | 1.5 | 0 |
| Button | Montserrat | 600 | 16 px | 16 px | 1 | +0.02em |

Rules:
- Sentence case everywhere, including buttons. Capitals only inside the logo.
- Measure: body `max-width: 65ch`, lead `58ch`. Hero H1 `max-width: 15ch`, so it breaks into 3 balanced lines (`text-wrap: balance`).
- Russian runs ~15% longer: every heading must survive at 360 px without hyphenation (checked in Phase 6 screenshots).
- Numbers in steps: Montserrat 600, tabular figures.

## 4. Space and grid

- Base unit 4 px. Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Container: `max-width: 1200px`, side padding 20 px (≤ 767), 32 px (768–1279), 40 px (≥ 1280).
- Section rhythm: 64 px top/bottom on mobile, 80 px on desktop (128 / 160 px between two sections). Changed in Phase 4: 128 px each side left ~256 px of empty black between sections and made them read as floating. Heading → content gap 32 px on mobile.
- Desktop grid: 12 columns, 24 px gutter. Most sections use a **5 / 7 split** (`SplitSection`): heading and short intro in the left 5 columns (sticky while the right side scrolls, where the right side is taller), content in the right 7, and the section's action at the **bottom** of the left column, level with the end of the content. This asymmetry, not boxes, is what separates the page from the template grids.
- Reading and Tab order is the same on every screen: heading → content → action. On mobile that is also the visual order, so every section ends in its action. (Phase 4 first put the action under the heading on desktop and moved it after the content on mobile with CSS `order`; keyboard users then reached the action before content drawn above it.)
- Alignment: everything left-aligned. Nothing centred except the logo inside the video.
- Radii by hierarchy: inputs and buttons 6 px; panels and car cards 12 px; nothing else is rounded (car photos sit straight on the card's graphite).
- Breakpoints tested: 360, 768, 1024, 1440. Layout switches to the desktop grid at 1024.
- Header height: 64 px (mobile), 80 px (desktop). Logo height 40 / 52 px (`logo-dark.svg`, ratio 1.755:1).

## 5. The one motion moment

Timeline of `headlights.mp4` (measured): black 0–0.3 s → logo fades in by 0.8 s → headlights flash at 1.0 s and 1.6 s → on for good at 2.4 s → holds until 4.5 s (= poster frame).

Page sequence:
1. HTML loads with the **poster** (lit logo) and the glow **at full strength**, so the no-JS / reduced-motion page is already the final state.
2. After `window.load`, if motion is allowed, mount the video (it shows the lit poster until it plays; the glow stays on). If it has not started after 3 s, or autoplay is refused, go back to step 1's state.
3. On the video's `playing` event (frame 0 is black), start one CSS animation on the glow layer, 2.6 s, keyed to the video: off → flash at 1.0 s (38%) → off → flash at 1.6 s (62%) → on from 2.4 s (92%) and stay on (`animation-fill-mode: forwards`).
4. The video ends on its last frame. No loop, no replay button.

`prefers-reduced-motion: reduce` → no video element, glow on, nothing moves (already covered by the e2e test in Task 11).

Everything else that moves is a response to the person, ≤ 200 ms, `ease-out`: glow on hover/focus, header turning solid on scroll (background only), FAQ `+` rotating to `×`, mobile menu open/close (no slide; it just appears).

## 6. Hero options considered

```
A (chosen) desktop: text left, the vertical video as a lit panel right
┌──────────────────────────────────────────────────────────────┐
│ [logo]   Import  Cum lucrăm  Mașini  Întrebări  Contact  RO|RU [Sună acum]
│                                                              │
│  Mașina pe care                          ┌──────────┐        │
│  o vrei, adusă                      ░░░░░│  ▄▄▄▄▄▄  │        │
│  din străinătate                   ░░░░░░│ ◉ AUTO ◉ │░░      │  ░ = ice-blue light
│                                     ░░░░░│   VIT    │░       │      spilling from
│  Găsim, cumpărăm și aducem...            │  ──────  │        │      the headlights
│                                          │          │        │
│  [Sună acum]  (Cere o ofertă)            └──────────┘        │
└──────────────────────────────────────────────────────────────┘

B (rejected) desktop: video cropped to a wide band, logo huge in the middle, headline below
  + very dramatic
  − the 720 px source would be upscaled ~2× → soft logo; the logo would repeat the header logo
    at billboard size, and the headline drops below the fold on 1366×768 laptops.
```

A keeps the video sharp (shown at ≤ 380 px wide from a 720 px source), puts the headline and both actions above the fold, and lets the glow do the drama instead of size.

## 7. Wireframes

### Desktop, 1440 px

```
┌────────────────────────────────────────────────────────────────────────────────┐
│ HEADER (sticky, transparent → solid black + steel hairline after 8 px scroll)  │
│ [AUTO VIT logo]   Import  Cum lucrăm  Mașini  Întrebări  Contact   RO|RU [Sună acum]│
├────────────────────────────────────────────────────────────────────────────────┤
│ HERO (min-height 100svh − header)                                              │
│                                                                                │
│   Mașina pe care o                                   ┌───────────────┐         │
│   vrei, adusă din                              ░░░░░░│               │░░       │
│   străinătate            ← H1 metal, tracked  ░░░░░░░│   (video      │░░░      │
│                                                ░░░░░░│    9:16,      │░░       │
│   Găsim, cumpărăm și aducem mașina din SUA,          │    360×640)   │         │
│   Europa, Coreea de Sud sau China. Tu primești       │               │         │
│   cheile în Moldova.                                 └───────────────┘         │
│   [■ Sună acum]  [□ Cere o ofertă]                                             │
├────────────────────────────────────────────────────────────────────────────────┤
│ DE UNDE ADUCEM  (5/7 split)                                                    │
│   De unde aducem          │ SUA ─────────────────────────────────────────────  │
│                           │ Licitații și dealeri; modele populare.             │
│                           │ Europa ──────────────────────────────────────────  │
│                           │ ...                                                │
│                           │ Coreea de Sud ───────────────────────────────────  │
│   (Cere o ofertă)         │ China ───────────────────────────────────────────  │  ← action level with the last row
├────────────────────────────────────────────────────────────────────────────────┤
│ CUM LUCRĂM  (5/7 split, left column sticky)                                    │
│   Cum lucrăm              │  ①─ Cererea și bugetul          [termen]           │
│   (Cere o ofertă)         │  │  Ne spui ce mașină vrei...                      │
│                           │  ②─ Căutare și selecție                            │
│                           │  │  ...                                            │
│                           │  ⑥─ Predare în Moldova                             │
├────────────────────────────────────────────────────────────────────────────────┤
│ MAȘINI ADUSE ȘI DISPONIBILE                                                    │
│   Mașini aduse și disponibile                                                  │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   ← 3 per row, graphite   │
│   │   [photo]    │ │   [photo]    │ │   [photo]    │                           │
│   │ Disponibilă  │ │ Adusă        │ │ Adusă        │   ← status in headlight   │
│   │ Model 2022   │ │ ...          │ │ ...          │                           │
│   │ An / Origine │ │              │ │              │                           │
│   │ Preț la cerere│ │             │ │              │                           │
│   │ Întreabă...  │ │              │ │              │                           │
│   └──────────────┘ └──────────────┘ └──────────────┘                           │
├────────────────────────────────────────────────────────────────────────────────┤
│ DE CE AUTO VIT  (5/7 split)                                                    │
│   De ce Auto VIT          │ Costuri transparente     Vămuire și înmatriculare  │
│   [■ Sună acum]           │ text                     text                      │
│                           │ O singură persoană       Patru piețe               │
│                           │ text                     text                      │
├────────────────────────────────────────────────────────────────────────────────┤
│ CERERE  (5/7 split; the destination of every "Cere o ofertă")                  │
│   Trimite o cerere        │ ┌───────────────────────── graphite panel ──────┐  │
│   Te sunăm înapoi...      │ │ Nume            │ Telefon                     │  │
│                           │ │ Marca și modelul│ Buget                       │  │
│   Preferi să vorbești?    │ │ Țara (opțional) │                             │  │
│   +373 68 519 822         │ │ Mesaj (opțional)                              │  │
│   Viber WhatsApp Telegram │ │ [■ Trimite cererea]   status line             │  │
│                           │ └───────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────────────────┤
│ ÎNTREBĂRI FRECVENTE  (5/7 split)                                               │
│   Întrebări frecvente     │ + Cât costă importul unei mașini?   ────────────── │
│   (Cere o ofertă)         │ + Cât durează până primesc mașina?  ────────────── │
│                           │ ... 6 items                                        │
├────────────────────────────────────────────────────────────────────────────────┤
│ CONTACT                                                                        │
│   Contact                                                                      │
│   Telefon               Adresa                     Program                     │
│   +373 68 519 822       str. Cucorilor 16/1,       Lun–Vin 09:00–18:00         │
│                         Chișinău                   Sâm 10:00–14:00             │
│                         Deschide pe hartă          Dum închis                  │
│   [■ Sună acum: +373 68 519 822] [Viber] [WhatsApp] [Telegram] [TikTok]        │
├────────────────────────────────────────────────────────────────────────────────┤
│ FOOTER                                                                         │
│   ──────────────────────────── red rule (1 px) ──────────────────────────────  │
│   [logo]                    Import / Cum lucrăm /      Sună: +373 68 519 822   │
│                             Mașini / Întrebări /       Viber WhatsApp Telegram │
│                             Contact                    TikTok                  │
│   © 2026 Auto VIT                                  Politica de confidențialitate│
└────────────────────────────────────────────────────────────────────────────────┘
```

### Mobile, 360 px

```
┌──────────────────────────────┐
│                 RO|RU   [≡]  │ ← header over the video, transparent;
│                              │   logo appears once it turns solid
├──────────────────────────────┤
│                              │
│          ▄▄▄▄▄▄▄▄            │  HERO = the video at full width
│      ░◉ AUTO VIT ◉░          │  (fitted, never cropped: 9:16)
│         ────────             │  logo sits in the upper middle
│        IMPORT AUTO           │
│                              │
│ Mașina pe care o vrei,       │  ← H1 laid over the black lower
│ adusă din străinătate        │     third of the video
│ [■ Sună acum]                │
│ [□ Cere o ofertă]            │
├──────────────────────────────┤
│ Găsim, cumpărăm și aducem    │  lead moves below the video
│ mașina din SUA, Europa...    │
├──────────────────────────────┤
│ De unde aducem               │
│ SUA ──────────────────────── │
│ text                         │
│ Europa ───────────────────── │
│ ...                          │
│ (Cere o ofertă)              │
├──────────────────────────────┤
│ Cum lucrăm                   │
│ ① Cererea și bugetul         │
│ │ text · termen              │
│ ② ...                        │
│ ⑥ Predare în Moldova         │
│ (Cere o ofertă)              │
├──────────────────────────────┤
│ Mașini aduse și disponibile  │
│ ┌──────────┐┌───            │ ← horizontal scroll, snap,
│ │ [photo]  ││               │   next card peeks 40 px
│ │ ...      ││               │
│ └──────────┘└───            │
├──────────────────────────────┤
│ De ce Auto VIT               │
│ 4 points stacked             │
│ [■ Sună acum]                │
├──────────────────────────────┤
│ Trimite o cerere             │
│ ┌ graphite panel ──────────┐ │
│ │ Nume                     │ │
│ │ Telefon                  │ │
│ │ Marca și modelul         │ │
│ │ Buget                    │ │
│ │ Țara (opțional)          │ │
│ │ Mesaj (opțional)         │ │
│ │ [■ Trimite cererea]      │ │
│ └──────────────────────────┘ │
│ Preferi să vorbești?         │
│ [Viber][WhatsApp][Telegram]  │
├──────────────────────────────┤
│ Întrebări frecvente          │
│ + question                   │
│ + question ...               │
├──────────────────────────────┤
│ Contact (stacked)            │
├──────────────────────────────┤
│ Footer (stacked)             │
└──────────────────────────────┘

Mobile menu open:
┌──────────────────────────────┐
│ [logo]          RO|RU   [×]  │
│ Import                       │  black panel, full width,
│ Cum lucrăm                   │  20 px text, 48 px rows
│ Mașini                       │
│ Întrebări                    │
│ Contact                      │
│ [■ Sună acum  (full width)]  │
└──────────────────────────────┘
```

On mobile the header's red "Sună acum" is hidden (no room) and lives in the menu and the hero instead; the hero button is the first thing under the headline.

## 8. Section notes (how each avoids the template look)

Left columns (changed after the owner's review: they looked empty): `SplitSection` takes an `aside` under the heading and `actionAt="start"|"end"`; DOM order stays heading → aside → content → action.


- **Header:** no background over the hero, so the video and the page read as one black space. On mobile the video's logo sits right under the header, so the header logo is hidden while the header is transparent and appears when it turns solid (no two logos stacked on one screen). On desktop the header logo stays: the video panel is off to the side. Nav links silver → white on hover, current section not tracked (one-page site; no scroll-spy).
- **Hero:** see §5–6. On mobile the H1 sits on the video's own black lower third (the poster is pure black below the tagline), so there is no gradient scrim and no box behind the text.
- **De unde aducem:** four rows, not four cards. Country name in H3 Montserrat, a steel hairline running to the right edge, one line of description under it. Reads like a route list. Left column (sticky on desktop): a one-line intro and a dotted globe on canvas (land dots precomputed by `scripts/globe-dots.mjs`, ~7 KB gz, loaded as its own chunk). It swings slowly between the USA side and the Korea side around Chișinău, the only lit point; each route arcs into it with a light running home. Reduced motion: one still frame. Paused off screen. `aria-hidden`: the list says the same in words. In sticky sections the action rides inside the sticky column on desktop (it used to sit at the bottom and got covered).
- **Cum lucrăm:** the only numbered element. A vertical steel line with six numbered stops; the number is drawn as an ice-blue ring (light) on black. Each step: title, one sentence, timeline in silver small text. Left column sticky on desktop and holds the six steps in small; the step crossing the middle of the screen lights up (headlight ring + white title, others field-line). Decorative and not focusable; hidden on phones; with no JavaScript step 1 stays lit.
- **Mașini:** the only cards, because cars are objects. Photo on graphite (until real photos exist, the logo's car silhouette in silver, centred, so the placeholder is honest). Status in headlight text, model H3, year and origin as a two-item `dl`, "Preț la cerere" in white 600. The whole card is one link (stretched link: the "Întreabă de această mașină" link's `::after` covers the card); hover/focus lights up the card edge, not the small link.
- **De ce Auto VIT:** four short points as plain text in a 2×2 grid, no icons, no boxes. Red "Sună acum" under the heading on the left.
- **Cerere:** the conversion block. Inputs are black wells inside the graphite panel (white text on black, field-line border); hints sit under the field so the two columns line up. Form on one graphite panel; next to it (desktop) or under it (mobile) the alternative for people who would rather talk: phone and three messenger buttons. The two halves answer the same question two ways.
- **Întrebări:** native `<details>`, hairline between items, `+` in headlight turns into `×` when open. Left column, right under the heading (`actionAt="start"`): "Ai altă întrebare?" with a field; WhatsApp and Viber open with the question already typed. Not the phone and messengers again: those sit in the request block right above.
- **Contact:** same 5/7 split as the other sections (changed in Phase 5 from the full-width wireframe, for one rhythm down the page): left: the phone large and the red "Sună acum" right under the heading, then hours and address; right: the Google Maps embed (keyless, `loading="lazy"`, darkened with `invert + hue-rotate` so it sits in the black page; owner asked for it over the link), then the channel buttons. "Deschide în Google Maps" stays under the address for directions. The embed sets Google cookies: the privacy policy must say so.
- **Footer:** the single thin red rule (1 px, full container width) echoes the line under the wordmark. Logo, repeated links, contacts, ©, privacy link.

Changes this requires against `docs/plan.md` code (applied when those tasks run):
- Task 13 `ImportCountries`: drop the `→` after "Cere o ofertă".
- Task 13 `Cars`: status/year/origin as designed above (already a `dl`; no middle dots).
- Task 16 `RequestForm`: add the "Preferi să vorbești?" block with phone + Viber/WhatsApp/Telegram (new keys `form.altTitle` RO "Preferi să vorbești?" / RU "Удобнее поговорить?").
- Task 10 `Hero` + `HeroVideo`: glow layer with the keyed animation from §5; on mobile portrait the video is fitted to the width (cropping it with `object-fit: cover` cut off "AUTO VIT" on tall phones) and H1 + buttons overlay its black lower third; on mobile landscape (short screens) the text stacks under the video instead; the lead paragraph renders below.
- Task 9 `Header`: header hairline `border-b border-steel` only when solid; on < 1024 px the logo is `invisible` until the header is solid (still in the DOM for the link).

## 9. Review against the brief

| Brief rule | How this plan meets it | ✓ |
|---|---|---|
| Feel like the logo: car in a dark garage, lights on; premium and calm | Pure black page, lit hero, quiet sections | ✓ |
| Ice-blue as soft glow, not flat fills | §2 glow recipe; no headlight backgrounds anywhere | ✓ |
| Red as rarely as in the logo: one thin line, one button style | Footer rule + primary button only | ✓ |
| WCAG AA for every text/background pair, results shown | §2 table, enforced by unit tests | ✓ |
| Montserrat with wide tracking on the hero headline | H1 +0.06em, metallic gradient | ✓ |
| Body face for RO + RU, 2 options, owner chose | Inter (chosen over IBM Plex Sans) | ✓ |
| Clear type scale, lines < ~75 characters | §3 scale; 65ch body | ✓ |
| No fake reviews, ratings, invented stats | None in the page; placeholders marked `[PLACEHOLDER]` | ✓ |
| No stock photos of cars not imported | Placeholder = logo's own car silhouette | ✓ |
| No identical card grids / same shadow, no fake numbering, no all-caps labels | Cards only for cars, no shadows, numbers only in steps, sentence case | ✓ |
| No fade-in on every section; one orchestrated moment; reduced motion | §5 | ✓ |
| Header: logo, 5 links, RO\|RU, red "Sună acum", sticky, solid on scroll, hamburger | §7, §8 | ✓ |
| Hero: vertical video full-screen on mobile, panel on desktop, glow spills, 2 actions | §5–7 | ✓ |
| Every section ends in a clear action | Each section has "Cere o ofertă", "Sună acum" or the form/contact buttons | ✓ |
| Many contact channels, repeated in the footer | Contact + form block + footer | ✓ |
| Responsive 360 → 1440+ | §4 breakpoints, §7 both wireframes | ✓ |

**Check against generic defaults.** I asked what a generic dark car-import page would look like for this brief, and changed every place where this plan matched it:
1. *Near-black with one bright accent.* The brief pins pure black + ice-blue, so the palette stays. The difference is in use: ice-blue is pale and only ever appears as light, never as a fill, badge or icon colour. Black stays `#000`, not `#0B0B0B`, so the video's edge disappears into the page.
2. *Countries as four flag cards with icons.* Replaced by a route list of rows; a flag says nothing the country name doesn't.
3. *Centred section headings over centred content.* Replaced by the 5/7 asymmetric split, which also gives each section's action a fixed place in the left column.
4. *A second glow behind the form.* Left out; it would compete with the hero. Boldness is spent once.
5. *"Why us" with icons in circles.* Left out; four short, concrete sentences carry more trust than pictograms.

## 10. Open items

- Header logo at 40–52 px tall makes "IMPORT AUTO" ~4 px high, which is unreadable (it is part of the logo, so the alt text covers it). A horizontal lockup (car + AUTO VIT on one line, no tagline) would read better in the header; that needs the logo designer, so it is not redrawn here.
- Real car photos: shoot on a dark background so they sit naturally on graphite. WebP, 1280 px wide, 16:10.
