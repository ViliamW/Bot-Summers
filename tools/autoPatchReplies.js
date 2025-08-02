import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const commandsPath = path.resolve(__dirname, 'commands');
const backupDir = path.resolve(__dirname, 'backups');

if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

console.log('🔧 Iniciando refuerzo de reply() en comandos...\n');

function patchReply(raw, fileName) {
  if (!raw.includes('interaction.reply(')) return null;

  const patched = raw.replace(/await interaction\.reply\((.*?)\);?/g, (match, args) => {
    return `try {\n  if (!interaction.replied && !interaction.deferred) {\n    await interaction.reply(${args});\n  } else {\n    await interaction.followUp(${args});\n  }\n} catch (error) {\n  console.error('❌ Error al responder interacción:', error);\n}`;
  });

  return patched !== raw ? patched : null;
}

function scanCommands(baseDir) {
  const categories = fs.readdirSync(baseDir);
  for (const category of categories) {
    const categoryPath = path.join(baseDir, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      const raw = fs.readFileSync(filePath, 'utf8');
      const patched = patchReply(raw, file);

      if (patched) {
        fs.writeFileSync(filePath, patched, 'utf8');

        const backupFile = path.join(backupDir, file.replace('.js', '') + '.txt');
        fs.writeFileSync(backupFile, raw, 'utf8');

        console.log(`✅ Comando reforzado: ${file}`);
        console.log(`   • Respaldo guardado en backups/${file.replace('.js', '')}.txt\n`);
      } else {
        console.log(`🔎 Comando sin reply inseguro: ${file}`);
      }
    }
  }
}

scanCommands(commandsPath);
