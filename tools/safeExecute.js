// utils/safeExecute.js
import { ensureReply } from '../events/interactionGuard.js';

export async function safeExecute(command, interaction) {
  const comandoNombre = command?.data?.name || '[desconocido]';

  try {
    if (!interaction || !command) {
      console.warn(`⚠️ Interacción o comando inválido.`);
      return;
    }

    // 🧠 No deferimos aquí: cada comando lo hace si lo necesita

    await command.execute(interaction);
  } catch (error) {
    console.error(`❌ Error interno en comando "${comandoNombre}":`, error);
    try {
      return await ensureReply(interaction, {
        content: '❌ | Error interno en el comando.',
        ephemeral: true,
      }, comandoNombre);
    } catch (replyError) {
      console.warn(`⚠️ Error al enviar fallback en "${comandoNombre}":`, replyError);
    }
  }
}
