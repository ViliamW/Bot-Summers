import mongoose from 'mongoose';

const embedSchema = new mongoose.Schema({
  nombre: { type: String, unique: true, required: true },
  titulo: { type: String, default: '' },
  descripcion: { type: String, default: '' },
  color: { type: String, default: '#0099ff' },
  imagen: { type: String, default: '' },
  miniatura: { type: String, default: '' },
  autorTexto: { type: String, default: '' },
  autorImagen: { type: String, default: '' },
  footerText: { type: String, default: '' },
  footerImage: { type: String, default: '' },
  timestamp: { type: String, default: '' },
  messageId: { type: String, default: '' }
});

export default mongoose.model('Embed', embedSchema);




