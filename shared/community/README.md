# Leave Your Trace

The pause menu opens the form in both worlds. The browser checks the contribution type, world, name, description, consent, length, HTTPS links, a hidden company field, and a 15-second local pause between attempts.

`receiver.json` is `{ "endpoint": "", "token": "" }`. With an empty endpoint the button says **Export proposal**, downloads `girvinia-proposal.json`, and says that nothing was sent or published. The client never treats a download as an accepted submission.

## What is blocked

This session cannot authorize Google or deploy a script. Until that happens, there is no private database and no online receipt.

## Deploy the private queue

1. Create a private Google spreadsheet. Do not share it as public.
2. Extensions → Apps Script. Replace the script with `apps-script/Code.gs`.
3. Project settings → Script properties → `TRACE_TOKEN` = a long random string.
4. Deploy → New deployment → Web app. Execute as me. Who has access: Anyone.
5. Copy the web app URL into `shared/community/receiver.json` as `endpoint`, and the same token as `token`. Commit that file only if the token is acceptable in the repository. A token in git is visible to everyone who can read the repo, so prefer a private fork or a later secret if the repository is public.
6. Submit one proposal. The first sheet should gain a row whose last cell is `pending`. The game should say it was stored for review, not that it was published.
7. Girvinia_Floow approves a row by editing the game in a pull request. The script does not publish anything.

The script rejects a bad token, a filled company field, a missing consent box, a short description, a non-HTTPS link, and a second post inside 15 seconds.
