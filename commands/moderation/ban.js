import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banear a un usuario del servidor.')
    .addUserOption(opt =>
      opt.setName('user').setDescription('Usuario a banear').setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return ensureReply(interaction, { content: '❌ No tienes permiso para usar este comando.', ephemeral: true });
    }

    await ensureReply(interaction, { ephemeral: true });

    try {
      const member = await interaction.guild.members.fetch(user.id);
      if (!member) {
        return ensureReply(interaction, { content: '⚠️ Ese usuario no está en este servidor.' });
      }

      await member.ban({ reason: `Baneado por ${interaction.user.tag} mediante comando /ban.` });
      return ensureReply(interaction, { content: `🚫 Usuario **${user.tag}** baneado del servidor.` });
    } catch (err) {
      await ensureReply(interaction, { content: '❌ No se pudo completar el baneo. Verifica si el usuario ya salió o si tienes permisos suficientes.' });
    }
  },
};

