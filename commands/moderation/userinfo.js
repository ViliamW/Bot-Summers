import { SlashCommandBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Muestra la información de un usuario.')
    .addUserOption(option => option.setName('user').setDescription('User to get info about').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;

    const member = await interaction.guild.members.fetch(user.id);
    const userInfo = `**User:** ${user.tag}\n**Se unio al server:** ${member.joinedAt.toDateString()}\n**Roles:** ${member.roles.cache.map(role => role.name).join(', ') || 'None'}`;
    return ensureReply(interaction, { content: userInfo, flags: 64 });
  }
};
