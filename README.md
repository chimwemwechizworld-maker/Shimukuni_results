# Shimikuni Results Portal: setup in 8 steps

## 1. Put the files on GitHub
1. github.com > New repository > name it `shimikuni-results` > Create.
2. "uploading an existing file" > drag in ALL files and folders from this folder (keep `netlify/` and `apps-script/` as folders) > Commit.

## 2. Create the database (Supabase, free)
1. supabase.com > New project (save the database password).
2. SQL Editor > New query > paste everything from `supabase.sql` > Run.
3. Project Settings > API: copy the **Project URL** and the **anon public key**.
4. Open `config.js` on GitHub (pencil icon) and paste both in. Commit.
5. Authentication > Providers > Email: keep "Confirm email" ON (this is what verifies teachers).

## 3. Connect the sheets (ONE script for all six)
1. Go to script.google.com > New project. Sign in with the account that owns the six sheets.
2. Delete the sample code and paste all of `apps-script/Code.gs`. Save.
3. Select `checkSheets` in the toolbar > Run > allow access. Open Execution log: every class should say OK. Fix any FAILED link in the `SHEETS` list.
4. Project Settings > Script properties > add `SHEET_KEY` = one long random text. Keep a copy.
5. Deploy > New deployment > Web app > Execute as **Me**, Who has access **Anyone** > Deploy. Copy the `/exec` URL.
(The URL only answers when our server adds the secret key.)

## 4. Host on Netlify (free)
1. app.netlify.com > Add new site > Import from Git > GitHub > pick the repository. Build command: empty. Publish directory: `.` > Deploy.
2. Site configuration > Environment variables > add:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY` (from step 2)
   - `SHEET_KEY` (the same text as in step 3)
   - `SHEET_API_URL` = the `/exec` URL from step 3
3. Deploys > Trigger deploy > Deploy site.

## 5. Tell Supabase your site address
Supabase > Authentication > URL Configuration: set **Site URL** to your Netlify address and add it under Redirect URLs.

## 6. Turn on Google sign-in
1. console.cloud.google.com > create a project > APIs & Services > OAuth consent screen (External) > Credentials > Create OAuth client ID > Web application.
2. Authorized redirect URI: copy it from Supabase > Authentication > Providers > Google.
3. Paste the Client ID and Secret into that Supabase page and enable it.

## 7. Replace the placeholders
In `config.js`: school name, motto, address, phones, email, `LOGO_URL`, `STAMP_URL` (Google Drive links with sharing set to "Anyone with the link"). Student photo links come from the sheet column as before.

## 8. Daily use
- Teachers enter marks in the sheets as usual. The dashboard refreshes every minute.
- **Before clearing a sheet for a new term:** open the class > Progress > Save to the archive.
- **To remove someone:** Supabase > Authentication > Users > the three dots > Ban user (or delete).
- Optional: set `REQUIRE_STAFF=1` in Netlify and add emails to the `staff` table to allow only listed people.

Notes: free Supabase sends only a few verification emails per hour; add your own SMTP (Authentication > SMTP) if many teachers sign up at once.
