import {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder
} from 'discord.js';

import { ensureReply } from '../../events/interactionGuard.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Sistema de tickets')
    .addSubcommand(sub =>
      sub.setName('setup')
        .setDescription('Configurar el sistema de tickets')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Canal donde se publicará el panel').setRequired(true))
        .addRoleOption(opt =>
          opt.setName('staff-role').setDescription('Rol del staff que gestionará los tickets').setRequired(true))
        .addChannelOption(opt =>
          opt.setName('evaluation').setDescription('Canal para valoraciones de usuarios').setRequired(true))
        .addChannelOption(opt =>
          opt.setName('logs').setDescription('Canal para registrar logs internos').setRequired(true))
        .addChannelOption(opt =>
          opt.setName('transcript').setDescription('Canal donde se enviarán transcripciones').setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('close').setDescription('Cerrar el ticket actual'))
    .addSubcommand(sub =>
      sub.setName('transcript').setDescription('Transcribir el ticket actual')),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    if (!interaction.client.ticketConfig) interaction.client.ticketConfig = new Map();

    if (subcommand === 'setup') {
      await interaction.deferReply({ ephemeral: true });

      const channel = interaction.options.getChannel('channel');
      const staffRole = interaction.options.getRole('staff-role');
      const evaluationChannel = interaction.options.getChannel('evaluation');
      const logsChannel = interaction.options.getChannel('logs');
      const transcriptChannel = interaction.options.getChannel('transcript');

      interaction.client.ticketConfig.set(interaction.guild.id, {
        staffRole,
        evaluationChannel,
        logsChannel,
        transcriptChannel
      });

      const embed = new EmbedBuilder()
        .setTitle('🎫・Panel de Soporte')
        .setColor(0x5865F2)
        .setDescription(
          '━━━━━━━━━━━━━━━━━━\n' +
          '**👋 ¿Oh… necesitas ayuda?** <:ohh:1347351018219765831>\n\n' +
          '> No te preocupes, estamos para ayudarte. Seleccioná una opción de abajo y abrí tu ticket con claridad. Nuestro equipo hará lo posible por ayudarte <a:tranquisunscreen:1371239011049541672> \n\n' +
          '<:Exclamacin:1371241848529489991> **Antes de abrir un ticket…**\n' +
          '> <a:libro:1378513664658640936>Lee primero nuestras políticas y usa el sistema con responsabilidad. \n\n' +
          '⛔ **Evita el spam y los tickets vacíos.** Cada caso es atendido manualmente por el staff — ¡valorá su tiempo! <:panas:1347360502065659966>\n' +
          '━━━━━━━━━━━━━━━━━━'
        )
        .setImage('https://cdn.discordapp.com/attachments/1310431795615109191/1310444217473957928/a171fc268646bdfeeae4505dbdc0345e.gif')
        .setFooter({ text: `Imperial Studios`, iconURL: interaction.guild.iconURL() });

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('ticketPanel')
          .setPlaceholder('Selecciona una categoría')
          .addOptions([
            { label: 'Soporte', emoji: '💡', description: 'Ayuda técnica o dudas', value: 'soporte' },
            { label: 'Reportes', emoji: '📢', description: 'Informa problemas o usuarios', value: 'reporte' },
            { label: 'Compras', emoji: '💸', description: 'Ayuda con donaciones o tienda', value: 'donacion' },
            { label: 'Whitelist', emoji: '📃', description: 'Consultas sobre acceso', value: 'whitelist' },
            { label: 'Economía', emoji: '🪙', description: 'Errores en economía o ítems', value: 'economia' },
            { label: 'Boosters', emoji: '🚀', description: 'Reclamar beneficios por boost', value: 'boosters' },
            { label: 'Postulaciones', emoji: '🎯', description: 'Aplicar para formar parte del staff', value: 'postulaciones' }
          ])
      );

      await channel.send({ embeds: [embed], components: [menu] });

      console.log(`🎫 Panel enviado en #${channel.name}`);
      return ensureReply(interaction, {
        content: `✅ Panel publicado correctamente en ${channel}.`,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    return ensureReply(interaction, {
      content: '⚠️ Este subcomando se gestiona automáticamente mediante los botones dentro del ticket.',
    });
  }
};
