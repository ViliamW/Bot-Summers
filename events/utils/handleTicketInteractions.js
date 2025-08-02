import { createTicketChannel } from './createTicketChannel.js';
import { handleTranscript } from './handleTranscript.js';
import { handleFeedbackModal } from './handleFeedbackModal.js';
import { claimTicket } from './claimTicket.js';
import { handleTicketModal } from './createTicketChannel.js';
import { closeTicket } from './closeTicket.js';


export async function handleTicketInteractions(interaction, client) {
  const cid = interaction.customId || '';

  // 🎟️ Select Menu: Panel principal
  if (interaction.isStringSelectMenu() && cid === 'ticketPanel') {
    return createTicketChannel(interaction, client);
  }

// 📦 Modal de ticket enviado por el usuario
if (interaction.isModalSubmit() && cid.startsWith('ticketModal_')) {
  return handleTicketModal(interaction, client);
}

// ...
if (interaction.isButton() && cid === 'closeTicket') {
  return closeTicket(interaction, client); 
}

  // 📄 Transcribir ticket
  if (interaction.isButton() && cid === 'transcriptTicket') {
    return handleTranscript(interaction, client);
  }

  // 💬 Modal de valoración + cierre automático
  if (
    (interaction.isButton() && cid.startsWith('valorarTicket_')) ||
    (interaction.isModalSubmit() && cid.startsWith('modalValoracion_'))
  ) {
    return handleFeedbackModal(interaction, client);
  }

  // 👤 Reclamar ticket (opcional)
  if (interaction.isButton() && cid === 'staffClaimTicket') {
    return claimTicket(interaction, client);
  }

  // 🚨 Si no coincide, dejamos registro
  console.warn(`⚠️ Interacción desconocida en sistema de tickets: ${cid}`);
}
