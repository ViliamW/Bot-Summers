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
    .setName('addmember')
    .setDescription('Agrega un miembro a tu grupo.')
    .addStringOption(option =>
      option.setName('groupid')
        .setDescription('ID del grupo al que deseas agregar un miembro.')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('member')
        .setDescription('El usuario que deseas agregar al grupo.')
        .setRequired(true)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
      return safeReply(interaction, {
      content: '⚠️ Los comandos del grupo están actualmente desactivados.'
     });
     }

      // Diferir la respuesta si aún no ha sido deferida o respondida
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

      // 1. Verificar si el grupo está pendiente
      const pendingGroup = await PendingGroup.findById(groupId);
      if (pendingGroup) {
        return safeReply(interaction, {
          content: '❌ No puedes editar tu grupo porque ya ha empezado el proceso de aprobación.'
        });
      }

      // 2. Validar que el grupo exista
      const group = await GroupNetwork.findById(groupId);
      if (!group) {
        return safeReply(interaction, {
          content: '❌ Grupo no encontrado.'
        });
      }

      // 3. Verificar si el miembro ya está en algún grupo.
      const memberInGroup = await GroupNetwork.findOne({ participants: member.id });
      if (memberInGroup) {
        return safeReply(interaction, {
          content: `❌ El usuario ${member.tag} ya está en un equipo.`
        });
      }

      // 4. Realizar la actualización atómica:
      //    a) Se verifica que el miembro no esté ya en el array.
      //    b) El grupo aún tenga menos de 5 participantes.
      const updatedGroup = await GroupNetwork.findOneAndUpdate(
        {
          _id: groupId,
          participants: { $nin: [member.id] },
          $expr: { $lt: [{ $size: "$participants" }, 5] }
        },
        { $push: { participants: member.id } },
        { new: true }
      );

      if (!updatedGroup) {
        return safeReply(interaction, {
          content: '❌ No se pudo agregar el miembro. Es posible que el grupo esté lleno o se haya producido un conflicto concurrente.'
        });
      }

      return safeReply(interaction, {
        content: `✅ El usuario ${member.tag} ha sido añadido al grupo "${updatedGroup.groupName}".`
      });
    } catch (error) {
      console.error('❌ Error al agregar miembro al grupo:', error);
      return safeReply(interaction, {
        content: '❌ Ocurrió un error al intentar agregar un miembro al grupo.'
      });
    }
  }
};
