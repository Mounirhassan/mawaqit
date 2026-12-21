# Mawaqit - مواقيت الصلاة

Prayer times web page (Arabic by default, English toggle), static, hosted on GitHub Pages.

- Live site: https://mounirhassan.github.io/mawaqit/
- One page per city: `/cairo/`, `/alexandria/`, `/ismailia/`, ... (36 cities)
- Times and the Hijri date come from the public [Aladhan API](https://aladhan.com/prayer-times-api).
  Nothing is hard-coded: if the API is unreachable the page says so instead of showing times.
- Calculation method per country (Egyptian General Authority of Survey for Egypt, Umm al-Qura for Saudi
  cities, Diyanet for Istanbul, ISNA for North America, JAKIM for Kuala Lumpur, Karachi for Karachi,
  Muslim World League elsewhere). The method name is shown on every page.
- No ads, no analytics, no cookies, no login.
- `index.html`, `style.css`, `app.js`, `robots.txt`, `sitemap.xml` are static.
- City pages are plain HTML files with a Jekyll `permalink` so GitHub Pages serves them at `/cairo/` etc.
  To edit one, open `<slug>.html` in the repository root.
