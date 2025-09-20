const otpSendEmailTypes = {
  email: "email",
  password: "password",
};

const mongoDbErrorCodes = {
  duplicateKey: 11000,
};

const ModelNames = {
  User: "User",
  Station: "Station",
  Pricing: "Pricing",
  Bike: "Bike",
};

const SubscriptionTypes = {
  threeMonths: "threeMonths",
  sixMonths: "sixMonths",
  oneYear: "oneYear",
};

const Durations = {
  threeMonths: 90 * 24 * 60 * 60 * 1000, // 90 days
  sixMonths: 180 * 24 * 60 * 60 * 1000, // 180 days
  oneYear: 365 * 24 * 60 * 60 * 1000, // 365 days
};

module.exports = {
  otpSendEmailTypes,
  mongoDbErrorCodes,
  ModelNames,
  SubscriptionTypes,
  Durations,
};
