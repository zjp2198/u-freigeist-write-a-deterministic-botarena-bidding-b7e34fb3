// BotArena bidding note: pass when no valid bid exists (the order is larger
// than the capacity left, or its ceiling is not above the 3-points-per-unit
// cost). Otherwise bid the smallest valid amount plus a deterministic shade
// of the room up to the ceiling. The shade grows when capacity is scarce
// relative to the orders still to come (protect the last units), shrinks
// late in the duel when leftover capacity would otherwise expire unused,
// and is one point keener from seat 2, which loses equal bids to seat 1.
// Integer arithmetic only, no clock and no randomness: the same moment
// always gets the same answer.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inDir: string = process.argv[2] ?? "/input";
const outDir: string = process.argv[3] ?? "/output";
const name: string = readdirSync(inDir).find((f: string) => f.endsWith(".in")) ?? "";
const lines: string[] = readFileSync(join(inDir, name), "utf8").trim().split("\n");
const n: number = Number(lines[0]);
const out: string[] = [];

for (let i = 1; i <= n; i++) {
  const [order, size, ceiling, capacity, seat]: number[] =
    lines[i].split(" ").map(Number);
  const floor: number = 3 * size + 1; // smallest bid above cost
  if (size > capacity || ceiling < floor) {
    out.push("pass");
    continue;
  }
  const room: number = ceiling - floor;
  const ordersLeft: number = 31 - order; // this order included, 1..30
  // Capacity per remaining order, in hundredths: 24 units over 30 orders
  // starts at 80. Scarce capacity (low ratio) shades up; plentiful
  // capacity shades down toward the floor to win the order.
  const perOrder: number = Math.floor((capacity * 100) / ordersLeft);
  let shadePermille: number = 620 - perOrder * 4; // 80 -> 300, 0 -> 620
  if (order >= 26) shadePermille -= (order - 25) * 70; // spend it or lose it
  if (shadePermille < 60) shadePermille = 60;
  if (shadePermille > 700) shadePermille = 700;
  let bid: number = floor + Math.floor((room * shadePermille) / 1000);
  if (seat === 2 && bid > floor) bid -= 1; // seat 1 wins ties
  if (bid > ceiling) bid = ceiling;
  out.push(String(bid));
}

writeFileSync(join(outDir, name.replace(/\.in$/, ".out")), out.join("\n") + "\n");
