import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Pone a un usuario en tiempo de espera durante el tiempo especificado.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Usuario a congelar')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('duration')
        .setDescription('Duración en segundos')
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const duration = interaction.options.getInteger('duration') * 1000;

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para aplicar tiempo de espera.',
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

      if (!member) {
        return ensureReply(interaction, { content: '⚠️ El usuario no está en el servidor.' });
      }

      await member.timeout(duration, `Tiempo detenido por ${interaction.user.tag} con comando /timeout`);
      return ensureReply(interaction, {
        content: `⏲️ Se ha aplicado tiempo de espera a **${user.tag}** por ${duration / 1000} segundos.`,
      });

    } catch (error) {
      await ensureReply(interaction, {
        content: '❌ No se pudo aplicar el timeout. Verifica permisos o que el usuario sea moderable.',
      });
    }
  },
};
