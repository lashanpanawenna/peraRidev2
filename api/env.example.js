const PORT = "define this in .env file";
// Example .env entries (copy to .env and update):
// DATABASE_URL="postgresql://postgres:password@localhost:5432/PeraRide?schema=public"
// PORT=3000
// API_URL="http://localhost:3000"   # helpful for mobile/Postman tests
// ACCESS_TOKEN_SECRET=replace_with_secure_secret
// REFRESH_TOKEN_SECRET=replace_with_secure_secret
// CLIENT_URL=http://localhost:3000
// APP_EMAIL=your-app-email@example.com
// APP_EMAIL_PASSWORD=your-app-email-password
// PERA_RIDE_SUPPORT_EMAIL=support@example.com
// NODE_ENV=development
DATABASE_URL =
  "postgresql://postgresql:kavindu@localhost:5432/PeraRide?schema=public";
const ACCESS_TOKEN_SECRET = "define this in .env file";
const REFRESH_TOKEN_SECRET = "define this in .env file";
const CLIENT_URL = "define this in .env file";
const APP_EMAIL =
  "define this in .env file => google email for email service and google login";
const APP_EMAIL_PASSWORD =
  "define this in .env file => google email app password";
PERA_RIDE_SUPPORT_EMAIL =
  "define this in .env file => support email for pera ride";
const NODE_ENV = "development or production";
