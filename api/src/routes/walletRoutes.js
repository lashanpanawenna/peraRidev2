/*
  Postman / curl examples:

  1) GET wallet (fetch balance + transactions)
     - Method: GET
     - URL: http://localhost:3000/wallet?userId=1
     - Headers: Accept: application/json

     curl:
     curl -X GET "http://localhost:3000/wallet?userId=1" -H "Accept: application/json"

     Postman:
     - Create new Request -> GET -> URL as above -> Send

  2) POST top-up (add funds)
     - Method: POST
     - URL: http://localhost:3000/wallet/topup
     - Headers:
         Content-Type: application/json
     - Body (raw JSON):
         { "amount": 500, "userId": 1 }

     curl:
     curl -X POST "http://localhost:3000/wallet/topup" \
       -H "Content-Type: application/json" \
       -d '{"amount":500,"userId":1}'

     Postman:
     - Create new Request -> POST -> URL as above
     - Body -> raw -> JSON -> paste the JSON -> Send
*/

const express = require("express");
const router = express.Router();
const { getWallet, topUp } = require("../controllers/walletController");

router.get("/", getWallet); // GET /wallet
router.post("/topup", express.json(), topUp); // POST /wallet/topup

module.exports = router;
