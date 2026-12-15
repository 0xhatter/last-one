# Security

This is a private repository. If you have access and find a security problem, tell the owner directly instead of opening an issue.

What the widget does and doesn't do: it keeps each person's count in their own widget storage. It contacts no websites and uses no location, connected apps or logins.

Rules for this repo:

- Never commit keys, passwords, tokens, certificates or `.env` files. `.gitignore` blocks the common ones and the Secret scan workflow checks every push.
- Before adding a web image, connected app or login to the widget, try it on a private copy first.
