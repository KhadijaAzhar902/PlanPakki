# Security

Please report security problems in private: open the **Security** tab of this repository and choose
**Report a vulnerability**. Do not open a public issue.

Only the newest version is supported.

## How plans are protected

- The link of a plan holds 10 random letters, about 48 bits. Whoever has it can read the plan and
  vote. There is no other protection, so a plan is as private as the chat its link is posted in.
- Hosts and voters are recognised by random tokens in cookies that scripts cannot read. The database
  only holds hashes of these tokens.
- The token in the private host link sits behind the `#`, which browsers do not send to servers.
- Every page has a content security policy that only allows the app's own scripts.
- Making plans, voting and writing are limited per address and stretch of time.

## Known limits

- A friend who clears their cookies can vote again under another name. The host can remove votes.
- A lost host link cannot be replaced.
