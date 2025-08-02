import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

export const createEditarImagenModal = (embedName) => {
  const modal = new ModalBuilder()
    .setCustomId(`modal_editar_imagen_${embedName}`)
    .setTitle(`Editar Imágenes: ${embedName}`);

  const inputImagenPrincipal = new TextInputBuilder()
    .setCustomId('imagen_principal')
    .setLabel('Imagen Principal')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('URL de la imagen principal');

  const inputMiniatura = new TextInputBuilder()
    .setCustomId('miniatura')
    .setLabel('Miniatura')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('URL de la miniatura');

  modal.addComponents(
    new ActionRowBuilder().addComponents(inputImagenPrincipal),
    new ActionRowBuilder().addComponents(inputMiniatura)
  );

  return modal;
};

