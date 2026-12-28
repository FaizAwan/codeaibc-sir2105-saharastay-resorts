# SaharaStay Resorts — Premium Website (AlUla)

Roman Urdu guide: ye 22 number website ka premium rebuild hai. Desert resorts,
AlUla (Saudi Arabia), prices SAR mein (demo prices saaf likhe hain).

## Kya hai is mein
- Full-screen pinned hero: scroll par tasveer zoom hoti hai, heading fade hota
  hai. Heading mein Arabic touch (صحراء / العلا), baqi UI English.
- Luxury sand / deep-night rang, sirf ek gold accent, cream text, mixed
  typography (Archivo + Playfair italic + Amiri Arabic).
- Marquee strip, sticky slim nav jo scroll par shrink/blur hota hai, bara
  typographic footer.
- **Booking Builder (interactive core):** villa type pills/cards se chuno,
  check-in/check-out date, guests stepper, extras toggle (Private Desert
  Dinner, Camel Trek, Stargazing). Nights count aur live total SAR mein,
  helper text halat ke hisab se badalta hai, live summary card breakdown ke
  saath.
  - Rate mein 2 guests shamil; extra guest SAR 250/night.
  - 4 ya zyada nights par villa par 10% long-stay saving.
  - Camel trek per guest, dinner/stargazing per stay.
- Villas/experiences horizontal rail: drag + arrows, 6 baray cards asal
  tasveeron ke saath, Select dabane se booking mein lag jata hai.
- Reserve button WhatsApp 923012481127 par poori booking tafseel bhejta hai.
  Saaf note: confirm resort karega, demo price hai.
- Toast feedback, mobile responsive, reduced-motion support.
- Footer email: aibcsuleman2105@gmail.com

## Files
- `index.html` — page
- `styles.css` — design
- `app.js` — booking builder, rail, hero zoom, WhatsApp
- `assets/` — 10 asal tasveerein (image-search se, ~1200px compress):
  hero, villa-dune, villa-canyon, villa-family, tent-night, camel, dinner,
  stargazing, hegra, pool

## Kaise chalao
Browser mein `index.html` kholo, ya folder mein `python3 -m http.server`
chala kar `http://localhost:8000` kholo. Koi backend nahi chahiye.

## Note
Ye demo website hai — SAR prices sample hain, asal booking resort WhatsApp par
confirm karega. Publish nahi ki gayi.
