import Message from "./models/message.js";

const BUSINESS_NUMBER = "918329446654";


function toDateFromPossiblySeconds(ts) {
  if (!ts) return new Date();
  const s = ts.toString();
  if (s.length >= 13) return new Date(Number(ts)); 
  if (s.length === 10) return new Date(Number(ts) * 1000); 
  return new Date(Number(ts));
}


function normalizeStatus(status) {
  if (!status) return "sent";
  const s = status.toLowerCase();
  if (s.includes("read") || s.includes("seen")) return "read";
  if (s.includes("deliver")) return "delivered";
  if (s.includes("sent")) return "sent";
  return "sent";
}


function extractChatWaId(msg, contacts) {
  if (msg.from && msg.from !== BUSINESS_NUMBER) {
    return msg.from; 
  }
  if (contacts && contacts.length > 0) {
    return contacts[0].wa_id; 
  }
  return undefined;
}


async function insertMessageFromObj(msg, contacts = []) {
  const messageId =
    msg.id || msg.message_id || msg.msg_id || (msg.message && msg.message.id);
  if (!messageId) {
    console.warn("⚠️ Skipping message without id");
    return;
  }

  
  const exists = await Message.findOne({ message_id: messageId }).lean();
  if (exists) return;

  const sender_wa_id = msg.from || msg.sender || "unknown";
  const direction = sender_wa_id === BUSINESS_NUMBER ? "outbound" : "inbound";

  
  const chat_wa_id = extractChatWaId(msg, contacts) || sender_wa_id;

  
  const wa_id = chat_wa_id;

  
  let name;
  if (direction === "outbound") {
    name = "You";
  } else {
    const contact = contacts.find(c => c.wa_id === wa_id);
    name = contact?.profile?.name || msg.name || "Unknown";
  }

  const number = wa_id;
  const text =
    msg.text?.body ||
    (msg.message && (msg.message.text || msg.message.body)) ||
    msg.body ||
    msg.text_body ||
    "";

  const timestamp = toDateFromPossiblySeconds(
    msg.timestamp || msg.ts || msg.t || msg.time
  );

  const doc = new Message({
    wa_id,               
    chat_wa_id,          
    name,
    number,
    message_id: messageId,
    text,
    timestamp,
    status: "sent",
    direction,
    raw: msg
  });

  try {
    await doc.save();
    console.log(`💾 Saved [${direction}] message: ${messageId} wa_id: ${wa_id} chat_wa_id: ${chat_wa_id}`);
  } catch (err) {
    if (err.code !== 11000) console.error("❌ Error saving message:", err);
  }
}


export async function processIncomingPayload(payload = {}) {
  if (payload.metaData && payload.metaData.entry) {
    payload = payload.metaData;
  }

  if (payload.entry && Array.isArray(payload.entry)) {
    for (const entry of payload.entry) {
      if (!entry.changes) continue;
      for (const change of entry.changes) {
        const value = change.value || change;

        // Messages
        if (value.messages && Array.isArray(value.messages)) {
          const contacts = value.contacts || [];
          for (const m of value.messages) {
            await insertMessageFromObj(m, contacts);
          }
        }

        // Statuses
        if (value.statuses && Array.isArray(value.statuses)) {
          for (const st of value.statuses) {
            const messageId =
              st.id || st.message_id || st.meta_msg_id || st.msg_id;
            if (!messageId) continue;
            const statusVal = normalizeStatus(st.status || st.state);
            await Message.findOneAndUpdate({ message_id: messageId }, { status: statusVal });
            console.log(`📌 Updated status: ${messageId} → ${statusVal}`);
          }
        }
      }
    }
  }

  if (payload.messages && Array.isArray(payload.messages)) {
    await insertMessageFromObj(payload.messages[0], payload.contacts || []);
  }

  const statuses = payload.statuses || payload.status_updates;
  if (statuses && Array.isArray(statuses)) {
    for (const st of statuses) {
      const messageId =
        st.id || st.message_id || st.meta_msg_id || st.msg_id;
      if (!messageId) continue;
      const statusVal = normalizeStatus(st.status || st.state);
      await Message.findOneAndUpdate({ message_id: messageId }, { status: statusVal });
      console.log(`📌 Updated status: ${messageId} → ${statusVal}`);
    }
  }

  return true;
}
