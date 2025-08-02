import { AttachmentBuilder } from 'discord.js';

export async function handleTranscript(interaction, client) {
  const guildConfig = client.ticketConfig?.get(interaction.guild.id);
  if (!guildConfig || !guildConfig.transcriptChannel || !guildConfig.staffRole) {
    return await interaction.reply({ content: '❌ Configuración incompleta para transcripciones.', ephemeral: true });
  }

  // ✅ Verificar que sea Staff
  if (!interaction.member.roles.cache.has(guildConfig.staffRole.id)) {
    return await interaction.reply({
      content: '⛔ Solo el Staff puede transcribir tickets.',
      ephemeral: true
    });
  }

  const messages = await interaction.channel.messages.fetch({ limit: 100 });
  const sorted = messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  let transcript = `📄 Transcripción del ticket: ${interaction.channel.name}\n`;
  transcript += `Fecha: ${new Date().toLocaleString()}\n\n`;

  for (const msg of sorted.values()) {
    const author = `${msg.author.tag}`;
    const content = msg.content || '[Mensaje sin texto]';
    transcript += `[${new Date(msg.createdTimestamp).toLocaleString()}] ${author}: ${content}\n`;
  }

  const buffer = Buffer.from(transcript, 'utf-8');
  const attachment = new AttachmentBuilder(buffer, {
    name: `${interaction.channel.name}-transcript.txt`
  });

  try {
    const targetChannel = await interaction.guild.channels.fetch(guildConfig.transcriptChannel.id);
    await targetChannel.send({ files: [attachment] });
    await interaction.reply({ content: '✅ Transcripción enviada correctamente.', ephemeral: true });
    console.log(`📄 Transcripción creada para ${interaction.channel.name}`);
  } catch (error) {
    console.error('❌ Error al enviar transcripción:', error);
    await interaction.reply({ content: '❌ No se pudo enviar la transcripción.', ephemeral: true });
  }
}

