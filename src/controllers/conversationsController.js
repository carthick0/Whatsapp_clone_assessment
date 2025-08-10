import Message from "../models/message.js";
const BUSINESS_NUMBER = "918329446654";

export async function getConversations(req, res) {
  try {
    const conversations = await Message.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: "$chat_wa_id",
          lastMessageText: { $first: "$text" },
          lastMessageTime: { $first: "$timestamp" },
          lastMessageStatus: { $first: "$status" },
          lastMessageDirection: { $first: "$direction" },
          name: {
            $first: {
              $cond: [{ $eq: ["$direction", "inbound"] }, "$name", null]
            }
          },
          number: {
            $first: {
              $cond: [{ $eq: ["$direction", "inbound"] }, "$number", null]
            }
          }
        }
      },
      {
        $lookup: {
          from: "messages",
          let: { chatWaId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$chat_wa_id", "$$chatWaId"] }, direction: "inbound" } },
            { $sort: { timestamp: -1 } },
            { $limit: 1 }
          ],
          as: "inboundInfo"
        }
      },
      {
        $addFields: {
          name: { $ifNull: ["$name", { $arrayElemAt: ["$inboundInfo.name", 0] }] },
          number: { $ifNull: ["$number", { $arrayElemAt: ["$inboundInfo.number", 0] }] }
        }
      },
      {
        $project: {
          chat_wa_id: "$_id",
          name: 1,
          number: 1,
          lastMessageText: 1,
          lastMessageTime: 1,
          lastMessageStatus: 1,
          lastMessageDirection: 1,
          _id: 0
        }
      },
      { $sort: { lastMessageTime: -1 } }
    ]);
    res.json(conversations);
  } catch (err) {
    console.error("getConversations error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function getMessages(req, res) {
  try {
    const { wa_id } = req.params; 
    const messages = await Message.find({ chat_wa_id: wa_id }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function sendMessage(req, res) {
  try {
    const { wa_id } = req.params; 
    const { text } = req.body;
    const message = new Message({
      wa_id: BUSINESS_NUMBER,
      chat_wa_id: wa_id,
      name: "You",
      number: BUSINESS_NUMBER,
      message_id: `local-${Date.now()}`,
      text,
      timestamp: new Date(),
      status: "sent",
      direction: "outbound",
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ error: "Server error" });
  }
}
