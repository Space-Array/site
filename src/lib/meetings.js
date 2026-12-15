// Reads and checks the meetings list (src/content/meetings.yaml).
// The Meetings page uses it, and so does tools/check_meetings.mjs, which runs
// on every pull request that changes the list. A mistake stops the build or
// the check with a message that names the meeting and the field.
import { parse } from "yaml";

const FIELDS = ["name", "start", "end", "dateLabel", "place", "link", "linkText"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// A real day written as 2027-11-15.
function isDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Returns a list of problems. An empty list means the file is good.
export function checkMeetings(text) {
  let data;
  try {
    // Keep dates as text (YAML 1.2), so 2027-11-15 stays "2027-11-15".
    data = parse(text, { schema: "core" });
  } catch (error) {
    return [`The file is not valid YAML: ${error.message.split("\n")[0]}`];
  }
  if (!Array.isArray(data) || data.length === 0) {
    return ['The file must be a list of meetings, each starting with "- name:".'];
  }

  const problems = [];
  data.forEach((m, i) => {
    const where = `Meeting ${i + 1}${m && typeof m.name === "string" ? ` ("${m.name}")` : ""}`;
    if (!m || typeof m !== "object" || Array.isArray(m)) {
      problems.push(`${where}: each meeting must be a block of "field: value" lines.`);
      return;
    }
    for (const key of Object.keys(m)) {
      if (!FIELDS.includes(key)) {
        problems.push(`${where}: unknown field "${key}". The fields are: ${FIELDS.join(", ")}.`);
      }
    }
    for (const key of ["name", "place"]) {
      if (typeof m[key] !== "string" || m[key].trim() === "") {
        problems.push(`${where}: "${key}" is missing.`);
      }
    }
    for (const key of ["dateLabel", "linkText"]) {
      if (m[key] !== undefined && (typeof m[key] !== "string" || m[key].trim() === "")) {
        problems.push(`${where}: "${key}" must be text.`);
      }
    }
    if (m.start === undefined) {
      problems.push(`${where}: "start" is missing. Write the first day as 2027-11-15.`);
    } else if (!isDay(m.start)) {
      problems.push(`${where}: "start" must be a day written as 2027-11-15, not "${m.start}".`);
    }
    if (m.end !== undefined) {
      if (!isDay(m.end)) {
        problems.push(`${where}: "end" must be a day written as 2027-11-19, not "${m.end}".`);
      } else if (isDay(m.start) && m.end < m.start) {
        problems.push(`${where}: "end" (${m.end}) is before "start" (${m.start}).`);
      }
    }
    if (m.link !== undefined && !/^https?:\/\/\S+$/.test(String(m.link))) {
      problems.push(`${where}: "link" must be a web address that starts with https://.`);
    }
    if (m.linkText !== undefined && m.link === undefined) {
      problems.push(`${where}: "linkText" needs a "link".`);
    }
  });
  return problems;
}

// "7 March 2025", "15 to 19 November 2027", "30 November to 2 December 2027".
export function formatDates({ start, end, dateLabel }) {
  if (dateLabel) return dateLabel;
  const [y1, m1, d1] = start.split("-").map(Number);
  const first = { d: d1, m: MONTHS[m1 - 1], y: y1 };
  if (!end || end === start) return `${first.d} ${first.m} ${first.y}`;
  const [y2, m2, d2] = end.split("-").map(Number);
  const last = `${d2} ${MONTHS[m2 - 1]} ${y2}`;
  if (y1 !== y2) return `${first.d} ${first.m} ${first.y} to ${last}`;
  if (m1 !== m2) return `${first.d} ${first.m} to ${last}`;
  return `${first.d} to ${last}`;
}

// Splits the list at today (the day of the build): upcoming meetings, soonest
// first, and past meetings, newest first. The site rebuilds every day.
export function meetings(text, today = new Date().toISOString().slice(0, 10)) {
  const problems = checkMeetings(text);
  if (problems.length) {
    throw new Error(`src/content/meetings.yaml:\n- ${problems.join("\n- ")}`);
  }
  const all = parse(text, { schema: "core" }).map((m) => ({
    ...m,
    dates: formatDates(m),
    linkText: m.linkText ?? "Meeting page",
  }));
  const lastDay = (m) => m.end ?? m.start;
  return {
    upcoming: all.filter((m) => lastDay(m) >= today).sort((a, b) => a.start.localeCompare(b.start)),
    past: all.filter((m) => lastDay(m) < today).sort((a, b) => b.start.localeCompare(a.start)),
  };
}
