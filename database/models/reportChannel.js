import { Schema, model } from 'mongoose';

const reportChannelSchema = new Schema({
  guildId: { type: String, required: true }, // ID del servidor
  channelId: { type: String, required: true }, // ID del canal de denuncias
}, { timestamps: true });

export default model('ReportChannel', reportChannelSchema);
