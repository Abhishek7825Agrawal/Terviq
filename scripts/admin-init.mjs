import dotenv from "dotenv";
import argon2 from "argon2";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { z } from "zod";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

dotenv.config({ path: ".env.local" });
dotenv.config();

const sessionInput = createInterface({ input: stdin, output: stdout });
const emailSchema = z.email().max(254);
const passwordOptions = {
  type: argon2.argon2id,
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
  hashLength: 32,
};

function readHidden(prompt) {
  if (!stdin.isTTY || !stdout.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password can be hidden.");
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const finish = (error) => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") return finish(new Error("Cancelled."));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u0008" || character === "\u007f") {
          value = value.slice(0, -1);
        } else if (character >= " " && character !== "\u007f") {
          value += character;
        }
      }
    };

    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function main() {
  if (!stdin.isTTY || !stdout.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password can be hidden.");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  const enteredEmail = (await sessionInput.question("Admin email: ")).trim();
  sessionInput.close();
  const email = enteredEmail.toLowerCase();
  if (!emailSchema.safeParse(email).success) throw new Error("Enter a valid email address.");

  const database = postgres({ contract: contractFromJson(contractJson), url: process.env.DATABASE_URL });
  try {
    const existing = await database.orm.public.AdminUser.where({ email }).select("id").first();
    if (existing) throw new Error("An admin account already exists for that normalized email. No changes were made.");

    const password = await readHidden("Admin password (hidden): ");
    const confirmation = await readHidden("Confirm password (hidden): ");
    if (password !== confirmation) throw new Error("The passwords did not match.");
    if (password.length < 14 || new TextEncoder().encode(password).byteLength > 1_024) {
      throw new Error("Use a password of at least 14 characters and no more than 1024 UTF-8 bytes.");
    }

    const passwordHash = await argon2.hash(password, passwordOptions);
    await database.orm.public.AdminUser.create({ email, passwordHash, isActive: true });
    process.stdout.write("Admin account initialized.\n");
  } finally {
    await database.close();
  }
}

try {
  await main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : "Admin initialization failed."}\n`);
  process.exitCode = 1;
} finally {
  sessionInput.close();
}
