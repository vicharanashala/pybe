# The Spice Box Parcel

A short, story-first interactive browser lesson that teaches **Python JSON serialization** (`json.dumps` and `json.loads`) through Jejema's spice box traveling from Bhubaneswar to a hostel desk in Hyderabad.

## Concept
- **JSON serialization (`serialization`)**: converting live nested Python dictionaries into flat double-quoted JSON strings (`json.dumps`) so they can be stored or sent across a network, and deserializing them back into live dictionaries (`json.loads`) before indexing.

## How the Story Teaches
1. **The Kitchen Shelf (Bhubaneswar):** Meet Jejema's spice shelf — three top-level jars (`turmeric`, `panch_phoron`, `roasted_cumin`) plus a nested `dalma_tray`.
2. **The Courier Says No:** Try handing over the open tray and discover why live objects in memory can't travel flat as-is (Question 1 of 3).
3. **Packing the Box:** Fold the jars and nested tray into a sealed parcel with a live flat text preview (Question 2 of 3).
4. **Unpacking in Hyderabad:** Restore the exact same nested shelf on your hostel desk before seeing Python code.
5. **The Rule Behind `json.dumps` & `json.loads`:** First syntax reveal, double-quotes rule, live `TypeError` vs `"2 spoons"` proof toggle, and Question 3 of 3.
6. **Pack, Ship & Unpack Sandbox:** Edit quantities or add a spice, run the full `BBSR → HYD` round-trip, and copy the ~14-line standard-library Python snippet.

## Entry Point
`new-pr-submissions/json-serialization-spice-box-parcel/index.html`

## Dependencies
None — pure HTML, CSS, plain JS, and inline SVGs. No build step, no server, no CDN fonts, scripts, or images.

## How to Run
Double-click `index.html` to open it directly in any modern browser (offline `file://` safe). Use buttons or the `←` / `→` arrow keys to move between screens.

## Author
**Manish Panda**

## Local-Only & Zero-Reward Guarantee
This submission contains **zero LLM calls, zero external requests, zero AI-generated images, and zero scores, XP, stars, badges, ranks, or streaks**. Optional `localStorage` state saves only your current screen, interactive toggles, and question selections locally in your browser.
