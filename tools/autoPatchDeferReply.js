import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const commandsPath = path.resolve(__dirname, 'commands');
const backupDir = path.resolve(__dirname, 'backups');

if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

console.log('🔧 Iniciando refuerzo de deferReply() en comandos...\n');

function patchDeferReply(raw, fileName) {
  if (!raw.includes('interaction.deferReply(')) return null;

  const patched = raw.replace(/await interaction\.deferReply\((.*?)\);?/g, (match, args) => {
    return `try {\n  if (!interaction.replied && !interaction.deferred) {\n    await interaction.deferReply(${args});\n  }\n} catch (error) {\n  console.error('❌ Error en deferReply:', error);\n  return;\n}`;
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
      const patched = patchDeferReply(raw, file);

      if (patched) {
        fs.writeFileSync(filePath, patched, 'utf8');

        const backupFile = path.join(backupDir, file.replace('.js', '') + '_defer.txt');
        fs.writeFileSync(backupFile, raw, 'utf8');

        console.log(`✅ deferReply protegido en: ${file}`);
        console.log(`   • Respaldo guardado en backups/${file.replace('.js', '')}_defer.txt\n`);
      } else {
        console.log(`🔎 Comando sin deferReply inseguro: ${file}`);
      }
    }
  }
}

scanCommands(commandsPath);
