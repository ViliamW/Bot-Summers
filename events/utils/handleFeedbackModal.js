import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder
} from 'discord.js';

export async function handleFeedbackModal(interaction, client) {
  const cid = interaction.customId;
  const guildConfig = client.ticketConfig?.get(interaction.guild.id);

  if (!guildConfig || !guildConfig.evaluationChannel) {
    return await interaction.reply({ content: '❌ Canal de valoraciones no configurado.', ephemeral: true });
  }

  // 🎯 Mostrar modal obligatoriamente al presionar "Cerrar ticket"
  if (interaction.isButton() && cid.startsWith('valorarTicket_')) {
    const modal = new ModalBuilder()
      .setCustomId(`modalValoracion_${interaction.channel.id}`)
      .setTitle('📋 Valoración del ticket');

    const starsInput = new TextInputBuilder()
      .setCustomId('stars')
      .setLabel('¿Puntuación del 1 al 5?')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('Solo números del 1 al 5')
      .setRequired(true);

    const messageInput = new TextInputBuilder()
      .setCustomId('mensaje')
      .setLabel('¿Deseás dejar un mensaje al Staff?')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(starsInput),
      new ActionRowBuilder().addComponents(messageInput)
    );

    await interaction.showModal(modal);
    return;
  }

  // 📋 Manejo de la respuesta del modal y cierre automático
  if (interaction.isModalSubmit() && cid.startsWith('modalValoracion_')) {
    const starsRaw = interaction.fields.getTextInputValue('stars');
    const userMessage = interaction.fields.getTextInputValue('mensaje');
    const stars = parseInt(starsRaw);
    const channelId = cid.split('_')[1];

    if (isNaN(stars) || stars < 1 || stars > 5) {
      return await interaction.reply({ content: '❌ Solo se permiten puntuaciones entre 1 y 5.', ephemeral: true });
    }

    const ticketChannel = interaction.guild.channels.cache.get(channelId);
    if (!ticketChannel) {
      return await interaction.reply({ content: '❌ No se encontró el canal del ticket.', ephemeral: true });
    }

    const topicData = JSON.parse(ticketChannel.topic || '{}');
    const staffTag = topicData.staffTag || 'Desconocido';

    if (interaction.user.tag === staffTag) {
     return await interaction.reply({
    content: '⛔ No puedes valorar un ticket que tú mismo atendiste.',
    ephemeral: true
  });
}

    const embed = new EmbedBuilder()
      .setTitle('<:ohh:1347351018219765831> Valoración recibida')
      .addFields(
        { name: '<a:tranquisunscreen:1371239011049541672> Puntuación', value: `${stars} / 5`, inline: true },
        { name: '<:Exclamacin:1371241848529489991> Comentario', value: userMessage || 'Sin mensaje' },
        { name: '<:Exclamacin:1371241848529489991> Usuario', value: interaction.user.tag },
        { name: '<:Exclamacin:1371241848529489991> Atendido por', value: staffTag }
      )
      .setColor(stars >= 4 ? 0x000000 : 0x4A0000)
      .setTimestamp();

    try {
      const evalChannel = await interaction.guild.channels.fetch(guildConfig.evaluationChannel.id);
      await evalChannel.send({ embeds: [embed] });
    } catch (err) {
      console.error('❌ Error al enviar valoración:', err.message);
    }

    await interaction.reply({ content: '✅ Valoración enviada, gracias por valorar.', ephemeral: true });

    setTimeout(async () => {
      try {
        await ticketChannel.send('🔒 Ticket cerrando...');
        await ticketChannel.delete();
      } catch (err) {
        console.warn('❌ Error al cerrar canal tras valoración:', err.message);
      }
    }, 4000);

    return;
  }
}

