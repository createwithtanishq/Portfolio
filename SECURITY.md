# Security

## Reporting a problem

If you find a security or privacy problem with this site, email **createwithtanishq@gmail.com** with
"Security" in the subject. Please include the page, what you saw and how to reproduce it. Do not test
in ways that could harm other visitors or the hosting provider (no denial of service, no automated
scanning at volume). I will acknowledge reports within a week.

## What the site is

A static portfolio built with React and Vite and hosted on Netlify. It has no accounts, no database
and no server code of its own. The product concepts (Resolve, CarePath, Relay) run entirely in the
browser on fictional data; nothing typed into them is sent anywhere.

## Protections in place

- A strict Content Security Policy: scripts from this site only, no inline script, no `eval`, no
  framing, no plugins (`public/_headers`).
- HSTS, `nosniff`, a strict referrer policy and a permissions policy that denies camera,
  microphone, location, payment and USB access.
- Case-study text is written by the site owner at build time; tests reject executable markup in it.
- The contact form sends only the fields shown on the page, to FormSubmit over HTTPS, with a spam trap.
- Every push runs lint, unit and security regression tests, a production build and a dependency
  audit (`.github/workflows/ci.yml`). Third-party GitHub Actions are pinned to commit SHAs.
- No secrets are needed to build or run the site.

This describes the controls in place; it is not a claim that the site is free of vulnerabilities.
