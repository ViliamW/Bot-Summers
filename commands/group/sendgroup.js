// File: commands/groups/sendgroup.js
import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import GroupNetwork from '../../database/models/groupNetwork.js';
import PendingGroup from '../../database/models/pendingGroup.js';

export default {
  data: new SlashCommandBuilder()
    .setName('sendgroup')
    .setDescription('Envía un grupo a pendientes para aprobación.')
    .addStringOption(option =>
      option.setName('groupid')
        .setDescription('ID del grupo que deseas enviar.')
        .setRequired(true)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
  return safeReply(interaction, {
    content: '⚠️ Los comandos del grupo están actualmente desactivados.'
  });
}

      // Defer inmediatamente para evitar que expire la interacción
      try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}

      const groupId = interaction.options.getString('groupid');
      const group = await GroupNetwork.findById(groupId);
      if (!group) {
        return interaction.editReply({ content: '❌ Grupo no encontrado.' });
      }

      // Mover el grupo a la colección de "Pendientes" y borrar de la colección activa
      await PendingGroup.create({ groupName: group.groupName, participants: group.participants });
      await GroupNetwork.findByIdAndDelete(groupId);

      return interaction.editReply({ content: `✅ El grupo "${group.groupName}" ha sido enviado a pendientes para aprobación.` });
    } catch (error) {
      console.error('❌ Error al enviar el grupo:', error);
      // En caso de error, si la interacción no fue ya respondida, se intenta responder
      if (!interaction.replied && !interaction.deferred) {
        await // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, { content: '❌ Ocurrió un error al intentar enviar el grupo.', ephemeral: true });
      } else {
        await interaction.editReply({ content: '❌ Ocurrió un error al intentar enviar el grupo.' });
      }
    }
  },
};


