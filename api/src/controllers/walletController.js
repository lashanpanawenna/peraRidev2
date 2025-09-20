/*
  Response examples:

  GET /wallet?userId=1
  200 OK
  {
    "balance": 2500.0,
    "transactions": [
      { "id": 1, "type": "Top-Up", "amount": 150.0, "date": "2025-07-25", "departure": null, "arrival": null },
      { "id": 2, "type": "Tour Payment", "amount": 50.0, "date": "2025-07-24", "departure": "FOE", "arrival": "Senate" }
    ]
  }

  POST /wallet/topup
  Request body: { "amount": 500, "userId": 1 }
  200 OK
  {
    "balance": 3000.0,
    "transactions": [ ...updated list... ]
  }
*/

const prisma = require("../prismaClient");

async function getWallet(req, res) {
  try {
    const userId = parseInt(req.query.userId || "1", 10); // adapt to your auth
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        transactions: {
          orderBy: { date: "desc" },
        },
      },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    const response = {
      balance: user.balance,
      transactions: user.transactions.map((t) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        date: t.date.toISOString().split("T")[0],
        departure: t.departure,
        arrival: t.arrival,
      })),
    };

    return res.json(response);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

async function topUp(req, res) {
  try {
    const userId = parseInt(req.body.userId || req.query.userId || "1", 10); // adapt to auth
    const amount = parseFloat(req.body.amount);

    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        balance: { increment: amount },
        transactions: {
          create: {
            type: "Top-Up",
            amount,
            date: new Date(),
          },
        },
      },
      include: { transactions: { orderBy: { date: "desc" } } },
    });

    return res.json({
      balance: user.balance,
      transactions: user.transactions.map((t) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        date: t.date.toISOString().split("T")[0],
        departure: t.departure,
        arrival: t.arrival,
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

module.exports = {
  getWallet,
  topUp,
};
