import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import conversationsRoute from "./routes/conversations.js";
import webhookRoute from "./routes/webhook.js";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use("/api/chats", conversationsRoute);
app.use("/webhook", webhookRoute);

app.get("/", (_, res) => res.send("WhatsApp Clone Backend (ESM) running"));

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
});
