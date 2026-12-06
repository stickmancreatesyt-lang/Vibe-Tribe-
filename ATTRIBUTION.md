# Vibe Tribe attribution

The eleven island-tour recordings in `public/tour-audio/` were supplied by the participant as WAV files on 6 December 2026. Each MP3 uses the supplied take for its corresponding stop in `lib/island-tour.json`, with playback level adjustment and encoding for the web. The participant did not supply the recording provider, voice licence or commercial transfer terms.

The two cloud banks in `public/arrival/` were rendered from original procedural volumes with `scripts/cloud-banks.mjs`. They form the drifting layers behind the opening headline and the clouds that pass the camera during the entrance flight.

The passport portrait sheet in `public/passport-explorers.webp` is a render of this project’s 3D explorer model in its four playable outfits. Passport seals are drawn in code with Lucide symbols.

The room artwork in `public/0.webp` through `public/13.webp`, plus the central courtyard in `public/tribe-center.webp`, was generated for this project with OpenAI image generation. The floating-island art direction was guided by the participant’s December 5 screenshot. The submitted app uses new illustrations. The central courtyard was reshaped around the participant’s 17:45 hexagonal-cluster reference; its exact generation prompt and source identifier are recorded in `assets/tribe-center.prompt.txt`. The sky chart, interface layout, animation layers, agent PDF and map code were authored for this build. The images in `studies/` are screenshots of the running app.

The welcome harbour illustration in `public/welcome-harbour.webp` and its portrait crop were generated for this project with OpenAI image generation. The participant supplied the twelve-panel reference sheet on 5 December 2026. The directory thumbnails use it directly from `public/island-atlas.png`. The 3D pavilions in the company map and studio close-ups were modelled for this project using that reference. Commercial transfer rights for the supplied sheet still need confirmation.

Business names, destination links and dated claims come from the organizer’s challenge brief. These identify their respective businesses. No ownership of those brands or external sites is asserted. Uploaded artwork and external media require the submitting owner to provide provenance for handover.

The Three.js world, procedural models, characters, architecture and camera controls are original code under lib/scene. Three.js itself is MIT; its installed license is included in THIRD-PARTY-NOTICES.txt.

The website previews in public/portfolios were captured from ten organizer-listed public websites at the participant’s request on 5 December 2026. They are cropped and resized screenshots. Their images, logos and underlying content remain the property of their respective owners; no permissive redistribution or commercial handover license is asserted. See assets/portfolio-sources/SOURCES.md for origins, editorial notes and rights status. These screenshots must be cleared or replaced for any handover requiring transferable rights.

Bricolage Grotesque and DM Sans are self-hosted through Fontsource under OFL-1.1. Lucide supplies interface icons. Dqnamo Kitchen informed interface interactions. No component source or artwork from that gallery was copied.

The lockfile inventory below records package-declared licenses and available upstream notices. THIRD-PARTY-NOTICES.txt contains the installed notices including notices for Next.js bundled components. Re-run `node scripts/notices.mjs` after npm ci on the deployment platform.

Handover review remains open for optional platform binaries, bundled dependencies and any package with terms outside the approved permissive set. Next lists native sharp/libvips as optional dependencies. The application uses pngjs for uploaded art and baked PNG assets for the PDF. The production packaging step excludes the optional image engine. Check the final deployment tree and signed rules before handover.

