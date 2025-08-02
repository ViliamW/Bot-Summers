import { Schema, model } from 'mongoose';

const officialGroupSchema = new Schema({
  groupName: { type: String, required: true },
  participants: [{ type: String, required: true }],
}, { timestamps: true });

export default model('OfficialGroup', officialGroupSchema);

