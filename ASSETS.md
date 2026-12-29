# Asset manifest

Everything on the site is original, generated or openly licensed. Nothing was taken from a stock library, and no client material is shown. The items marked **temporary** stand in for something only Digitallitt can supply.

## Replace first

| Asset | Where | Status | Replace with |
| --- | --- | --- | --- |
| Digitallitt wordmark | `src/components/chrome/Wordmark.tsx`, `src/app/icon.svg` | **Temporary.** Drawn for this project because no logo was supplied | Your logo as SVG. Keep a light version for dark backgrounds |
| Digitallitt sign on the building | `public/models/street.glb`, node `sign_agency` | **Temporary**, follows the wordmark | A GLB of your logo with the same node name, or run `pipeline/street.py` again |
| Portfolio | `src/content/work.ts` | **Temporary.** Three demonstrations for a fictional shop, labelled as such | Real projects, approved by the client |
| Contact details, WhatsApp, booking | Environment variables | **Missing.** Hidden until set | Your details |
| Social card | `public/og.jpg` | **Temporary.** A render of the final scene | 1200 x 630 JPG |

## People

| Asset | Where | Source and licence | To replace |
| --- | --- | --- | --- |
| Owner, team and customers (8) | `public/models/{owner,strategist,analyst,designer,director,customer_*}.glb` | Microsoft Rocketbox avatars and motion clips, MIT licence. Fictional people | **Temporary** if you want film-quality characters. Commission or license rigged models and export GLB with the same clip names (`walk`, `idle`, `talk`, `listen`, `present`, `phone`, `sit`) |

They read well at the distances used. They are not digital doubles, so avoid moving the camera closer to a face.

## Places and objects

| Asset | Where | Source | To replace |
| --- | --- | --- | --- |
| Street, shop, Digitallitt building and office | `public/models/street.glb`, `light-*.webp` | Modelled and lit for this project | Edit `pipeline/street.py`. New geometry needs new baked light |
| Ceramics, packaging, stationery, camera, lights, laptop, phone, tablet, map | `public/models/props.glb` | Modelled for this project. Devices are generic | One GLB, one node per object, with the same names |
| Surface textures | Inside the GLB files | Generated from noise by `pipeline/textures.py` | |

## Photography

All of it is computer generated from the models above. The image descriptions on the site say so where a person is shown.

| File in `public/photos` | Shows | Replace with |
| --- | --- | --- |
| `hero`, `hero-portrait` | Opening street | A new render if the scene changes |
| `after`, `after-portrait` | Final street | Same |
| `walk.mp4`, `walk.webp` | Owner walking into Digitallitt, used on phones | Same |
| `agency-office`, `agency-night` | Digitallitt inside and outside | **Temporary.** Photographs of your real office and team |
| `p-hero`, `p-raw`, `p-vase`, `p-moon`, `p-cups`, `p-table`, `p-pack`, `p-shop`, `p-inside`, `p-owner` | The demonstration shop and its products | Keep while the demonstration stays |

Product images have two sizes: `name.webp` up to 1600px wide and `name-sm.webp` at 560px. Put originals in `<work_dir>/out/photos` and run `npm run assets:optimise -- <work_dir> images`.

## Type, sound and code

| Asset | Licence |
| --- | --- |
| Space Grotesk, Manrope (`src/app/fonts`) | SIL Open Font License 1.1 |
| Liberation Serif, as outlines in the old shop sign | SIL Open Font License 1.1 |
| Basis Universal transcoder (`public/basis`) | Apache License 2.0 |
| Icons | Drawn for this project |

There is no sound.

## Platform interfaces

The search, map, social, advertising and messaging screens are illustrations made for this site. They use platform names to describe services. They use no platform logos and imply no partnership. Every figure in them is invented and labelled as a demonstration on the page.
