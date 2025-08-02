export default {
  name: 'interactionCreate',
  async execute(interaction) {
    const now = Date.now();
    const created = interaction.createdTimestamp;
    const age = now - created;

    const estado = {
      tipo: interaction.type,
      esSlash: interaction.isChatInputCommand(),
      esButton: interaction.isButton(),
      esModal: interaction.isModalSubmit(),
      fueRespondida: interaction.replied,
      fueDiferida: interaction.deferred,
      edadMs: age,
      autor: interaction.user?.tag || 'Desconocido',
      comando: interaction.commandName || 'N/A',
    };

    console.log('🔎 Diagnóstico de interacción:');
    console.table(estado);

    // Puedes activar alertas si supera cierto umbral de edad
    if (age > 2500 && !(interaction.deferred || interaction.replied)) {
      console.warn('⏰ ¡Advertencia! La interacción lleva más de 2.5 segundos sin respuesta.');
    }

    // Opcional: bloquear respuesta si es muy vieja (para tests)
    // if (age > 5000) return console.warn('❌ Interacción ignorada por latencia excesiva.');

    // Si querés que el comando siga ejecutándose normalmente:
    // return client.commands.get(interaction.commandName)?.execute(interaction);
  }
};
