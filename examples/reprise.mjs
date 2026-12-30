import { setTimeout as pause } from "node:timers/promises";
import { Filonite, FiloniteError } from "filonite";

const MAX = 100;
const MAX_TRIES = 5;
const PASSING = ["NETWORK_ERROR", "TIMEOUT", "OPERATION_IN_PROGRESS"];

const filonite = new Filonite();
const titles = [];
let cursor = null;
let idempotencyKey = null;

for (let attempt = 1; ; attempt++) {
  try {
    const listings = filonite.listings.searchAll(
      { categories: ["velos"], q: "gravel", cursor: cursor ?? undefined },
      { max: MAX - titles.length, idempotencyKey: idempotencyKey ?? undefined },
    );
    for await (const { title } of listings) titles.push(title);
    break;
  } catch (error) {
    if (!(error instanceof FiloniteError)) throw error;
    const passing = PASSING.includes(error.code) || (error.status ?? 0) >= 500;
    if (!passing || attempt === MAX_TRIES) throw error;
    ({ cursor, idempotencyKey } = error);
    console.log(`${error.message} ${titles.length} annonces gardées, reprise dans 30 secondes.`);
    await pause(30_000);
  }
}

console.log(`${titles.length} annonces lues.`);
