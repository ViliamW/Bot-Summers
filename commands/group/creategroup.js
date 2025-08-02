import { 
  SlashCommandBuilder, 
  EmbedBuilder, 
  MessageFlags 
} from 'discord.js';
import GroupNetwork from '../../database/models/groupNetwork.js';

// Helper para responder de forma segura
async function safeReply(interaction, response) {
  // Si ya se difirió o respondió, utilizamos editReply, de lo contrario usamos reply.
  if (!interaction.deferred && !interaction.replied) {
    return // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, response);
  }
  return interaction.editReply(response);
}

export default {
  data: new SlashCommandBuilder()
    .setName('creategroup')
    .setDescription('Crea un grupo nuevo con otros usuarios.')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Nombre del grupo.')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('participant1')
        .setDescription('Primer participante.')
        .setRequired(false))
    .addUserOption(option =>
      option.setName('participant2')
        .setDescription('Segundo participante.')
        .setRequired(false))
    .addUserOption(option =>
      option.setName('participant3')
        .setDescription('Tercer participante.')
        .setRequired(false))
    .addUserOption(option =>
      option.setName('participant4')
        .setDescription('Cuarto participante.')
        .setRequired(false)),

  async execute(interaction) {
    try {

      if (!interaction.client.groupCommandsEnabled) {
  return safeReply(interaction, {
    content: '⚠️ Los comandos del grupo están actualmente desactivados.'
  });
}

      // Difiriendo la respuesta para ganar tiempo y hacerla privada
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

      const groupName = interaction.options.getString('name').trim();
      const creatorId = interaction.user.id;
      const userOptions = ['participant1', 'participant2', 'participant3', 'participant4'];
      
      // Iniciar el array de participantes incluyendo al creador
      const participants = [creatorId];

      // Verificar si el creador ya está en algún grupo
      const creatorInGroup = await GroupNetwork.findOne({ participants: creatorId });
      if (creatorInGroup) {
        return safeReply(interaction, { content: '❌ Ya estás en un grupo.' });
      }

      // Iterar sobre cada opción para agregar los participantes
      // Se verifica que cada usuario no esté ya en algún grupo y que no se repita
      for (const option of userOptions) {
        const user = interaction.options.getUser(option);
        if (user && !participants.includes(user.id)) {
          const userInGroup = await GroupNetwork.findOne({ participants: user.id });
          if (userInGroup) {
            return safeReply(interaction, { content: `❌ El usuario ${user.tag} ya está en un grupo.` });
          }
          participants.push(user.id);
        }
      }

      // Limitar el grupo a un máximo de 5 participantes (incluyendo al creador)
      if (participants.length > 5) {
        return safeReply(interaction, { content: '❌ El grupo no puede tener más de 5 participantes.' });
      }

      // Crear y guardar el grupo en la base de datos
      const newGroup = await GroupNetwork.create({ groupName, participants });

      // Preparar una lista de menciones de los participantes
      const participantList = participants.map(id => `<@${id}>`).join('\n');

      // Crear el embed con la información del grupo
      const embed = new EmbedBuilder()
        .setTitle(`Grupo: ${groupName}`)
        .setDescription('🎉 Tu grupo ha sido creado exitosamente.')
        .setColor(0x00FF00) // Verde indica éxito
        .addFields(
          { name: 'Participantes', value: participantList, inline: false },
          { name: 'Estado', value: 'Activo', inline: true }
        )
        .setFooter({ text: `Grupo creado por ${interaction.user.tag}` })
        .setTimestamp();

      // Responder de forma privada mostrando el ID del grupo
      await safeReply(interaction, {
        embeds: [embed],
        content: `✅ Tu grupo ha sido creado. El ID de tu grupo es: **${newGroup._id}**`
      });
    } catch (error) {
      console.error('Error al crear grupo:', error);
      await safeReply(interaction, { content: '❌ Ocurrió un error al intentar crear el grupo.' });
    }
  },
};
