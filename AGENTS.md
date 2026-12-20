# Pococha1012 naming policy

Use Pococha1012 as the creator and brand name for every Pococha tool, logo, footer, copyright notice, copied text, saved or exported file, and PWA label. Do not restore former creator branding from old templates or assets. Preserve user data, storage keys, permissions, and calculation behavior.

The creator's official Instagram is https://www.instagram.com/pococha1012/.

The Pococha challenge app under pococha-answers/ is synchronized from its Sites source. Update that Site and the published release state at .github/state/pococha-challenge-release.json; preserve its synchronization workflow rather than editing the generated app directly.

## GitHub publication migration (2026-10-09)
All public Pococha tools are now maintained under pococha2026/pococha2026.github.io. Do not resume publication or synchronize generated tool pages in this retired repository. The successful Sites publication receipt is written only to the new repository.

## Game hub at the site root (2026-12-20)
Yoshi decided that https://yoshi2026s.github.io/ is the entry point of the game hub (Yoshi2026s keeps the four games; other tools moved to Yoshi2027s). `index.html` forwards every visitor, with or without a query or fragment, to the game list at `/pococha-tools/` (maintained in Yoshi2026s/pococha-tools).

On the same day Yoshi decided to remove Pococha 記録帳 entirely: the former record-book redirect, its links and its share image `og.png` were removed. Do not restore them. For the game hub change only `index.html`; leave the other paths of this repository (`pococha-answers/`, `pococha-challenge/`, `pococha-profile-copy-public/`, `.github/`, `CLAUDE.md`) as they are.
