import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Establece el modo lento para un canal.')
    .addIntegerOption(option =>
      option.setName('duration')
        .setDescription('Duración en segundos')
        .setRequired(true)
    ),

  async execute(interaction) {
    const duration = interaction.options.getInteger('duration');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para establecer el modo lento.',
        ephemeral: true
      });
    }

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

    try {
      await interaction.channel.setRateLimitPerUser(duration);
      return ensureReply(interaction, {
        content: `⏳ Modo lento activado en **${interaction.channel.name}** por ${duration} segundos.`,
      });
    } catch (error) {
      await ensureReply(interaction, {
        content: '❌ No se pudo establecer el modo lento. Verifica permisos o que el canal esté disponible.',
      });
    }
  },
};

