import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (file) => readFileSync(join(root, file), "utf8");

const html = read("index.html");
const css = read("styles.css");
const js = read("script.js");

const failures = [];
const allowedHex = new Set(["#006838", "#08A54B", "#414042", "#FFFFFF"]);
const foundHex = [...new Set((css.match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []).map((value) => value.toUpperCase()))];
const unexpectedHex = foundHex.filter((value) => !allowedHex.has(value));

if (unexpectedHex.length) {
  failures.push(`Unexpected CSS hex colors: ${unexpectedHex.join(", ")}`);
}

if (!html.includes("Finding your way, without an agency machine.")) {
  failures.push("Missing approved Draft 1/Draft 2 tagline.");
}

if (!html.includes("fonts.googleapis.com/css2?family=Roboto")) {
  failures.push("Roboto font import is missing.");
}

if (!css.includes('font-family: "Roboto", Arial, sans-serif')) {
  failures.push("Roboto is not applied globally.");
}

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
const brokenAnchors = anchors.filter((anchor) => !ids.has(anchor));

if (brokenAnchors.length) {
  failures.push(`Broken in-page anchors: ${[...new Set(brokenAnchors)].join(", ")}`);
}

if (!html.includes("Draft visual placeholder")) {
  failures.push("Portfolio placeholder disclosure is missing.");
}

if (!js.includes("IntersectionObserver")) {
  failures.push("Scroll reveal behavior is missing.");
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log("Static site checks passed.");
