import mongoose from 'mongoose';

const warningSchema = new mongoose.Schema({
  userId: { type: String, required: true },  // ID del usuario al que corresponde la advertencia
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

export default mongoose.model('Warning', warningSchema);