| Dependency | Version | Declared license | Origin | Installed evidence |
| --- | --- | --- | --- | --- |
| @dimforge/rapier3d-compat | 0.12.0 | Apache-2.0 | [source](https://github.com/dimforge/rapier.js) | LICENSE |
| @emnapi/runtime | 1.11.3 | MIT | [source](https://registry.npmjs.org/@emnapi/runtime/-/runtime-1.11.3.tgz) | Platform-specific package — verify on target |
| @floating-ui/core | 1.8.0 | MIT | [source](https://github.com/floating-ui/floating-ui.git) | LICENSE |
| @floating-ui/dom | 1.8.0 | MIT | [source](https://github.com/floating-ui/floating-ui.git) | LICENSE |
| @floating-ui/react-dom | 2.1.9 | MIT | [source](https://github.com/floating-ui/floating-ui.git) | LICENSE |
| @floating-ui/utils | 0.2.12 | MIT | [source](https://github.com/floating-ui/floating-ui.git) | LICENSE |
| @fontsource-variable/bricolage-grotesque | 5.3.0 | OFL-1.1 | [source](https://github.com/fontsource/font-files.git) | LICENSE |
| @fontsource-variable/dm-sans | 5.3.0 | OFL-1.1 | [source](https://github.com/fontsource/font-files.git) | LICENSE |
| @hono/node-server | 2.1.11 | MIT | [source](https://github.com/honojs/node-server.git) | LICENSE |
| @img/colour | 1.1.0 | MIT | [source](https://github.com/lovell/colour.git) | LICENSE.md |
| @img/sharp-darwin-arm64 | 0.35.6 | Apache-2.0 | [source](https://github.com/lovell/sharp.git) | LICENSE |
| @img/sharp-darwin-x64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-darwin-x64/-/sharp-darwin-x64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-freebsd-wasm32 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-freebsd-wasm32/-/sharp-freebsd-wasm32-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-darwin-arm64 | 1.3.5 | LGPL-3.0-or-later | [source](https://github.com/lovell/sharp-libvips.git) | Review package notice |
| @img/sharp-libvips-darwin-x64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-darwin-x64/-/sharp-libvips-darwin-x64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-arm | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-arm/-/sharp-libvips-linux-arm-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-arm64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-arm64/-/sharp-libvips-linux-arm64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-ppc64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-ppc64/-/sharp-libvips-linux-ppc64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-riscv64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-riscv64/-/sharp-libvips-linux-riscv64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-s390x | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-s390x/-/sharp-libvips-linux-s390x-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linux-x64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linux-x64/-/sharp-libvips-linux-x64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linuxmusl-arm64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-arm64/-/sharp-libvips-linuxmusl-arm64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-libvips-linuxmusl-x64 | 1.3.5 | LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-x64/-/sharp-libvips-linuxmusl-x64-1.3.5.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-arm | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-arm/-/sharp-linux-arm-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-arm64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-arm64/-/sharp-linux-arm64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-ppc64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-ppc64/-/sharp-linux-ppc64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-riscv64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-riscv64/-/sharp-linux-riscv64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-s390x | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-s390x/-/sharp-linux-s390x-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linux-x64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linux-x64/-/sharp-linux-x64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linuxmusl-arm64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linuxmusl-arm64/-/sharp-linuxmusl-arm64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-linuxmusl-x64 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-linuxmusl-x64/-/sharp-linuxmusl-x64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-wasm32 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later AND MIT | [source](https://registry.npmjs.org/@img/sharp-wasm32/-/sharp-wasm32-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-webcontainers-wasm32 | 0.35.6 | Apache-2.0 | [source](https://registry.npmjs.org/@img/sharp-webcontainers-wasm32/-/sharp-webcontainers-wasm32-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-win32-arm64 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-win32-arm64/-/sharp-win32-arm64-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-win32-ia32 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-win32-ia32/-/sharp-win32-ia32-0.35.6.tgz) | Platform-specific package — verify on target |
| @img/sharp-win32-x64 | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later | [source](https://registry.npmjs.org/@img/sharp-win32-x64/-/sharp-win32-x64-0.35.6.tgz) | Platform-specific package — verify on target |
| @modelcontextprotocol/sdk | 1.32.2 | MIT | [source](https://github.com/modelcontextprotocol/typescript-sdk.git) | LICENSE |
| @next/env | 16.5.0 | MIT | [source](https://github.com/vercel/next.js) | license.md |
| @next/safe-image-optimization | 0.0.5 | MIT | [source](https://github.com/vercel-labs/next-safe-image-optimization.git) | license.md |
| @next/safe-image-optimization-darwin-arm64 | 0.0.5 | MIT | [source](https://github.com/vercel-labs/next-safe-image-optimization.git) | THIRD-PARTY-NOTICES.txt, license.md |
| @next/safe-image-optimization-darwin-x64 | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-darwin-x64/-/safe-image-optimization-darwin-x64-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-freebsd-wasm | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-freebsd-wasm/-/safe-image-optimization-freebsd-wasm-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-linux-arm64-gnu | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-linux-arm64-gnu/-/safe-image-optimization-linux-arm64-gnu-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-linux-arm64-musl | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-linux-arm64-musl/-/safe-image-optimization-linux-arm64-musl-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-linux-riscv64-gnu | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-linux-riscv64-gnu/-/safe-image-optimization-linux-riscv64-gnu-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-linux-x64-gnu | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-linux-x64-gnu/-/safe-image-optimization-linux-x64-gnu-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-linux-x64-musl | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-linux-x64-musl/-/safe-image-optimization-linux-x64-musl-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-webcontainers-wasm | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-webcontainers-wasm/-/safe-image-optimization-webcontainers-wasm-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-win32-arm64-msvc | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-win32-arm64-msvc/-/safe-image-optimization-win32-arm64-msvc-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/safe-image-optimization-win32-x64-msvc | 0.0.5 | MIT | [source](https://registry.npmjs.org/@next/safe-image-optimization-win32-x64-msvc/-/safe-image-optimization-win32-x64-msvc-0.0.5.tgz) | Platform-specific package — verify on target |
| @next/swc-darwin-arm64 | 16.5.0 | MIT | [source](https://github.com/vercel/next.js) | license.md |
| @next/swc-darwin-x64 | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-darwin-x64/-/swc-darwin-x64-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-linux-arm64-gnu | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-linux-arm64-gnu/-/swc-linux-arm64-gnu-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-linux-arm64-musl | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-linux-arm64-musl/-/swc-linux-arm64-musl-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-linux-x64-gnu | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-linux-x64-gnu/-/swc-linux-x64-gnu-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-linux-x64-musl | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-linux-x64-musl/-/swc-linux-x64-musl-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-win32-arm64-msvc | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-win32-arm64-msvc/-/swc-win32-arm64-msvc-16.5.0.tgz) | Platform-specific package — verify on target |
| @next/swc-win32-x64-msvc | 16.5.0 | MIT | [source](https://registry.npmjs.org/@next/swc-win32-x64-msvc/-/swc-win32-x64-msvc-16.5.0.tgz) | Platform-specific package — verify on target |
| @pdf-lib/standard-fonts | 1.0.0 | MIT | [source](https://github.com/Hopding/standard-fonts.git) | LICENSE.md |
| @pdf-lib/upng | 1.0.1 | MIT | [source](https://github.com/Hopding/upng) | LICENSE |
| @radix-ui/env-check | 0.0.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/number | 1.1.4 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/primitive | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-accessible-icon | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-accordion | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-alert-dialog | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-arrow | 1.1.18 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-aspect-ratio | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-avatar | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-checkbox | 1.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-collapsible | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-collection | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-compose-refs | 1.1.6 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-context | 1.3.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-context-menu | 2.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-dialog | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-direction | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-dismissable-layer | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-dropdown-menu | 2.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-focus-guards | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-focus-scope | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-form | 0.3.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-hover-card | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-id | 1.1.5 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-label | 2.1.18 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-menu | 2.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-menubar | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-navigation-menu | 1.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-one-time-password-field | 0.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-password-toggle-field | 0.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-popover | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-popper | 1.4.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-portal | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-presence | 1.1.12 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-primitive | 2.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-progress | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-radio-group | 1.5.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-roving-focus | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-scroll-area | 1.4.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-select | 2.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-separator | 1.2.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-slider | 1.6.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-slot | 1.5.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-switch | 1.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-tabs | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-toast | 1.3.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-toggle | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-toggle-group | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-toolbar | 1.2.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-tooltip | 1.4.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-callback-ref | 1.1.6 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-controllable-state | 1.3.1 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-effect-event | 0.0.6 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-escape-keydown | 1.1.7 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-is-hydrated | 0.1.4 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-layout-effect | 1.1.5 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-previous | 1.1.5 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-rect | 1.1.5 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-use-size | 1.1.6 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/react-visually-hidden | 1.2.14 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @radix-ui/rect | 1.1.4 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| @supabase/auth-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @supabase/functions-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @supabase/phoenix | 0.4.5 | MIT | [source](https://github.com/supabase/phoenix.git) | LICENSE.md |
| @supabase/postgrest-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @supabase/realtime-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @supabase/storage-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @supabase/supabase-js | 2.120.0 | MIT | [source](https://github.com/supabase/supabase-js.git) | LICENSE |
| @swc/helpers | 0.5.24 | Apache-2.0 | [source](https://github.com/swc-project/swc.git) | LICENSE |
| @tweenjs/tween.js | 23.1.3 | MIT | [source](https://github.com/tweenjs/tween.js.git) | LICENSE |
| @types/node | 24.19.4 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/qrcode | 1.5.6 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/react | 19.3.3 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/react-dom | 19.3.0 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/stats.js | 0.17.4 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/three | 0.187.0 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| @types/webxr | 0.5.24 | MIT | [source](https://github.com/DefinitelyTyped/DefinitelyTyped.git) | LICENSE |
| accepts | 2.0.0 | MIT | [source](jshttp/accepts) | LICENSE |
| ajv | 8.20.0 | MIT | [source](ajv-validator/ajv) | LICENSE |
| ajv-formats | 3.0.1 | MIT | [source](https://github.com/ajv-validator/ajv-formats.git) | LICENSE |
| ansi-regex | 5.0.1 | MIT | [source](chalk/ansi-regex) | license |
| ansi-styles | 4.3.0 | MIT | [source](chalk/ansi-styles) | license |
| baseline-browser-mapping | 2.11.42 | Apache-2.0 | [source](https://github.com/web-platform-dx/baseline-browser-mapping.git) | LICENSE.txt |
| body-parser | 2.4.0 | MIT | [source](expressjs/body-parser) | LICENSE |
| content-type | 2.1.0 | MIT | [source](jshttp/content-type) | LICENSE |
| bytes | 3.1.2 | MIT | [source](visionmedia/bytes.js) | LICENSE |
| call-bind-apply-helpers | 1.0.2 | MIT | [source](https://github.com/ljharb/call-bind-apply-helpers.git) | LICENSE |
| call-bound | 1.0.4 | MIT | [source](https://github.com/ljharb/call-bound.git) | LICENSE |
| camelcase | 5.3.1 | MIT | [source](sindresorhus/camelcase) | license |
| caniuse-lite | 1.0.30001830 | CC-BY-4.0 | [source](browserslist/caniuse-lite) | LICENSE |
| client-only | 0.0.1 | MIT | [source](https://reactjs.org/) | Review package notice |
| cliui | 6.0.0 | ISC | [source](http://github.com/yargs/cliui.git) | LICENSE.txt |
| color-convert | 2.0.1 | MIT | [source](Qix-/color-convert) | LICENSE |
| color-name | 1.1.4 | MIT | [source](git@github.com:colorjs/color-name.git) | LICENSE |
| content-disposition | 2.0.1 | MIT | [source](jshttp/content-disposition) | LICENSE |
| content-type | 1.0.5 | MIT | [source](jshttp/content-type) | LICENSE |
| cookie | 0.7.2 | MIT | [source](jshttp/cookie) | LICENSE |
| cookie-signature | 1.2.2 | MIT | [source](https://github.com/visionmedia/node-cookie-signature.git) | LICENSE |
| cors | 2.8.6 | MIT | [source](expressjs/cors) | LICENSE |
| cross-spawn | 7.1.2 | MIT | [source](git@github.com:moxystudio/node-cross-spawn.git) | LICENSE |
| csstype | 3.2.4 | MIT | [source](https://github.com/frenic/csstype) | LICENSE |
| debug | 4.4.3 | MIT | [source](https://github.com/debug-js/debug.git) | LICENSE |
| decamelize | 1.2.0 | MIT | [source](sindresorhus/decamelize) | license |
| depd | 2.0.0 | MIT | [source](dougwilson/nodejs-depd) | LICENSE |
| detect-libc | 2.1.2 | Apache-2.0 | [source](https://github.com/lovell/detect-libc.git) | LICENSE |
| detect-node-es | 1.1.0 | MIT | [source](https://github.com/thekashey/detect-node) | LICENSE |
| dijkstrajs | 1.0.3 | MIT | [source](https://github.com/tcort/dijkstrajs) | LICENSE.md |
| dunder-proto | 1.0.1 | MIT | [source](https://github.com/es-shims/dunder-proto.git) | LICENSE |
| ee-first | 1.1.1 | MIT | [source](jonathanong/ee-first) | LICENSE |
| emoji-regex | 8.0.0 | MIT | [source](https://github.com/mathiasbynens/emoji-regex.git) | LICENSE-MIT.txt |
| encodeurl | 2.0.3 | MIT | [source](pillarjs/encodeurl) | LICENSE |
| es-define-property | 1.0.1 | MIT | [source](https://github.com/ljharb/es-define-property.git) | LICENSE |
| es-errors | 1.3.0 | MIT | [source](https://github.com/ljharb/es-errors.git) | LICENSE |
| es-object-atoms | 1.1.2 | MIT | [source](https://github.com/ljharb/es-object-atoms.git) | LICENSE |
| escape-html | 1.0.3 | MIT | [source](component/escape-html) | LICENSE |
| etag | 1.8.1 | MIT | [source](jshttp/etag) | LICENSE |
| eventsource | 3.0.7 | MIT | [source](https://git@github.com/EventSource/eventsource.git) | LICENSE |
| eventsource-parser | 3.1.1 | MIT | [source](ssh://git@github.com/rexxars/eventsource-parser.git) | LICENSE |
| express | 5.3.0 | MIT | [source](expressjs/express) | LICENSE |
| express-rate-limit | 8.7.5 | MIT | [source](https://github.com/express-rate-limit/express-rate-limit.git) | license |
| content-type | 2.1.0 | MIT | [source](jshttp/content-type) | LICENSE |
| fast-deep-equal | 3.1.3 | MIT | [source](https://github.com/epoberezkin/fast-deep-equal.git) | LICENSE |
| fast-uri | 3.1.9 | BSD-3-Clause | [source](https://github.com/fastify/fast-uri.git) | LICENSE |
| fflate | 0.8.3 | MIT | [source](https://github.com/101arrowz/fflate) | LICENSE |
| finalhandler | 2.1.1 | MIT | [source](pillarjs/finalhandler) | LICENSE |
| find-up | 4.1.0 | MIT | [source](sindresorhus/find-up) | license |
| forwarded | 0.2.0 | MIT | [source](jshttp/forwarded) | LICENSE |
| framer-motion | 15.0.1 | MIT | [source](https://github.com/motiondivision/motion/) | LICENSE.md |
| fresh | 2.0.0 | MIT | [source](jshttp/fresh) | LICENSE |
| function-bind | 1.1.2 | MIT | [source](https://github.com/Raynos/function-bind.git) | LICENSE |
| get-caller-file | 2.0.5 | ISC | [source](https://github.com/stefanpenner/get-caller-file.git) | LICENSE.md |
| get-intrinsic | 1.3.0 | MIT | [source](https://github.com/ljharb/get-intrinsic.git) | LICENSE |
| get-nonce | 1.0.1 | MIT | [source](git@github.com:theKashey/get-nonce.git) | LICENSE |
| get-proto | 1.0.1 | MIT | [source](https://github.com/ljharb/get-proto.git) | LICENSE |
| gopd | 1.2.0 | MIT | [source](https://github.com/ljharb/gopd.git) | LICENSE |
| has-symbols | 1.1.0 | MIT | [source](https://github.com/inspect-js/has-symbols.git) | LICENSE |
| hasown | 2.0.4 | MIT | [source](https://github.com/inspect-js/hasOwn.git) | LICENSE |
| hono | 4.13.23 | MIT | [source](https://github.com/honojs/hono.git) | LICENSE |
| http-errors | 2.0.1 | MIT | [source](jshttp/http-errors) | LICENSE |
| iceberg-js | 0.8.1 | MIT | [source](https://github.com/supabase/iceberg-js) | LICENSE |
| iconv-lite | 0.7.3 | MIT | [source](https://github.com/pillarjs/iconv-lite.git) | LICENSE |
| inherits | 2.0.4 | ISC | [source](https://github.com/isaacs/inherits) | LICENSE |
| ip-address | 10.7.7 | MIT | [source](https://github.com/beaugunderson/ip-address.git) | LICENSE |
| ipaddr.js | 1.9.1 | MIT | [source](https://github.com/whitequark/ipaddr.js) | LICENSE |
| is-fullwidth-code-point | 3.0.0 | MIT | [source](sindresorhus/is-fullwidth-code-point) | license |
| is-promise | 4.0.0 | MIT | [source](https://github.com/then/is-promise.git) | LICENSE |
| isexe | 2.0.0 | ISC | [source](https://github.com/isaacs/isexe.git) | LICENSE |
| jose | 6.3.0 | MIT | [source](panva/jose) | LICENSE.md |
| json-schema-traverse | 1.0.0 | MIT | [source](https://github.com/epoberezkin/json-schema-traverse.git) | LICENSE |
| json-schema-typed | 8.0.2 | BSD-2-Clause | [source](https://github.com/RemyRylan/json-schema-typed.git) | LICENSE.md |
| locate-path | 5.0.0 | MIT | [source](sindresorhus/locate-path) | license |
| lucide-react | 1.88.0 | ISC | [source](https://github.com/lucide-icons/lucide.git) | LICENSE |
| math-intrinsics | 1.1.0 | MIT | [source](https://github.com/es-shims/math-intrinsics.git) | LICENSE |
| media-typer | 1.1.1 | MIT | [source](jshttp/media-typer) | LICENSE |
| merge-descriptors | 2.0.0 | MIT | [source](sindresorhus/merge-descriptors) | license |
| meshoptimizer | 1.1.1 | MIT | [source](https://github.com/zeux/meshoptimizer) | LICENSE.md |
| mime-db | 1.54.0 | MIT | [source](jshttp/mime-db) | LICENSE |
| mime-types | 3.0.2 | MIT | [source](jshttp/mime-types) | LICENSE |
| motion-dom | 15.0.1 | MIT | [source](https://github.com/motiondivision/motion) | LICENSE.md |
| motion-utils | 15.0.0 | MIT | [source](https://github.com/motiondivision/motion) | LICENSE.md |
| ms | 2.1.3 | MIT | [source](vercel/ms) | license.md |
| nanoid | 3.3.20 | MIT | [source](ai/nanoid) | LICENSE |
| negotiator | 1.1.0 | MIT | [source](jshttp/negotiator) | LICENSE |
| content-type | 2.1.0 | MIT | [source](jshttp/content-type) | LICENSE |
| next | 16.5.0 | MIT | [source](vercel/next.js) | license.md |
| postcss | 8.5.23 | MIT | [source](postcss/postcss) | LICENSE |
| object-assign | 4.1.1 | MIT | [source](sindresorhus/object-assign) | license |
| object-inspect | 1.14.0 | MIT | [source](ssh://github.com/inspect-js/object-inspect.git) | LICENSE |
| on-finished | 2.4.2 | MIT | [source](jshttp/on-finished) | LICENSE |
| once | 1.4.0 | ISC | [source](https://github.com/isaacs/once) | LICENSE |
| p-limit | 2.3.0 | MIT | [source](sindresorhus/p-limit) | license |
| p-locate | 4.1.0 | MIT | [source](sindresorhus/p-locate) | license |
| p-try | 2.2.0 | MIT | [source](sindresorhus/p-try) | license |
| pako | 1.0.11 | (MIT AND Zlib) | [source](nodeca/pako) | LICENSE |
| parseurl | 1.3.3 | MIT | [source](pillarjs/parseurl) | LICENSE |
| path-exists | 4.0.0 | MIT | [source](sindresorhus/path-exists) | license |
| path-key | 3.1.1 | MIT | [source](sindresorhus/path-key) | license |
| path-to-regexp | 8.4.2 | MIT | [source](https://github.com/pillarjs/path-to-regexp.git) | LICENSE |
| pdf-lib | 1.17.1 | MIT | [source](https://github.com/Hopding/pdf-lib.git) | LICENSE.md |
| tslib | 1.14.1 | 0BSD | [source](https://github.com/Microsoft/tslib.git) | LICENSE.txt |
| picocolors | 1.1.1 | ISC | [source](alexeyraspopov/picocolors) | LICENSE |
| pkce-challenge | 5.0.2 | MIT | [source](https://github.com/crouchcd/pkce-challenge.git) | LICENSE |
| playwright | 1.65.2 | Apache-2.0 | [source](https://github.com/microsoft/playwright.git) | LICENSE, NOTICE |
| playwright-core | 1.65.2 | Apache-2.0 | [source](https://github.com/microsoft/playwright.git) | LICENSE, NOTICE |
| pngjs | 7.0.0 | MIT | [source](https://github.com/pngjs/pngjs.git) | LICENSE |
| postgres | 4.2.0 | Unlicense | [source](https://github.com/porsager/postgres.git) | Review package notice |
| prettier | 3.10.2 | MIT | [source](prettier/prettier) | LICENSE, THIRD-PARTY-NOTICES.md |
| proxy-addr | 2.0.8 | MIT | [source](jshttp/proxy-addr) | LICENSE |
| qrcode | 1.5.4 | MIT | [source](https://github.com/soldair/node-qrcode.git) | license |
| pngjs | 5.0.0 | MIT | [source](https://github.com/lukeapage/pngjs.git) | LICENSE |
| qs | 6.17.1 | BSD-3-Clause | [source](https://github.com/ljharb/qs.git) | LICENSE.md |
| radix-ui | 1.8.2 | MIT | [source](https://github.com/radix-ui/primitives.git) | LICENSE |
| range-parser | 1.3.0 | MIT | [source](jshttp/range-parser) | LICENSE |
| raw-body | 3.0.2 | MIT | [source](stream-utils/raw-body) | LICENSE |
| react | 19.3.1 | MIT | [source](https://github.com/react/react.git) | LICENSE |
| react-dom | 19.3.1 | MIT | [source](https://github.com/react/react.git) | LICENSE |
| react-remove-scroll | 2.7.2 | MIT | [source](https://github.com/theKashey/react-remove-scroll) | LICENSE |
| react-remove-scroll-bar | 2.3.8 | MIT | [source](https://github.com/theKashey/react-remove-scroll-bar) | Review package notice |
| react-style-singleton | 2.2.3 | MIT | [source](https://github.com/theKashey/react-style-singleton) | LICENSE |
| require-directory | 2.1.1 | MIT | [source](https://github.com/troygoode/node-require-directory.git) | LICENSE |
| require-from-string | 2.0.2 | MIT | [source](floatdrop/require-from-string) | license |
| require-main-filename | 2.0.0 | ISC | [source](ssh://git@github.com/yargs/require-main-filename.git) | LICENSE.txt |
| router | 2.3.0 | MIT | [source](pillarjs/router) | LICENSE |
| safer-buffer | 2.1.2 | MIT | [source](https://github.com/ChALkeR/safer-buffer.git) | LICENSE |
| scheduler | 0.28.0 | MIT | [source](https://github.com/react/react.git) | LICENSE |
| semver | 7.8.6 | ISC | [source](https://github.com/npm/node-semver.git) | LICENSE |
| send | 1.2.1 | MIT | [source](pillarjs/send) | LICENSE |
| serve-static | 2.2.1 | MIT | [source](expressjs/serve-static) | LICENSE |
| set-blocking | 2.0.0 | ISC | [source](https://github.com/yargs/set-blocking.git) | LICENSE.txt |
| setprototypeof | 1.2.0 | ISC | [source](https://github.com/wesleytodd/setprototypeof.git) | LICENSE |
| sharp | 0.35.6 | Apache-2.0 | [source](https://github.com/lovell/sharp.git) | LICENSE |
| shebang-command | 2.0.0 | MIT | [source](kevva/shebang-command) | license |
| shebang-regex | 3.0.0 | MIT | [source](sindresorhus/shebang-regex) | license |
| side-channel | 1.1.1 | MIT | [source](https://github.com/ljharb/side-channel.git) | LICENSE |
| side-channel-list | 1.0.1 | MIT | [source](https://github.com/ljharb/side-channel-list.git) | LICENSE |
| side-channel-map | 1.0.1 | MIT | [source](https://github.com/ljharb/side-channel-map.git) | LICENSE |
| side-channel-weakmap | 1.0.2 | MIT | [source](https://github.com/ljharb/side-channel-weakmap.git) | LICENSE |
| source-map-js | 1.3.0 | BSD-3-Clause | [source](7rulnik/source-map-js) | LICENSE |
| statuses | 2.0.2 | MIT | [source](jshttp/statuses) | LICENSE |
| string-width | 4.2.3 | MIT | [source](sindresorhus/string-width) | license |
| strip-ansi | 6.0.1 | MIT | [source](chalk/strip-ansi) | license |
| styled-jsx | 5.1.6 | MIT | [source](vercel/styled-jsx) | license.md |
| tailwindcss | 4.3.5 | MIT | [source](https://github.com/tailwindlabs/tailwindcss.git) | LICENSE |
| three | 0.187.0 | MIT | [source](https://github.com/mrdoob/three.js) | LICENSE |
| toidentifier | 1.0.1 | MIT | [source](component/toidentifier) | LICENSE |
| tslib | 2.8.1 | 0BSD | [source](https://github.com/Microsoft/tslib.git) | LICENSE.txt |
| type-is | 2.1.0 | MIT | [source](jshttp/type-is) | LICENSE |
| content-type | 2.1.0 | MIT | [source](jshttp/content-type) | LICENSE |
| typescript | 5.9.3 | Apache-2.0 | [source](https://github.com/microsoft/TypeScript.git) | LICENSE.txt |
| undici-types | 7.24.6 | MIT | [source](https://github.com/nodejs/undici.git) | LICENSE |
| unpipe | 1.0.0 | MIT | [source](stream-utils/unpipe) | LICENSE |
| use-callback-ref | 1.3.3 | MIT | [source](https://github.com/theKashey/use-callback-ref/) | LICENSE |
| use-sidecar | 1.1.3 | MIT | [source](https://github.com/theKashey/use-sidecar) | LICENSE |
| vary | 1.1.2 | MIT | [source](jshttp/vary) | LICENSE |
| which | 2.0.2 | ISC | [source](https://github.com/isaacs/node-which.git) | LICENSE |
| which-module | 2.0.1 | ISC | [source](https://github.com/nexdrew/which-module.git) | LICENSE |
| wrap-ansi | 6.2.0 | MIT | [source](chalk/wrap-ansi) | license |
| wrappy | 1.0.2 | ISC | [source](https://github.com/npm/wrappy) | LICENSE |
| y18n | 4.0.3 | ISC | [source](git@github.com:yargs/y18n.git) | LICENSE |
| yargs | 15.4.1 | MIT | [source](https://github.com/yargs/yargs.git) | LICENSE |
| yargs-parser | 18.1.3 | ISC | [source](https://github.com/yargs/yargs-parser.git) | LICENSE.txt |
| zod | 3.25.76 | MIT | [source](https://github.com/colinhacks/zod.git) | LICENSE |
| zod-to-json-schema | 3.25.2 | ISC | [source](https://github.com/StefanTerdell/zod-to-json-schema) | LICENSE |
