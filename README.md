# tableandfire

Source for https://tableandfire.com. Write in Obsidian, push to GitHub, Cloudflare rebuilds the site.
Astro 7 with the Sumi theme. The home page is a still life of lanterns and books
(`src/components/LanternHero.astro`). The Latin line under the title, and its English, are in `src/config.ts`.
The site is set in EB Garamond, with Cinzel for headings, menu and labels. On the home page embers rise from the title and the Latin burns into
English on hover or tap (`src/components/HeroEffects.astro`).

## Publish from your Mac

No Node needed. The build runs on Cloudflare.

1. In Terminal:

       cd ~/Documents
       git clone https://github.com/cipherstream/tableandfire.git

2. In Obsidian choose **Open folder as vault** and pick `Documents/tableandfire/vault`
   (the `vault` folder, not the one above it).
3. New notes land in `notes`. Make posts in `posts`, then Cmd-P, "Templates: Insert template", **Post**.
   Type `[[` to link to another page. Images go in `attachments`.
4. In Terminal:

       cd ~/Documents/tableandfire
       git add vault
       git commit -m "New note"
       git push

5. Wait a minute or two, then refresh the site. If the push is rejected, run `git pull --rebase` and push again.

If you already have a clone of this repo, run `git pull` in it instead of cloning.

## What goes on the web

Everything in `vault/posts` and `vault/notes`, plus images those files embed. This repository
is public, so every file committed to it can be read on GitHub, including `draft: true` pages.
Keep private writing in another vault.

A single Return does not start a new line on the site. Leave a blank line between paragraphs.

## Shared Python troubleshooting page

`vault/notes/python-troubleshooting.md` is the one troubleshooting page for every
course: https://tableandfire.com/notes/python-troubleshooting/. Any course that
has Python setup or dependencies links to it from its Python section. Fix or add
problems there, not in the course repositories. Keep the file name, so the links
keep working.

## Develop locally (optional)

    npm ci
    npm run dev

## How it deploys

The Cloudflare Worker `tableandfire` builds on every push. `main` goes live; other branches get a
preview. `wrangler.jsonc` runs `npm run build` and serves `dist/`.

## Checks

`.github/workflows/imac-checks.yml` type-checks and builds `main` on a self-hosted Intel iMac
runner (label `tableandfire-imac`): on every push to `main`, Mondays, and by hand from the
Actions tab. It never runs pull request code. Pull requests get the Cloudflare preview build.

## Credits and licenses

- Theme: astro-sumi by kpab, MIT (`LICENSE-sumi.txt`). Fonts: SIL OFL (`public/fonts/LICENSE.txt`).
- Hero picture: generated with an AI image model and upscaled with Real-ESRGAN.
- Unused since the lantern hero, still in `public/`: the Mazzaroth window. Star data and constellation lines: d3-celestial, BSD 3-Clause. Place names: GeoNames, CC BY 4.0.
  Full notices: `public/mazzaroth-credits.txt`. Keep that file with the site.
