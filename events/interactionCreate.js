import { Events } from 'discord.js';
import { handleComponentInteraction } from './components/interactionRouter.js';
import { handleEmbedInteraction } from './components/interactionEmbedRouter.js';
import { handleStaffPanel } from './components/staffPanelHandler.js';
import { handleTicketInteractions } from './utils/handleTicketInteractions.js'; 

export default {
  name: Events.InteractionCreate,
  description: 'Maneja todas las interacciones del bot',

  async execute(interaction, client) {
    try {
      // 💬 Comandos con slash
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) {
          console.warn(`⚠️ Comando desconocido: ${interaction.commandName}`);
          if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({ content: '❌ Comando no reconocido.', ephemeral: true });
          }
          return;
        }

        try {
          await command.execute(interaction, client);
        } catch (cmdError) {
          console.error(`❌ Error en el comando ${interaction.commandName}:`, cmdError);
          if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({ content: '❌ Hubo un error al ejecutar el comando.', ephemeral: true });
          } else {
            try {
              await interaction.followUp({ content: '❌ Falló el comando.', ephemeral: true });
            } catch (_) {
              console.warn('⚠️ No se pudo enviar followUp tras error.');
            }
          }
        }
        return;
      }

      const cid = interaction.customId || '';

      // 🧠 Panel del staff
      if (
        interaction.isButton() &&
        ['mod_staffhelp', 'event_staffhelp', 'staff_panel_volver'].includes(cid)
      ) {
        await handleStaffPanel(interaction);
        return;
      }

      // 🎟️ Sistema de tickets modularizado
      const ticketPrefixes = [
        'ticketPanel',
        'ticketModal_',
        'closeTicket',
        'transcriptTicket',
        'valorarTicket_',
        'modalValoracion_',
        'staffClaimTicket'
      ];

      if (
        interaction.isButton() ||
        interaction.isModalSubmit() ||
        interaction.isStringSelectMenu()
      ) {
        if (ticketPrefixes.some(prefix => cid.startsWith(prefix))) {
          await handleTicketInteractions(interaction, client);
          return;
        }
      }

      // ⚙️ Otros botones genéricos
      if (interaction.isButton()) {
        await handleComponentInteraction(interaction);
        return;
      }

      // ✏️ Modales y edición de embeds
      if (cid.startsWith('editar_') || cid.startsWith('modal_editar_')) {
        await handleEmbedInteraction(interaction);
        return;
      }

    } catch (error) {
      console.error('🔥 Error inesperado en InteractionCreate:', error);
      if (!interaction.replied && !interaction.deferred) {
        try {
          await interaction.reply({
            content: '❌ | Ocurrió un error inesperado.',
            ephemeral: true,
          });
        } catch (replyError) {
          console.warn('⚠️ Error al responder tras fallo grave:', replyError.message);
        }
      }
    }
  },
};

