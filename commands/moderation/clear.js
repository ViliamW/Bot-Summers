import { SlashCommandBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Elimina un número especificado de mensajes de un canal.')
    .addIntegerOption(option =>
      option
        .setName('amount')
        .setDescription('Número de mensajes a eliminar')
        .setRequired(true)
    ),
  async execute(interaction) {
    // Validación de permisos
    if (!interaction.member.permissions.has('MANAGE_MESSAGES')) {
      return // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, { 
        content: 'No tienes permisos para borrar mensajes.', 
        flags: 64 
      });
    }
    
    // Obtenemos la cantidad de mensajes a borrar
    const amount = interaction.options.getInteger('amount');

    // Acknowledge the interaction for extra time
    try {
  // ⚠️ Reparado: deferReply protegido
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply();
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}

    try {
      // Se borran los mensajes
      await interaction.channel.bulkDelete(amount, true);
      // Edita el mensaje diferido con el resultado
      await interaction.editReply(`🧹 | Se borraron **${amount}** mensajes.`);
    } catch (error) {
      console.error('Error al borrar mensajes:', error);
      await ensureReply(interaction, '❌ Hubo un error al intentar borrar los mensajes.');
    }
  },
};

