// database/models/ServerConfig.js
import { Schema, model } from 'mongoose';

const ServerConfigSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  nextTicketNumber: { type: Number, required: true, default: 1 },
}, { timestamps: true });

 export default model('ServerConfig', ServerConfigSchema);

