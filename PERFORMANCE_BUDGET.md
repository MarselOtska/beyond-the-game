# Performance targets and operating modes

The deployment is a static document with a deferred ES module. Keep the primary transfer below 1 MiB on desktop and 550 KiB on phones. Keep the object under 1.5 MiB. Field goals at p75 are LCP ≤2.5 seconds, CLS ≤0.1 and INP ≤200ms. A local trace cannot validate field INP.

- High covers target a 2400px maximum. The camera, GPU print study and measured horizontal track are enabled on larger capable screens. DPR caps at 1.75.
- Standard uses 1680px or portrait covers according to CSS width and density. Below 761px the viewer caps DPR at 1.25, with larger relative ink cells. Below 981px or at short heights the chapters stack. The archive uses separate thumbnail images.
- Low activates with ?static, a reported memory budget of 2 GiB or less, or a data-saving connection. Show the Cycles render without importing the renderer. Use smaller spread images and vertical reading order. WebGL failure also keeps the still. Reduced motion skips the intro and horizontal movement and defaults the studio to a still while retaining explicit interactive access.

The print surface and 3D model use the same context. The Three bundle loads near the studio. The GLB is fetched on explicit rotation selection. Geometry defines the seams and panel colors use constants. No texture atlas, UV-lightmap pass, KTX or additional mesh decoder is needed for this 373924-byte object. One compact mesh resolution avoids loading multiple copies. A ResizeObserver keeps the drawing buffer current. Stop drawing after convergence and dispose on context loss or document teardown.

The self-contained edition includes all formats for offline use. Its size falls outside the web transfer budget. Deploy the site directory to retain lazy loading. See QA_REPORT.md for measured values.
