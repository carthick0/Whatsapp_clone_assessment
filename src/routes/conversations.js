import express from "express";
import { getConversations, getMessages, sendMessage } from "../controllers/conversationsController.js";

const router = express.Router();

router.get("/", getConversations);
router.get("/:wa_id/messages", getMessages);
router.post("/:wa_id/messages", sendMessage);

export default router;
