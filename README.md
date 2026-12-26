# Personal portfolio website

[![Deploy to Pages](https://github.com/trolund/trolund.github.io/actions/workflows/nextjs.yml/badge.svg)](https://github.com/trolund/trolund.github.io/actions/workflows/nextjs.yml)
[![Tests](https://github.com/trolund/trolund.github.io/actions/workflows/pr-tests.yml/badge.svg)](https://github.com/trolund/trolund.github.io/actions/workflows/pr-tests.yml)
![troelslunddk](https://cronitor.io/badges/dcbGAe/production/3X7aOG8m_mEKeGvjw1ETTyWZPJY.svg)

---

![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white)
![Markdown](https://img.shields.io/badge/markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white)

---

My Personal portfolio website including a statically generated blog using Markdown.

## Static content

All blog posts and projects are stored in `/_posts` as Markdown files with front matter support. Other page content lives in `/_content`.

Edit [home.json](_content/home.json) to update the homepage work text or reorder the selected projects. Each project’s `slug` is its filename in `_posts` without `.md`. The two most recent published blog posts appear automatically. The homepage shares [contact details](constants/contact.ts) with the site footer.

Each selected project can set an optional `icon`. Choose `cube`, `waves`, `lock`, `game`, `web`, `terminal` or `code`. Missing or unrecognized names use `code`.

See more about static export at [the Next.js documentation](https://nextjs.org/docs/app/guides/static-exports).
