// tools/fixUnsafeCommands.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const commandsPath = path.resolve(__dirname, 'commands');
const backupsPath = path.resolve(__dirname, 'backups');

if (!fs.existsSync(backupsPath)) fs.mkdirSync(backupsPath);

const log = [];
const now = new Date().toLocaleString();

function fixFile(filePath, fileName) {
  let raw = fs.readFileSync(filePath, 'utf8');
  let fixed = raw;
  let changes = [];

  // Detectar deferReply inseguro
  const deferRegex = /await interaction\.deferReply\((.*?)\);?/g;
  if (raw.includes('interaction.deferReply(') && !raw.includes('interaction.replied') && !raw.includes('interaction.deferred')) {
    fixed = fixed.replace(deferRegex, match => {
      return `try {\n  // ⚠️ Reparado: deferReply protegido\n  if (!interaction.replied && !interaction.deferred) {\n    ${match}\n  }\n} catch (error) {\n  console.error('❌ Error en deferReply:', error);\n  return;\n}`;
    });
    changes.push('✅ deferReply protegido con verificación y try/catch');
  }

  if (changes.length > 0 && fixed !== raw) {
    fs.writeFileSync(filePath, fixed, 'utf8');

    const backupText = [
      `🛠️ Backup técnico - ${fileName}`,
      `🕒 Fecha: ${now}`,
      ...changes.map(c => `• ${c}`),
      `\n📄 Código original:\n------------------------\n${raw}`
    ].join('\n');

    fs.writeFileSync(path.join(backupsPath, fileName.replace('.js', '') + '.txt'), backupText, 'utf8');
    log.push(`\n🔧 Reparado: ${fileName}`);
    changes.forEach(c => log.push(`   - ${c}`));
    log.push(`   - Backup creado: backups/${fileName.replace('.js', '')}.txt`);
  } else {
    log.push(`\n✅ Sin cambios: ${fileName}`);
  }
}

function scanCommands(baseDir) {
  const categories = fs.readdirSync(baseDir);
  for (const category of categories) {
    const categoryPath = path.join(baseDir, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      fixFile(filePath, file);
    }
  }
}

console.log('🧪 Reparando comandos con deferReply inseguro...');
scanCommands(commandsPath);
console.log(log.join('\n'));
