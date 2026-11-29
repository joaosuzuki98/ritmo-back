# Creating redeem codes

Use the internal command only in a trusted administrative environment with
`DATABASE_URL` and a stable `REDEEM_CODE_SECRET` configured. Run the database
migrations first.

```sh
npm run cosmic:create-code -- 1500 2027-12-31T23:59:59Z
```

The expiration argument is optional. To choose a code instead of generating one:

```sh
npm run cosmic:create-code -- 1500 --code CUPOM100
npm run cosmic:create-code -- 1500 2027-12-31T23:59:59Z --code CUPOM100
```

Custom codes use 3–64 letters, numbers, underscores or hyphens. Leading and
trailing whitespace is removed, and letters are normalized to uppercase.
Codes are case-insensitive and must be unique, including across disabled or
expired campaigns. Predictable codes are easier to guess, so use the random
default for private promotions.

The output includes the code exactly once. Treat it as a secret: command-line
arguments may be exposed in shell history and process listings, and command
output should not be saved in shared logs.
The database stores only its HMAC. Each code allows one redemption per user
and at most 100 total redemptions. Keep the HMAC secret stable; changing it
invalidates all previously generated codes.
