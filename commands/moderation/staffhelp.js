import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('staffhelp')
    .setDescription('📘 Publica el panel técnico del Staff (versión volátil)'),  

  async execute(interaction) {
    const staffRole = 'Staff';

    if (!interaction.member.roles.cache.some(role => role.name === staffRole)) {
      return await interaction.reply({
         content: '❌ Solo para miembros del Staff.',
         ephemeral: true
      });

    }

    const embed = new EmbedBuilder()
      .setTitle('📘 Bienvenido al Panel Administrativo del Staff')
      .setColor(0x5865f2)
      .setDescription(
        'Este espacio está diseñado para facilitar el acceso a herramientas clave del staff.\n\n' +
        'Moderación, funcionalidad y eventos gestionados en un solo lugar. Gracias por tu trabajo técnico.'
      )
      .setFooter({ text: 'Imperial Studios | Panel del Staff' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('mod_staffhelp').setLabel('🛡️ Moderación').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('event_staffhelp').setLabel('🌟 Eventos').setStyle(ButtonStyle.Success)
    );

    return await interaction.reply({
      embeds: [embed],
      components: [row],
    });
  }
};

