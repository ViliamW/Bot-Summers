import { REST, Routes } from 'discord.js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;
const TOKEN = process.env.TOKEN;
const rest = new REST({ version: '10' }).setToken(TOKEN);

// 📂 Verificador básico
export async function verifyCommandsOnly() {
  const issues = [];
  const rootPath = path.join(process.cwd(), 'commands');
  const folders = fs.readdirSync(rootPath);

  for (const folder of folders) {
    const folderPath = path.join(rootPath, folder);
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));

    for (const file of files) {
      const relativePath = `./commands/${folder}/${file}`;
      try {
        const commandModule = await import(relativePath);
        const cmd = commandModule.default;

        if (!cmd || !cmd.data || typeof cmd.execute !== 'function') {
          issues.push(`❌ ${file} → estructura inválida o sin 'execute'.`);
        }

      } catch (error) {
        issues.push(`❌ ${file} → error de importación: ${error.message}`);
      }
    }
  }

  return issues;
}

// 🧠 Verificador de interacción
function getLineNumber(content, index) {
  return content.substring(0, index).split('\n').length;
}

export async function verifyCommandStructureAdvanced() {
  const issues = [];
  const rootPath = path.join(process.cwd(), 'commands');
  const folders = fs.readdirSync(rootPath);

  for (const folder of folders) {
    const folderPath = path.join(rootPath, folder);
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));

    for (const file of files) {
      const filePath = path.join(folderPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');

      const replyMatches = [...content.matchAll(/interaction\.reply\s*\(/g)];
      if (replyMatches.length > 1) {
        const lines = replyMatches.map(m => getLineNumber(content, m.index));
        issues.push(`⚠️ ${file} → múltiples 'reply()': líneas ${lines.join(', ')}`);
      }
    }
  }

  return issues;
}

// 🚀 Registro tolerante
export async function reloadCommands() {
  const exportIssues = await verifyCommandsOnly();
  const structureIssues = await verifyCommandStructureAdvanced();
  const timestamp = new Date().toLocaleString();
  const logs = [];

  console.log('\n🧪 Verificación de comandos:\n');

  if (exportIssues.length > 0) {
    console.log('📁 Problemas de exportación:');
    exportIssues.forEach(msg => console.log(msg));
    logs.push('📁 Exportación:\n' + exportIssues.join('\n'));
  } else {
    console.log('✅ Sin problemas de exportación.');
  }

  if (structureIssues.length > 0) {
    console.log('\n🧠 Problemas de estructura:');
    structureIssues.forEach(msg => console.log(msg));
    logs.push('\n🧠 Estructura:\n' + structureIssues.join('\n'));
  } else {
    console.log('✅ Sin conflictos en interacción.');
  }

  // Registro de comandos (nunca se cancela)
  const commands = [];
  const rootPath = path.join(process.cwd(), 'commands');
  const folders = fs.readdirSync(rootPath);

  for (const folder of folders) {
    const folderPath = path.join(rootPath, folder);
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));

    for (const file of files) {
      const relativePath = `./commands/${folder}/${file}`;
      try {
        const commandModule = await import(relativePath);
        const cmd = commandModule.default;
        if (cmd?.data && typeof cmd.data.toJSON === 'function') {
          commands.push(cmd.data.toJSON());
        }
      } catch (_) {
        console.warn(`❌ Fallo al cargar ${file}. Saltando...`);
      }
    }
  }

  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
  console.log(`✅ ${commands.length} comandos registrados.`);

  fs.mkdirSync('logs', { recursive: true });
  fs.writeFileSync('logs/verificacion-comandos.txt', `🗓️ ${timestamp}\n\n${logs.join('\n')}`, 'utf-8');
}

if (process.argv[1].endsWith('deploy-commands.js')) {
  reloadCommands();
}
4