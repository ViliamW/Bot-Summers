import { Schema, model } from 'mongoose';

const groupNetworkSchema = new Schema({
  groupName: { type: String, required: true },
  participants: [{ type: String, required: true }], // IDs de los participantes
}, { timestamps: true });

export default model('GroupNetwork', groupNetworkSchema);
