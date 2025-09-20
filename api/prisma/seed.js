// Add dotenv load so process.env.DATABASE_URL is available before PrismaClient is created
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // delete existing for idempotent seed (optional)
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      email: "demo@example.com",
      balance: 2500.0,
      transactions: {
        create: [
          { type: "Top-Up", amount: 150.0, date: new Date("2025-07-25") },
          {
            type: "Tour Payment",
            amount: 50.0,
            departure: "FOE",
            arrival: "Senate",
            date: new Date("2025-07-24"),
          },
        ],
      },
    },
    include: { transactions: true },
  });

  console.log("Seed finished. User id:", user.id);

  // Print quick local testing examples (assumes server runs on PORT)
  const port = process.env.PORT || "3000";
  const host = `http://localhost:${port}`;
  console.log("");
  console.log("Quick API test examples (use in Postman or curl):");
  console.log(`GET ${host}/wallet?userId=${user.id}`);
  console.log(
    `curl -X GET "${host}/wallet?userId=${user.id}" -H "Accept: application/json"`
  );
  console.log("");
  console.log(`POST ${host}/wallet/topup`);
  console.log(
    `curl -X POST "${host}/wallet/topup" -H "Content-Type: application/json" -d '{"amount":500,"userId":${user.id}}'`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
