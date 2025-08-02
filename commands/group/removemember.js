import { SlashCommandBuilder } from 'discord.js';
import mongoose from 'mongoose';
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
    .setName('removemember')
    .setDescription('Quita un miembro de tu grupo.')
    .addStringOption(option =>
      option.setName('groupid')
        .setDescription('ID del grupo del que deseas quitar un miembro.')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('member')
        .setDescription('El usuario que deseas quitar del grupo.')
        .setRequired(true)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
  return safeReply(interaction, {
    content: '⚠️ Los comandos del grupo están actualmente desactivados.'
  });
}

      // Diferir la respuesta para ganar tiempo y hacerla privada
      if (!interaction.deferred && !interaction.replied) {
        try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ flags: 64 });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
} // 64 equivale a MessageFlags.Ephemeral en Discord.js
      }

      const groupId = interaction.options.getString('groupid');
      const member = interaction.options.getUser('member');

      // Validar que el ID proporcionado sea un ObjectId válido
      if (!mongoose.isValidObjectId(groupId)) {
        return safeReply(interaction, { content: '❌ El ID proporcionado no es válido.' });
      }

      // No se permite editar un grupo que ya está en proceso de aprobación (pendiente)
      const pendingGroup = await PendingGroup.findById(groupId);
      if (pendingGroup) {
        return safeReply(interaction, { content: '❌ No puedes editar tu grupo porque ya ha empezado el proceso de aprobación.' });
      }

      // Verificar que el grupo exista en la colección activa
      const group = await GroupNetwork.findById(groupId);
      if (!group) {
        return safeReply(interaction, { content: '❌ Grupo no encontrado.' });
      }

      // Verificar que el miembro se encuentre en el grupo
      if (!group.participants.includes(member.id)) {
        return safeReply(interaction, { content: `❌ El usuario ${member.tag} no pertenece a este grupo.` });
      }

      // Remover el miembro del grupo
      group.participants = group.participants.filter(id => id !== member.id);
      await group.save();

      return safeReply(interaction, { content: `✅ El usuario ${member.tag} ha sido eliminado del grupo "${group.groupName}".` });
    } catch (error) {
      console.error('❌ Error al quitar miembro del grupo:', error);
      return safeReply(interaction, { content: '❌ Ocurrió un error al intentar quitar un miembro del grupo.' });
    }
  },
};


