import { SlashCommandBuilder } from 'discord.js';
import GroupNetwork from '../../database/models/groupNetwork.js';
import PendingGroup from '../../database/models/pendingGroup.js';

// Helper para responder de forma segura
async function safeReply(interaction, response) {
  if (!interaction.deferred && !interaction.replied) {
    return // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, response);
  }
  return interaction.editReply(response);
}

export default {
  data: new SlashCommandBuilder()
    .setName('deletegroup')
    .setDescription('Elimina tu grupo.')
    .addStringOption(option =>
      option.setName('groupid')
        .setDescription('ID del grupo que deseas eliminar.')
        .setRequired(true)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
  return safeReply(interaction, {
    content: '⚠️ Los comandos del grupo están actualmente desactivados.'
  });
}

      // Difiriendo la respuesta para ganar tiempo (resp. privada)
      if (!interaction.deferred && !interaction.replied) {
        try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ flags: 64 });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
} // MessageFlags.Ephemeral equivale a 64
      }

      const groupId = interaction.options.getString('groupid');

      // Verificar si el grupo está en estado pendiente
      const pendingGroup = await PendingGroup.findById(groupId);
      if (pendingGroup) {
        return safeReply(interaction, { content: '❌ No puedes editar tu grupo porque ya ha empezado el proceso de aprobación.' });
      }

      // Eliminar grupo de "Grupos Network"
      const group = await GroupNetwork.findByIdAndDelete(groupId);
      if (!group) {
        return safeReply(interaction, { content: '❌ Grupo no encontrado.' });
      }

      return safeReply(interaction, { content: `✅ El grupo "${group.groupName}" ha sido eliminado con éxito.` });
    } catch (error) {
      console.error('❌ Error al eliminar el grupo:', error);
      return safeReply(interaction, { content: '❌ Ocurrió un error al intentar eliminar el grupo.' });
    }
  },
};

