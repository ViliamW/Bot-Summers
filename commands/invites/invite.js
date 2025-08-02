import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import Invite from '../../database/models/invite.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Gestiona invitaciones y recompensas')
    .addSubcommand(sub => sub.setName('user')
      .setDescription('Consultar las invitaciones de un usuario')
      .addUserOption(opt => opt.setName('user').setDescription('Usuario objetivo').setRequired(true)))
    .addSubcommand(sub => sub.setName('add')
      .setDescription('Añadir invitaciones a un usuario (Owner)')
      .addUserOption(opt => opt.setName('user').setDescription('Usuario objetivo').setRequired(true))
      .addIntegerOption(opt => opt.setName('number').setDescription('Número de invitaciones').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove')
      .setDescription('Remover invitaciones a un usuario (Owner)')
      .addUserOption(opt => opt.setName('user').setDescription('Usuario objetivo').setRequired(true))
      .addIntegerOption(opt => opt.setName('number').setDescription('Número de invitaciones').setRequired(true)))
    .addSubcommand(sub => sub.setName('leaderboard')
      .setDescription('Mostrar top de invitaciones'))
    .addSubcommand(sub => sub.setName('reset')
      .setDescription('Resetear las invitaciones de un usuario (Owner)')
      .addUserOption(opt => opt.setName('user').setDescription('Usuario objetivo').setRequired(true))),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const targetUser = interaction.options.getUser('user');
    const number = interaction.options.getInteger('number');
    const guildId = interaction.guild.id;
    const isOwner = interaction.guild.ownerId === interaction.user.id;

    // Restricción para subcomandos solo de Owner
    if (!isOwner && ['add', 'remove', 'reset'].includes(subcommand)) {
      return ensureReply(interaction, { content: '❌ Solo el propietario del servidor puede usar este subcomando.', ephemeral: true });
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

    switch (subcommand) {
      case 'user': {
        const userInvites = await Invite.findOne({ userId: targetUser.id, guildId });
        const invitesCount = userInvites ? userInvites.invites : 0;
        return ensureReply(interaction, { content: `📨 ${targetUser.username} tiene **${invitesCount}** invitaciones.` });
      }

      case 'add': {
        const updated = await Invite.findOneAndUpdate(
          { userId: targetUser.id, guildId },
          { $inc: { invites: number } },
          { upsert: true, new: true }
        );
        return ensureReply(interaction, { content: `✅ Se añadieron ${number} invitaciones a ${targetUser.username}. Total: ${updated.invites}.` });
      }

      case 'remove': {
        const updated = await Invite.findOneAndUpdate(
          { userId: targetUser.id, guildId },
          { $inc: { invites: -number } },
          { upsert: true, new: true }
        );
        return ensureReply(interaction, { content: `🗑️ Se eliminaron ${number} invitaciones de ${targetUser.username}. Total: ${updated.invites}.` });
      }

      case 'leaderboard': {
        const topInviters = await Invite.find({ guildId }).sort({ invites: -1 }).limit(10);
        if (topInviters.length === 0) {
          await ensureReply(interaction, {content: '⚠️ No hay datos suficientes para el leaderboard.' });
        }

        const embed = new EmbedBuilder()
          .setTitle('🏆 Top Invitadores')
          .setColor('Gold')
          .setDescription(topInviters.map((invite, i) => `${i + 1}. <@${invite.userId}> — **${invite.invites} invites**`).join('\n'))
          .setFooter({ text: `Total: ${topInviters.length} usuarios` })
          .setTimestamp();

        return ensureReply(interaction, { embeds: [embed] });
      }

      case 'reset': {
        await Invite.findOneAndUpdate(
          { userId: targetUser.id, guildId },
          { invites: 0 },
          { new: true }
        );
        return ensureReply(interaction, {content: `♻️ Invitaciones de ${targetUser.username} han sido reseteadas.` });
      }
    }
  }
};
