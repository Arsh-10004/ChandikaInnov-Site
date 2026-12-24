# Chandika Innov website

React 19 and React Router 8, TypeScript and Three.js. This is the `static` branch: a preview without a server, for GitHub Pages. Its contact form checks what is typed but does not send it. The full site, with a working form, is on `main`.

```sh
npm install
npm run dev        # http://localhost:5173/ChandikaInnov-Site/
npm test           # contact form validation
npm run typecheck
npm run build      # writes the finished site to docs/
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
| Home page opening: words and steps | `app/hero/hero.tsx` |
| 3D board: chips, positions, light, camera | `app/hero/circuit.ts`, `app/hero/stage.ts` |
| Objects and light in the service pictures | `app/desk/scene.ts` |
| Text printed on the papers in them | `app/desk/papers.ts` |
| 3D logo sign | `tools/mark.ts` |
| Logos | `public/brand/` (supplied artwork, do not redraw) |
| Redirects from old WordPress addresses | `app/routes/catch-all.tsx`, `app/routes/service.tsx` |

## Publishing a project

Add an entry to `projects` in `app/content.ts` with the client's approval. The case study page, the Projects section on `/our-work` and the "Our work" menu label then appear by themselves.

## 3D and pictures

The home page opens on a live 3D circuit board with one chip per service. The names on the chips come from `app/content.ts`, and it has places for nine services (`SPOTS` in `app/hero/circuit.ts`). It follows the scroll, stops when it is off screen and lowers its own sharpness on slow computers. Phones, short windows, reduced motion and browsers without WebGL get still pictures and the same words.

The pictures in `public/images` are rendered from 3D scenes: the opening from `app/hero`, the service pictures from `app/desk` and `tools`. After changing a scene, run the dev server and `node tools/stills.mjs` (needs Edge or Chrome; set `BROWSER_PATH` if it is not found).

The laptop, clipboard, stapler, pen and studio light come from Poly Haven (CC0, https://polyhaven.com/license): classic_laptop, clipboard, vintage_stapler, stationery_supplies, studio_small_08. Textures were resized, and makers' names on the laptop, stapler and clipboard removed. The logo sign is cut from the supplied monogram file. The brand guide does not allow effects on the logo; the owner approved this use. Everywhere else the logo is unaltered.

## Contact form

It says that nothing was sent and shows the email address and phone number.

## Hosting

GitHub Pages, from the `static` branch and its `/docs` folder. After any change run `npm run build`, then commit `docs/` too. The address is `base` in `vite.config.ts`: the repository name, or `/` with a domain of its own.

## Hosting

It needs a Node host (GitHub Pages cannot run the contact form). Build with `npm ci --include=dev && npm run build`, start with `npm start`. Keep `data/` on a permanent disk, or enquiries are lost at every restart. The addresses the form accepts are in `react-router.config.ts`.

## Before going live

Use `main` on a Node host, so enquiries arrive.
