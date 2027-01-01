# Asset manifest

Everything on the site is original, generated or openly licensed. Nothing was taken from a stock library, no people are shown, and no client material is shown. The items marked **temporary** stand in for something only Digitallitt can supply.

## Replace first

| Asset | Where | Status | Replace with |
| --- | --- | --- | --- |
| Digitallitt wordmark | `src/components/chrome/Wordmark.tsx`, `src/app/icon.svg` | **Temporary.** Drawn for this project because no logo was supplied | Your logo as SVG. Keep a light version for dark backgrounds |
| Portfolio | `src/content/work.ts` | **Temporary.** Three demonstrations for an invented shop, labelled as such | Real projects, approved by the client |
| Email, phone, address, booking | Environment variables | **Missing.** Hidden until set | Your details |
| Small print, areas of the city, languages | `src/content/home.ts`, `src/content/faqs.ts` | **Draft.** Written from the brief | Confirm that every line is true for you |
| Industries | `src/content/home.ts` | **Draft.** Eight common trades, chosen without a brief | The trades you want to be known for |

## Photographs

All photographs are computer generated: objects modelled for this project, lit and photographed with a physically based renderer (Blender Cycles). Devices are generic and carry no maker's mark.

| File | Shows | Size |
| --- | --- | --- |
| `public/scenes/<service>.webp` | The service's still life with the lamp on | 1200 x 1200 |
| `public/scenes/<service>-off.webp` | The same picture with the lamp off | 760 x 760 |
| `public/scenes/site-strip.webp` | The example shop's website, scrolling inside the laptop | 700 wide |
| `public/photos/shop-build, -find, -win, -grow.webp` | One model shop from morning to night | 1920 x 1080 |
| `public/photos/hyderabad.webp` | A model of Hyderabad: Golconda Fort, Charminar, the metro, the cable bridge and HITEC City. Simplified, not to scale | 2400 x 1350 |
| `public/photos/pencils, lens, answer, scales, keys, keys-wide.webp` | Single objects for the homepage, Our Work and the articles | 900 to 1860 wide |
| `public/photos/rupee, table, piles, chairs.webp` | Piles of coins for the services page (with and without the coins) and for an article, and a row of chairs for another | 1860 to 1920 wide |
| `public/og.jpg` | Social card | 1200 x 630 |
| `public/photos/p-*.webp` | Products of the invented shop, used in examples and demonstration projects | up to 1600 wide, `-sm` for small uses |

To replace a photograph, keep its file name and proportions. Then update its description in `src/content/scenes.ts`. The moving details drawn on top of a screen or paper follow the corner positions in `src/content/corners.json`. If a new picture has no matching screen, remove that service's entry in `src/components/scene/Live.tsx`.

## Drawings

The banner film, the street of industries, the wall calendar and the drawings on the team cards are code, not video or image files. They are in `src/components/banner`, `home` and `about`. The colours of the film are in the list at the top of `src/components/banner/film.ts`, so a brand kit can replace them in one place.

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
