import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsar a un usuario del servidor.')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('Usuario a expulsar')
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.KickMembers)) {
      return ensureReply(interaction, { content: '❌ No tienes permiso para expulsar miembros.', ephemeral: true });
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
      if (!member) {
        return ensureReply(interaction, { content: '⚠️ El usuario no está en este servidor.' });
      }

      await member.kick(`Expulsado por ${interaction.user.tag} mediante comando /kick.`);
      return interaction.editReply({ content: `🔨 Usuario **${user.tag}** ha sido expulsado del servidor.` });
    } catch (error) {
      await ensureReply(interaction, { content: '❌ No se pudo expulsar al usuario. Verifica si ya salió del servidor o si tienes permisos suficientes.' });
    }
  },
};

