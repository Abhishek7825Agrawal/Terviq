import "server-only";
import "temporal-polyfill/full/global";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "@/prisma/contract.d.js";
import contractJson from "@/prisma/contract.json";

function createDatabase(connection: string) {
  return postgres({ contract: contractFromJson<Contract>(contractJson), url: connection });
}

let client: ReturnType<typeof createDatabase> | undefined;

export function getDatabase() {
  const connection = process.env.DATABASE_URL;
  if (!connection) throw new Error("DATABASE_NOT_CONFIGURED");
  client ??= createDatabase(connection);
  return client;
}
