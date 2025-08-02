import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Bloquea un canal para evitar mensajes.')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Canal que deseas bloquear')
        .setRequired(false)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para bloquear canales.',
        ephemeral: true,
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
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: false,
      });
      return ensureReply(interaction, {content: `🔒 Canal **${channel.name}** bloqueado correctamente.` });
    } catch (error) {
      await ensureReply(interaction, { content: '❌ No se pudo bloquear el canal. Verifica permisos o que el canal exista.' });
    }
  },
};

