import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from 'discord.js';
import GroupNetwork from '../../database/models/groupNetwork.js';
import PendingGroup from '../../database/models/pendingGroup.js';
import OfficialGroup from '../../database/models/officialGroup.js';

export default {
  data: new SlashCommandBuilder()
    .setName('checkgroup')
    .setDescription('Verifica si un usuario ya está en un grupo.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('El usuario que deseas verificar.')
        .setRequired(true)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
      return safeReply(interaction, {
    content: '⚠️ Los comandos del grupo están actualmente desactivados.'
  });
}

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
      
      const user = interaction.options.getUser('user');

      // Búsquedas en las colecciones
      const activeGroup   = await GroupNetwork.findOne({ participants: user.id });
      const pendingGroup  = await PendingGroup.findOne({ participants: user.id });
      const officialGroup = await OfficialGroup.findOne({ participants: user.id });
      
      let embed;
      if (activeGroup) {
        embed = new EmbedBuilder()
          .setTitle(`Estado del Usuario: ${user.tag}`)
          .setDescription('Este usuario pertenece a un grupo activo.')
          .setColor(0x00FF00)
          .addFields(
            { name: 'Grupo', value: activeGroup.groupName, inline: false },
            { name: 'Estado', value: 'Activo', inline: true },
            { name: 'Participantes', value: activeGroup.participants.map(id => `<@${id}>`).join('\n') || 'Ninguno', inline: false }
          )
          .setFooter({ text: `Consulta realizada por: ${interaction.user.tag}` })
          .setTimestamp();
      } else if (pendingGroup) {
        embed = new EmbedBuilder()
          .setTitle(`Estado del Usuario: ${user.tag}`)
          .setDescription('Este usuario pertenece a un grupo pendiente de aprobación.')
          .setColor(0xFFA500)
          .addFields(
            { name: 'Grupo', value: pendingGroup.groupName, inline: false },
            { name: 'Estado', value: 'Pendiente de aprobación', inline: true },
            { name: 'Participantes', value: pendingGroup.participants.map(id => `<@${id}>`).join('\n') || 'Ninguno', inline: false }
          )
          .setFooter({ text: `Consulta realizada por: ${interaction.user.tag}` })
          .setTimestamp();
      } else if (officialGroup) {
        embed = new EmbedBuilder()
          .setTitle(`Estado del Usuario: ${user.tag}`)
          .setDescription('Este usuario pertenece a un grupo oficial.')
          .setColor(0x0000FF)
          .addFields(
            { name: 'Grupo', value: officialGroup.groupName, inline: false },
            { name: 'Estado', value: 'Oficial', inline: true },
            { name: 'Participantes', value: officialGroup.participants.map(id => `<@${id}>`).join('\n') || 'Ninguno', inline: false }
          )
          .setFooter({ text: `Consulta realizada por: ${interaction.user.tag}` })
          .setTimestamp();
      } else {
        embed = new EmbedBuilder()
          .setTitle(`Estado del Usuario: ${user.tag}`)
          .setDescription('Este usuario no pertenece a ningún grupo.')
          .setColor(0xFF0000)
          .setFooter({ text: `Consulta realizada por: ${interaction.user.tag}` })
          .setTimestamp();
      }

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('❌ Error al verificar el estado del usuario:', error);
      // Aquí solo registramos el error, sin intentar enviar otra respuesta.
    }
  },
};





