import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Muestra información sobre el servidor.'),
  
  async execute(interaction) {
    const guild = interaction.guild;

    // Defina niveles de verificación legibles y niveles de filtro de contenido explícito
    const verificationLevels = {
      0: 'Ninguna',
      1: 'Baja',
      2: 'Media',
      3: 'Alta',
      4: 'Extrema',
    };

    const explicitContentFilterLevels = {
      0: 'Deshabilitado',
      1: 'Miembros sin roles',
      2: 'Miembros',
    };

    // Información del servidor
    const serverInfoEmbed = new EmbedBuilder()
      .setColor('#0099ff') // Color del embed
      .setTitle(`${guild.name} Server Information`)
      .setThumbnail(guild.iconURL()) // Establecer el icono del servidor como miniatura
      .addFields(
        { name: 'Server Name', value: guild.name, inline: true },
        { name: 'Region', value: guild.preferredLocale, inline: true },
        { name: 'Número de miembros', value: `${guild.memberCount}`, inline: true },
        { name: 'Creado el', value: `${guild.createdAt.toDateString()}`, inline: true },
        { name: 'Owner', value: `${guild.ownerId ? `<@${guild.ownerId}>` : 'Unknown'}`, inline: true },
        { name: 'Description', value: guild.description || 'No description available.', inline: true },
        { name: 'Verification Level', value: verificationLevels[guild.verificationLevel], inline: true },
        { name: 'Boost Level', value: guild.premiumTier.toString(), inline: true },
        { name: 'Total Boosts', value: `${guild.premiumSubscriptionCount}`, inline: true },
        { name: 'AFK Channel', value: guild.afkChannel ? guild.afkChannel.name : 'None', inline: true },
        { name: 'AFK Timeout', value: `${guild.afkTimeout / 60} minutes`, inline: true },
        { name: 'Filtro de contenido explícito', value: explicitContentFilterLevels[guild.explicitContentFilter], inline: true },
        { name: 'Numero de roles', value: `${guild.roles.cache.size}`, inline: true },
        { name: 'Numero de emojis', value: `${guild.emojis.cache.size}`, inline: true },
        { name: 'Numero de stickers', value: `${guild.stickers.cache.size}`, inline: true }
      )
      .setFooter({ text: `ID: ${guild.id}` })
      .setTimestamp();

    return ensureReply(interaction, { embeds: [serverInfoEmbed], ephemeral: false });
  }
};
