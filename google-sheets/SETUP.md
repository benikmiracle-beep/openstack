# Open Stack review sheet setup

This connects the static website to a Google Sheet. New submissions are saved as `PENDING`; only rows marked `APPROVED` with permission to share are shown publicly. The form includes a hidden bot field, but the public endpoint can still receive spam submissions. Review the pending rows before approving anything.

## One-time setup

1. Create a Google Sheet for Open Stack reviews.
2. In the sheet, open **Extensions → Apps Script**. Replace the starter code with `Code.gs` from this folder and save.
3. Run `setupReviewsSheet` in the Apps Script editor and approve the requested spreadsheet access. This creates the `Reviews` tab and its column headings.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account and **Who has access** to **Anyone**, then deploy and approve access.
5. Copy the web app URL. In `js/reviews-config.js`, paste it between the quotes for `endpoint`.
6. Publish the website. Submit a test review; it should appear in the sheet with status `PENDING`.

## Publishing and updating reviews

In the `Reviews` tab, change a review's `status` to `APPROVED` to show it on the website. Change it back to `PENDING` to hide it. Keep `permission` as `TRUE`; reviews without permission are not displayed. Edit the rating, text, name, business, or tags directly in the row to update a published review. Ratings support half stars from `0.5` through `5`.

The columns are `createdAt`, `status`, `rating`, `name`, `business`, `review`, `tags`, `permission`, and `email`. Keep the header row in place. Tags are separated with `|`.

The public site only receives approved review text, rating, display name, business name, and tags. Email addresses and unapproved submissions stay in the sheet.
