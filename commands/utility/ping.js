import { SlashCommandBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('🏓 Muestra la latencia del bot'),

  async execute(interaction) {
    try {
      if (!interaction.deferred && !interaction.replied) {
        try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
      }
    } catch (error) {
      console.error('❌ Falló deferReply en ping:', error);
      return;
    }

    const latency = Date.now() - interaction.createdTimestamp;
    const apiPing = interaction.client.ws.ping;

    return ensureReply(interaction, {
      content: `🏓 Pong! Latencia: **${latency}ms** | API: **${apiPing}ms**`,
    }, 'ping');
  }
};

