# Rereloluwa Femi-Ladiran — Portfolio

Single-page portfolio: York University cybersecurity, AI security / Python / web development.

## Deploy to GitHub Pages (rereisadeveloper)

`gh` CLI is not authenticated in this workspace, so deployment needs Ray to log in once:

```bash
cd ~/workspace/portfolio
gh auth login          # choose GitHub.com, HTTPS, login with browser as rereisadeveloper
gh repo create rereisadeveloper.github.io --public --source=. --push
gh api repos/rereisadeveloper/rereisadeveloper.github.io/pages -X POST -f 'source[branch]=main' -f 'source[path]=/'
```

Live URL once Pages builds (1–2 min): https://rereisadeveloper.github.io/

Alternative repo name `portfolio` → https://rereisadeveloper.github.io/portfolio/

Then add the live URL to LinkedIn Contact info as Website/Portfolio.
