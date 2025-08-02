import { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } from 'discord.js';

const ticketAttempts = new Map();

export async function closeTicket(interaction, client) {
  const guildConfig = client.ticketConfig?.get(interaction.guild.id);
  if (!guildConfig || !guildConfig.staffRole) return;

  const member = interaction.member;
  const isStaff = member.roles.cache.has(guildConfig.staffRole.id);
  if (!isStaff) {
    return interaction.reply({ content: '⛔ Solo el Staff puede cerrar tickets.', ephemeral: true });
  }

  const channelId = interaction.channel.id;
  const logChannelId = '1310422868340903996'; 

  // 🧠 Verificación de intentos
  const data = ticketAttempts.get(channelId) || { sent: false, attempts: 0 };

  if (data.sent) {
    data.attempts += 1;
    ticketAttempts.set(channelId, data);

    await interaction.reply({
      content: '⚠️ Primero el usuario tiene que valorar tu atención.',
      ephemeral: true
    });

    if (data.attempts >= 3) {
      try {
        const logChannel = await interaction.guild.channels.fetch(logChannelId);
        await logChannel.send(`🚨 El staff **${member.user.tag}** está intentando cerrar su ticket sin valoración más de 3 veces en <#${channelId}>.`);
      } catch (err) {
        console.warn('❌ Error al enviar alerta al canal de logs:', err.message);
      }
    }

    return;
  }

  // ✅ Si no se ha enviado aún, enviar embed de valoración
  const embed = new EmbedBuilder()
    .setTitle('📋 Valoración antes de cerrar')
    .setDescription('Antes de cerrar el ticket, por favor valora la Atención dada por el staff<:ohh:1347351018219765831>\n\n▶️ Presiona el botón para valorar la atención recibida.')
    .setColor(0x5865F2);

  const valorarBtn = new ButtonBuilder()
    .setCustomId(`valorarTicket_${channelId}`)
    .setLabel('Valorar atención')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder().addComponents(valorarBtn);

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: false });

  // 📝 Registrar que ya se envió el embed
  ticketAttempts.set(channelId, { sent: true, attempts: 0 });
}

