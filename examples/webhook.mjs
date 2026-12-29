import { createServer } from "node:http";
import { FiloniteError, verifyWebhook } from "filonite";

const MAX_BODY_BYTES = 1_000_000;
const secret = process.env.FILONITE_WEBHOOK_SECRET ?? "";
if (secret === "") throw new Error("Remplis FILONITE_WEBHOOK_SECRET.");

const seen = new Set();

const server = createServer(async (request, response) => {
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        response.writeHead(413, { Connection: "close" }).end();
        return;
      }
      chunks.push(chunk);
    }
    const event = verifyWebhook(Buffer.concat(chunks), request.headers, secret);
    if (!seen.has(event.id)) {
      seen.add(event.id);
      if (event.type === "listing.matched") console.log(event.listing?.title, event.listing?.url);
      if (event.type === "webhook.test") console.log("Essai reçu.");
    }
    response.writeHead(200).end();
  } catch (error) {
    if (!(error instanceof FiloniteError)) console.error(error);
    response.writeHead(error instanceof FiloniteError ? 401 : 500).end();
  }
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => console.log(`À l'écoute sur le port ${port}.`));
