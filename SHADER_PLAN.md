# Screen print study

Sample the original studio football and derive luminance from RGB using Rec.709 weights. Sample the center of each screen-space cell. Use the square root of coverage for radius. Anti-alias signed distance with fwidth. Mix ink and paper and preserve the original alpha. In the pointer lens, blend back to the unmodified study. No player geometry or photographic warping.

Uniforms are uTime in seconds, uResolution in framebuffer pixels, uTexture in sRGB display space, uPointer in normalized UV, uProgress for reveal, uDotScale for cell pitch, uInkColor and uPaperColor for the tint, and uIntensity for print density. Time is available for inspection. Avoid a perpetually running shader. Damp the pointer by elapsed time. Stop as soon as the lens settles. Touch chooses a point. The still and print switches provide an equivalent without dragging. Reuse the renderer for the physical object.
