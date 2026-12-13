# V2 Creative Brief — Kiku Acoustic × Ultimate Design (Obsidian Atelier Edition)

- **Contract ID**: `WF04-KIKU-SITE-V2-20261213`
- **Branch**: `v2-atelier` (`main` frozen as V1 rollback baseline)
- **Direction Approved by User**: Obsidian/Notion-inspired minimalist serenity + Apple editorial rhythm + continuous code-driven Morph choreography inspired by *The Last Boring Slide* (`Cy2d8Vn63CnzCtonA1LSah`).
- **Explicit Exclusions**: NO Web Audio / sound synthesis in V2. NO contact forms, NO email inputs, NO pricing, NO forbidden IP terms (Gate 2 `npm run lint:gate` MUST stay 0 hits).

---

## 1. Anti-AI-Slop Visual Floor (NON-NEGOTIABLE)
1. **ZERO tracked uppercase eyebrows** (`01 / ...`, `02 / ...`, `HARDWARE MATRIX`, etc.). Chapter markers use quiet, lowercase or natural Chinese editorial typography (`一 · 原初之息`, `二 · 纯净之境`, etc.) in normal tracking — never uppercase monospace banners.
2. **ZERO middle-dot-joined badge strings**, **ZERO arrows glued to link text**, **ZERO decorative status dots**, **ZERO glowing cyberpunk/neon card borders**.
3. **Humanity & Acoustic Philosophy FIRST**: The opening screen speaks to the *listener's soul* — preserving sound completely pure, original, and unattenuated — with serene negative space, Obsidian's matte charcoal depth, a single subtle amethyst-quartz light refraction, and a living breath of pure acoustic geometry.
4. **Two-Atmosphere Minimalist Switch** (subtle pill in top bar, persisted to `localStorage`):
   - **Default · Obsidian Quartz (`data-theme="obsidian"`)**: Inspired by Obsidian.md & nocturnal listening chambers — deep matte charcoal `#0D0D11`, elevated matte slate `#15151C`, crisp warm alabaster text `#F2EFE9`, muted warm mist `#A6A2B0`, refined faceted amethyst-quartz accent `#A68EFF` / `#C4B3FF` (paired with warm champagne silver `#D8D3C8` — NEVER garish purple-to-blue gradient!).
   - **Alternate · Atelier Ivory (`data-theme="ivory"`)**: Inspired by Notion & Braun Atelier — warm museum paper `#F7F5F0`, quiet stone surface `#EFECE5`, deep graphite ink `#17161B`, muted ink `#5A5764`, deep plum-quartz accent `#6D54C8` & brushed titanium `#8F8B82`.

---

## 2. Continuous Choreography Architecture (Wave A — Inspired by *The Last Boring Slide*)

Instead of flat stacked sections, the first half of the site is a **Single Continuous Kinetic Narrative**:

### A. Minimal Top Bar (`PrismNav.tsx` V2)
- Quiet Notion/Apple-level top bar (NOT a heavy boxed dark pill with glowing dots): left brand wordmark (`Kiku Acoustic`), center 4 calm chapter links (`声音哲学`, `连续剧场`, `器物矩阵`, `线材与未来`), right a clean 2-option segmented toggle (`黑曜暮紫` / `暖白画廊`). Mobile drawer clean & >=44px targets.

### B. Opening Sanctuary (`Hero.tsx` V2)
- Full-viewport serene composition (`100svh`, headline + one poetic sentence + quiet scroll/enter cue visible above the fold at `1280×800` and `1440×900`).
- **Visual Signature (Center-Right / Full Canvas Backdrop)**: A hypnotic, ultra-refined **Single Living Acoustic Ribbon & Quartz Caustic Field** rendered on Canvas 2D — delicate multi-strand harmonic waves breathing smoothly in obsidian-violet and champagne-silver hairlines, subtly parting like silk around a fine pointer with spring inertia.
- **Editorial Copy**:
  - Headline: **「让声音，以最初的模样抵达。」**
  - Subtitle: **「不修饰，不衰减，不妥协。在数字与模拟之间，我们用全分立多角度架构，只做一件事——把录音现场最本真的那一刻，毫发无损地还给听者。」**
  - Single quiet CTA: `步入声学剧场` (smooth scroll to `#cinema`).

