# Digitallitt website

The Digitallitt agency site: a short homepage that opens with an animated banner, a services page where every service has its own animation, thirteen structured service pages, an assistant that answers questions, and a WhatsApp hand-off. Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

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
   - The WhatsApp number is set in `src/config/site.ts`. Email, phone, address and booking stay hidden until their value is set.
   - Set `ENQUIRY_WEBHOOK_URL`, or the three Resend values, or both. Without one, the form tells visitors that their enquiry was **not** sent.
2. Replace the temporary assets listed in `ASSETS.md`, starting with the wordmark.
3. Replace the demonstration projects in `src/content/work.ts`.
4. Have the privacy notice (`src/app/privacy/page.tsx`) checked for the countries you work in. It already covers the assistant and WhatsApp.
5. Check the budget ranges in `src/lib/enquiry-options.ts`. They are in rupees.

Values that start with `NEXT_PUBLIC_` are visible to everyone. Keys, tokens and webhook addresses are read only on the server.

## Hosting

Any host that runs Next.js with Node works. The form, the assistant and the WhatsApp bot need the server routes in `src/app/api`, so a purely static host is not enough. Limits on messages and enquiries are kept in memory. If you run several instances, put a shared limit in front of them.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/config/site.ts` | Agency details, and the demonstration business used in every example |
| `src/content/menu.ts` | The thirteen services in their four groups. Menus, the homepage and the footer read it |
| `src/content/home.ts` | The four moments of the day, the small print, the areas of Hyderabad, the industries, and the example lines above the WhatsApp button |
| `src/content/uses.ts` | One example of every service in three trades, shown on the service pages |
| `src/content/team.ts` | The people on the About page |
| `src/content/services.ts`, `service-details.ts`, `service-items.ts` | Everything on a service page, including its search title and description |
| `src/content/faqs.ts` | The questions on the homepage and the contact page. The assistant uses both |
| `src/content/segments.ts` | Headline and text of each service screen, and the wishes in the service finder |
| `src/content/scenes.ts` | Image descriptions |
| `src/content/work.ts`, `insights.ts` | Portfolio and articles |
| `src/components/banner` | The banner film. `film.ts` is the timeline and the colours, `Scenery.tsx` the drawings |
| `src/components/home`, `about` | The sections of the homepage and the team |
| `src/components/segments` | The thirteen service screens, and the sideways stories that hold them. One file in `pieces` for each animation |
| `src/components/plan` | The service finder ("What would you like to happen?") |
| `src/components/motion` | The switch for all motion, and the shared animation clock |
| `src/components/scene` | The photographs, the lamp that switches on, and the moving details on top |
| `src/components/assistant` | The assistant and the WhatsApp quick chat |
| `src/lib/assistant` | What the assistant knows and how it answers |
| `pipeline` | Scripts that made the photographs |

## The assistant

The "Ask us" button opens a chat. It answers in one of two ways:

| | Built-in answers | AI answers |
| --- | --- | --- |
| Needs | Nothing | `ANTHROPIC_API_KEY` and `ASSISTANT_MODEL` |
| Answers from | The service pages and questions on this site, matched by keyword | The same content, in a real conversation |
| If it cannot help | Offers the services list, WhatsApp and the form | Says so, and offers the same |

Set both values and restart to switch AI answers on. If the AI service is slow, busy or down, the chat falls back to the built-in answers.

- It knows what is in `src/content` and nothing else about your business. Change the content and its answers change.
- It is told not to quote prices, promise results or invent clients, and it says that it is automated.
- Rules and tone are in `src/lib/assistant/knowledge.ts`. Limits are in `src/app/api/chat/route.ts`: 8 messages a minute and 80 a day for each visitor, 1,000 characters each. Set a monthly spending limit in your Anthropic account as well.
- Conversations are not stored by this site. They stay in the visitor's browser tab.

## WhatsApp

**Quick chat.** The number is in `src/config/site.ts`; `NEXT_PUBLIC_WHATSAPP_NUMBER` replaces it. The green button asks three short questions, writes the first message and opens WhatsApp with it. The visitor sees the text and presses send.

**Automatic replies (optional).** With a WhatsApp Business account on Meta's Cloud API, the same assistant can reply inside WhatsApp:

1. Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, and a `WHATSAPP_VERIFY_TOKEN` that you make up.
2. In the Meta app dashboard, set the webhook to `https://your-domain/api/whatsapp` with the same verify token, and subscribe to `messages`.

