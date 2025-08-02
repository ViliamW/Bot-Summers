import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  suggestions: [{
    messageId: { type: String, required: true },
    content: { type: String, required: true },
    // Si tuvieras votos, podrías incluirlos aquí, pero has mencionado que hay que eliminar eso.
  }],
});

export default mongoose.model('Suggestion', suggestionSchema);
