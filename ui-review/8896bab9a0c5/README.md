# design-soft, round 3, batch 1: the restraint pole (magenta on true gray)

githost `proposal/design-soft/2` @ `8896bab9` (round 3 plus main at ba6f0f86). There are 37 captures, all through design-gate's screencast `capture()`, in one connection, with the browser closed at 09:40:34Z (`batch-log.txt`). `captures.screenshots = 0`.

Fixes from this batch are committed at `40993638` and not yet shot (see "What the batch found"). Write-up: `projects/design/notebooks/direction-soft.md` on `project/design`.

## What makes it githost (any 400px square)
- **True gray:** chroma 0, white to #0e0e0e.
- **The face:** Atkinson Hyperlegible Next at 14px, with Mono for code and agents' names.
- **One magenta (h350),** and only where you act or where something waits on someone:
  - the Merge and review buttons;
  - focus;
  - the **square**, for an agent at work;
  - the **diamond**, for a decision waiting (filled once decided).

## Files
Every image is captured at 1x unless named x2.

**Pages, at the top**
- `overview|pr|files.{light,dark}.{1440,390}`.

**The decision row at the top edge**
- Stuck over the diff, scrolled: `files.light.1440.scrolled`, `files.dark.1440.scrolled`, `files.light.390.scrolled`.

**Keyboard up (lead's check 1)**
- `files.{light,dark}.390.keyboard`, at 390×420 with Approve chosen and the note focused.

**Dense rows at 2x**
- `x2.lately`, `x2.overview-row`, `x2.timeline`, `x2.diff-thread`, each in light and dark.
- These are the page zoomed to 200% and cropped from a 1x frame, because main's `capture()` takes the viewport only.

**Accent and state strip (lead's checks 2 and the accent questions)**
- `strip.{light,dark}`:
  - magenta beside danger, moss, amber and ink merged;
  - Merge beside Delete branch (danger), Close (danger outline) and Cancel;
  - both marks at the 12px meta size beside a person's name.

**Diffs the reader can tune**
- `diffview.{gr,bo}.{quiet,strong}`: green/red or blue/orange colors, with a quiet or strong line tint.

**Variants, to try more than the first answer**
- `variant.system-face.*`: the system UI face instead of Atkinson. This is OpenAI's method.
- `variant.no-band.*`: no header band.
- `variant.magenta-current.*`: magenta for the current section and tab.

**The dense file list at 13–14px (lead's check 3)**
- At the top of `files.*.1440`.

## What the batch found (fixed in 40993638, to be shot in batch 2)
1. **Magenta leaked** into links (`acceptance / atlas`, "Full activity", "Edit labels"), the current-tab bars and the Code button.
   - Main's tab bar became a border, so my override of the bar's background missed it.
   - That broke the rule (magenta = act, focus, marks), and it also makes the `magenta-current` variant identical to the base.
   - **Fixed:**
     - links and current bars are ink;
     - running-text links are underlined;
     - the clone button is secondary.
2. **Lately names still ride 3.5px above the line** (`x2.lately.*`). This browser ignores `baseline-source: first` on an overflow-hidden inline-block. **Fixed:** in a sentence the name is plain inline text, so a long name wraps instead of truncating.
3. **Phone, keyboard up:** the grown decision row stayed stuck and **left 30px of the work visible** (`files.*.390.keyboard`). **Fixed:** on phones the row lets go of the top edge once a choice is made, and the resting row sets icon and label inline.
4. **"Your call onbee76586"** lost its space. Fixed.

## What holds
- **Magenta vs danger** (`strip.*`): Merge (magenta, h350) beside Delete branch (vermilion, h32) reads as two colors in both themes: pink vs orange-red, Δh 42.
- **Danger has its own shape:**
  - Close is a vermilion outline until pressed;
  - magenta never labels failure;
  - merged is ink, so there's no purple anywhere (GitHub's merged purple is Δh 55 from this magenta).
- **Marks at 12px** (`strip.*`): the square and the diamond read as different shapes beside a person's disc, and the filled diamond reads as decided.
- **Overview:** one continuous table. "Ready to merge" carries the diamond, "builder-7 is on it" the square, and Merge is the one magenta fill.
- **The diff settings** work in all four combinations. Blue and orange are clearly distinct from green and red.

## AA for each accent step
The full table is in `direction-soft.md`.

| Theme | Step | Ratio |
|---|---|---|
| Light | white on fill | 5.97 |
| Light | white on fill, hover | 7.03 |
| Light | white on fill, active | 8.27 |
| Light | focus and marks on every surface | ≥ 5.24 |
| Dark | white on fill | 5.97 |
| Dark | focus and marks, on the lighter step | ≥ 8.06 |

In dark, the fill step used as a mark on the hover tone was 2.86, so the marks don't use it there.
