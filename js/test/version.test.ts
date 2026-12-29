import { expect, it } from "bun:test";
import manifest from "../package.json";
import { VERSION } from "../src/version";

it("annonce la version du paquet", () => expect(VERSION).toBe(manifest.version));
