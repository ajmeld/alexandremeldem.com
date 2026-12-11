# Editing alexandremeldem.com

A plain guide for changing how the site looks without breaking how it is found.

## Which file does what

| You want to change… | Edit this file | Notes |
|---|---|---|
| Colours, fonts, sizes, spacing, photo strip height, black-and-white photos | `styles.css` | Almost always only the "DESIGN TOKENS" block at the very top. |
| Wording, links, a new press item, photo order | `index.html` | Rarely. Copy an existing block and change the text. |
| Behaviour of the looping photo band and the e-mail "Copied" button | `script.js` | Normally never. |
| How far the map slides while scrolling, how fast the lines draw in | `styles.css` | The two `--terrain-…` tokens in the "DESIGN TOKENS" block. |
| Photos | `assets/img/` | See "Photos" below. |

After a change, open the page on a phone and on a computer before publishing.

## Design tokens (top of `styles.css`)

The site follows the "Alexandre Meldem" design system: paper ground, one terrain behind everything, Geist and Geist Mono, and one orange. Token names match the design system. Change the value after the colon; everything on the page that uses it follows.

| Token | What it controls |
|---|---|
| `--paper` | Page background. If you change it, change the `fill` in `assets/img/terrain.svg` to match |
| `--ink` | Name, headings, running text, link underlines |
| `--ink-2` | Secondary text, labels, dates, captions |
| `--ink-3` | Footer |
| `--accent` | The summit marker: one orange triangle at the top right, and the short dash above each section heading |
| `--accent-text` | Orange text: the X handle link in Contact and the plus signs on the toggles |
| `--font-sans`, `--font-mono` | Typefaces. To swap them, also replace the files in `assets/fonts/` and the "FONT FILES" block |
| `--title-size`, `--title-lh` | Size of "Alexandre Meldem" (smallest, fluid, largest) |
| `--heading-size`, `--heading-lh` | Section headings |
| `--body-size`, `--body-lh` | Running text, the intro sentence and row titles |
| `--small-size`, `--small-lh` | Second line of a row, opened "Details" text, photo captions |
| `--label-size`, `--label-lh`, `--label-tracking` | Mono labels and dates, and the letter spacing of capital labels |
| `--gap-section` | Space between sections |
| `--gap-heading` | Space under a section heading |
| `--gap-row` | Space between rows in a list |
| `--page-pad-x`, `--page-pad-top`, `--page-pad-bottom` | Page margins |
| `--max-page`, `--max-text` | Widest layout / widest text column |
| `--col-date` | Width of the date and label column |
| `--portrait-w`, `--portrait-w-phone` | Portrait width on wide screens / on phones |
| `--photo-h`, `--photo-gap` | Height of the photo strip / gap between photos |
| `--photo-filter`, `--portrait-filter` | Black-and-white look. Set to `none` for colour (the files are in colour) |
| `--tap` | Minimum height of anything tappable (keep at 44px or more for phones) |
| `--terrain-room` | How far the map slides while the page scrolls. It is the spare terrain past each edge of the screen, in % of the screen, and the map is shown larger by twice that amount. `0` gives a map that stays put |
| `--terrain-draw` | How long the contour lines take to draw in when the page opens |

The terrain lines are the design system's Paper terrain. The design system says not to recolour, fade or redraw it. The drawing exists in two places, which must stay identical:

- `assets/img/terrain.svg`, the still image used by `404.html`.
- The `<div class="terrain">` block at the very end of `index.html`, which holds the same `<path>`. The home page uses this copy so the map can move.

To replace the terrain, swap in another Terrain file under the same name and paste its `<path …>` over the one in `index.html`. If the new drawing has a single line longer than 2400 units, raise the two `2400` values in the "BASE AND TERRAIN" block of `styles.css` to match.

**Terrain motion.** On the home page the map slides slowly up and to the left as the page scrolls down, and its lines draw in once when the page opens. Both are off for visitors who ask their device for less motion, and for print. `styles.css` does the sliding in browsers that can tie an animation to scrolling; `script.js` does the same for the others.

Design system rules that the stylesheet relies on: no boxes, borders or panels around sections; square corners on photos; no icons; orange only as small touches: the summit marker, the X handle, the plus signs and link hover.

## Photos ("In pictures")

Each photo is one block in `index.html`, inside `<div class="photos__strip">`:

    <figure class="photo photo--landscape">
    <img src="/assets/img/NAME.jpg" srcset="/assets/img/NAME-260.jpg 1x, /assets/img/NAME.jpg 2x" width="694" height="520" alt="What the photo shows" loading="lazy" decoding="async">
    <figcaption>Caption text</figcaption>
    </figure>

- **Change the order:** move a whole `<figure>…</figure>` block up or down. The looping band follows automatically.
- **Add a photo:** save two JPEG files in `assets/img/`: `NAME.jpg` (694×520 for a wide 4:3 photo, 390×520 for an upright 3:4 photo) and `NAME-260.jpg` at half that size (347×260 or 195×260). Use a lower-case name with hyphens that says what the photo shows. Copy a block, use `photo--landscape` (wide) or `photo--portrait` (upright), set `width`/`height` to the size of `NAME.jpg`, and write a real `alt` sentence.
- **Remove a photo:** delete its block. Leave the image file on the server (see below).
- **So a new photo can be found in image search:** also add its address to `sitemap.xml` (copy an `<image:image>` block) and add a matching `ImageObject` entry to the structured data in `index.html` (copy one of the `#photo-…` entries and list its `@id` under `image` in the `ProfilePage` entry). If you appear in the photo, say so by name in the `alt` text.
- **Portrait:** replace `assets/img/alexandre-meldem.jpg` (640×853) and `alexandre-meldem-320.jpg` (320×427) with new files of the same names and sizes.

## Do not change

| Leave as is | Why it protects search standing |
|---|---|
| Image file names and paths in `assets/img/` (especially `alexandre-meldem.jpg`) | Search engines index images by address; a renamed file is a new, unknown image and the old result becomes a broken link. |
| Section ids in `index.html` (`about`, `experience`, `publications`, `press`, `education`, `photos`, `contact`) | Other sites and search results can link straight to a section; changing an id breaks those links. |
| Everything between `<!-- SEO:START -->` and `<!-- SEO:END -->` in `index.html` | This is the description, preview card and structured data that Google, X, LinkedIn and AI assistants read; small edits can remove you from rich results. |
| The page address `https://alexandremeldem.com/` and the file name `index.html` | All ranking and all inbound links belong to this one address; moving the page starts from zero. |
| The name in the `<h1>` and the `<title>` | They are the main signal for what (who) the page is about. |
| File names `styles.css`, `script.js`, `assets/fonts/*` | `index.html` points to them; a renamed file leaves the page unstyled. |
| The `alt` text of existing photos, unless it is wrong | It is how search engines and screen readers know what a photo shows. |

When wording changes, also update "Last updated" at the bottom of `index.html` (both the visible month and the `datetime` value).
