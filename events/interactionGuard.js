const interactionStates = new WeakMap();
const interactionLog = new Map(); // Para estadísticas opcionales

// ✅ Respuesta segura a comandos
export async function ensureReply(interaction, options) {
  try {
    if (!interaction || interaction.destroyed) {
      console.warn('⚠️ Interacción no válida o destruida.');
      return;
    }

    if (options?.ephemeral === true) {
      options.flags = 64; // Discord recomienda usar flags
      delete options.ephemeral;
    }

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply(options);
    } else if (interaction.followUp) {
      await interaction.followUp(options);
    } else {
      console.warn('⚠️ Interacción ya reconocida. No se puede responder.');
    }
  } catch (error) {
    console.error(`❌ Error en ensureReply (${interaction.commandName || 'sin comando'}):`, error);
  }
}

// 🧪 Versión avanzada con registro por comando
export async function ensureReplyLogged(interaction, payload, label = 'Comando') {
  if (interactionStates.has(interaction)) {
    console.warn(`[GUARD] 🚨 Doble respuesta evitada en: ${label}`);
    interactionLog.set(label, (interactionLog.get(label) || 0) + 1);
    return;
  }

  interactionStates.set(interaction, true);

  try {
    if (interaction.replied || interaction.deferred) {
      try {
        await interaction.followUp(payload);
      } catch {
        try {
          await interaction.editReply(payload);
        } catch (editErr) {
          console.error(`[GUARD] ❌ editReply también falló (${label}):`, editErr);
        }
      }
    } else {
      await interaction.reply(payload);
    }
  } catch (error) {
    console.error(`[GUARD] ❌ Error crítico en ensureReplyLogged (${label}):`, error);
  }
}

// 📊 Obtener estadísticas de bloqueos
export function getReplyStats() {
  return Object.fromEntries(interactionLog.entries());
}

// 🔁 Actualización segura para botones y select menus
export async function ensureUpdate(interaction) {
  try {
    if (!interaction || interaction.destroyed) {
      console.warn('⚠️ Interacción inválida o destruida.');
      return;
    }

    if (!interaction.replied && !interaction.deferred) {
      await interaction.update({}); // sin cambios visibles
    } else {
      console.warn('⚠️ Interacción ya reconocida. No se puede actualizar.');
    }
  } catch (error) {
    console.error(`❌ Error en ensureUpdate (${interaction.customId || 'sin ID'}):`, error);
  }
}

// ⏳ Diferir interacciones lentas con seguridad
export async function ensureDeferUpdate(interaction) {
  try {
    if (!interaction || interaction.destroyed) {
      console.warn('⚠️ Interacción inválida o destruida.');
      return;
    }

    if (!interaction.deferred && !interaction.replied) {
      await interaction.deferUpdate();
    } else {
      console.warn('⚠️ Interacción ya fue reconocida. No se puede diferir.');
    }
  } catch (error) {
    console.error(`❌ Error en ensureDeferUpdate (${interaction.customId || 'sin ID'}):`, error);
  }
}
