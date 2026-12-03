# OneCare daily Instagram posts: how it works and how to set it up

## How it works
1. **calendar.csv** holds one post per day: date, layout, headline, bullet points, caption, status, notes.
2. `node render.mjs` turns each row into a branded 1080x1350 image in **images/** (JPEG, Instagram's required format).
3. `node review.mjs` builds **review.html**, a page with every image and its full caption, for checking.
4. Only posts whose status is **approved** can go live. You approve with `node approve.mjs 2026-12-01 2026-12-07`
   (or by typing `approved` in the status column in Excel or on GitHub).
5. Every day at **10:00 AM India time**, GitHub runs `post.mjs`, which publishes that day's post if it is approved,
   then marks it `posted`. If the day's post is not approved, nothing is published.
6. Twice a month, GitHub refreshes the Instagram access token so it never expires (tokens last 60 days).

Each month: Claude writes the next month's calendar and images, you review review.html, approve, and upload.

## What you need to do (one time, about 30 minutes)

### 1. Make the Instagram account a professional account
Instagram app > Settings > Account type and tools > Switch to professional account > Business (category: Medical & Health / Clinic).

### 2. Create a Meta app and get a token
*Meta renames these screens often; the names below were correct as of late 2026 and may differ slightly.*
1. Go to https://developers.facebook.com, log in, and click **Create app**.
2. Choose the use case for **Instagram** ("Manage messaging & content on Instagram"), app type **Business**.
3. Open **Instagram > API setup with Instagram login**.
4. Under **Generate access tokens**, click **Add account** and log in with the OneCare Instagram account.
   Allow the permissions `instagram_business_basic` and `instagram_business_content_publish`.
5. Copy two values: the **Instagram user ID** (number shown next to the account) and the **access token**.
   Treat the token like a password: don't share it in chat or email; paste it only into GitHub secrets (step 4).
   The app can stay in "development" mode because it only posts to your own account.

### 3. Create the GitHub repository
1. Create a free account at https://github.com if you don't have one.
2. Create a new repository named `onecare-instagram`, **Public** (Instagram has to be able to download the images;
   everything in it is going on public Instagram anyway; no secrets are stored in the files).
3. Upload everything in this folder (including the hidden `.github` folder).
4. In `config.json`, replace `YOUR-GITHUB-NAME` with your GitHub username.

*Prefer a private repository?* Put the images on your website instead (e.g. `https://onecare.regenwellness.co.in/ig/`)
and set `imageBaseUrl` in config.json to that address.

### 4. Add the secrets
Repository > Settings > Secrets and variables > Actions > New repository secret:
| Name | Value |
|---|---|
| `IG_USER_ID` | Instagram user ID from step 2 |
| `IG_ACCESS_TOKEN` | access token from step 2 |
| `GH_PAT` | a GitHub fine-grained token for this repo with **Secrets: read and write** (used only to save the refreshed Instagram token) |

### 5. Test
Approve one post, then: Actions tab > **Daily Instagram post** > **Run workflow**. Check Instagram.

## Running it on your own computer instead (optional)
```
npm install              # once, installs the image renderer
npx playwright install chromium
node render.mjs          # make images
node review.mjs          # open review.html in a browser
node post.mjs            # dry run: shows today's post, sends nothing
```

## Limits and rules
- Instagram allows up to 100 posts per day through the API; we use 1. Images must be JPEG.
- Wording rules for OneCare: no treatment claims, no Nutrition Therapy prices, no supplement tie-ins,
  clinic number +91 90788 76486.
- Rows with a ⚠ note in review.html contain a fact to confirm before approving.
