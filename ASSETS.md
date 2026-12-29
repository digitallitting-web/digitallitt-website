# Asset manifest

Everything on the site is original, generated or openly licensed. Nothing was taken from a stock library, no people are shown, and no client material is shown. The items marked **temporary** stand in for something only Digitallitt can supply.

## Replace first

| Asset | Where | Status | Replace with |
| --- | --- | --- | --- |
| Digitallitt wordmark | `src/components/chrome/Wordmark.tsx`, `src/app/icon.svg` | **Temporary.** Drawn for this project because no logo was supplied | Your logo as SVG. Keep a light version for dark backgrounds |
| Portfolio | `src/content/work.ts` | **Temporary.** Three demonstrations for an invented shop, labelled as such | Real projects, approved by the client |
| Contact details, WhatsApp, booking | Environment variables | **Missing.** Hidden until set | Your details |

## Photographs

All photographs are computer generated: objects modelled for this project, lit and photographed with a physically based renderer (Blender Cycles). Devices are generic and carry no maker's mark.

| File | Shows | Size |
| --- | --- | --- |
| `public/scenes/hero.webp` | The brass machine with thirteen objects, one for each service | 1920 x 1080 |
| `public/scenes/hero.mp4`, `hero-sm.mp4` | The same machine turning. Laid exactly over the still picture, without sound | 8 seconds, looped |
| `public/scenes/<service>.webp` | The service's still life with the lamp on | 1200 x 1200 |
| `public/scenes/<service>-off.webp` | The same picture with the lamp off | 760 x 760 |
| `public/scenes/site-strip.webp` | The example shop's website, scrolling inside the laptop | 700 wide |
| `public/og.jpg` | Social card | 1200 x 630 |
| `public/photos/p-*.webp` | Products of the invented shop, used in examples and demonstration projects | up to 1600 wide, `-sm` for small uses |

To replace a photograph, keep its file name and proportions. Then update its description in `src/content/scenes.ts`. The moving details drawn on top of a screen or paper follow the corner positions in `src/content/corners.json`. If a new picture has no matching screen, remove that service's entry in `src/components/scene/Live.tsx`.

`src/content/hero-film.json` holds the position of each object during the film, so the labels follow them. A new film needs new positions, which `pipeline/stills.py` writes.

## Type, icons and code

| Asset | Licence |
| --- | --- |
| Hedvig Letters Serif, headings (`src/app/fonts`) | SIL Open Font License 1.1 |
| Manrope, text and buttons (`src/app/fonts`) | SIL Open Font License 1.1 |
| WhatsApp symbol (`src/components/ui/WhatsAppIcon.tsx`) | From Simple Icons, CC0 1.0. WhatsApp is a trademark of Meta. It is used only to say where the button leads |
| Other icons | Drawn for this project |

There is no sound.

## Platform interfaces

The search, map, social, advertising and messaging screens are illustrations made for this site. They use platform names to describe services. Apart from the WhatsApp symbol on contact buttons they use no platform logos, and they imply no partnership. Every figure in them is invented and labelled as an example on the page.
