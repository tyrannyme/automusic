# The website

[automusic.tyranny.me](https://automusic.tyranny.me) is the folder [`site/public`](../site/public), as it is. Nothing is built, and the page loads nothing from other sites. It only asks GitHub for the newest release, so that the download button gives the right file.

## Show it on your computer

```sh
bun site/serve.js          # http://127.0.0.1:4700, with the headers it has online
bun site/serve.js 8000     # on another port
```

You need [Bun](https://bun.sh).

## Put it online

This is done by hand. It needs [Wrangler](https://developers.cloudflare.com/workers/wrangler/), signed in to the Cloudflare account that has the address:

```sh
cd site
wrangler deploy
```

[`wrangler.jsonc`](../site/wrangler.jsonc) holds the address, and [`public/_headers`](../site/public/_headers) the headers.

Browsers keep everything in `public/art/v1` and `public/fonts` for a year. When a file in `art/v1` changes, put the new one in a folder `v2` and change the address in the page.

## Tools

| | |
| --- | --- |
| `site/stills.cjs` | Draws the still pictures for browsers that can’t draw the room as it moves |
| `site/tools/test.cjs` | Goes through the page as a visitor would. Jobs: `sound`, `volume`, `parts`, `keys`, `links`, `calm`, `sizes`, and `sandbox` |
| `site/tools/banner.cjs` | Takes the picture at the top of the README |
| `site/tools/name.py` | Makes the solid letters of the name, `public/art/v1/name.bin`, from a font |
| `site/make-showby.js` | Makes a copy that also runs in a frame without an address of its own, as in [Showby](https://github.com/tyrannyme/showby) |

The `.cjs` tools need [Playwright](https://playwright.dev) and Chrome. `PLAYWRIGHT` and `CHROME` say where they are, if they aren’t found by themselves. For `sandbox`, start the server with `SANDBOX=1` and give the address `/frame`.
