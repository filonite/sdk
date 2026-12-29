import { Filonite } from "filonite";

const filonite = new Filonite();

const { listings } = await filonite.listings.search({
  categories: ["velos"],
  q: "gravel",
  priceMaxCents: 50000,
  limit: 5,
});

for (const { title, priceCents, url } of listings) {
  console.log(`${priceCents / 100} €  ${title}  ${url}`);
}
