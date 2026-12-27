# Apple Human Interface Guidelines (HIG) Design System — SMO Election Chart

All future UX and UI changes in this project MUST strictly adhere to Apple Human Interface Guidelines (https://developer.apple.com/design/human-interface-guidelines) and the bundled **Mitr** typeface.

## Core Design Principles
1. **Clarity**:
   - Use the locally bundled **Mitr** font family (`ExtraLight 200` to `Bold 700` from `assets/fonts/Mitr/`) across the entire app, modals, badges, and SVG labels.
   - Maintain crisp typographic hierarchy, generous whitespace, and tabular numerals (`font-variant-numeric: tabular-nums`) on all counters and percentages.
   - Every element must maintain WCAG AA+ contrast on both Light and Dark custom backgrounds.
2. **Deference (Content First)**:
   - Keep toolbars, filter bars, and floating canvas controls lightweight using Apple translucent glass materials (`backdrop-filter: saturate(180%) blur(24px)`, `0.5px–1px` hairline borders).
   - Never clutter the chart canvas with unnecessary heavy chrome; float zoom/recenter controls like Apple Freeform.
3. **Depth & Materials**:
   - Use clean elevated white surfaces (`#FFFFFF`), Apple system canvas grays (`#F5F5F7` / `#F2F2F7`), and soft realistic multi-layer shadows rather than harsh neon glows.
   - Use continuous rounded geometry (`10px–12px` for inputs/controls, `14px–16px` for cards, `22px` for modal sheets, `999px` for capsules).
4. **Apple System Semantic Colors**:
   - Primary / Confirmed: System Blue `#007AFF`
   - Inviting: System Mint / Teal `#00A896` / `#34C759`
   - Deciding: System Orange `#FF9500`
   - Vacant / Destructive: System Red / Pink `#FF3B30` / `#FF2D55`
   - Affiliations: SMO `#007AFF`, Comsan `#AF52DE`, Independent `#FF9500`
5. **Consistency & Direct Manipulation**:
   - Every card in a row must share identical height and vertical baseline alignment (100% symmetry).
   - Support natural trackpad/mouse/touch gestures (pan, pinch/wheel zoom, Recenter) and keyboard shortcuts (`Ctrl/Cmd+F`, `Ctrl/Cmd+0`, `Ctrl/Cmd+±`, `Esc`).
   - All modals use native Apple Sheet styling (light frosted glass, inset grouped form sections `#F2F2F7`, pill primary/secondary buttons, spring easing).
