// Cek nilai setting market di DB (READ-ONLY)
import { createRequire } from "node:module";
const require = createRequire("/home/z/my-project/package.json");
const { config } = require("dotenv");
config({ path: "/home/z/my-project/.env" });
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();
const rows = await db.setting.findMany({ where: { key: { in: ["market_section", "market_portfolio"] } } });
console.log(JSON.stringify(rows, null, 2));
await db.$disconnect();
