import mongoose from 'mongoose';

const whitelistSchema = new mongoose.Schema({
    guildId: { type: String, required: true }, // ID del servidor
    whitelist: { type: [String], default: [] }, // Almacena IDs de usuarios/roles
});

export default mongoose.model('WhitelistNetwork', whitelistSchema);
