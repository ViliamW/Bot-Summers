import { SlashCommandBuilder } from 'discord.js';
import {
  reloadCommands,
  verifyCommandsOnly,
  verifyCommandStructureAdvanced,
} from '../../deploy-commands.js';
import { ensureReply } from '../../events/interactionGuard.js';


export const data = new SlashCommandBuilder()
  .setName('actualizarbot')
  .setDescription('Verifica y actualiza los comandos del bot.');

export async function execute(interaction) {
  const staffRole = 'Staff';
  const hasRole = interaction.member.roles.cache.some(role => role.name === staffRole);
  if (!hasRole) {
    // ✅ Única respuesta controlada
    return ensureReply(interaction, { content: '❌ No tienes permiso para usar este comando.', ephemeral: true });
  }

  // ✅ Evita múltiples respuestas posteriores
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

  const exportIssues = await verifyCommandsOnly();
  const structureIssues = await verifyCommandStructureAdvanced();

  if (exportIssues.length > 0 || structureIssues.length > 0) {
    let report = '📋 **Errores detectados en comandos:**\n\n';

    if (exportIssues.length > 0) {
      report += `📁 *Problemas de exportación:*\n${exportIssues.slice(0, 10).join('\n')}\n\n`;
    }

    if (structureIssues.length > 0) {
      report += `🧠 *Problemas de interacción:*\n${structureIssues.slice(0, 10).join('\n')}`;
    }

    return ensureReply(interaction, {content: report });
  }

  await reloadCommands();
  await ensureReply(interaction, {content: '✅ Comandos verificados y actualizados correctamente.' });
}

export default { data, execute };


