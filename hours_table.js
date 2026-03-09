#!/usr/bin/env node
/**
 * Console program to input consultant hours and display a formatted table.
 */

const readline = require("readline");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function parseDate(str) {
  const parts = str.trim().split("/");
  if (parts.length !== 3) throw new Error(`Invalid date: '${str}'. Use DD/MM/YYYY.`);
  const [d, m, y] = parts.map(Number);
  if (isNaN(d) || isNaN(m) || isNaN(y)) throw new Error(`Invalid date: '${str}'.`);
  return str.trim();
}

function center(str, width) {
  str = String(str);
  const pad = width - str.length;
  if (pad <= 0) return str;
  const left = Math.floor(pad / 2);
  const right = pad - left;
  return " ".repeat(left) + str + " ".repeat(right);
}

function printTable(dates, consultants) {
  const nameColW = Math.max(
    "Consultant Name".length,
    ...Object.keys(consultants).map((n) => n.length)
  );
  const dateColW = Math.max("Total Hours".length, ...dates.map((d) => d.length), 5);

  const sep = ["-".repeat(nameColW), ...[...dates, "Total Hours"].map(() => "-".repeat(dateColW))].join("-+-");

  console.log("\n  Hours\n");

  // Header
  const header = [center("Consultant Name", nameColW), ...dates.map((d) => center(d, dateColW)), center("Total Hours", dateColW)].join(" | ");
  console.log(header);
  console.log(sep);

  // Rows
  for (const [name, hours] of Object.entries(consultants)) {
    const total = hours.reduce((a, b) => a + b, 0);
    const fmtNum = (n) => (Number.isInteger(n) ? String(n) : String(n));
    const row = [
      center(name, nameColW),
      ...hours.map((h) => center(fmtNum(h), dateColW)),
      center(fmtNum(total), dateColW),
    ].join(" | ");
    console.log(row);
  }

  console.log();
}

async function getDates() {
  while (true) {
    const raw = await ask('\nEnter dates (DD/MM/YYYY), comma-separated:\n> ');
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) { console.log("  At least one date required."); continue; }
    try {
      return parts.map(parseDate);
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
  }
}

async function getConsultants(dates) {
  const consultants = {};

  console.log("\nEnter consultant names (one per line, blank line to finish):");
  while (true) {
    const name = (await ask("> ")).trim();
    if (!name) {
      if (!Object.keys(consultants).length) { console.log("  At least one consultant required."); continue; }
      break;
    }
    consultants[name] = null;
  }

  for (const name of Object.keys(consultants)) {
    console.log(`\nEnter hours for ${name} — one value per date, comma-separated:`);
    console.log(`  Dates: ${dates.join(", ")}`);
    while (true) {
      const raw = await ask("> ");
      const parts = raw.split(",").map((s) => s.trim());
      if (parts.length !== dates.length) {
        console.log(`  Expected ${dates.length} value(s), got ${parts.length}. Try again.`);
        continue;
      }
      const nums = parts.map(Number);
      if (nums.some(isNaN)) { console.log("  Invalid number. Try again."); continue; }
      consultants[name] = nums;
      break;
    }
  }

  return consultants;
}

async function main() {
  console.log("=== Consultant Hours Table Generator ===");

  while (true) {
    const dates = await getDates();
    const consultants = await getConsultants(dates);
    printTable(dates, consultants);

    const again = (await ask("Generate another table? (y/n): ")).trim().toLowerCase();
    if (again !== "y") break;
  }

  console.log("Done.");
  rl.close();
}

main();
