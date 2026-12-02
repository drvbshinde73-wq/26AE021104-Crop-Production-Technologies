# One-time setup (about 10 minutes, on a laptop/desktop)

This connects the website's visitor counter, star-rated comments and video/post slider
to a free Google Sheet that only you can see.

1. Open **sheets.google.com** (signed in as drvbshinde73@gmail.com) → **Blank spreadsheet**. Name it `CPT website data`.
2. In the sheet: **Extensions → Apps Script**. Delete everything in `Code.gs`, then paste the whole of
   [`apps-script/Code.gs`](Code.gs) from this repository. Click **Save** (💾).
3. In the function box at the top choose **setup** → **Run**. Allow the permissions
   (Advanced → Go to project → Allow). Open **Execution log** and copy the line
   `ADMIN KEY …` – this is your private password for the dashboard.
4. **Deploy → New deployment** → gear ⚙ → **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   → **Deploy** → copy the **Web app URL** (ends with `/exec`).
5. On GitHub open **config.js** → ✏️ edit → paste the URL between the quotes:
   `window.CPT_API = "https://script.google.com/macros/s/…/exec";` → **Commit changes**.
   (Or send the URL to Claude and it will do this.)

## Using it

- **Students** see on the Beyond page: continuously sliding video & Facebook-post rows, approved comments with stars
  and the feedback form. At the bottom of **every page** they see the visit counter: Today, This week, This month,
  This year and Total (the starting 1,000 is added to Total). The counter and YouTube thumbnails work even before
  this setup; the counter uses the free Abacus counter service.
- **You**: open `…github.io/26AE021104-Crop-Production-Technologies/#admin`, enter the admin key.
  You get today / week / month / year / total tiles, daywise, weekwise, monthwise and yearwise tables,
  pending comments (Approve / Reject / Delete), and a form to add Facebook group posts to the slider.
  Your own visits from that browser are not counted (you can switch this).
- Every new comment is also emailed to you. You can approve in the Google Sheet too:
  **Comments** tab → Status column → type `Approved`.
- New videos on the KrushiSamarpan YouTube channel appear in the slider automatically.

If you later change `Code.gs`, use **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**
so the same URL keeps working.
