import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mutear a un usuario del canal de voz.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Usuario para silenciar')
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.MuteMembers)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para silenciar usuarios.',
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
      const member = await interaction.guild.members.fetch(user.id);

      if (!member || !member.voice.channel) {
        return ensureReply(interaction, {
          content: '⚠️ Ese usuario no está conectado a un canal de voz.',
        });
      }

      await member.voice.setMute(true, `Silenciado por ${interaction.user.tag} mediante comando /mute`);
      return ensureReply(interaction, {
        content: `🔇 Se ha silenciado a **${user.tag}** en el canal de voz.`,
      });

    } catch (error) {
      await ensureReply(interaction, {
        content: '❌ No se pudo silenciar al usuario. Verifica permisos o conexión.',
      });
    }
  },
};

