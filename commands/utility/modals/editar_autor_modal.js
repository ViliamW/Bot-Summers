import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

export const createEditarAutorModal = (embedName) => {
  const modal = new ModalBuilder()
    .setCustomId(`modal_editar_autor_${embedName}`)
    .setTitle(`Editar Autor: ${embedName}`);

  const inputAutorTexto = new TextInputBuilder()
    .setCustomId('autor_texto')
    .setLabel('Texto del Autor')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ingresa el texto del autor');

  const inputAutorImagen = new TextInputBuilder()
    .setCustomId('autor_imagen')
    .setLabel('Imagen del Autor (Opcional)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('URL de la imagen');

  modal.addComponents(
    new ActionRowBuilder().addComponents(inputAutorTexto),
    new ActionRowBuilder().addComponents(inputAutorImagen)
  );

  return modal;
};
