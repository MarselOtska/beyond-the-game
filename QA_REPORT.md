# Beyond the Game · production review

Reviewed in Chrome 159 on macOS, using Playwright 1.65.1 and axe-core 4.14.1. Test date 23 December 2026. All numbers describe local tests.

## Composition and iteration

1. Three original concepts preceded the site. Compare [chosen frame](direction/A.jpg), [initial desktop](evidence/v1-1440.jpg) and [final](evidence/home-1440.jpg). The headline’s full stop needed air, the ear was too close to the tablet title and the mobile byline crossed the mouth. The new letter spacing, tablet positioning and independently resampled [phone plate](evidence/home-390.jpg) address those issues.
2. The [first track](evidence/full-1440-career.jpg) placed arrows outside their circles. Fixed SVG dimensions and revised crop positions. The [Madrid spread](evidence/era3-1440.jpg) now distinguishes the club's 451 goals from 438 appearances. [Portugal](evidence/era5-1440.jpg) uses a red screen and [the final chapter](evidence/era6-1440.jpg) dates the World Cup sequence. Early chapters have later photographs with explicit caption dates. They do not authenticate events in Madeira or Lisbon.
3. [Initial pitch](evidence/full-1440-milestones.jpg) pushed detail controls below the fold. Reduced heading height and changed the panel ratio. Check the [final interactive field](evidence/pitch-1440.jpg) and [phone alternative](evidence/pitch-390.jpg). The [first print view](evidence/refined-1440-studio.jpg) missed the seven at rest. The [new lens](evidence/lens-1440.jpg) starts over the graphic. The [GLB inspection](evidence/object-1440.jpg) uses one real object. The [studio recording](evidence/Studio-demo.mp4) is 1280 × 800 H.264 at 25fps, 6.44s per FFprobe.
4. [First Lighthouse run](evidence/first-lighthouse.json) reported 91 accessibility. The initial text stage was too faint, the hidden phone scroll text left a nameless link, and EN was missing from an accessible name. Increased minimum opacity, added the mobile label and matched the language name. An early request for below-fold images inflated transfer. The production version uses an observer.

## Viewport evidence

| CSS viewport | Opening bytes¹ | Horizontal overflow | Still |
|---|---:|---|---|
| 1920 × 1080 | 480834 | None | [Desktop](evidence/home-1920.jpg) |
| 1440 × 900 | 664562 | None | [Laptop](evidence/home-1440.jpg) |
| 1024 × 768 | 664562 | None | [Tablet](evidence/home-1024.jpg) |
| 768 × 1024 | 434988 | None | [Portrait tablet](evidence/home-768.jpg) |
| 390 × 844 | 434988 | None | [Phone](evidence/home-390.jpg) |
| 360 × 800 | 434988 | None | [Phone](evidence/home-360.jpg) |
| 320 × 640 | 434988 | None | [Small phone](evidence/home-320.jpg) |
| 844 × 390 | 664562 | None | [Landscape](evidence/home-844.jpg) |

¹ Initial completed resource transfer plus navigation at the screenshot checkpoint. Some shorter viewports crossed the prefetch threshold for another photograph. DPR 1. The capture script used Chrome device emulation for narrow portrait sizes. [Raw test results](evidence/results.json).

## Functional and technical review

- Tested skippable opening, sound, volume, all three portraits, print toggle, seven chapter links and records, reverse navigation, the phone menu, all pitch positions, list mode, the three-stage Sochi diagram, keyboard lens, GLB drag with pixel comparison, reset, filters, keyboard photo navigation, Escape focus restoration, credits, Portuguese switching and static fallback. With networking disabled, the separate portable edition opened the studio, loaded its GLB and decoded filtered gallery images. No page errors were recorded at the eight viewport checkpoints.
- No axe violations were reported in the tested six states across desktop and phone, covering the page, pitch and photo dialog. This is a sample, not a WCAG certification. The illustrated pitch represents reading order. Historical totals exclude current live estimates. No licensed moving match footage was used.
- [Final Lighthouse](evidence/lighthouse.json) simulated mobile. Performance, accessibility and best practices each scored 100. LCP 0.9s, FCP 0.9s, CLS 0, blocking time 0ms, total transfer 454 KiB. No field Core Web Vitals are available.
- [Performance probe](evidence/performance.json) on an Apple M4 with ANGLE Metal. Across 120 intervals sampled while stepping through the career section, median 16.7ms and p95 16.8ms. One 68ms long task occurred in the separate full probe. Largest sampled interaction event duration 48ms. This is not field INP. At 648 × 648 the instrumented canvas made zero draws during 600ms idle. One model turn used five draws and 18172 triangles. One damped lens move used 14 fullscreen draws. GPU time and power were not measured. [Model validation](evidence/validation.json) returned zero errors and zero warnings.

## Internal rubric

| Dimension | Weight | Internal judgment / 10 | Reason |
|---|---:|---:|---|
| Design | 40% | 8.8 | Strong tonal separation and original typographic cover. Some archival sources are small. |
| Usability | 30% | 8.6 | Direct access, list and keyboard alternatives. More physical-device testing needed. |
| Creativity | 20% | 8.5 | Spatial index, newsprint pair and shared lens and object study. |
| Content | 10% | 8.1 | Dated club and national records. Childhood coverage is retrospective. |

Weighted self-review 8.61 against an internal 9 target. Additional judgments are photography 8.4, typography 8.8, motion 8.2, originality 8.5, impact 8.8, rendering 8.4, credibility 8.3, responsiveness 8.5 and performance 8.9. No outside panel has evaluated these judgments. Remaining checks include native mobile hardware, Safari and Firefox, screen readers, independent visual review, Portuguese copy review and appropriate commercial rights clearance.
