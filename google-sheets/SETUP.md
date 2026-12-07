# Open Stack review sheet setup

This connects the static website to a Google Sheet. New submissions are saved as `PENDING`; only rows marked `APPROVED` with permission to share are shown publicly. The public endpoint can receive spam submissions, so review pending rows before approving anything.

## One-time setup

1. Create a Google Sheet for Open Stack reviews.
2. In the sheet, open **Extensions → Apps Script**. Replace the starter code with `Code.gs` from this folder and save.
3. Run `setupReviewsSheet` in the Apps Script editor and approve the requested spreadsheet access. This creates the `Reviews` tab and its column headings.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account and **Who has access** to **Anyone**, then deploy and approve access.
5. Copy the web app URL. In `js/reviews-config.js`, paste it between the quotes for `endpoint`.
6. Publish the website. Submit a test review; it should appear in the sheet with status `PENDING`.

## Publishing and updating reviews

In the `Reviews` tab, change a review's `status` to `APPROVED` to publish it. Keep `permission` as `TRUE`; reviews without permission are not displayed. Set `featured` to `TRUE` to show it on the homepage; the homepage displays up to seven featured reviews. The separate reviews page shows every approved review. Change `featured` back to `FALSE` to keep a review on the full page but remove it from the homepage. Change `status` back to `PENDING` to hide it everywhere. Edit the rating, headline, review text, name, business, or tags directly in the row to update a published review. Ratings support half stars from `0.5` through `5`.

To enable client photo uploads and review headlines, replace the Apps Script code with the current `Code.gs`, save, run `setupReviewsSheet` to add any missing columns, and run `authorizeReviewPhotos` once to allow Drive access. This creates an `Open Stack Review Photos` folder. When a customer uploads a photo and agrees to sharing, the script saves it there and adds its link to the review row. Photo links are only included in the public review list after the review is approved.

The columns are `createdAt`, `status`, `rating`, `name`, `business`, `headline`, `review`, `tags`, `permission`, `email`, `photoUrl`, and `featured`. The connector adds missing `headline`, `photoUrl`, and `featured` headers to an existing sheet automatically. Keep the header row in place. Tags are separated with `|`.

To change a picture yourself, paste a public HTTPS image URL into that review's `photoUrl` cell. Leave it blank to show the client's initials instead.

The public site only receives approved review text, rating, display name, business name, and tags. Email addresses and unapproved submissions stay in the sheet.
