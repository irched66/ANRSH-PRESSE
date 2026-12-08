# ANRSH MAGAZINE — Gmail mail gateway

This small Google Apps Script is the bridge that lets the Cloudflare Worker send reader verification and magazine-news emails through the association's Gmail account.

## Deploy it using the association account

1. Sign in to Google as `anrsh1994@gmail.com`.
2. Open https://script.google.com/ and create a new project.
3. Replace the editor contents with `Code.gs` from this folder.
4. In **Project Settings → Script Properties**, add `MAILER_TOKEN` with a newly generated random secret (at least 32 random bytes). Do not put this secret in GitHub or send it in chat.
5. Deploy → New deployment → **Web app**. Set **Execute as: Me** and access to **Anyone**. The script itself rejects requests without the secret token.
6. Approve the Gmail permission prompt while signed in to the association account.
7. Copy the deployed Web App URL. Keep it private.

## Cloudflare Worker secrets

After the Worker registration and verification routes have been implemented and tested, configure:
- `MAILER_URL`: the deployed Apps Script Web App URL.
- `MAILER_TOKEN`: the same random secret stored in Script Properties.

Do not configure these secrets until the Web App is deployed and a test is ready. The Worker must send the token in the JSON body as `token`, plus `to`, `subject`, `text`, and optional `html`.

## Safety

- Deploy only while signed in to the association Gmail account; the sender is the account that authorized the script.
- Never commit the token or publish it in a screenshot.
- Do not send bulk messages until a reader has confirmed their email and explicitly opted in.
- Every newsletter must include a working unsubscribe link.
