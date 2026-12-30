# Jesse Becker Personal Site

Static portfolio and resume site for Jesse Becker, a Global Learning and Development Manager focused on learning operations, training enablement, LMS administration, knowledge management systems (KMS), and performance support.

The site is built with plain HTML, CSS, and JavaScript. It is intentionally lightweight: there is no build step, package manager, or front-end framework.

## Site Structure

| File | Purpose |
| --- | --- |
| `index.html` | Homepage: draggable portrait, opening question, career, work samples |
| `portfolio.html` | Filterable portfolio: five shown projects, then five rows that open |
| `resume.html` | Web resume |
| `personal.html` | Personal interests and projects |
| `404.html` | Page not found. The host shows it for any unknown address, so its paths start from the root |
| `site.js` | Footer year, theme toggle, the sliding tab marker, the move between pages, back to top. Loaded in the `<head>` so it is ready before the first paint |
| `split.js` | The draggable divider, used by the homepage and Personal |
| `home.js` | Homepage only: its dividers, opening question, course question |
| `jesse-becker-resume.pdf` | Downloadable resume |
| `favicon.svg` / `.ico`, `apple-touch-icon.png` | The browser-tab icon, its fallback, and the iPhone home-screen icon. One drawing: change all three together |

### Stylesheets

The design system lives in `css/`, loaded in this order on every page. Each
file has one job, so a change usually only touches one of them.

| File | Purpose |
| --- | --- |
| `css/tokens.css` | Every colour, space, size, radius, and easing curve. Light and dark. No selectors beyond `:root` and `[data-theme="dark"]` |
| `css/base.css` | Reset, type styles, layout primitives, accessibility layer, reduced motion |
| `css/components.css` | Reusable vocabulary: ruled rows, comma lists, points, stages, figures, icons, tabs, choices, rows that open, button, the divider |
| `css/layout.css` | Page furniture: header and theme toggle, opening banner, closing links, footer |
| `css/home.css` | Homepage only, in place of `pages.css` |
| `css/pages.css` | Sections belonging to one page: portfolio, personal, resume, page not found |
| `css/print.css` | Loaded `media="print"`. Generates the resume PDF |

**Never hardcode a colour or spacing value downstream.** If a value is missing,
add a token to `css/tokens.css` and reference it. That is what keeps the dark
theme working: switching themes only reassigns tokens.

## Case Studies

The deeper portfolio stories are modularized so each one can have its own layout and behavior while still using the shared site design language.

| File | Purpose |
| --- | --- |
| `case-study.css` | Chrome shared by all case studies, plus the brand-identity specimen sheet |
| `case-study.js` | Showcase tabs and component-explorer behavior |
| `case-study-kb.html` | Knowledge Base Design System case study |
| `kb-sample.html` | Sample knowledge-base article for a fictional company, in the Lighthouse design language |
| `kb-components.css` / `.js` | The Lighthouse components, trimmed and anonymized. Shared by the sample article and the explorer on `case-study-kb.html` |
| `case-study-training.html` | Career progression and global training journey case study |
| `training-case-study.css` / `.js` | Timeline, and the line that follows the reader down it |
| `case-study-callflows.html` | Interactive decision-tree case study |
| `callflow-case-study.css` / `.js` | Decision-tree widget and its state machine |
| `case-study-elearning.html` | Interactive e-learning case study |
| `course-sample.html` | LMS course demo with its own look — **do not restyle** |
| `scorm/start-the-call`, `find-the-need`, `coach-the-call` (`.html` + `.js`) | The course's three practice activities. Each `.js` holds only that activity's content |
| `scorm/activity.js` / `.css` | The engine and look every activity shares |
| `scorm/scorm.js` | The activity's side of SCORM 1.2: finds the LMS, keeps the place, reports answers and score |
| `scorm/lms.js` | The LMS's side, for the demo course only: checks and records every call |
| `scorm/packages/*.zip` | The same activities, ready to import into an LMS. Built by `build-scorm.ps1` |

## Local Preview

