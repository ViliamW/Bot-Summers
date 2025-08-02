import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ChannelType,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import { monitorTicketInactivity } from './monitorTicketInactivity.js';

const categoriesIDs = {
  soporte: '1310585377844756570',
  reporte: '1310465001936654386',
  donacion: '1315529543162925076',
  whitelist: '1315528080495870022',
  economia:  '1372245352937422989',
  boosters:  '1372245317679972413',
  postulaciones: '1372245390098956434',
};

export async function createTicketChannel(interaction, client) {
  const selected = interaction.values[0];
  const modal = new ModalBuilder()
    .setCustomId(`ticketModal_${selected}`)
    .setTitle(`Abrir ticket - ${selected}`);

  const inputPregunta1 = new TextInputBuilder()
    .setCustomId('question1')
    .setLabel('Describe tu problema:')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true);

  const inputPregunta2 = new TextInputBuilder()
    .setCustomId('question2')
    .setLabel('Detalles adicionales (opcional):')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false);

  modal.addComponents(
    new ActionRowBuilder().addComponents(inputPregunta1),
    new ActionRowBuilder().addComponents(inputPregunta2)
  );

  await interaction.showModal(modal);

  // Manejo posterior al envío del modal
  const collector = interaction.channel?.createMessageComponentCollector({ time: 60000 });
  if (collector) collector.stop(); // precaución por si hay alguno abierto
}

// Lógica para cuando se envía el modal
export async function handleTicketModal(interaction, client) {
  const category = interaction.customId.split('_')[1];
  const question1Response = interaction.fields.getTextInputValue('question1');
  const question2Response = interaction.fields.getTextInputValue('question2');

  const channelName = category === 'reporte'
    ? `Reporte - ${interaction.user.tag}`
    : `${category.charAt(0).toUpperCase() + category.slice(1)} - ${interaction.user.tag}`;

  const ticketChannel = await interaction.guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: categoriesIDs[category],
    permissionOverwrites: [
      { id: interaction.guild.roles.everyone, deny: ['ViewChannel'] },
      { id: interaction.user.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
      { id: client.ticketConfig.get(interaction.guild.id)?.staffRole.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] }
    ]
  });

  const welcomeEmbed = new EmbedBuilder()
    .setTitle(`Ticket de ${category.charAt(0).toUpperCase() + category.slice(1)}`)
    .setDescription(`**Bienvenido ${interaction.user.username}!**\nPor favor, platícanos más sobre tu problema <a:tranquisunscreen:1371239011049541672>\nRecuerda ser amable y ten paciencia <:Exclamacin:1371241848529489991>`)
    .setColor(0x030737);

  const responsesEmbed = new EmbedBuilder()
    .setTitle('Información proporcionada por el usuario')
    .addFields(
      { name: 'Asunto', value: question1Response },
      { name: 'Detalles adicionales', value: question2Response || 'Ninguno' }
    )
    .setColor(0x030737);

  const closeButton = new ButtonBuilder()
    .setCustomId('closeTicket')
    .setLabel('Cerrar ticket')
    .setStyle(ButtonStyle.Danger);

  const transcriptButton = new ButtonBuilder()
    .setCustomId('transcriptTicket')
    .setLabel('Transcribir ticket')
    .setStyle(ButtonStyle.Primary);

    const claimButton = new ButtonBuilder()
  .setCustomId('staffClaimTicket')
  .setLabel('👤 Reclamar ticket')
  .setStyle(ButtonStyle.Secondary);


  const buttonRow = new ActionRowBuilder().addComponents(
    closeButton,
    transcriptButton,
    claimButton
  );

  await ticketChannel.send({ embeds: [welcomeEmbed, responsesEmbed], components: [buttonRow] });

  ticketChannel.setTopic(JSON.stringify({
    ownerId: interaction.user.id,
    category,
    staffTag: 'Desconocido'
  }));

  monitorTicketInactivity(ticketChannel, 30, client);

  await interaction.reply({ content: `✅ Ticket creado: ${ticketChannel}`, ephemeral: true });
}
