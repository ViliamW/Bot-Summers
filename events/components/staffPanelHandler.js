import {
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder
} from 'discord.js';

export async function handleStaffPanel(interaction) {
  const { customId } = interaction;

  // 🔙 Volver al menú principal
  if (customId === 'staff_panel_volver') {
    const menuEmbed = new EmbedBuilder()
      .setTitle('📘 Panel del Staff')
      .setColor(0x5865f2)
      .setDescription(
        'Acceso rápido a herramientas de moderación y eventos.\n\n' +
        'Este panel está optimizado para gestión interna sin distracciones.'
      );

    const botones = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('mod_staffhelp')
        .setLabel('🛡️ Moderación')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('event_staffhelp')
        .setLabel('🌟 Eventos')
        .setStyle(ButtonStyle.Success)
    );

    return await interaction.update({
      embeds: [menuEmbed],
      components: [botones]
    });
  }

  // 🎯 Panel técnico
  if (!['mod_staffhelp', 'event_staffhelp'].includes(customId)) return;

  const paneles = {
    mod_staffhelp: {
      title: '🛡️ Herramientas de Moderación',
      color: 0xFF4D4D,
      description: [
        '• `/actualizar bot` — Recarga comandos y config del sistema.',
        '• `/addbutton` — Agrega un boton con un link en un mensaje del bot.',
        '• `/ticket-setup` — Reconfigura el sistema de tickets y crea un nuevo panel. No usar sin permiso',
        '• `/Role` — Ponle a un rol a un usuario de forma automatica.',
        '• `/timeout` — Pone a un usuario en tiempo de espera.',
        '• `/lock` — bloquea un canal.',
        '• `/unlock` — Desbloquea el canal.',
        '\n⚠️ Usar bajo los protocolos internos del equipo técnico.'
      ].join('\n')
    },
    event_staffhelp: {
      title: '🌟 Herramientas de Eventos',
      color: 0x4CAF50,
      description: [
        '• `/autoresponder` — Configura una autorespuesta para una palabra.',
        '• `/Tooglegroup` — Activa o desactiva los grupos. No tocar sin autorización',
        '• `/create` — Crea un embed. Usar bajo revisión',
        '• `/sendembed` — Envia el embed a un canal.',
        '• `/suggestion setup` — Configura el canal de sugerencias.',
        '• `/suggest acept e decline` — Aceptar o declinar la sugerencia de un usuario .',
        '• `/giveaway` — Todas sus variables, comando para sorteos :).',
        '\n⚠️ Supervisión activa del sistema de eventos recomendada.'
      ].join('\n')
    }
  };

  const panel = paneles[customId];
  const embed = new EmbedBuilder()
    .setTitle(panel.title)
    .setColor(panel.color)
    .setDescription(panel.description);

  const volverBoton = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('staff_panel_volver')
      .setLabel('🔙 Volver al menú')
      .setStyle(ButtonStyle.Secondary)
  );

console.log(`📘 ${panel.title} abierto por ${interaction.user.tag}`);


  await interaction.update({
    embeds: [embed],
    components: [volverBoton]
  });
}
