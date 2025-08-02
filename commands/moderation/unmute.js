import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Quitar silencio a usuarios del canal de voz.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Usuario silenciado')
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.MuteMembers)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permisos para quitar el silencio.',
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
          content: '⚠️ El usuario no está conectado a un canal de voz.',
        });
      }

      await member.voice.setMute(false, `Silencio removido por ${interaction.user.tag} con comando /unmute`);
      return ensureReply(interaction, {
        content: `🔊 Se ha quitado el silencio a **${user.tag}** en el canal de voz.`,
      });

    } catch (error) {
      await ensureReply(interaction, {
        content: '❌ No se pudo quitar el silencio. Verifica permisos o conexión del usuario.',
      });
    }
  },
};

