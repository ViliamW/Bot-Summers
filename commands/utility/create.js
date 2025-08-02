import {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import Embed from '../../database/models/embed.js';
import { ensureReply } from '../../events/interactionGuard.js';


export const data = new SlashCommandBuilder()
  .setName('create')
  .setDescription('Crea o muestra un embed para editarlo en tiempo real.')
  .addStringOption(opt =>
    opt.setName('nombre')
      .setDescription('Nombre único del embed')
      .setRequired(true)
  );

export const execute = async (interaction) => {
  const nombre = interaction.options.getString('nombre');

  try {
  // ⚠️ Reparado: deferReply protegido
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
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

  // Construir botones de edición
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('editar_basico').setLabel('Editar información básica').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('editar_autor').setLabel('Editar autor').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('editar_pie').setLabel('Editar pie de página').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('editar_imagen').setLabel('Editar imágenes').setStyle(ButtonStyle.Secondary)
  );

  let embedDoc;
  try {
    embedDoc = await Embed.findOneAndUpdate(
      { nombre },
      { $setOnInsert: { nombre, titulo: '', descripcion: '', color: '#0099ff', imagen: '', miniatura: '' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[CREATE COMMAND] Error en la base de datos:', err);
    return ensureReply(interaction, { content: '❌ Error al crear o buscar el embed.' });
  }

  try {
    const sentMessage = await interaction.channel.send({
      content: `📤 El embed **${nombre}** está listo. Usa los botones para editarlo:`,
      components: [row]
    });

    await Embed.findOneAndUpdate({ nombre }, { messageId: sentMessage.id });

    return ensureReply(interaction, { content: `✅ Embed **${nombre}** creado y enviado.` });
  } catch (err) {
    console.error('[CREATE COMMAND] Error al enviar el mensaje:', err);
    await ensureReply(interaction, { content: '❌ No se pudo enviar el mensaje con los botones.' });
  }
};

export default { data, execute };


