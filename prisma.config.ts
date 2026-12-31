import dotenv from "dotenv";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

dotenv.config({ path: ".env.local" });
dotenv.config();

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: { connection: process.env.DIRECT_URL ?? "" },
  }),
});
