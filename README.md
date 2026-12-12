# Summary

**Website health status:** <!-- URL_STATUS -->🟢 Up<!-- /URL_STATUS -->

Framework-free personal site (plain HTML/CSS) deployed via GitHub Pages.

## Site

Static files live in `site/`.

## Deployment

Deployment is handled by GitHub Actions and publishes `site/` to GitHub Pages.

## Home page dashboard

The home page is a single-page Grafana-style dashboard with panels for the profile and links, homelab status,
featured GitHub projects and Medium writing.

- The homelab status panel reads the public live-status API (`https://status.timmybtech.com/api/v1/status`) through
  `site/assets/status.js`: overall state, services and infrastructure up/total, the 99.95% availability target and
  last updated. If the API can't be reached it shows "Unavailable".
- The writing panel renders `site/medium.json`, written at deploy time by `.github/scripts/generate_medium.py`.
  The file isn't committed, so locally the panel shows its failure state.

The hourly `status.json` endpoint check uses URLs kept private via GitHub Actions Secrets; they are never committed
to the repo.
