# 🐧 Pingu Mode: your HTML page as a playable world

Entry for the **KPS challenge** at **La Nuit de l'Info**: *"What if your HTML page was just one big playground?"*

Press the floating **🐧 Play Pingu Mode** button and Pingu, the KPS penguin, drops onto the live page. The page's real HTML elements become the level: paragraphs are ledges, lists are ladders, buttons are springs, a text field builds a bridge. Press **Exit** (or `Esc`) and the page goes back to exactly how it was.

No `<canvas>`, no framework, no build step. Vanilla HTML, CSS and JavaScript.

## Try it

Open `index.html` in a browser, or open the deployed URL, then click **🐧 Play Pingu Mode**.

## Add it to your own page

Copy `pingu-game.css` and `pingu-game.js` next to your page and add two tags:

```html
<link rel="stylesheet" href="pingu-game.css">
<script src="pingu-game.js" defer></script>
```

The game scans your page and picks its terrain automatically. To control it yourself, tag any element:

```html
<span data-pingu-role="collectible">❄</span>
<div  data-pingu-role="wall">Ice wall</div>
<nav  data-pingu-role="none">…</nav>   <!-- ignored by the game, including its children -->
```

`pingu-game.css` also contains the sample page's look (the Polar Station design). When you integrate into your own site, keep the sections marked **Pingu Mode**, **Pingu sprite**, **Snowballs**, **HUD** and **Role highlights**, and drop the page-styling sections above them.

## HTML elements as gameplay

Roles come from the tag, or from `data-pingu-role="…"`, which always wins.

| Role | Detected automatically from | What it does |
|---|---|---|
| `platform` | `p`, `h1`–`h3`, `article`, `.card`, `blockquote`, `hr`, `progress`, `input[type=range]` | One-way ledge: jump up through it, land on top, press ↓ to drop through |
| `ladder` | `ul`, `ol` | Climb with ↑/↓ |
| `spring` | `button` | Launches Pingu high, with a visual press effect |
| `bridge` | `input[type=text]`, `form` without an input | Solid once the field has text or the form is submitted |
| `hazard` | `del`, `.danger` | Costs a heart and bounces Pingu back |
| `vault` | `details` | Bump it from below or press `E` to open it |
| `conveyor` | `marquee` | Pushes Pingu sideways |
| `portal` | `a[href^="#"]` | Press `E` to teleport to the link's target |
| `collectible` | tag only (`data-pingu-role="collectible"`) | Snowflake: +10 points |
| `wall` | tag only | Solid on every side, and you can wall-jump off it |
| `brick` | tag only | Shatters with a belly slide or a snowball |
| `enemy` | tag only | Patrols; stomp it or hit it with a snowball |
| `none` | tag only | Element and its children are ignored |

Optional attributes:

| Attribute | On | Meaning |
|---|---|---|
| `data-pingu-speed` | `enemy`, `conveyor` | Patrol speed (default 1.6) or belt speed in px/s (default 110) |
| `data-pingu-range` | `enemy` | Patrol distance in px (default 70) |
| `data-pingu-moves="#id"` + `data-pingu-span="240"` | `input[type=range]` | The slider moves the element `#id` sideways by up to `span` px |

## Controls

| Action | Keys |
|---|---|
| Move | `←` `→` or `A` `D` |
| Jump / wall-jump | `Space`, `W` or `↑` |
| Climb a list | `↑` / `↓` while in front of it |
| Drop through a ledge | `↓` |
| Belly slide (breaks bricks) | `Shift` or `C` |
| Throw a snowball | `F`, `J` or click anywhere on the page |
| Use a portal / vault | `E` |
| Leave Play Mode | `Esc` or the **Exit** button |

Game keys are ignored while you type in a field, so the bridge input works normally (`Esc` there just leaves the field). On touch screens an on-screen pad appears in the HUD.

## The game

- Find every ❄ on the page to win. You have 3 hearts and respawn at the last safe spot.
- The HUD shows hearts, score, snowflakes found, a three-beat story (intro, halfway, ending), and **Reset**, **mute** and **Exit** buttons.
- Every element shows a small tag label in Play Mode, such as `<h2> platform` or `<ul> ladder`, so you can see which HTML does what.
- Sound effects are synthesized with the Web Audio API, with no audio files.

## How it works

- `requestAnimationFrame` loop with delta-time physics: gravity, acceleration, friction, jump impulse and coyote time.
- Every frame the engine reads each tagged element's `getBoundingClientRect()` (plus scroll offsets), resolves collisions, then writes. All reads happen before all writes, so there is no layout thrashing.
- Pingu moves with `transform: translate3d(...)`. The camera eases toward him with a dead zone, so manual scrolling still works.
- A `MutationObserver` rescans when the page changes, so dynamic content works.
- **The original page is preserved.** The game only adds `data-pingu-*` attributes plus a few overlay elements (Pingu, HUD, snowballs) and removes all of it on exit. The test suite checks that `document.body.innerHTML` is identical before and after.

## Customize

At the top of `pingu-game.js`:

- `STORY`: the three HUD messages. Rewrite them for your own theme.
- `K`: physics and tuning (gravity, run speed, jump, hearts, hitbox size).
- `SEL` / `roleOf()`: which tags become which role.

## Project structure

```
index.html        sample page with every mechanic
pingu-game.css    page styling + Pingu Mode UI, animations and highlights
pingu-game.js     the engine (the Pingu mascot is embedded as a data URI)
tests/test.py     physics checks + a full Play Mode run in headless Chromium
docs/             design notes and implementation plan (optional)
```

## Tests

```bash
pip install playwright
playwright install chromium
python tests/test.py          # run from the project root
```

The suite covers springs, one-way platforms, walls (including thin ones), closed and open bridges, ladders, the conveyor, brick breaking, typing without moving Pingu, collecting everything to win, and clean exit.

## Known limits

- The game re-reads the position of every tagged element on each frame, which is fine for a few hundred elements. Very large pages would need an active-set optimization.
- Tested in headless Chromium. It uses only standard web APIs, but Firefox and Safari have not been checked by hand.
- While Play Mode is on, form submissions are intercepted, because submitting opens a bridge. They work normally again after you exit.
- The touch pad is included but less tested than the keyboard controls.

## Credits

- Built for **La Nuit de l'Info**, KPS challenge.
- Pingu mascot artwork belongs to **KPS** (Kernel Panic Systems, ESIEA Paris).
- Add your team name and license here before publishing.
