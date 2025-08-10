import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  wa_id: { type: String, required: true }, 
  name: String,
  number: String,
  message_id: { type: String, unique: true, sparse: true },
  text: String,
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ["sent", "delivered", "read"], default: "sent" },
  direction: { type: String, enum: ["inbound", "outbound"] },
  raw: Object,
  chat_wa_id: { type: String, required: true },
});


messageSchema.pre("save", function (next) {
  this.wa_id = this.chat_wa_id;
  next();
});

export default mongoose.model("Message", messageSchema);
