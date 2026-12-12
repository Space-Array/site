// Checks src/content/meetings.yaml, the list on the Meetings page.
// Run it with: node tools/check_meetings.mjs
// GitHub runs it on every pull request that changes the list
// (.github/workflows/check-meetings.yml). It prints each problem and fails,
// or prints "OK" and the number of meetings.
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { checkMeetings } from "../src/lib/meetings.js";

const file = "src/content/meetings.yaml";
const text = readFileSync(file, "utf8");
const problems = checkMeetings(text);

if (problems.length) {
  for (const problem of problems) {
    // On GitHub, this line also shows the problem on the file in the pull request.
    if (process.env.GITHUB_ACTIONS) console.log(`::error file=${file}::${problem}`);
    else console.log(`${file}: ${problem}`);
  }
  console.log(`\n${problems.length} problem(s) in ${file}. See the comments at the top of the file.`);
  process.exit(1);
}

console.log(`OK: ${parse(text, { schema: "core" }).length} meetings in ${file}.`);
