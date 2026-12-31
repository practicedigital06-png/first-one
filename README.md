# AIVORA

Landing page for the AIVORA AI-courses academy. React, Tailwind CSS, Framer Motion and Lucide icons, built with Vite.

## Run it

```sh
npm install
npm run dev            # local development
npm run build          # normal site in dist/
npm run build:single   # one self-contained file: dist-single/index.html
```

`dist-single/index.html` is included, so you can open it in a browser without installing anything.

## Replace before going live

Everything below is in `src/data/content.js`.

| What | Now | To do |
| --- | --- | --- |
| `PLANS` | ₹4,999 and ₹12,999, labelled "Sample prices" on the page | Set real prices, then remove the label in `src/components/sections/Pricing.jsx` |
| Course `topics` and `level` | Written as placeholders | Match your real curriculum |
| `CONTACT_EMAIL` | `hello@aivora.example` | Your address |
| `SOCIALS` | Empty links, shown as "coming soon" | Add your profile URLs |
| `SIGNUP_ENDPOINT` | Empty, so the form sends and stores nothing | A URL that accepts a JSON POST of `name`, `email`, `course` |

The "glow" serum product and the figures inside the dashboard artwork are made up for illustration.

## Where things are

- `src/components/hero/`: the course showcase (headlines, 3D stage, floating cards, selector)
- `src/components/sections/`: the sections below it and the footer
- `src/components/dialogs/`: sign-up, course details and preview pop-ups
- `src/hooks/useShowcase.js`: course rotation (`AUTOPLAY_MS` is in `content.js`)
- `src/assets/renders/`: the 3D artwork as WebP
- `render/`: the Blender scripts that produce that artwork

## Re-rendering the artwork (optional)

The images are already in the project. To change them you need Python 3.13 with `bpy` 5.3, `numpy`, `scipy`, `pillow` and `playwright` (with Chromium), plus `npm install` for the fonts and icons.

```sh
cd render
python3 textures.py base   # screen and card textures
sh queue_art.sh            # sample artworks, then the textures that use them
sh queue_scenes.sh         # floating pieces and the four course scenes
python3 brain.py           # hero brain
```

Rendering runs on the CPU and takes a while.
