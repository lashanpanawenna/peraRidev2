// const express = require("express");
// const dotenv = require("dotenv");
// const cors = require("cors");
// const bodyParser = require("body-parser");
// const path = require("path");
// const cookieParser = require("cookie-parser");
// const serveRoutes = require("./routes");
// const corsOptions = require("./config/corsOptions");

// //! configurations
// const app = express();
// dotenv.config();
// const PORT = process.env.PORT || 5000;

// //! middlewares
// // CORS middleware
// app.use(cors(corsOptions));

// // middleware for parsing cookies
// app.use(cookieParser());

// // Parse URL-encoded bodies (HTML form data)
// app.use(bodyParser.urlencoded({ extended: true }));

// // middleware for json()
// app.use(express.json());

// // Serve static files from the "static" directory
// app.use(express.static(path.join(__dirname, "..", "static")));

// //! routes
// serveRoutes(app);

// //! app listening to port
// app.listen(PORT, () => {
//   console.log(`PERA RIDE server is running on port ${PORT}`);
// });

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const cookieParser = require("cookie-parser");
const { WebSocketServer } = require("ws"); // ✅ add ws
const http = require("http"); // ✅ needed for ws + express
const serveRoutes = require("./routes");
const corsOptions = require("./config/corsOptions");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "static")));

// routes
serveRoutes(app);

// serve static assets
app.use(express.static(path.join(__dirname, "..", "public")));

// fallback for unmatched routes (send static 404)
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "..", "public", "404.html"));
});

// ✅ Create HTTP server
const server = http.createServer(app);

// ✅ Create WebSocket server
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("ESP32 connected via WebSocket");

  ws.on("message", (message) => {
    console.log("Received from ESP32:", message.toString());

    // Example: store to DB via Prisma here
    // await prisma.deviceData.create({ data: { message: message.toString() } });

    // Send response back
    ws.send("Message received: " + message);
  });

  ws.on("close", () => {
    console.log("ESP32 disconnected");
  });
});

// start server
server.listen(PORT, () => {
  console.log(`PERA RIDE server is running on port ${PORT}`);
});
