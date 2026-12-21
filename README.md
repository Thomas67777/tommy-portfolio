# TOMMY — portfolio

A single static page: cream and rust, Fraunces and Manrope, poster work that opens
full screen and filters by category.

## Files

    index.html            the whole page
    assets/css/site.css   styles
    assets/js/site.js     filters, viewer, theme switch, scroll motion
    assets/posters/       20 posters, two sizes each
                          name-480.webp / name-480.jpg  (grid)
                          name.jpg                      (full screen)
    assets/icons/         favicon and home-screen icon
    assets/og.jpg         1200x630 share card
    assets/vendor/        GSAP and ScrollTrigger, self-hosted
    .nojekyll             tells GitHub Pages to serve the files as they are

No build step. Edit the files and push.

## Adding video edits

Open `assets/js/site.js` and fill in the list at the top:

    const VIDEOS = [
      { id: 'youtube-id-here', title: 'Brand reel' }
    ];

The id is the part after `youtu.be/` or `v=` in a YouTube link. With one or more
entries the "coming soon" panel is replaced by playable cards; thumbnails come
from YouTube and the player only loads when someone presses play. Left empty, the
page keeps the panel it ships with.

## Adding posters

1. Save the poster in `assets/posters/` as `category-name.jpg` (max 800px wide)
   and a copy at 480px wide as `category-name-480.jpg` and `-480.webp`.
2. In `index.html`, copy one `<li>` inside `<ul class="grid">` and change
   `data-cat`, `data-full`, `data-w`, `data-h`, the two image paths, `alt` and the
   `aria-label`.
3. Add a filter button in `<div class="filters">` if the category is new.

## Share card

`assets/og.jpg` is the image most apps show when the link is pasted. When the site
has its live address, make `og:image` and `twitter:image` absolute
(`https://<user>.github.io/<repo>/assets/og.jpg`) and add
`<meta property="og:url" content="...">` in the `<head>`.
