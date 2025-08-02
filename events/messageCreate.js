// events/messageCreate.js
import Autoresponder from '../database/models/autoresponder.js';
import path from 'path';
import { pathToFileURL } from 'url';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const name = 'messageCreate';
export const execute = async (message, discordClient) => {
  if (message.author.bot) return;

  console.log(`📨 Mensaje recibido: "${message.content}" de ${message.author.tag}`);

  // Autoresponder desde MongoDB
  try {
    const responders = await Autoresponder.find();
    for (const { trigger, response } of responders) {
      const regex = new RegExp(`\\b${trigger}\\b`, 'i');
      const match = regex.test(message.content);

      console.log(`🔍 Evaluando trigger: "${trigger}" → Coincidencia: ${match}`);

      if (match) {
        console.log(`💬 Trigger activado: "${trigger}" → Enviando respuesta: "${response}"`);
        await message.channel.send(response);
        break;
      }
    }
  } catch (error) {
    console.error('❌ Error al procesar autorespuestas:', error);
  }

  // Comandos con prefijo (!)
  if (message.content.startsWith('!')) {
    const commandName = message.content.toLowerCase().slice(1).split(' ')[0];
    try {
      const commandFilePath = path.join(__dirname, '..', 'commands', `${commandName}.js`);
      const commandFileUrl = pathToFileURL(commandFilePath).href;
      const module = await import(commandFileUrl);
      const executeCommand = module.default ?? module;
      console.log(`⚙️ Ejecutando comando con prefijo: !${commandName}`);
      await executeCommand(message);
    } catch (error) {
      console.warn(`❌ Comando con prefijo no encontrado: !${commandName}`);
    }
  }
};
