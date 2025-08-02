import { createEditarBasicoModal } from '../../commands/utility/modals/editar_basico_modal.js';
import { createEditarAutorModal } from '../../commands/utility/modals/editar_autor_modal.js';
import { createEditarPieModal } from '../../commands/utility/modals/editar_pie_modal.js';
import { createEditarImagenModal } from '../../commands/utility/modals/editar_imagen_modal.js';
import Embed from '../../database/models/embed.js';
import { EmbedBuilder } from 'discord.js';

export async function handleEmbedInteraction(interaction) {
  try {
    // Interacción con botones: abrir modal según el botón pulsado
    if (interaction.isButton()) {
      const mensaje = interaction.message.content;
      const match = mensaje.match(/"(.+?)"/); // Extrae el nombre del embed entre comillas
      const embedName = match ? match[1] : null;

      if (!embedName) {
        await interaction.reply({ content: 'No se encontró el nombre del embed.', ephemeral: true });
        return;
      }

      switch (interaction.customId) {
        case 'editar_basico': {
          const modal = createEditarBasicoModal(embedName);
          await interaction.showModal(modal);
          break;
        }
        case 'editar_autor': {
          const modal = createEditarAutorModal(embedName);
          await interaction.showModal(modal);
          break;
        }
        case 'editar_pie': {
          const modal = createEditarPieModal(embedName);
          await interaction.showModal(modal);
          break;
        }
        case 'editar_imagen': {
          const modal = createEditarImagenModal(embedName);
          await interaction.showModal(modal);
          break;
        }
        default:
          await interaction.reply({ content: 'Acción desconocida.', ephemeral: true });
      }
      return;
    }

    // Interacción con modales: procesar la información enviada por el usuario
    if (interaction.isModalSubmit()) {
      let updateFields = {};
      let successMessage = '';
      let embedName = '';

      if (interaction.customId.startsWith('modal_editar_basico_')) {
        embedName = interaction.customId.replace('modal_editar_basico_', '');
        updateFields = {
          titulo: interaction.fields.getTextInputValue('titulo'),
          descripcion: interaction.fields.getTextInputValue('descripcion'),
          color: interaction.fields.getTextInputValue('color')
        };
        successMessage = 'Información básica actualizada.';
      } else if (interaction.customId.startsWith('modal_editar_autor_')) {
        embedName = interaction.customId.replace('modal_editar_autor_', '');
        updateFields = {
          autorTexto: interaction.fields.getTextInputValue('autor_texto'),
          autorImagen: interaction.fields.getTextInputValue('autor_imagen')
        };
        successMessage = 'Datos del autor actualizados.';
      } else if (interaction.customId.startsWith('modal_editar_pie_')) {
        embedName = interaction.customId.replace('modal_editar_pie_', '');
        updateFields = {
          footerText: interaction.fields.getTextInputValue('footer_text'),
          footerImage: interaction.fields.getTextInputValue('footer_image'),
          timestamp: interaction.fields.getTextInputValue('timestamp')
        };
        successMessage = 'Pie de página actualizado.';
      } else if (interaction.customId.startsWith('modal_editar_imagen_')) {
        embedName = interaction.customId.replace('modal_editar_imagen_', '');
        updateFields = {
          imagen: interaction.fields.getTextInputValue('imagen_principal'),
          miniatura: interaction.fields.getTextInputValue('miniatura')
        };
        successMessage = 'Imágenes actualizadas.';
      } else {
        await interaction.reply({ content: 'Modal no reconocido.', ephemeral: true });
        return;
      }

      // Actualización en la base de datos
      const updatedEmbedDoc = await Embed.findOneAndUpdate(
        { nombre: embedName },
        updateFields,
        { new: true }
      );

      if (!updatedEmbedDoc) {
        await interaction.reply({ content: 'No se encontró el embed en la base de datos.', ephemeral: true });
        return;
      }

      // Construcción del embed actualizado
      const updatedEmbed = new EmbedBuilder()
        .setTitle(updatedEmbedDoc.titulo)
        .setDescription(updatedEmbedDoc.descripcion)
        .setColor(updatedEmbedDoc.color);

      if (updatedEmbedDoc.imagen) {
        updatedEmbed.setImage(updatedEmbedDoc.imagen);
      }

      // Autor: se actualiza solo si hay datos
      if (updatedEmbedDoc.autorTexto || updatedEmbedDoc.autorImagen) {
        updatedEmbed.setAuthor({
          name: updatedEmbedDoc.autorTexto || '',
          iconURL: updatedEmbedDoc.autorImagen || undefined
        });
      }

      // Pie de página: se actualiza solo si hay datos
      if (updatedEmbedDoc.footerText || updatedEmbedDoc.footerImage) {
        updatedEmbed.setFooter({
          text: updatedEmbedDoc.footerText || '',
          iconURL: updatedEmbedDoc.footerImage || undefined
        });
      }

      // Timestamp: solo si tiene el valor "sí"
      if (updatedEmbedDoc.timestamp && updatedEmbedDoc.timestamp.toLowerCase() === 'sí') {
        updatedEmbed.setTimestamp();
      }

      // Edición del mensaje original con el messageId almacenado
      if (updatedEmbedDoc.messageId) {
        try {
          const channel = interaction.channel;
          const messageToUpdate = await channel.messages.fetch(updatedEmbedDoc.messageId);
          await messageToUpdate.edit({ embeds: [updatedEmbed] });
        } catch (err) {
          console.error('Error al actualizar el mensaje del embed:', err);
        }
      }

      // Respuesta final confirmando la actualización
      await interaction.reply({ content: successMessage, ephemeral: true });
    }
  } catch (error) {
    console.error('Error en handleEmbedInteraction:', error);
    if (!interaction.replied) {
      await interaction.reply({ content: 'Error procesando la interacción.', ephemeral: true });
    }
  }
}


