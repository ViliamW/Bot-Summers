import mongoose from 'mongoose';

const autoresponderSchema = new mongoose.Schema({
  trigger: { type: String, required: true, unique: true },
  response: { type: String, required: true },
  match: {
    type: String,
    enum: ['exact', 'includes'],
    default: 'exact'
  }
});

export default mongoose.model('Autoresponder', autoresponderSchema);