It only answers people who write first. `HUMAN` pauses it for that person, `STOP` ends it, and `BOT` brings it back. Conversations are held in memory for this, so use a single long-running instance, or move that map to a shared store.

## How the pages work

- The homepage reads: the banner, who we are, what we do, why us, the industries, our work, Hyderabad, questions, and one line that opens WhatsApp with the visitor's own words. Details live on the other pages.
- "What we do" is one day at a small shop, in four pictures. Dragging the sun along the line, or pressing one of its four moments, changes the time of day, the sentence and the links. It plays once by itself and stops at the first touch.
- "Read our small print" keeps six promises on a sheet of terms under a magnifying glass. They are real promises to your clients, so change `clauses` in `src/content/home.ts` if one of them is not true for you.
- "Made in Hyderabad" shows a button for directions as soon as `NEXT_PUBLIC_CONTACT_ADDRESS` is set. Until then the button opens WhatsApp. The labels on the picture follow the positions in `src/components/home/Roots.tsx`.
- The banner is a film of seven scenes drawn live in the page, not a video file. One dot, the visitor's business, travels through all of them, and at the end of each scene it grows into the background of the next. Each scene can be opened from the list under the headline.
- The services page shows the four groups as stories. Each fills one screen on a laptop, moves sideways by swipe, by its names or by itself, and stops moving by itself as soon as somebody touches it. The same animation opens the service's own page.
- Every service screen plays its animation when it arrives and stops when it leaves the window. Many react to the visitor: the lamp in Strategy, the four brands in Branding, the browser window in Website, the clock in Performance, the funnel in Conversion and the months in Analytics. The code for a screen is loaded shortly before it is needed.
- The service finder lights the services that fit a wish, in working order. "Talk about this plan" ticks them in the enquiry form. A link such as `/contact?services=local-seo,website-design-development` does the same from anywhere, for example from an advert.
- The enquiry form is written as a letter with gaps. Every gap is an ordinary field with its own label, so autofill and screen readers work as usual.
- All motion hangs on one class, `motion`, on the page. It is left off for visitors who ask their device for less motion, and they or anyone else can switch it with the button in the banner or the footer. Without it every screen shows its finished picture.
- The page scrolls natively. On large screens it settles gently on a section, and nothing blocks or replaces the scroll. There is no WebGL and no video.

## Adding a case study

Add an entry to `projects` in `src/content/work.ts` with `demonstration: false`. Put images in `public/photos`. The first five projects also appear as doors on the homepage, in the order of the list. `results` and `quote` are optional, so fill them only with figures and words the client has approved. Each result needs a `source`. The notice about demonstration projects disappears when none are left. Demonstrations are left out of the sitemap.

## Search

Each page has its own title, description, canonical link and social card. Service pages carry `Service` and `FAQPage` structured data, articles carry `Article`, and the site carries `ProfessionalService`. The sitemap and robots file are generated. After launch, add the site to Google Search Console and submit `/sitemap.xml`.

## Analytics

`track(name, params)` in `src/lib/analytics.ts` is the only entry point. Nothing loads or sends until a visitor agrees. Set `NEXT_PUBLIC_GA_ID` to switch it on, which also shows the consent bar.

| Event | When |
| --- | --- |
| `enquiry_start`, `enquiry_invalid`, `enquiry_error`, `generate_lead` | The enquiry form. Mark `generate_lead` as a conversion |
| `assistant_open`, `assistant_answer` | The assistant. The text of messages is never sent |
| `cta_click` | Main buttons |
| `booking_click`, `whatsapp_click`, `email_click`, `phone_click` | Contact choices |

## Making new photographs

You only need this to change the pictures. It uses Blender 5 as a Python module (`bpy`), Pillow and Playwright.

1. `textures.py` makes the surfaces, `prints.js` the posters, phone screens and papers seen in the photographs.
2. `stills.py <work_dir> <scene>` takes a photograph.
3. `models.py <work_dir> <scene>` builds and photographs the shop in its four hours, the city, the pencils, the magnifying glass, the keys, the scales, the shop in a speech bubble, the piles of coins (with and without the coins, and from the side) and the row of chairs.
4. `optimise.py <renders_dir>` writes the files in `public`.

Each script states its arguments at the top.
