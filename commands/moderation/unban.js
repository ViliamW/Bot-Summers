import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Desbanear a un usuario del servidor.')
    .addStringOption(option =>
      option.setName('userid')
        .setDescription('ID del usuario a desbanear')
        .setRequired(true)
    ),

  async execute(interaction) {
    const userId = interaction.options.getString('userid');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para desbanear usuarios.',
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
      await interaction.guild.members.unban(userId);
      return ensureReply(interaction, {
        content: `✅ El usuario con ID **${userId}** ha sido desbaneado.`
      });
    } catch (error) {
      await ensureReply(interaction, {
        content: '⚠️ No se pudo desbanear al usuario. ¿Seguro que la ID es correcta y el usuario está baneado?'
      });
    }
  },
};

