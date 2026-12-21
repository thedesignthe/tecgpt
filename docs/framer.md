# Putting the prototype in Framer

1. Deploy the prototype (GitHub Pages, see README). Copy the URL, e.g. `https://thedesignthe.github.io/tecgpt/`.
2. In Framer, on the TECgpt case-study page, insert **Embed** → type **URL** → paste the address.
3. Size: width fill (max 1440), height 960. For a full-screen demo, make a separate page `/tecgpt/prototype` with a single embed at 100vw × 100vh and link to it from the case study ("Open the prototype").
4. Useful variants:
   - `?start=home` skips sign-in (good for an inline embed).
   - `?theme=aluminium` shows the light theme.
   - `?motion=false` for a still, for people who prefer reduced motion (the prototype also respects the system setting).
5. Mobile: the prototype is desktop-only. On phones, show a poster image and a "View on desktop" note instead of the embed (Framer breakpoint: hide the embed below 1024 px).
