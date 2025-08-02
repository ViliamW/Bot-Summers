import { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } from 'discord.js';
import WhitelistNetwork from '../../database/models/whitelist.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('whitelistnetwork')
    .setDescription('Gestionar la whitelist de usuarios y roles')
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Agregar un usuario o rol')
        .addMentionableOption(opt =>
          opt.setName('target')
            .setDescription('Usuario o rol a agregar')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Eliminar un usuario o rol')
        .addMentionableOption(opt =>
          opt.setName('target')
            .setDescription('Usuario o rol a eliminar')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('Ver la lista actual')
    ),

  async execute(interaction) {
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
      const guildId = interaction.guild.id;
      const subcommand = interaction.options.getSubcommand();
      let whitelistSettings = await WhitelistNetwork.findOne({ guildId });

      if (!whitelistSettings) {
        whitelistSettings = new WhitelistNetwork({ guildId, whitelist: [] });
        await whitelistSettings.save();
      }

      if (subcommand === 'add') {
        const target = interaction.options.getMentionable('target');
        const targetId = target.id;

        if (whitelistSettings.whitelist.includes(targetId)) {
          return ensureReply(interaction, { content: `⚠️ <@${targetId}> ya está en la whitelist.` });
        }

        whitelistSettings.whitelist.push(targetId);
        await whitelistSettings.save();
        return ensureReply(interaction, { content: `✅ <@${targetId}> ha sido agregado a la whitelist.` });
      }

      if (subcommand === 'remove') {
        const target = interaction.options.getMentionable('target');
        const targetId = target.id;

        if (!whitelistSettings.whitelist.includes(targetId)) {
          return ensureReply(interaction, { content: `⚠️ <@${targetId}> no está en la whitelist.` });
        }

        whitelistSettings.whitelist = whitelistSettings.whitelist.filter(id => id !== targetId);
        await whitelistSettings.save();
        return interaction.editReply({ content: `✅ <@${targetId}> ha sido eliminado de la whitelist.` });
      }

      if (subcommand === 'list') {
        const updated = await WhitelistNetwork.findOne({ guildId });
        if (!updated || !updated.whitelist.length) {
          return ensureReply(interaction, { content: '⚪ La whitelist está vacía.' });
        }

        const whitelistEntries = await Promise.all(
          updated.whitelist.map(async id => {
            const user = await interaction.client.users.fetch(id).catch(() => null);
            if (user) return `👤 ${user.username} (${user.id})`;
            const role = await interaction.guild.roles.fetch(id).catch(() => null);
            if (role) return `📜 ${role.name} (${role.id})`;
            return `❓ ID desconocido: ${id}`;
          })
        );

        const embed = new EmbedBuilder()
          .setTitle('📃 Whitelist Network')
          .setDescription(whitelistEntries.join('\n'))
          .setColor('#00FF00')
          .setTimestamp();

        return ensureReply(interaction, { embeds: [embed] });
      }

      return ensureReply(interaction, { content: '❌ Subcomando desconocido.' });

    } catch (error) {
      console.error('[WHITELISTNETWORK] Error:', error);
      await ensureReply(interaction, { content: '❌ Ocurrió un error inesperado.' });
    }
  },
};

