// tools/scanUnsafeCommands.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const commandsPath = path.resolve(__dirname, 'commands');

console.log('🔍 Escaneando comandos inseguros...');

function scanFile(filePath, name) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const issues = [];

  if (raw.includes('interaction.reply(')) {
    issues.push('⚠️ Usa interaction.reply() directamente');
  }

  if (raw.includes('interaction.deferReply(') && !raw.includes('try') && !raw.includes('catch')) {
    issues.push('❌ deferReply() sin protección try/catch');
  }

  if (
    raw.includes('deferReply') &&
    !raw.includes('interaction.replied') &&
    !raw.includes('interaction.deferred')
  ) {
    issues.push('⚠️ deferReply sin verificación de estado');
  }

  if (!raw.includes('ensureReply(') && raw.includes('reply(')) {
    issues.push('⚠️ Falta uso de ensureReply()');
  }

  if (issues.length > 0) {
    console.log(`\n🔎 Comando: ${name}`);
    issues.forEach(i => console.log(`   - ${i}`));
  }
}

fs.readdirSync(commandsPath).forEach(category => {
  const categoryPath = path.join(commandsPath, category);
  if (!fs.statSync(categoryPath).isDirectory()) return;

  fs.readdirSync(categoryPath)
    .filter(f => f.endsWith('.js'))
    .forEach(file => {
      const filePath = path.join(categoryPath, file);
      scanFile(filePath, file);
    });
});
