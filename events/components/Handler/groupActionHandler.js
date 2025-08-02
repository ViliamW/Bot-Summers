import PendingGroup from '../../../database/models/pendingGroup.js';
import OfficialGroup from '../../../database/models/officialGroup.js';

// Helper para responder de forma segura
async function safeReply(interaction, response) {
  if (!interaction.deferred && !interaction.replied) {
    return interaction.reply(response);
  }
  return interaction.editReply(response);
}

export default async function groupActionHandler(interaction) {
  try {
    // Diferir la respuesta (únicamente si aún no se ha diferido o respondido)
    if (!interaction.deferred && !interaction.replied) {
      await interaction.deferReply({ ephemeral: true });
    }

    const [action, groupId] = interaction.customId.split('_');

    if (!groupId) {
      return safeReply(interaction, { content: '❌ ID de grupo no válido.' });
    }

    if (action === 'approve') {
      // Aprobar: mover el grupo de PendingGroup a OfficialGroup
      const group = await PendingGroup.findByIdAndDelete(groupId);
      if (!group) {
        return safeReply(interaction, { content: '❌ Grupo no encontrado.' });
      }

      await OfficialGroup.create({
        groupName: group.groupName,
        participants: group.participants,
      });

      // Notificar a los participantes acerca de la aprobación
      const notifications = group.participants.map(async participantId => {
        try {
          const user = await interaction.client.users.fetch(participantId).catch(() => null);
          if (user) {
            await user.send(`✅ ¡Felicidades! Tu grupo "${group.groupName}" ha sido aprobado.`);
          }
        } catch (err) {
          console.error(`❌ Error notificando al participante ${participantId}:`, err);
        }
      });
      await Promise.allSettled(notifications);

      return safeReply(interaction, {
        content: `✅ Grupo "${group.groupName}" aprobado y los participantes han sido notificados.`
      });

    } else if (action === 'deny') {
      // Denegar el grupo: eliminarlo de PendingGroup
      const group = await PendingGroup.findByIdAndDelete(groupId);
      if (!group) {
        return safeReply(interaction, { content: '❌ Grupo no encontrado.' });
      }

      // Notificar a cada participante sobre la denegación
      const notifications = group.participants.map(async participantId => {
        try {
          const user = await interaction.client.users.fetch(participantId).catch(() => null);
          if (user) {
            await user.send(`❌ Tu grupo "${group.groupName}" fue denegado.`);
          }
        } catch (err) {
          console.error(`❌ Error notificando al participante ${participantId}:`, err);
        }
      });
      await Promise.allSettled(notifications);

      return safeReply(interaction, {
        content: `❌ Grupo "${group.groupName}" denegado y los participantes han sido notificados.`
      });

    } else {
      return safeReply(interaction, { content: '❌ Acción no reconocida.' });
    }
  } catch (error) {
    console.error('❌ Error en groupActionHandler:', error);
    return safeReply(interaction, { content: '❌ Ocurrió un error al procesar esta acción.' });
  }
}
