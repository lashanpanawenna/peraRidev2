const authRouter = require("./auth");
const userRouter = require("./user");
const stationRouter = require("./station");

const routes = {
  authRouter,
  userRouter,
  stationRouter,
};

module.exports = routes;
