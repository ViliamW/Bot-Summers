import { 
  SlashCommandBuilder, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  MessageFlags 
} from 'discord.js';
import PendingGroup from '../../database/models/pendingGroup.js';

// Helper para responder de forma segura (reply o editReply según corresponda)
async function safeReply(interaction, response) {
  if (!interaction.replied && !interaction.deferred) {
    return // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, response);
  } else {
    return interaction.editReply(response);
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName('approvegroup')
    .setDescription('Aprobar o denegar grupos pendientes (Solo para superiores).'),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
      return safeReply(interaction, {
       content: '⚠️ Los comandos del grupo están actualmente desactivados.'
    });
  }

      // Diferir la respuesta para evitar que la interacción caduque
      if (!interaction.deferred && !interaction.replied) {
        try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
      }

      // Validar permisos del usuario
      if (!interaction.member.roles.cache.has(process.env.MODERATION_ROLE)) {
        return await safeReply(interaction, { content: 'No tienes permiso para usar este comando.' });
      }

      // Obtener los grupos pendientes
      const pendingGroups = await PendingGroup.find({});
      if (!pendingGroups || pendingGroups.length === 0) {
        return await safeReply(interaction, { content: 'No hay grupos pendientes para aprobación.' });
      }

      let currentIndex = 0;

      // Función para crear el embed del grupo
      const generateEmbed = group =>
        new EmbedBuilder()
          .setTitle(`Grupo: ${group.groupName}`)
          .setDescription('Este grupo está pendiente de aprobación.')
          .addFields(
            { 
              name: 'Participantes', 
              value: group.participants.map(id => `<@${id}>`).join('\n') || 'Ninguno', 
              inline: false 
            },
            { name: 'Estado', value: 'Pendiente de aprobación', inline: true }
          )
          .setColor(0xFFA500)
          .setTimestamp();

      // Función para generar botones de acción
      const generateRow = group =>
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`approve_${group._id}`)
            .setLabel('Aprobar')
            .setStyle(ButtonStyle.Success),
          new ButtonBuilder()
            .setCustomId(`deny_${group._id}`)
            .setLabel('Denegar')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('next')
            .setLabel('Siguiente')
            .setStyle(ButtonStyle.Primary)
        );

      // Inicializar el embed y los botones para el primer grupo
      let currentGroup = pendingGroups[currentIndex];
      const embed = generateEmbed(currentGroup);
      const row = generateRow(currentGroup);

      const replyMessage = await interaction.editReply({ embeds: [embed], components: [row] });

      // Crear colector para manejar botones
      const filter = i => i.user.id === interaction.user.id;
      const collector = replyMessage.createMessageComponentCollector({ filter, time: 60000 });

      collector.on('collect', async i => {
        if (i.customId === 'next') {
          // Mostrar el siguiente grupo pendiente
          currentIndex++;
          if (currentIndex >= pendingGroups.length) {
            await i.update({ content: 'No quedan más grupos pendientes.', components: [] });
            collector.stop();
          } else {
            currentGroup = pendingGroups[currentIndex];
            const newEmbed = generateEmbed(currentGroup);
            const newRow = generateRow(currentGroup);
            await i.update({ embeds: [newEmbed], components: [newRow] });
          }
        } else {
          // Para 'approve_xxx' y 'deny_xxx', delegamos la acción a otro handler
          // En este comando solo se centraliza la navegación. Se diferirá la actualización para evitar caducidad.
          await i.deferUpdate();
        }
      });

      collector.on('end', async () => {
        try {
          // Limpiar botones al finalizar el colector
          await interaction.editReply({ components: [] });
        } catch (err) {
          console.warn('Error al limpiar botones:', err.message);
        }
      });

    } catch (error) {
      console.error('❌ Error en approvegroup:', error);
      await safeReply(interaction, { content: '❌ Ocurrió un error al ejecutar el comando.', components: [] });
    }
  },
};

