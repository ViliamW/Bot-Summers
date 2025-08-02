import GroupNetwork from '../../../database/models/groupNetwork.js';

export default async function groupParticipantHandler(interaction) {
  try {
    // Diferir la respuesta de forma efímera para evitar que la interacción caduque
    await interaction.deferReply({ ephemeral: true });

    // Validar que el customId tenga el formato esperado: "action_groupId"
    if (!interaction.customId.includes('_')) {
      console.warn(`❌ Formato de customId inválido recibido: ${interaction.customId}`);
      return interaction.editReply({ content: '❌ Formato de identificador inválido.' });
    }

    const [action, groupId] = interaction.customId.split('_');

    if (action === 'deny') {
      // Buscar y eliminar el grupo por su ID en la base de datos
      const group = await GroupNetwork.findByIdAndDelete(groupId);
      if (!group) {
        console.warn(`❌ Grupo no encontrado con ID: ${groupId}`);
        return interaction.editReply({ content: '❌ Grupo no encontrado.' });
      }

      // Notificar a los participantes de forma concurrente
      const notifications = group.participants.map(async (participantId) => {
        try {
          const user = await interaction.client.users.fetch(participantId).catch(err => {
            console.error(`❌ No se pudo obtener el usuario ${participantId}:`, err);
          });
          if (user) {
            await user.send(`❌ Tu grupo "${group.groupName}" fue denegado.`).catch(err => {
              console.error(`❌ No se pudo enviar el mensaje al usuario ${user.tag}:`, err);
            });
          }
        } catch (error) {
          console.error(`❌ Error notificando al participante ${participantId}:`, error);
        }
      });

      // Espera a que todas las notificaciones se procesen (exitosas o fallidas)
      await Promise.allSettled(notifications);

      // Responder a la interacción indicando que los participantes fueron notificados
      return interaction.editReply({
        content: `❌ El grupo "${group.groupName}" fue denegado y los participantes han sido notificados.`,
      });
    }

    // Si la acción no es reconocida
    console.warn(`❌ Acción no soportada: ${action}`);
    return interaction.editReply({ content: '❌ Acción no soportada.' });
  } catch (error) {
    console.error('❌ Error en groupParticipantHandler:', error);

    // Si aún no se ha respondido, se envía un mensaje de error
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: '❌ Ocurrió un error inesperado.', ephemeral: true });
    } else {
      await interaction.editReply({ content: '❌ Ocurrió un error al procesar esta acción.' });
    }
  }
}



