# Ajil & Anjana, 25 January 2027

A wedding invitation website: https://jisonregi.github.io/ajilWedsAnjana/

Plain HTML, CSS and JavaScript, with nothing to install or build. It is published with GitHub Pages from the `main` branch.

## Greeting a guest by name

Add `?to=` and the name to the link, with `+` instead of spaces and `and` instead of `&`:

    https://jisonregi.github.io/ajilWedsAnjana/?to=Mr.+Thomas+and+family

Without a name, the cover says "Our family and friends".

## Changing details

- Wording, venues and map links: `index.html`
- Date or time: `index.html`, `wedding.ics`, and the two countdown times in `script.js` (written in UTC, which is India time minus 5 hours 30 minutes)
- Photos: replace the files in `assets`, keeping the same names
- After changing a photo, `style.css`, `script.js` or `music.js`, raise its `?v=` number in `index.html` so phones load the new version (add `?v=2` if it has none)
- Moving to another address: update `og:url` and `og:image` in `index.html`, or the WhatsApp preview will lose its picture

## Music

The opening of J. S. Bach's "Jesu, Joy of Man's Desiring", which is in the public domain. `music.js` plays it from the notes, so no recording is used.
