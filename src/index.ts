import * as fs from "fs";
import * as path from "path";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
interface VerifyResult {
  validFormat: boolean;
  validDomain: boolean;
  validMailbox: boolean | null;
}
interface IEmailValidator {
  verify(email: string): Promise<VerifyResult>;
}
// eslint-disable-next-line @typescript-eslint/no-var-requires
const EmailValidator: new () => IEmailValidator = require("email-deep-validator");

async function main() {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3] || "valid_emails.csv";

  if (!inputPath) {
    console.error("Usage: npx ts-node src/index.ts <input.csv> [output.csv]");
    process.exit(1);
  }

  if (!fs.existsSync(inputPath)) {
    console.error(`File not found: ${inputPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(inputPath, "utf-8");
  const records: string[][] = parse(raw, { skip_empty_lines: true });

  // Flatten all cells and collect anything that looks like an email
  const emails: string[] = records.flat().map((e) => e.trim()).filter(Boolean);

  console.log(`Found ${emails.length} email(s) to validate...\n`);

  const emailValidator = new EmailValidator();

  let valid = 0;
  let invalid = 0;
  const validEmails: string[] = [];

  for (const email of emails) {
    const { validDomain, validMailbox } = await emailValidator.verify(email);
    if (validDomain && validMailbox !== false) {
      validEmails.push(email);
      valid++;
      console.log(`  VALID   ${email}`);
    } else {
      invalid++;
      console.log(`  INVALID ${email}`);
    }
  }

  const csvOut = stringify(validEmails.map((e) => [e]), { header: false });
  fs.writeFileSync(outputPath, csvOut, "utf-8");

  console.log(`\n--- Results ---`);
  console.log(`Valid:   ${valid}`);
  console.log(`Invalid: ${invalid}`);
  console.log(`Total:   ${emails.length}`);
  console.log(`\nValid emails written to: ${path.resolve(outputPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