### C. Four-Act Pinned Continuous Morph Cinema (`AcousticCinema.tsx` — THE CROWN JEWEL!)
Inspired directly by *The Last Boring Slide*'s continuous programmatic state morphing, combined with Apple Keynote pinned scroll timelines:
- A tall scroll container (`min-height: 360vh` on desktop; clean interactive stepped theater with Prev/Next + act tabs on mobile & `prefers-reduced-motion`) housing a **sticky 100vh viewport stage** where **ONE unified Canvas + SVG + editorial typography ensemble continuously morphs across 4 seamless acts** (controlled by scroll progress OR clicking any of the 4 chapter pills / keyboard Left/Right when focused):
  - **Act 1 · 原始的脆弱 (The Fragility of Origin)**:
    - A single pure golden-alabaster transient impulse emerges in total quiet, then meets a conventional mass-market chip barrier — visibly splitting into blurred pre-ringing ghosts and high-frequency roll-off haze.
  - **Act 2 · 玻璃透镜：擦除妥协 (The Purity Lens — Interactive Direct Manipulation!)**:
    - The stage smoothly morphs into a wide high-precision acoustic canvas. An interactive **draggable Liquid-Glass Optical Lens** (also scrubbable via slider/keyboard) lets the user physically glide across the waveform:
      - Outside the lens: blurred conventional single-path pre-ringing & phase scatter.
      - Inside the refracted quartz lens: **instant crystal convergence** — zero pre-ringing step purity + tight multi-angle harmonic vector lock (strictly desensitized: "全分立多角度解码架构 · 零前振铃因果重构").
  - **Act 3 · 寂静的物理骨架 (Architecture of Silence)**:
    - The multi-angle vectors physically fold and morph into a razor-sharp architectural cross-section of the **3-part pure analog sanctuary**: balanced 4-arm discrete pure Class-A amplifier symmetry + 0-MCU dual-isolated linear power core — illustrating *why* removing monolithic op-amps and microcontroller clocks creates a jet-black acoustic floor.
  - **Act 4 · 从掌心到听音室 (From Pocket to Listening Room)**:
    - The glowing architectural lines smoothly expand into the **real-scale silhouettes** of the entire completed family (Pocket Mini-Poly → 240mm Unified Studio Suite → Full-Size Flagship Reference), handing off gracefully to the Editorial Matrix below!

---

## 3. Diverse Editorial Bento Matrix & Real-Scale Family (Wave B — "Colorful in Content Diversity")

Breaking completely out of uniform card grids! Every band has a distinct editorial rhythm and medium:

1. **Architectural Scale Lineup (`ScaleLineup.tsx`)**:
   - Displays all **6 completed hardware pillars** side-by-side on a **true proportional architectural elevation ruler** (from compact `78mm` pocket Mini-Poly → `240mm` unified CNC desktop DSD Design Studio / Kiku Studio Amp / Reference LPSU → `340mm` full-size flagship DSD Design Reference & Kiku Reference Amp), all bearing quiet `已完成研发定型` status.
   - Clicking any silhouette smoothly opens the refined **Gallery Monograph Drawer** (`InspectionDrawer.tsx`, native `<dialog>`, origin-aware) with full poetic & technical details, real photos/3D views, and specs.
2. **Asymmetric Editorial Magazine Bento (`EditorialMatrix.tsx`)**:
   - A richly varied 12-column asymmetric Bento gallery mixing 6 genuinely different media & interaction types (NO two adjacent blocks look alike!):
     - **Tile 1 (Wide 7-col · Real Craft Photography)**: Full-bleed editorial framing of `dsd_design_pcba_sanitized.jpg` — "多层沉金工艺 · 看不见的秩序，听得见的宁静".
     - **Tile 2 (Tall 5-col · Human Listening Note)**: Editorial pull-quote & studio essay in refined serif typography with warm quartz hairline — speaking with genuine passion about *why* we reject speaker cabinets/headphone drivers to obsess 100% over the signal chain.
     - **Tile 3 (5-col · Tactile 128-Step Relay Dial)**: Compact, museum-sculpted CNC rotary attenuator micro-artifact (drag/keyboard, exact `-0.5 dB` precision readout, zero-overshoot bar — integrated seamlessly as a crafted object inside the matrix, NOT a giant isolated dashboard!).
     - **Tile 4 (7-col · Mini-Poly 3D Exploded Anatomy)**: Interactive depth framing of `minipoly_3d_exploded_sanitized.png` highlighting the full-layer physical isolation moat & constant-centroid modulation.
     - **Tile 5 (6-col · Material Palette Tactility)**: Three tactile physical material swatches (6061-T6 阳极氧化铝 / 多层黑金沉金铜 / 密织纯碳纤维阻尼网) with fine-pointer specular sheen & craft notes.
     - **Tile 6 (6-col · 0-MCU Pure Hardware Silence)**: Clean typographic & minimalist circuit-isolation visual contrasting "0 单片机 / 0 固件 / 双独立隔离供电域".
3. **Ultimate Design Scientific Cable Gallery (`CableGallery.tsx` V2)**:
   - Seamless, tear-free gallery showcase of `ultimate_firework_sanitized.png`, `ultimate_ii_sanitized.png`, and `penta_shield_sanitized.png` with an interactive horizontal gallery switcher / tab rail + clean optical zone spotlight + crisp scientific narrative (electromagnetic FEM, micron tolerance, double-blind verification).
4. **Software Soul & Next-Gen Horizon (`Ecosystem.tsx` V2) + Minimal Colophon (`Colophon.tsx` V2)**:
   - Calm editorial closing featuring the 120Hz native cross-platform playback app, ultra-lean real-time audio OS, spatial acoustics, and our restrained commitment to future generations — ending in a quiet museum colophon with **0 forms, 0 emails, 0 pricing**.

---

## 4. Motion Craft & Technical Gates
- Emil Kowalski rules strictly enforced (`--ease-out: cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out: cubic-bezier(0.77,0,0.175,1)`, no `transition: all`, no `scale(0)`, no raw `ease-in`, direct element `transform` without parent CSS-var recalc, `prefers-reduced-motion` full fallback).
- `npm run build` + `npm run lint:gate` (0 forbidden terms, 0 forms, 0 Emil CSS violations) + Real Chrome CDP visual audit on Desktop (`1440×900`) & Mobile (`390×844`) for both Obsidian Quartz & Atelier Ivory themes!
