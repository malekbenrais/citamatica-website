# Citamática — Website

Marketing site for **Citamática**, the WhatsApp booking & patient-revenue engine for Costa Rican
clinics & med spas. Static site (HTML/CSS/JS), no build step. Spanish-first with an English toggle.

## Run locally
```bash
python -m http.server 5500
# open http://127.0.0.1:5500/
```

## Structure
```
index.html            # homepage (bilingual via data-es/data-en)
css/styles.css        # design system "Tropical Trust" (ocean blue + coral)
js/main.js            # language toggle, animations, demo, email form
js/motion-enhance.js  # Motion.dev scroll animations
assets/favicon.svg
robots.txt, vercel.json
```

## Leads / contact form
Submissions are emailed via FormSubmit to `LEAD_EMAIL` in `js/main.js`. The first submission
triggers a one-time confirmation email — click it once to activate.

## WhatsApp number
Set `WHATSAPP_NUMBER` in `js/main.js` (international format, no `+`, e.g. 506XXXXXXXX).

## Deploy
Vercel (static, no build). Connect the repo and deploy. Replace `REPLACE-WITH-YOUR-DOMAIN`
in `robots.txt`/`sitemap.xml` once a domain is connected.
```
