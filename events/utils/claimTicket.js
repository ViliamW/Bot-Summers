export async function claimTicket(interaction, client) {
  const guildConfig = client.ticketConfig?.get(interaction.guild.id);
  if (!guildConfig || !guildConfig.staffRole) {
    return await interaction.reply({
      content: '❌ Configuración incompleta. No se puede reclamar el ticket.',
      ephemeral: true
    });
  }

  // ✅ Verificación de rol de Staff
  if (!interaction.member.roles.cache.has(guildConfig.staffRole.id)) {
    return await interaction.reply({
      content: '⛔ Solo el Staff puede reclamar tickets.',
      ephemeral: true
    });
  }

  // 🧠 Guardamos el tag del staff en el topic del canal
  const topicData = JSON.parse(interaction.channel.topic || '{}');
  topicData.staffTag = interaction.user.tag;

  await interaction.channel.setTopic(JSON.stringify(topicData));
  await interaction.reply({
    content: `✅ Ticket reclamado por ${interaction.user.tag}`,
    ephemeral: true
  });

  console.log(`👤 Ticket ${interaction.channel.name} reclamado por ${interaction.user.tag}`);
}
