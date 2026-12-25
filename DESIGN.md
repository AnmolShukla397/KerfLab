# Design record

## Subject and argument

On this page, the actual sheet plan becomes a physical cutting table, with kerf as visible space between its pieces.

Inventory: 8–12 items: stock sheet, millimetres, blade kerf, grain/rotation, sheet quantity, parts, labels, offcuts, guillotine region, unplaced part, utilization, job JSON.

Argument: explain the product in the hero; prove it with a working example; show the real workflow and limits; offer the saved workspace. No customer logos, testimonials or impact claims were invented.

## Direction

Dealt three directions independently and chose **product-performs** for this subject. The dealt blue-black software palette contradicted the workshop subject. Kept neutral ground and one stage field, taking low-chroma paper, plywood and olive from the material. Kept Archivo at regular display weight, self-hosted with OFL.

The public slider recalculates the same sample packing engine used by saved jobs. Lift-apart 3D inspection explains the relationship between sheet stock and parts.

App-screen question: **Do all of my required parts fit the available stock under this heuristic?**

Signature: A real sized sheet, bounded stock count, rotation flags and per-piece coordinates define this product.

The shared low-level auth, dialog and export primitives retain native labels/focus handling. Product identity, layout, palette, typography and public interactions were designed separately.

## Look-and-fix review

Removed the initial hard button shadow and fixed the stage-caption contrast. Wide layouts show the materials model; narrow layouts place the controls before the scene.

Reviewed desktop, tablet and phone folds plus full-page contact sheets; then inspected saved-work screens. All headings stayed at two lines or fewer at 1440, 768 and 390 pixels. No page-level horizontal overflow was found. Tables intentionally scroll within their own container.

Inspector result: 0 blocking failures, 3 warnings. Warm material ground is intentional and tied to the sheet/plywood object. Font-size variation includes the specimen UI metadata. No unrelated stock workshop footage: all illustrated geometry is calculated from the actual example input.

`few-pictures` allowance: these local technical tools are demonstrated by their working interface and procedurally rendered objects. Photography would not substantiate their results. This deliberately accepts the critique rubric's imagery cap rather than fabricating product photography or fake user evidence.

## Honest rubric

Design 6.5/10 (imagery cap); usability 8/10; creativity 7/10 (a known approach, specific execution); content 8/10. Weighted score: 7.2/10. This is an internal critique, not an award, independent review or a claim of perfect cross-device performance. Further gains would come from observed real-user use and product-specific field evidence, not extra visual effects.

## Motion and accessibility

Rare explanatory motion carries the public demo. Frequent workbench interactions use short CSS feedback and keep reading targets still. Native cursor; no magnetic buttons; keyboard-visible focus; native modal dialogs; labeled inputs; status/error announcements. Reduced motion removes decorative transitions, retains meaningful controls and still works on phones. WebGL runs only when visible and pauses offscreen; DPR is capped at 1.5.

Authenticated app-screen checks are saved in `qa/app-inspection.json`: no blocking failures at all three widths. Independent panel heights can trigger a ragged-row warning, but are preferred to stretching a short manifest/reference panel into unused space. KerfLab’s final grid uses `align-items: start` for this reason.
