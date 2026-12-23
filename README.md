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
| `js/wing-sections.js` | Wing shape, taken from the Manta Mapper CAD |
| `js/survey.js` | Manta Mapper mapping flight animation |
| `js/robot.js` | Robot simulation |
| `assets/` | Images, logos and the resume PDF |

To update the resume, replace `assets/ethan-diaz-resume.pdf` and keep the file name.

## Before making this public

- [ ] Advisor and lab OK for the telescope and Manta Mapper pages
- [ ] Group member's OK for the lens picture (`assets/sxr-pfl.webp`)
- [ ] BENTO team knows their sub and drawing are on the site
- [ ] Own photo in place of the robot kit photo (`assets/robot-kit.webp`)
