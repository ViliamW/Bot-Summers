import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commandsPath = path.join(__dirname, 'commands');

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const issues = [];

  if (content.includes('interaction.reply(')) {
    issues.push('⚠️ Usa interaction.reply() directamente');
  }

  if (content.includes('interaction.deferReply(') && !content.includes('try') && !content.includes('catch')) {
    issues.push('❌ deferReply() sin protección try/catch');
  }

  if (
    content.includes('deferReply') &&
    !content.includes('interaction.deferred') &&
    !content.includes('interaction.replied')
  ) {
    issues.push('⚠️ deferReply sin verificación previa');
  }

  return issues;
}

function scanCommands(dir) {
  const categories = fs.readdirSync(dir);
  for (const category of categories) {
    const categoryPath = path.join(dir, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      const issues = scanFile(filePath);
      if (issues.length > 0) {
        console.log(`\n🔍 Archivo: ${file}`);
        issues.forEach(issue => console.log(`   - ${issue}`));
      }
    }
  }
}

console.log('🧪 Escaneando comandos en busca de quirófanos inseguros...');
scanCommands(commandsPath);
