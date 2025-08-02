import { REST } from '@discordjs/rest';
import { Routes } from 'discord.js';
import { config } from 'dotenv';

config(); // si usas variables de entorno

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

// ❌ Borrar comandos globales
async function deleteGlobalCommands(clientId) {
  const commands = await rest.get(Routes.applicationCommands(clientId));
  for (const command of commands) {
    await rest.delete(`${Routes.applicationCommand(clientId, command.id)}`);
    console.log(`🧹 Comando global eliminado: ${command.name}`);
  }
}

// ❌ Borrar comandos de un servidor específico
async function deleteGuildCommands(clientId, guildId) {
  const commands = await rest.get(Routes.applicationGuildCommands(clientId, guildId));
  for (const command of commands) {
    await rest.delete(Routes.applicationGuildCommand(clientId, guildId, command.id));
    console.log(`🧹 Comando del servidor eliminado: ${command.name}`);
  }
}

// 📦 Ejecutar limpieza
const clientId = '1364054439383666689';     // reemplaza con el ID de tu bot
const guildId = '1310313552023912508';    // si quieres limpiar un servidor específico

await deleteGlobalCommands(clientId);
await deleteGuildCommands(clientId, guildId);
