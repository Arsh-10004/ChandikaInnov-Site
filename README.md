# Chandika Innov website

React 19 and React Router 8 (server-rendered), TypeScript and Three.js. One Node process serves the pages and handles the contact form.

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # contact form validation
npm run typecheck
npm run build && npm start   # production build, http://localhost:3000 (set PORT to change)
```

## Where things are

| To change | Edit |
| --- | --- |
| Services, testimonials, projects, address, phone | `app/content.ts` |
| Colours, type, layout | `app/app.css` |
| Accent colours, cut edges, bookmarks, ticks | "Accents" and "Cut edges" in `app/app.css`; add `cut` (top) or `cut-foot` (bottom) to a coloured section |
| Page structure | `app/routes/`, `app/sections.tsx` |
| Service and part pickers | `app/pickers.tsx` (words from `app/content.ts`) |
| Floating bar, services panel, phone menu | `app/header.tsx` |
| Movement between pages | "Page changes" in `app/app.css`, links and pictures in `app/link.tsx` |
| Promises and questions | `promises`, `questions` in `app/content.ts` (only what the owner has agreed to) |
| Home page desk: steps and labels | `app/desk/desk.tsx` |
| 3D objects, positions, light, camera | `app/desk/scene.ts` |
| Text printed on the 3D papers | `app/desk/papers.ts` |
| 3D logo sign | `tools/mark.ts` |
| Logos | `public/brand/` (supplied artwork, do not redraw) |
| Redirects from old WordPress addresses | `app/routes/catch-all.tsx`, `app/routes/service.tsx` |

## Publishing a project

Add an entry to `projects` in `app/content.ts` with the client's approval. The case study page, the Projects section on `/our-work` and the "Our work" menu label then appear by themselves.

## 3D and pictures

The home page opens on a live 3D desk. Its papers, screen and envelope are drawn from `app/content.ts` and the supplied logo, so they change with the site copy. It follows the scroll and only draws while something moves. Phones, short windows, reduced motion and browsers without WebGL get still pictures and the same words.

The pictures in `public/images` are rendered from the same scenes. After changing a scene, run the dev server and `node tools/stills.mjs` (needs Edge or Chrome; set `BROWSER_PATH` if it is not found).

The laptop, clipboard, stapler, pen and studio light come from Poly Haven (CC0, https://polyhaven.com/license): classic_laptop, clipboard, vintage_stapler, stationery_supplies, studio_small_08. Textures were resized, and makers' names on the laptop, stapler and clipboard removed. The logo sign is cut from the supplied monogram file. The brand guide does not allow effects on the logo; the owner approved this use. Everywhere else the logo is unaltered.

## Contact form

Each enquiry is added as one JSON line to `data/enquiries.jsonl`. The folder is git-ignored because it holds personal data. No email is sent yet.

## Before going live

- Review the service copy and the privacy notice.
- Decide how enquiries reach you (email needs SMTP details) and back up `data/`.
- Put a per-IP rate limit and HTTPS in front of the server. The built-in limit is shared by all visitors.
