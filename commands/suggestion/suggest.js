import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import Suggestion from '../../database/models/suggestion.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Envía una sugerencia al canal designado')
    .addStringOption(opt =>
      opt.setName('suggestion')
        .setDescription('Tu sugerencia')
        .setRequired(true)
    ),

  async execute(interaction) {
    const suggestionText = interaction.options.getString('suggestion');

    try {
  // ⚠️ Reparado: deferReply protegido
  if (!interaction.replied && !interaction.deferred) {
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
  console.error('❌ Error en deferReply:', error);
  return;
}

    const suggestionData = await Suggestion.findOne({ guildId: interaction.guild.id });

    if (!suggestionData) {
      return ensureReply(interaction, '⚠️ El canal de sugerencias no está configurado. Usa `/suggestion setup` primero.');
    }

    try {
      const channel = await interaction.guild.channels.fetch(suggestionData.channelId);
      const embed = new EmbedBuilder()
        .setTitle('💡 Nueva sugerencia')
        .setDescription(suggestionText)
        .setFooter({ text: `ID de la sugerencia: ${Date.now()}` });

      const message = await channel.send({ embeds: [embed] });

      suggestionData.suggestions.push({
        messageId: message.id,
        content: suggestionText
      });
      await suggestionData.save();

      return ensureReply(interaction, '✅ Tu sugerencia ha sido enviada correctamente.');
    } catch (error) {
      console.error('[SUGGEST COMMAND] Error:', error);
      await ensureReply(interaction, '❌ Hubo un problema al enviar tu sugerencia.');
    }
  }
};

