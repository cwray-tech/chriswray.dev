# Editing the live site with Keystatic and GitHub

At https://chriswray.dev/keystatic you sign in with GitHub and edit content. Saving
commits to `cwray-tech/chriswray.dev`, and Netlify then rebuilds the site.

| Where | Storage |
| --- | --- |
| Live site (any production build) | GitHub |
| `npm run dev` | Files on disk |
| `npm run dev:github` | GitHub, used for the setup below |

Sign-in goes through a GitHub App that you create once. Until that is done the public
pages work normally, but the live admin does not.

## Setup

### 1. Create the GitHub App

1. Run `npm install`, stop any running dev server with `npx astro dev stop`, then run
   `npm run dev:github`.
2. Open http://127.0.0.1:4321/keystatic/setup. Use `127.0.0.1`, not `localhost`.
3. Copy `https://chriswray.dev` and **paste** it into **Deployed App URL**. Do not type it:
   Keystatic crashes to a blank page on a partly typed URL. Reload if that happens. This
   registers the live sign-in URL.
4. Leave **GitHub organization** blank, because `cwray-tech` is a personal account.
5. Click **Create GitHub App** and confirm on GitHub. App names are unique across GitHub,
   so change the name if it is taken.

GitHub sends you back to the local admin, and Keystatic writes four variables to `.env`.
That file is gitignored. Do not commit it.

### 2. Install the app on the repository

Follow the install link shown after creation, or open
`https://github.com/apps/<app-slug>/installations/new`. Choose **Only select repositories**
and pick `chriswray.dev`.

### 3. Add the variables to Netlify

In the Netlify project, open the environment variables settings and copy these from `.env`:

| Variable | Secret? |
| --- | --- |
| `KEYSTATIC_GITHUB_CLIENT_ID` | No |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Yes |
| `KEYSTATIC_SECRET` | Yes |
| `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | No, it is included in the browser code |

If you limit scopes, the first three need **Functions** and the last needs **Builds**.

### 4. Deploy and sign in

1. Make sure the GitHub storage change is on `main`, then trigger a new deploy. Variables
   only apply to deploys made after you add them.
2. Open https://chriswray.dev/keystatic and sign in with GitHub.

## Editing

- Saving on `main` commits straight to `main`. The change is live when the Netlify deploy
  finishes.
- To review first, create a branch from the admin, save there, and open a pull request.
- Run `git pull` before working locally, since live edits add commits.
- Only GitHub users with write access to the repository can save.

## Troubleshooting

- **"Missing required config in Keystatic API setup" in the function logs, or a 500 on
  sign-in:** a variable is missing in Netlify, or the site has not been redeployed since.
- **`redirect_uri` error from GitHub:** in the app's settings, add
  `https://chriswray.dev/api/keystatic/github/oauth/callback` as a callback URL. Deploy
  previews have their own URLs, so sign-in fails there unless you add theirs too.
- **"Repo not found":** the app is not installed on the repository, or your account cannot
  access it.
- **Saved, but the site did not change:** check that the Netlify deploy for that commit
  succeeded, and that you saved on `main`.
