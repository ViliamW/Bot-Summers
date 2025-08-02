
import groupParticipantHandler from './Handler/groupParticipantHandler.js';
import groupActionHandler from './Handler/groupActionHandler.js';

export async function handleComponentInteraction(interaction) {
  try {
    // Si la interacción es un botón
    if (interaction.isButton()) {
      await interaction.deferReply({ ephemeral: true });

      if (interaction.customId.startsWith('approve') || interaction.customId.startsWith('deny')) {
        return await groupActionHandler(interaction);
      } else if (
        interaction.customId.startsWith('removeParticipant') ||
        interaction.customId.startsWith('deleteGroup')
      ) {
        return await groupParticipantHandler(interaction);
      } else {
        console.warn(`❌ Acción desconocida: ${interaction.customId}`);
        return await interaction.editReply({
          content: `❌ Acción desconocida: ${interaction.customId}`,
        });
      }
    }
  } catch (error) {
    console.error(`❌ Error en la interacción ${interaction.customId}:`, error);

    if (interaction.deferred && !interaction.replied) {
      await interaction.editReply({
        content: '❌ Ocurrió un error al manejar esta interacción.',
        ephemeral: true,
      });
    } else if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: '❌ Ocurrió un error al manejar esta interacción.',
        ephemeral: true,
      });
    }
  }
}



