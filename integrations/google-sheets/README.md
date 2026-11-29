# Website forms → Google Sheet

Every form on the website saves a row into one Google Sheet, one tab per form:

| Tab | Form |
|---|---|
| Build Karo · Logic Lagao · Finovate | Team registrations (`/register` and each competition page) |
| Brand ambassadors | `/ambassadors` application |
| Sponsor enquiries | `/sponsor` |
| Contact | `/contact` |
| Notify me | GG Night "notify me" sign-ups |

Tabs and header rows are created automatically on the first submission. Registrations get a **Ref** (e.g. `BK-7F3KQ`) and a **Status** column (`Pending verification`) that the team can change to `Verified` after checking the payment. **Amount matches** shows `CHECK` when the amount paid doesn't equal the fee (minus 10% when a code was entered).

Contact, sponsor and ambassador submissions are also emailed to CodeCraft.Society@jinnah.edu when `RESEND_API_KEY` is set.

## One-time setup (about 5 minutes)

1. **Create the sheet.** In the society's Google account, create a new Google Sheet, e.g. *ProCUP 2027 · Website forms*.
2. **Add the script.** In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in everything from [`Code.gs`](./Code.gs), and click **Save**.
3. **Set the secret.** In Apps Script, open **Project Settings** (gear icon) → **Script properties** → **Add script property**:
   - Property: `SECRET`
   - Value: a long random string (32+ characters, e.g. from a password generator). Keep it private.
4. **Deploy.** Click **Deploy → New deployment** → gear → **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy**, then **Authorize access**. Google warns the app isn't verified because it's your own script: choose **Advanced → Go to … (unsafe)** → **Allow**. Copy the **Web app URL** (it ends in `/exec`).
5. **Connect the website.** In Vercel → Project → **Settings → Environment Variables**, add:
   - `GOOGLE_SHEETS_WEBHOOK_URL` = the Web app URL
   - `GOOGLE_SHEETS_SECRET` = the same secret as step 3

   Then **Redeploy** the latest deployment.
6. **Test.** Open the Web app URL in a browser: you should see `{"ok":true,"service":"ProCUP 2027 sheet"}`. Then submit a test on the site's contact form and check the **Contact** tab. Delete the test row afterwards.

## Day-to-day

- **Excel:** File → Download → Microsoft Excel (.xlsx) at any time.
- **Sharing:** share the sheet only with the people who need it. It contains participants' names, emails and phone numbers.
- **Changing the script:** edit `Code.gs`, then **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same.
- **Rotating the secret:** change `SECRET` in Script properties and `GOOGLE_SHEETS_SECRET` in Vercel, then redeploy the site.

## If the sheet is down

If the sheet can't be reached, registrations are emailed to the society instead (when `RESEND_API_KEY` is set), so nothing is lost. If neither is configured, the form tells the team to try again or WhatsApp the organisers.
