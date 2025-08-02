import { SlashCommandBuilder, EmbedBuilder, Colors } from 'discord.js';
import Suggestion from '../../database/models/suggestion.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('suggestion')
    .setDescription('Comandos de sugerencia')
    .addSubcommand(sub =>
      sub.setName('setup')
        .setDescription('Configurar el canal de sugerencias')
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Canal donde se envían sugerencias')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('accept')
        .setDescription('Aceptar sugerencia')
        .addStringOption(opt =>
          opt.setName('message_id')
            .setDescription('ID del mensaje de sugerencia')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('decline')
        .setDescription('Rechazar sugerencia')
        .addStringOption(opt =>
          opt.setName('message_id')
            .setDescription('ID del mensaje de sugerencia')
            .setRequired(true)
        )
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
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

    if (subcommand === 'setup') {
      const channel = interaction.options.getChannel('channel');
      let config = await Suggestion.findOne({ guildId });

      if (!config) {
        config = new Suggestion({ guildId, channelId: channel.id });
        await config.save();
        return ensureReply(interaction, { content: `✅ Canal de sugerencias configurado en ${channel}.` });
      }

      config.channelId = channel.id;
      await config.save();
      return ensureReply(interaction, { content: `🔄 Canal de sugerencias actualizado a ${channel}.` });
    }

    // Aceptar o rechazar sugerencias
    const messageId = interaction.options.getString('message_id');
    const config = await Suggestion.findOne({ guildId });
    if (!config) {
      return ensureReply(interaction, { content: '⚠️ No hay configuración de sugerencias.' });
    }

    const suggestion = config.suggestions.find(s => s.messageId === messageId);
    if (!suggestion) {
      return ensureReply(interaction, { content: '⚠️ Sugerencia no encontrada.' });
    }

    suggestion.accepted = subcommand === 'accept';
    suggestion.declined = subcommand === 'decline';
    await config.save();

    try {
      const channel = await interaction.guild.channels.fetch(config.channelId);
      const message = await channel.messages.fetch(messageId);
      const updatedEmbed = new EmbedBuilder(message.embeds[0])
        .setColor(subcommand === 'accept' ? Colors.Green : Colors.Red);

      await message.edit({ embeds: [updatedEmbed] });
    } catch (error) {
      console.error('[SUGGESTION CMD] Error editando el mensaje:', error);
      await ensureReply(interaction, { content: '❌ Error al actualizar la sugerencia visualmente.' });
    }

    return ensureReply(interaction, { content: `✅ Sugerencia ${subcommand === 'accept' ? 'aceptada' : 'rechazada'}.` });
  },
};
