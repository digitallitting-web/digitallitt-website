# Digitallitt website

An immersive agency site built with Next.js (App Router), React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, GSAP and Lenis.

## Run it

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

The site opens at http://localhost:3000. For a production check, run `npm run build` and then `npm start`. `npm run typecheck` and `npm run lint` should both be clean before you deploy.

## Before you go live

1. Fill in `.env.local` (or your host's environment settings). Every value is described in `.env.example`.
   - `NEXT_PUBLIC_SITE_URL` is needed for canonical links, the sitemap and social cards.
   - Contact details, WhatsApp and booking buttons stay hidden until their value is set. Nothing is invented.
   - Set `ENQUIRY_WEBHOOK_URL`, or the three Resend values, or both. Without one, the form tells visitors that their enquiry was **not** sent.
2. Replace the temporary assets listed in `ASSETS.md`, starting with the wordmark.
3. Replace the demonstration projects in `src/content/work.ts`.
4. Have the privacy notice (`src/app/privacy/page.tsx`) checked for the countries you work in.
5. Check the budget ranges in `src/lib/enquiry.ts`. They are in US dollars.

Values that start with `NEXT_PUBLIC_` are visible to everyone. Webhook addresses, secrets and API keys are read only on the server, in `src/lib/deliver.ts`.

## Hosting

Any host that runs Next.js with Node works. The enquiry form needs the server route `src/app/api/enquiry`, so a purely static host will not deliver enquiries. The route limits each visitor to five enquiries in ten minutes, in memory. If you run several instances, put a shared limit in front of it.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/config/site.ts` | Agency details, and the demonstration business used in every interface |
| `src/content/chapters.ts` | The fifteen chapters: copy, what each one plays and for how long, description for screen readers |
| `src/content/services.ts` | Service pages, menu groups and the ecosystem map |
| `src/content/work.ts`, `insights.ts` | Portfolio and articles |
| `src/components/journey` | The homepage story |
| `src/components/interfaces` | Search results, phones, dashboards, CRM and so on, written in HTML and CSS |
| `src/components/sections`, `forms`, `chrome` | Editorial sections, the enquiry form, header and footer |
| `pipeline` | Scripts that generate the 3D models, baked light, textures and photography |

## How the journey works

The homepage opens with sixteen full-screen sections: the headline, then one for each chapter. They scroll like any other page. When a section comes into view its scene plays by itself, once, and rests on its last picture. Scrolling never drives the animation. A round button beside Skip Experience pauses the scene or plays it again.

All sections share one 3D stage, because a browser cannot run fifteen of them. The stage stands inside the section being read. When the next one comes up, the finished picture stays behind and the stage moves on.

There is one clock. `journey.t` runs from 0 to 15, where the whole number is the chapter and the fraction is the position inside it. The camera, the people, the light and every interface are calculated from it, so any moment can be reproduced.

- `clock.tsx` plays a part of the clock in real time. `play: [from, to, seconds]` in `chapters.ts` says which part each section plays and how long it takes.
- `deck.ts` moves the stage from section to section and leaves the finished pictures behind.
- `scroll.ts` lists the sections, goes to one, and finishes a scroll that has nearly arrived. It only continues in the direction the visitor was already going, and any new input takes over.
- `world/camera.ts` holds the camera keyframes: time, position, target, field of view, and how far the picture shifts to leave room for the copy.
- `world/Stations.tsx` places the objects of each chapter.
- `screens.tsx` lists every interface shown in 3D, with its pixel size and the times when it is mounted.
- Interfaces are real HTML behind a transparent canvas. The scene cuts a window for each one, so text stays sharp and objects can pass in front of it.
- `useCue(ref, from, to, build)` gives an interface a GSAP timeline that plays between two moments.

**To change the copy or pace of a chapter,** edit `chapters.ts`. **To change the demonstration business,** edit `demo` in `site.ts`. The signs and packaging are part of the 3D models, so a different name there means running the pipeline again.

In development, type `__journey.set(6.5)` in the browser console to jump to a moment of the section on screen.

### Three versions of one story

| Version | Who gets it |
| --- | --- |
| Cinematic 3D | Landscape screens from 1024px with WebGL 2, at least 4 GB of memory, and motion allowed |
| Light | Phones, tablets in portrait, data saver, reduced motion, and anything without WebGL. It has its own layouts in `journey/lite`, using the same interfaces at reading size. Each one plays once when it comes into view |
| Static | Reduced motion gets the light version with every interface in its finished state |

If the 3D scene fails to load or the graphics context is lost, the page switches to the light version. Visitors can change version from the footer. For testing, add `?experience=light` or `?experience=full`, and `?quality=0`, `1` or `2` to fix the graphics quality, which otherwise adapts to the frame rate.

### Libraries

Drei and Framer Motion were in the original specification and are not used. The few helpers needed (model loading, HTML in 3D, reflections) are written for this scene, which made the compositing possible and the download smaller. GSAP covers all timelines.

## Adding a case study

Add an entry to `projects` in `src/content/work.ts` with `demonstration: false`. Put images in `public/photos`. `results` and `quote` are optional, so fill them only with figures and words the client has approved. Each result needs a `source`. The notice about demonstration projects disappears when none are left. Demonstrations are left out of the sitemap.

## Analytics

`track(name, params)` in `src/lib/analytics.ts` is the only entry point. Nothing loads or sends until a visitor agrees. Set `NEXT_PUBLIC_GA_ID` to switch it on, which also shows the consent bar.

| Event | When |
| --- | --- |
| `journey_chapter`, `journey_skip`, `journey_fallback` | Progress through the homepage story |
| `enquiry_start`, `enquiry_invalid`, `enquiry_error`, `generate_lead` | The enquiry form. Mark `generate_lead` as a conversion |
| `cta_click`, `service_click`, `ecosystem_select` | Navigation |
| `booking_click`, `whatsapp_click`, `email_click`, `phone_click` | Contact choices |

## Regenerating the 3D assets

You only need this to change the models. It uses Blender 5 as a Python module (`bpy`), the Microsoft Rocketbox avatar library and KTX-Software 4.4 or newer. In order: `textures.py`, `characters.py`, `street.py` through `bake.py`, `lightmaps.py`, `props.py`, `photos.py`, then `npm run assets:optimise -- <work_dir>`. `walk-clip.js` records the film that phones see in chapter 2. Each script states its arguments at the top.
