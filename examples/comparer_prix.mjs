import { Filonite } from "filonite";

const filonite = new Filonite();

const { comparison } = await filonite.prices.compare({
  categories: ["velos"],
  q: "vélo électrique",
  departments: ["Rhône", "Nord", "Gironde"],
  groupBy: "department",
});

for (const { key, price, sampleSize } of comparison.groups) {
  if (price === null) {
    console.log(`${key} : pas assez d'annonces (${sampleSize})`);
    continue;
  }
  const { medianCents, p25Cents, p75Cents } = price;
  const range =
    p25Cents === null || p75Cents === null
      ? ""
      : `, la moitié entre ${Math.round(p25Cents / 100)} et ${Math.round(p75Cents / 100)} €`;
  console.log(`${key} : ${Math.round(medianCents / 100)} € au milieu${range} (${sampleSize})`);
}
if (comparison.groups.length === 0) console.log("Pas assez d'annonces pour comparer.");