Pages link to each other with clean, extensionless URLs (`/portfolio`, `/resume`),
which Cloudflare Pages resolves in production. Opening `index.html` from disk will
break those links, so use the bundled server, which mirrors the same rewriting:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .claude/serve.ps1 -Port 8731
```

Then open:

```text
http://localhost:8731
```

## Deployment

The repository is hosted on GitHub and deployed through Cloudflare Pages. Because the project is static, deployment does not require a build command.

Typical update workflow:

```powershell
git status
git add .
git commit -m "Describe the site update"
git push
```

Cloudflare Pages should publish the pushed revision automatically.

## Content Updates

### Add a portfolio project

With a picture: add an `<article class="project">` above "Behind the scenes" in
`portfolio.html`, with the picture inside a `.stage`. Without one: add an
`<article class="row project-brief">` below it.

Each needs a `data-category` with one or more of the filters: `knowledge`,
`training`, `systems`, `design`.

### Add a deep dive

For a project that needs a full case study:

1. Create a dedicated HTML page. Copy the `<head>`, header, and footer from an
   existing case study so the theme script and shared chrome come with it.
2. Load the shared `css/` modules (all but `home.css` and `pages.css`), then `case-study.css`, then any page-specific sheet.
3. Add a page-specific stylesheet and script only when the interaction requires them.
4. Link the case study from its portfolio card, and add it to `sitemap.xml`.
5. Keep employer, client, pricing, and policy details anonymized where appropriate.

### Update shared styles

Asset URLs carry a `?v=YYYYMMDD-N` stamp so browsers and Cloudflare do not serve
stale files. They are not maintained by hand. After changing anything in `css/` or a `.js`
file, run:

```powershell
.\.claude\bump-cache.ps1
```

After changing anything in `scorm/`, also run `.\.claude\build-scorm.ps1`, which rebuilds
the downloadable packages.

Pass `-Revision 2` for a second release on the same day, or `-WhatIf` to preview
without writing.

### Theming

Both themes are driven entirely by `css/tokens.css`. The theme is applied by a
small inline script in each page's `<head>`, before the stylesheets, so there is
no flash of the wrong theme on load. `site.js` owns only the toggle button and
the system-preference listener.

If you add a page, copy that inline script across — a page without it will flash
light before switching.

Print always renders light. `css/print.css` re-declares the light token values
for both `:root` and `[data-theme="dark"]`, so a visitor printing in dark mode
still gets ink on white paper.

### Refresh the downloadable resume

The printable resume uses `resume.html` as its source of truth. After changing resume content, export `resume.html` to `jesse-becker-resume.pdf` with browser print output so the web and downloadable versions stay aligned.

## Design Notes

The look comes from the homepage portrait: night navy, one amber accent, white and
pale-blue bands, and Familjen Grotesk at regular weight, large and tightly spaced.

A few rules worth keeping:

- **Rows, not cards.** Lists are ruled rows (`.rows`), with no boxes, shadows or
  rounded corners. Tools and topics are comma lists (`.commas`), not chips.
- **Work sits on a stage.** Pictures of work go on a `.stage` in the project's own
  deep colour (`--stage-*` in `css/tokens.css`), running to the edge of the screen.
  The same picture and colour open the case study, and `.stage-band` puts the colour
  behind its live sample. These colours belong to the work; they are not accents.
- **Project names keep their capitals; other headings use sentence case.** The résumé
  keeps title case.
- **Eight text sizes.** They are the `--fs-*` tokens. The page title is always the
  largest text on its page, and small row headings (`.name`) are medium weight.
- **One of each control.** Pick-one sets are `.tabs` with `.tab` buttons, and
  `site.js` slides the amber marker to the pressed one. Answers and lists of options
  are `.choice` rows. Arrows, ticks and the close mark are `.icon` spans, all drawn
  with the same square-ended line.
- **Square corners.** Circles are kept for round controls, the timeline dot and the planet.
- **One line and one dot.** The divider, the timeline, the figures and the call-flow
  map are all an ink line with an amber dot (or stroke) where things stand:
  - `.mark` draws each `.figure`. `mark--scale` is a measure (`--of` divisions, `--is`
    from 0 to 1), `mark--tally` a count (`--of` strokes, plus `mark--more` for "8+"),
    `mark--live` and `mark--curve` are for words. Change the number and the mark together.
  - On the homepage the five figures are full drawings instead (`mark--art`, inline in
    `index.html`, styled in `css/home.css`): 4.5 of 5 feedback bubbles, 9 of 10 learners,
    eight publishing formats plus "more", an agent on
    four channels, and the three countries. The client icons are
    kinds of publication, not clients. Redraw them if the numbers change.
  - The homepage career line adds a line for every `.career-stop` and runs to the edge
    of the screen. `home.js` plays it once, and it follows the stop being pointed at.
  - The training timeline adds a line for every `.phase`. The last `.phase` is always
    today: nothing branches off it, and the lines run on past it.
  - The call-flow map is drawn from `TREE` in `callflow-case-study.js`, so adding a
    branch to the data adds it to the map and to the count of endings. After changing
    the tool, retake `images/home-callflow.jpg`.
- **The Heliofall ship is three pictures.** `heliofall-world.jpg` is the planet (original art,
  painted for this page), `heliofall-hull.jpg` the outside, `heliofall-cruiser.jpg` the rooms.
  Hull and rooms are the same size and lined up, each with its own `-mask.png`; `--open` in
  `css/pages.css` fades the hull from the bow back.
- **Line drawings are `.scene`** (`css/components.css`), inline in the page: ink lines, with
  amber for the one thing to look at. They reuse `.mark`, so each draws itself once; `--from`
  and `--to` say which part of that time a piece gets. They are decoration, so they are
  `aria-hidden` and never the only place something is said. The Personal and Portfolio
  openings and the shelf are placed in `css/pages.css`, the case studies' in `case-study.css`,
  the footer's tin cans in `css/layout.css`. The Portfolio frames stand for the project groups.
- **Keep small stars and dots clear of words.** Ones that would land in text on narrow screens
  go in a `.stars--wide` path, hidden below 1000px. Look at a printed copy after adding a drawing.
- **Words said out loud go in `.speech`**, with `.speech-who` under them.
- **Amber is the only accent.** It marks what is selected or movable, and it always
  sits on night or carries night-coloured text. On white it fails contrast as text.
- **The header and footer stay night in both themes.** So do the call-flow demo,
  the code viewer and the Heliofall section.
- **Two speeds of movement.** `--ease-out` is for controls; `--ease-slow` is for the
  dividers, the ship and its planet. `split.js` holds the matching springs.
- **Opening a project carries its picture across.** Any `a.stage`, or an element with
  `data-work="/case-study-…"`, grows into that case study's opening picture. Browsers
  without page transitions, and visitors who ask for less motion, just get the page.
- **Motion has a job.** The divider compares two things, the filter marker shows
  what is picked, the timeline line shows how far you have read, and the opened ship
  on Personal moves in to the room you choose. Its room positions are the `data-x`,
  `data-y` and `data-zoom` values on the buttons in `personal.html`. The planet
  shows round it, which needs `images/heliofall-cruiser-mask.png`: the ship's outline, to
  be redrawn if `heliofall-cruiser.jpg` ever changes.
- **Links are underlined.** One amber button is kept for downloading the resume.
- **Letter-spacing is reset when the resume prints.** Tight spacing makes PDF text
  extraction drop the spaces between words.
- **The embedded samples keep their own look.** `kb-sample.html` and
  `course-sample.html` are work samples with their own fictional branding, so the
  site's styles stay out of them. The KB sample follows the Lighthouse design
  language: change it in `kb-components.css`, and keep company names, real policies
  and internal system names out of it. They are framed as labelled "Live sample" specimens on a
  stage band rather than restyled.
- The training timeline progressively enhances: content remains visible without JavaScript.
- SEO-oriented terms such as `LMS`, `KMS`, `training enablement`, `learning operations`,
  and `performance support` appear naturally in metadata and page copy.

## Verification Checklist

Before publishing:

1. Open every page in both themes and confirm the toggle persists across navigation.
2. Test each portfolio filter, and confirm the result count announces.
3. Exercise the interactive widgets: case-study tabs (including arrow keys), the
   component explorer, the call-flow decision tree, all three dividers, the opened ship, and the photo lightbox
   (Escape, backdrop click, focus return).
4. Check responsive layouts at 375px and desktop; confirm no horizontal scroll.
5. Print-preview `resume.html` **in dark mode** — it must come out light, and the
   layout should match `jesse-becker-resume.pdf`.
6. Verify that anonymized samples do not expose sensitive details.
7. Play the three practice activities in the demo course. "See every call" must show no red lines.
8. Run `.\.claude\bump-cache.ps1`, then `.\.claude\build-scorm.ps1` if anything in `scorm/`
   changed, and update `sitemap.xml` lastmod dates.
