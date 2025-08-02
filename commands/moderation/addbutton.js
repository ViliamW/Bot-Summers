import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';

const command = {
  data: new SlashCommandBuilder()
    .setName('addbutton')
    .setDescription('Añade un botón con un enlace a un mensaje existente')
    .addStringOption(option =>
      option.setName('message_id')
        .setDescription('ID del mensaje al que quieres agregar el botón')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('label')
        .setDescription('Texto del botón')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('url')
        .setDescription('Enlace al que redirigirá el botón')
        .setRequired(true)),

  async execute(interaction) {
    // Se difiere la respuesta para evitar timeouts
    await ensureReply(interaction, { ephemeral: true });

    const messageId = interaction.options.getString('message_id');
    const label = interaction.options.getString('label');
    const url = interaction.options.getString('url');

    // Validar que la URL comience con http o https
    if (!url.startsWith('http')) {
      return ensureReply(interaction, {content: '❌ El enlace debe comenzar con `http` o `https`.' });
    }

    try {
      const message = await interaction.channel.messages.fetch(messageId);
      
      if (!message) {
        return ensureReply(interaction, { content: '❌ No se encontró el mensaje con el ID proporcionado.' });
      }

      // Crear el botón con el enlace
      const button = new ButtonBuilder()
        .setLabel(label)
        .setStyle(ButtonStyle.Link)
        .setURL(url);

      // Agregar el botón al mensaje mediante un ActionRow
      const row = new ActionRowBuilder().addComponents(button);
      await message.edit({ components: [row] });

      await ensureReply(interaction, { content: '✅ Botón agregado correctamente.' });
    } catch (error) {
      console.error('❌ Error al agregar el botón:', error);

      let errorMsg = '❌ Ocurrió un error inesperado.';
      if (error.message.includes('Unknown Message')) {
        errorMsg = '❌ El mensaje no existe o el ID es incorrecto.';
      } else if (error.message.includes('Missing Permissions')) {
        errorMsg = '❌ El bot no tiene permisos para editar este mensaje.';
      }
      return ensureReply(interaction, { content: errorMsg });
    }
  }
};

export default command;
