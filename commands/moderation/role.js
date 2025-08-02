import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';



export default {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Asigna o quita un rol a un usuario.')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('Usuario a modificar')
        .setRequired(true)
    )
    .addRoleOption(opt =>
      opt.setName('role')
        .setDescription('Rol que se asignará o quitará')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('action')
        .setDescription('Acción a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Agregar', value: 'add' },
          { name: 'Remover', value: 'remove' }
        )
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const role = interaction.options.getRole('role');
    const action = interaction.options.getString('action');
    const guildMember = await interaction.guild.members.fetch(user.id);

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para administrar roles.',
        ephemeral: true,
      });
    }

    try {
  // ⚠️ deferReply protegido con try/catch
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

    if (action === 'add') {
      if (guildMember.roles.cache.has(role.id)) {
        return ensureReply(interaction, {
          content: `🎭 **${user.tag}** ya tiene el rol **${role.name}**.`,
        });
      }

      await guildMember.roles.add(role);
      await ensureReply(interaction, {
        content: `✅ Se ha asignado el rol **${role.name}** a **${user.tag}**.`,
      });

    } else if (action === 'remove') {
      if (!guildMember.roles.cache.has(role.id)) {
        return ensureReply(interaction, {
          content: `🎭 **${user.tag}** no tiene el rol **${role.name}**.`,
        });
      }

      await guildMember.roles.remove(role);
      await ensureReply(interaction, {
        content: `🗑️ El rol **${role.name}** ha sido removido de **${user.tag}**.`,
      });
    }
  },
};

