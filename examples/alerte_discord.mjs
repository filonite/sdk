import { Filonite } from "filonite";

const url = process.env.DISCORD_WEBHOOK_URL ?? "";
if (url === "") throw new Error("Remplis DISCORD_WEBHOOK_URL.");

const filonite = new Filonite();

const { monitor } = await filonite.monitors.create({
  name: "Gravel dans le Rhône",
  criteria: {
    categories: ["velos"],
    words: [["gravel"]],
    priceMaxCents: 100000,
    departments: ["Rhône"],
  },
});

try {
  const { webhook } = await filonite.webhooks.create({ url, monitorIds: [monitor.id] });
  await filonite.webhooks.test(webhook.id);
} catch (error) {
  await filonite.monitors.delete(monitor.id);
  throw error;
}

console.log(`Radar ${monitor.id} créé. Un message d'essai arrive dans ton salon.`);
console.log("Pour arrêter, supprime le radar et l'adresse dans ton espace.");
