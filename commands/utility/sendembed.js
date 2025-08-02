import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import Embed from '../../database/models/embed.js';
import { ensureReply } from '../../events/interactionGuard.js';


export const data = new SlashCommandBuilder()
  .setName('sendembed')
  .setDescription('Envía un embed guardado a un canal específico.')
  .addStringOption(opt =>
    opt.setName('nombre')
      .setDescription('Nombre del embed guardado')
      .setRequired(true)
  )
  .addChannelOption(opt =>
    opt.setName('canal')
      .setDescription('Canal donde se enviará el embed')
      .setRequired(true)
  );

export const execute = async (interaction) => {
  const nombre = interaction.options.getString('nombre');
  const canal = interaction.options.getChannel('canal');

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

  try {
    const embedData = await Embed.findOne({ nombre });

    if (!embedData) {
      return ensureReply(interaction, {
        content: `❌ No se encontró ningún embed con el nombre **"${nombre}"**.`,
      });
    }

    const {
      titulo,
      descripcion,
      color,
      imagen,
      miniatura,
      autorTexto,
      autorImagen,
      footerText,
      footerImage,
      timestamp,
    } = embedData;

    const embed = new EmbedBuilder()
      .setTitle(titulo)
      .setDescription(descripcion)
      .setColor(color || '#5865F2');

    if (imagen) embed.setImage(imagen);
    if (miniatura) embed.setThumbnail(miniatura);
    if (autorTexto || autorImagen) {
      embed.setAuthor({ name: autorTexto || '', iconURL: autorImagen || undefined });
    }
    if (footerText || footerImage) {
      embed.setFooter({ text: footerText || '', iconURL: footerImage || undefined });
    }
    if (timestamp && timestamp.toLowerCase() === 'sí') {
      embed.setTimestamp();
    }

    await canal.send({ embeds: [embed] });

    return ensureReply(interaction, {
      content: `✅ Embed **"${nombre}"** enviado correctamente a ${canal}.`,
    });

  } catch (error) {
    console.error('[SENDEMBED CMD] Error:', error);
    await ensureReply(interaction, {
      content: '❌ Hubo un problema al enviar el embed.',
    });
  }
};

export default { data, execute };
