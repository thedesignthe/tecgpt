# TECgpt · concept prototype

An interactive HTML prototype of my take on **TECgpt**, Tec de Monterrey's AI ecosystem: Portal, Skill Studio and Agent Studio redesigned as one tool. Shared with my team lead's permission. It is a concept, not the live product, and every answer in it is scripted.

**Live:** `https://thedesignthe.github.io/tecgpt/` *(after GitHub Pages is switched on, see below)*

## What's in it

- **Sign in** (single sign-on button only; nothing is checked or stored) → **Home**: a black display types the greeting over a "horizon" of fine lines with travelling dots; the message box sits in the middle; recently used agents and skills peek in below.
- **Send a message** and the message box slides down to where it sits in the chat.
- **Chats**: history grouped by day, folders you can drag chats into, search across every chat.
- **Agents**: Web, Autonomous and Personal (desktop only) tabs; each agent shows what it knows, who can use it and its results.
- **Agent canvas**: what the agent knows, can do, makes, sends and leads, with a guide.
- **Skills**: tagged by what they make (text, image, video, mixed), tried on their own page, created with a guided or advanced flow.
- **Sharing**: people, groups, audiences and classes, with publish-for-review.
- **Files, Results, Groups, Workflows** (Workflows is an open empty state).
- **Themes**: graphite (dark) and aluminium (light), switch at the bottom of the sidebar or top right on sign in. Displays stay black in both.

## Run it

```bash
npm run start        # builds, then serves prototype/ at http://localhost:8080
```

No dependencies to install. `prototype/` is plain HTML, CSS and JavaScript and can be opened from any static host.

URL options: `?theme=aluminium`, `?start=home` (also `agent`, `library`, `skill`, `canvas`, `files`, `groups` …), `?motion=false`.

## How it's built

| Path | What |
|---|---|
| `src/TECgpt.dc.html` | The source: one design-canvas board (template, styles and logic). Edit this. |
| `tools/build.mjs` | Turns the source into a static site in `prototype/`. |
| `prototype/runtime.js` | ~150-line renderer for the template (holes, conditionals, lists, events, refs), patching the DOM with [morphdom](https://github.com/patrick-steele-idem/morphdom) (MIT, in `prototype/vendor/`). |
| `prototype/assets/` | Material textures (stipple, bead blast, cast) and the class image. |
| `.github/workflows/pages.yml` | Builds and deploys `prototype/` to GitHub Pages on every push to `main`. |

Rebuild after editing the source: `npm run build`.

## Publish

1. **GitHub Pages:** repo **Settings → Pages → Source: GitHub Actions**. Push to `main`; the workflow deploys `prototype/`.
2. **Framer:** add an **Embed** component to the case-study page, set it to **URL** and paste the Pages address (add `?start=home` to skip sign-in, or `?theme=aluminium` for the light version). Give it a fixed height (900–1000 px) or make it full-screen on a dedicated page. See `docs/framer.md`.

## Credits

Design and prototype: Rich Mendoza. TECgpt is a Tec de Monterrey product; names and screens of the live product are used with permission. Sample people, classes and numbers are invented.
