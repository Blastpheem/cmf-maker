# CMF Maker

A colour, material and finish (CMF) board finder. Type a brief ("warm Scandinavian kitchen appliance, calm and tactile") and the app researches it into a laid-out CMF board.

**Live:** https://blastpheem.github.io/cmf-maker/

## What it does

1. **Reads the brief.** Picks out the subject, mood words (minimal, retro, coastal…), colour words and material hints, and matches them against a curated CMF lexicon of 25 materials and 20+ finishes (gloss units, SPI polish grades, VDI 3400 textures, anodize, PVD, powder coat…).
2. **Searches open sources from the browser, no API keys needed:**
   - [Openverse](https://openverse.org): openly licensed photos for products, mood and fashion
   - [Art Institute of Chicago API](https://api.artic.edu/docs/): public-domain art with dominant-colour data
   - [Cleveland Museum of Art Open Access](https://openaccess-api.clevelandart.org/): CC0 design objects
   - [Wikimedia Commons](https://commons.wikimedia.org): material and texture photography
3. **Builds the palette.** Runs k-means colour extraction on the found imagery, blends it with your colour words, mood hints and the current Pantone Color of the Year (2027: Aqua Splash, PANTONE 14-4812), then assigns CMF roles (base, secondary, accent, anchor…) with a 60/30/10-style proportion bar.
4. **Lays out the board** in four layouts that follow common CMF board practice:
   - **Editorial:** title block, hero mood image, coded swatches, material and finish callouts, products, fashion, art and objects
   - **Swatch wall:** large colour chips with paired materials
   - **Moodboard:** masonry collage with swatch and material cards
   - **Spec sheet:** numbered callouts on a hero product, a part-by-part CMF table, colour standards, materials, references and notes

Export with **Save PDF** (print, A3 landscape), **Spec JSON**, or **Copy link** (the URL regenerates the board from the same prompt).

Image credits and licences are listed under each board; click any image for its source.

## Run locally

It is a static site with no build step:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

- `js/lexicon.js`: materials, finishes, moods, colour words, trend colours
- `js/pipeline.js`: prompt analysis, source search, palette and spec assembly
- `js/color.js`: colour maths, k-means extraction, colour naming
- `js/layouts.js`: the four board layouts
- `js/app.js`: UI, history, export
