# Portfolio website

Ethan Diaz's engineering portfolio: a plain static site with no build step and no dependencies.

## Run it

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly will not work, because browsers block JavaScript modules on local files.

## Where things are

| Path | What it holds |
|---|---|
| `index.html` | All the text: home page, case studies and resume page |
| `css/style.css` | Colors, layout and animation styles |
| `js/main.js` | Page switching, scroll effects and the wing on the home page |
| `js/motion.js` | Title letters and the folding menu bar |
| `js/wing-sections.js` | Wing shape, taken from the Manta Mapper CAD |
| `js/survey.js` | Manta Mapper mapping flight animation |
| `js/robot.js` | Robot simulation |
| `assets/` | Images, logos and the resume PDF |

To update the resume, replace `assets/ethan-diaz-resume.pdf` and keep the file name.

After changing `css/style.css` or `js/main.js`, raise the `?v=` number on both links in `index.html` so browsers load the new version right away.

Visitor counts use GoatCounter (no cookies): <https://ethandiaz.goatcounter.com>. The script tag is in `index.html`, and the page and click counts are in `js/main.js`.
