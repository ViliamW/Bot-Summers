import { SlashCommandBuilder } from 'discord.js';
import Autoresponder from '../../database/models/autoresponder.js';
import { ensureReply } from '../../events/interactionGuard.js';

export default {
  data: new SlashCommandBuilder()
    .setName('autoresponder')
    .setDescription('Configura respuestas automáticas.')
    .addStringOption(opt =>
      opt.setName('trigger')
        .setDescription('Palabra clave que activa la respuesta.')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('response')
        .setDescription('Texto que el bot enviará como respuesta.')
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName('match')
        .setDescription('Tipo de coincidencia: exacta o incluye.')
        .setRequired(false)
        .addChoices(
          { name: 'Exacta', value: 'exact' },
          { name: 'Incluye (por palabra)', value: 'includes' }
        )),

  async execute(interaction) {
    const trigger = interaction.options.getString('trigger').trim().toLowerCase();
    const response = interaction.options.getString('response').trim();
    const matchType = interaction.options.getString('match') || 'exact';

    try {
      if (!interaction.replied && !interaction.deferred) {
        await interaction.deferReply({ ephemeral: true });
      }
    } catch (error) {
      console.error('❌ Error en deferReply:', error);
      return;
    }

    try {
      const existing = await Autoresponder.findOne({ trigger });
      if (existing) {
        return ensureReply(interaction, {
          content: `❌ Ya existe una respuesta configurada para "${trigger}".`
        });
      }

      const newResponder = new Autoresponder({ trigger, response, match: matchType });
      await newResponder.save();

      return ensureReply(interaction, {
        content: `✅ Configuración guardada:\n🔹 Trigger: "${trigger}"\n🔹 Tipo: "${matchType}"\n🔹 Respuesta: "${response}"`
      });

    } catch (error) {
      console.error('[AUTORESPONDER] Error en la base de datos:', error);
      await ensureReply(interaction, {
        content: '❌ Hubo un problema al guardar la configuración.'
      });
    }
  },
};
