// Runs the lesson's own code in real Python and checks what the story claims.
// From this folder: node tests/check.mjs   (needs Node 18+ and Python 3.10+)
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const source = readFileSync(new URL("../js/story.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const block = source.match(/const CODE = (\{[\s\S]*?\n\});/)[1];
const CODE = new Function(`return ${block}`)();

function python(code) {
  const run = spawnSync(process.env.PYTHON || "python", ["-"], { input: code, encoding: "utf8" });
  if (run.error) throw run.error;
  return { lines: run.stdout.trim().split(/\r?\n/), error: run.stderr };
}

let r = python(CODE.zip);
assert.deepEqual([r.lines.length, r.lines[4], r.error], [5, "Golu gets shawl", ""]);

r = python(CODE.enumerate);
assert.equal(r.lines[0], "0 Bittu");
r = python(CODE.enumerate.replace("(guests):", "(guests, start=1):"));
assert.equal(r.lines[0], "1 Bittu");

r = python(CODE.strict);
assert.deepEqual([r.lines.length, r.error], [4, ""], "plain zip must stay silent");
r = python(CODE.strict.replace("zip(guests, gifts)", "zip(guests, gifts, strict=True)"));
assert.equal(r.lines.length, 4, "four gifts are handed out before the error");
assert.match(r.error, /ValueError: zip\(\) argument 2 is shorter than argument 1/);

assert.match(CODE.final, /in ____:/);
const answer = CODE.final.replace("____", "zip(families, rooms, strict=True)");
r = python(answer);
assert.deepEqual(r.lines, ["Sharma stays in Room 12", "Khan stays in Room 14", "Pereira stays in Room 15"]);
assert.match(python(answer.replace(', "Room 15"', "")).error, /ValueError/);

console.log("All lesson code behaves as the story says.");
