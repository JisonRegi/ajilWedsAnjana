# Ajil & Anjana, 25 January 2027

A wedding invitation website: https://jisonregi.github.io/ajilWedsAnjana/

Plain HTML, CSS and JavaScript, with nothing to install or build. It is published with GitHub Pages from the `main` branch.

## Changing details

- Wording, venues and map links: `index.html`
- Date or time: `index.html`, `wedding.ics`, and the two countdown times at the top of `script.js` (written in UTC, which is India time minus 5 hours 30 minutes)
- Photos: replace the files in `assets`, keeping the same names
- Moving to another address: update `og:url` and `og:image` in `index.html`, or the WhatsApp preview will lose its picture
