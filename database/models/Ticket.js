// database/models/Ticket.js
import { Schema, model } from 'mongoose';

const TicketSchema = new Schema({
  userId: { type: String, required: true },
  channelId: { type: String, required: true },
  guildId: { type: String, required: true },
  ticketNumber: { type: Number, required: true },
  description: { type: String, required: true },
  transcriptChannelId: { type: String, required: true },
  logsChannelId: { type: String, required: true },
  staffRoleId: { type: String, required: true },
}, { timestamps: true });

export default model('Ticket', TicketSchema);



