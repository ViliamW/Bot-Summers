import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

export const createEditarBasicoModal = (embedName) => {
  const modal = new ModalBuilder()
    .setCustomId(`modal_editar_basico_${embedName}`)
    .setTitle(`Editar Básico: ${embedName}`);

  const inputTitulo = new TextInputBuilder()
    .setCustomId('titulo')
    .setLabel('Título')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ingresa el título');

  const inputDescripcion = new TextInputBuilder()
    .setCustomId('descripcion')
    .setLabel('Descripción')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Ingresa la descripción');

  const inputColor = new TextInputBuilder()
    .setCustomId('color')
    .setLabel('Color HEX')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('#FFFFFF');

  modal.addComponents(
    new ActionRowBuilder().addComponents(inputTitulo),
    new ActionRowBuilder().addComponents(inputDescripcion),
    new ActionRowBuilder().addComponents(inputColor)
  );

  return modal;
};
