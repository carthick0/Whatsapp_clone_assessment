import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { processIncomingPayload } from "./webhookProcessor.js";

dotenv.config();

async function processAllPayloads() {
  await connectDB();

  const payloadDir = path.join(process.cwd(), "payloads");
  const files = fs.readdirSync(payloadDir);
  let processedCount = 0;

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    try {
      const content = fs.readFileSync(path.join(payloadDir, file), "utf8");
      let payload = JSON.parse(content);

      
      if (payload.metaData && payload.metaData.entry) {
        payload = payload.metaData;
      }

      await processIncomingPayload(payload);
      console.log(`✅ Processed: ${file}`);
      processedCount++;
    } catch (err) {
      console.error(`❌ Error processing ${file}:`, err.message);
    }
  }

  console.log(`\n📌 Total JSON files processed: ${processedCount}`);
  await mongoose.connection.close();
  console.log("🚪 MongoDB connection closed");
}

processAllPayloads();
