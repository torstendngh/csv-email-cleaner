# CSV Email Cleaner

Validates a CSV list of emails using real DNS/MX lookups and outputs a new CSV containing only valid emails.

## Requirements

- Node.js 18+
- Internet connection (required for DNS lookups)

## Setup

```bash
npm install
```

## Usage

```bash
npm start -- <input.csv> [output.csv]
```

- `input.csv` — path to your CSV file containing emails (required)
- `output.csv` — path for the validated output file (optional, defaults to `valid_emails.csv`)

## Input Format

The input CSV can have emails in any column or row. All cells are read and validated.

```text
john@example.com
jane@gmail.com
bad@notreal.xyz
```

Or multi-column:

```text
John,john@example.com
Jane,jane@gmail.com
```

> Note: Only the email values are written to the output — other columns are not preserved.

## Output

The tool prints a per-email result and a final summary:

```text
Found 4 email(s) to validate...

  VALID   john@example.com
  INVALID bad@notreal.xyz
  VALID   jane@gmail.com
  INVALID notanemail@

--- Results ---
Valid:   2
Invalid: 2
Total:   4

Valid emails written to: /path/to/valid_emails.csv
```

The output CSV contains one valid email per row.

## How Validation Works

Validation is done via [`email-deep-validator`](https://www.npmjs.com/package/email-deep-validator), which checks:

1. **Format** — basic email syntax
2. **Domain** — DNS/MX record lookup to confirm the domain can receive mail
3. **Mailbox** — SMTP-level check to verify the mailbox exists

Because real network requests are made, validation is slower than a regex check. Expect roughly 1-3 seconds per email depending on the mail server.
