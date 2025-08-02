// tools/fixCommands.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commandsPath = path.resolve(__dirname, 'commands');
const backupsPath = path.resolve(__dirname, 'backups');

if (!fs.existsSync(backupsPath)) fs.mkdirSync(backupsPath);

const log = [];
const date = new Date().toLocaleString();

function fixFile(filePath, fileName) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let modified = false;
  let updated = content;
  const notes = [];

  if (content.includes('interaction.reply(')) {
    updated = updated.replace(/interaction\.reply\(/g, '// ⚠️ reply reemplazado por ensureReply\nensureReply(interaction, ');
    modified = true;
    notes.push('⚠️ reply() convertido en ensureReply()');
  }

  if (content.includes('interaction.deferReply(') && !content.includes('try')) {
    updated = updated.replace(/(await interaction\.deferReply\((.*?)\);)/g,
      `try {\n  // ⚠️ deferReply protegido con try/catch\n  if (!interaction.replied && !interaction.deferred) {\n    $1\n  }\n} catch (error) {\n  console.error('❌ Error en deferReply:', error);\n  return;\n}`);
    modified = true;
    notes.push('⚠️ deferReply() envuelto en try/catch');
  }

  if (modified) {
    fs.writeFileSync(filePath, updated, 'utf-8');

    const backupText = [
      `🔧 Backup quirúrgico - ${fileName}`,
      `🕒 Fecha: ${date}`,
      ...notes.map(n => `✅ ${n}`),
      `\nCódigo original:\n-------------------\n${content}`
    ].join('\n');

    fs.writeFileSync(path.join(backupsPath, `${fileName.replace('.js', '')}.txt`), backupText, 'utf-8');
    log.push(`\n🛠️ Reparado: ${fileName}`);
    notes.forEach(n => log.push(`   - ${n}`));
    log.push(`   - backup creado: backups/${fileName.replace('.js', '')}.txt`);
  } else {
    log.push(`\n✅ Sin cambios necesarios: ${fileName}`);
  }
}

function scanCommands(dir) {
  const categories = fs.readdirSync(dir);
  for (const category of categories) {
    const categoryPath = path.join(dir, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      fixFile(filePath, file);
    }
  }
}

console.log('🔍 Iniciando reparación quirúrgica de comandos...');
scanCommands(commandsPath);
console.log(log.join('\n'));

