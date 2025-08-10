import express from "express";
import { processIncomingPayload } from "../webhookProcessor.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    await processIncomingPayload(req.body);
    res.sendStatus(200);
  } catch (err) {
    console.error("❌ Webhook error", err);
    res.sendStatus(500);
  }
});

export default router;
