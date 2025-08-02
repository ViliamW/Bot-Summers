import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

export const createEditarPieModal = (embedName) => {
  const modal = new ModalBuilder()
    .setCustomId(`modal_editar_pie_${embedName}`)
    .setTitle(`Editar Pie: ${embedName}`);

  const inputFooterText = new TextInputBuilder()
    .setCustomId('footer_text')
    .setLabel('Texto del Pie')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Ingresa el texto del pie');

  const inputFooterImage = new TextInputBuilder()
    .setCustomId('footer_image')
    .setLabel('Imagen del Pie (Opcional)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('URL de la imagen');

  const inputTimestamp = new TextInputBuilder()
    .setCustomId('timestamp')
    .setLabel('Timestamp (Sí/No)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Sí o No');

  modal.addComponents(
    new ActionRowBuilder().addComponents(inputFooterText),
    new ActionRowBuilder().addComponents(inputFooterImage),
    new ActionRowBuilder().addComponents(inputTimestamp)
  );

  return modal;
};
