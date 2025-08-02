import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Hace que el bot diga algo.')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Mensaje que será enviado por el bot')
        .setRequired(true)
    ),

  async execute(interaction) {
    const message = interaction.options.getString('message');

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para utilizar este comando.',
        ephemeral: true,
      });
    }

    try {
  // ⚠️ deferReply protegido con try/catch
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

    // Envía el mensaje públicamente al canal
    await interaction.channel.send(message);

    // Confirma al staff en privado que el bot lo dijo
    return ensureReply(interaction, {
      content: `✅ El mensaje fue enviado: "${message}"`,
    });
  },
};

