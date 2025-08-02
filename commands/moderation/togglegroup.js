import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
  data: new SlashCommandBuilder()
    .setName('togglegroup')
    .setDescription('Activa o desactiva los comandos del grupo.')
    .addStringOption(option =>
      option.setName('state')
        .setDescription('Usa "on" para activar o "off" para desactivar.')
        .setRequired(true)
    ),

  async execute(interaction) {
    const state = interaction.options.getString('state').toLowerCase();

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return ensureReply(interaction, {
        content: '❌ No tienes permiso para ejecutar este comando.',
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

    if (state === 'on') {
      interaction.client.groupCommandsEnabled = true;
      return ensureReply(interaction, { content: '✅ Comandos del grupo activados.' });
    }

    if (state === 'off') {
      interaction.client.groupCommandsEnabled = false;
      return ensureReply(interaction, { content: '🔕 Comandos del grupo desactivados.' });
    }

    return ensureReply(interaction, { content: '⚠️ Opción inválida. Usa `/togglegroup on` o `/togglegroup off`.' });
  },
};

