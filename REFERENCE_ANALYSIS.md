# Reference research · Beyond the Game

This second brief supersedes the earlier broadcast layout. The [first inspection](research/first-analysis.md) documents the full browser survey and library evaluation. The [second capture](research/second/) adds new five-size passes on Bushkoppies, Lando Norris, the Awwwards font article and The Book of Shaders. [Initial survey](research/resource-survey.json) records the repositories, licenses, reading links and HTTP errors.

## Direct observations

Chrome 159 and Playwright 1.65.1 with DevTools Protocol Network and Performance domains. Each second/timing-WIDTH folder holds an isolated VP9 recording, a DOM sample log, decoded frame metrics and stills after forward wheel, horizontal mouse drag and reverse wheel. Compare [sequence](research/second/sequence.jpg), [1440](research/second/bush/1440.jpg), [390](research/second/bush/390.jpg), [hover](research/second/timing-1440/hover.jpg), [forward](research/second/timing-1440/forward.jpg), [drag](research/second/timing-1440/drag.jpg), [reverse](research/second/timing-1440/reverse.jpg). Test views are CSS sizes. Screen recordings are downsampled by half for analysis.

| CSS viewport | First 3-digit sample | First 100 | Last counter sample | Peak scroll | Final scroll |
|---|---:|---:|---:|---:|---:|
| 1920 × 1080 | 351 ms | 2600 ms | 4100 ms | 4925 px | 0 |
| 1440 × 900 | 375 ms | 2542 ms | 4058 ms | 4104 px | 0 |
| 1024 × 768 | 327 ms | 2577 ms | 4010 ms | 3502 px | 0 |
| 390 × 844 | 338 ms | 2505 ms | 4005 ms | 3849 px | 0 |
| 360 × 800 | 352 ms | 2601 ms | 4018 ms | 3648 px | 0 |

DOM samples are approximate, taken at least 75ms apart from the navigation time origin. The [recorded frame log](research/second/timing-1440/frames.json) stores video timestamp in ms, mean luma, luma deviation and adjacent absolute luma change. FFprobe reports 720 × 450 at 25fps over 10.36s. At 4.08s the dark lockup still measures 33.1 mean luma. By 4.20s the reveal is underway at 56.67 and by 4.32s the photographic field measures 65.44. This bounds the main change within those recorded frames, separate from the page clock. The video element advanced while the counter remained, paused around media time 5.01s away from the top and resumed during return. The drag still by itself cannot establish momentum or an easing function.

[Computed styles](research/second/bush/1440.json) and [tree](research/second/bush/tree.txt) show small uppercase navigation, a lower-third title and a full-size video. CSS animations include pulse, grain and ticker. The Awwwards listing mentions GSAP and WebGL. [Spector](research/bush/spector.json) located a WebGL 1 context but did not capture a draw frame. Nothing proves a particular displacement shader, material, 3D asset, GSAP timeline or SVG animation. Film crops and transitions in editorial previews cannot identify their rendering stack. [Reference Lighthouse](research/bush/lighthouse.json) scored 98 performance and 86 accessibility in the first inspection. Its field performance remains unknown.

[Lando Norris](research/second/lando/1440.jpg) uses an almost-white field, a head-on portrait, a personal mark and racing details revealed in strips. [A later state](research/second/lando/at-4200.jpg) replaces a conventional grid with an open photographic arrangement. A 1280 × 800 visit exposed 20 canvases. Use athlete-specific geometry and sharply varied scale. Omit the strips and floating archive. [Awwwards fonts](https://www.awwwards.com/best-free-fonts.html) explicitly includes limited and non-commercial faces. Archivo Narrow, Mango Grotesque and Galgo Condensed suggested testing a broader information alphabet beside extremely tight headlines. Anton, Archivo variable and IBM Plex Mono ship with separate OFL licenses. The Book of Shaders informs smooth thresholding.

## Decisions and limits

Preserve the contrast between speed and quiet. Replace the reference counter, header treatment, agency slogans, ticker and client gallery with a skippable tunnel graphic, plain-language chapter navigation, scored pitch route and print inspection. Dates appear next to historical facts. The opening has no live claims. Public assets have not been lifted from the reference sites. Some Commons requests returned 429 and the affected files were omitted. Two shared-browser snapshots timed out. Chrome captures succeeded. Context7 returned a quota error. Local versioned declarations and examples were used with Three r188 and Playwright 1.65.1. Native scrolling, DOM, WebGL2 and the existing glTF renderer cover the design. Additional scroll, component and post-processing frameworks add no necessary behavior here.
