// index.js (ESM)
import dotenv from 'dotenv';
dotenv.config();

import { Client, GatewayIntentBits, Collection, REST, Routes } from 'discord.js';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import figlet from 'figlet';
import connectToDatabase from './db.js';

// Necesario en ESM para replicar __dirname y __filename
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Inicializa el cliente de Discord
const discordClient = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildBans,
  ],
});

discordClient.commands = new Collection();

// Conexión con MongoDB
connectToDatabase();
mongoose
  .connect(process.env.MONGO_URI, {
    retryWrites: true,
    w: 'majority',
  })
  .then(() => console.log('🚀 MongoDB Connection: SUCCESS'))
  .catch(err => console.error('❌ Error al conectar con MongoDB:', err));

// Banner ASCII
figlet('Rufus!', (err, data) => {
  if (err) return console.error('❌ Error con figlet:', err);
  console.log(data);
});

// Rutas para comandos y eventos
const commandsPath = path.join(__dirname, 'commands');
const eventsPath = path.join(__dirname, 'events');

// Carga dinámica de comandos
fs.readdirSync(commandsPath).forEach(category => {
  const categoryPath = path.join(commandsPath, category);
  if (fs.statSync(categoryPath).isDirectory()) {
    const commandFiles = fs.readdirSync(categoryPath).filter(file =>
      file.endsWith('.js') && file !== 'interactionGuard.js'
    );
    for (const file of commandFiles) {
      const filePath = path.join(categoryPath, file);
      const fileUrl = pathToFileURL(filePath).href;
      import(fileUrl)
        .then(module => {
          const command = module.default ?? module;
          if (!command.data || !command.execute) {
            console.warn(`❌ El archivo ${file} no tiene "data" o "execute".`);
            return;
          }
          discordClient.commands.set(command.data.name, command);
          console.log(`✅ Comando cargado: ${command.data.name}`);
        })
        .catch(err => console.error(`❌ Error cargando ${file}:`, err));
    }
  }
});

// Carga de eventos
fs.readdirSync(eventsPath)
  .filter(file => file.endsWith('.js'))
  .forEach(file => {
    const filePath = path.join(eventsPath, file);
    const fileUrl = pathToFileURL(filePath).href;
    import(fileUrl)
      .then(module => {
        const event = module.default ?? module;
        if (!event.name || !event.execute) {
          console.warn(`❌ El archivo ${file} no exporta "name" o "execute".`);
          return;
        }
        discordClient.on(event.name, (...args) => event.execute(...args, discordClient));
        console.log(`✅ Evento cargado: ${event.name}`);
      })
      .catch(err => console.error(`❌ Error cargando evento ${file}:`, err));
  });

// Deploy de comandos Slash
const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
const deployCommands = async () => {
  try {
    console.log('🌀 Iniciando despliegue de comandos Slash.');
    const commandImportPromises = [];

    fs.readdirSync(commandsPath).forEach(category => {
      const categoryPath = path.join(commandsPath, category);
      if (fs.statSync(categoryPath).isDirectory()) {
        const commandFiles = fs.readdirSync(categoryPath).filter(file => file.endsWith('.js'));
        for (const file of commandFiles) {
          const filePath = path.join(categoryPath, file);
          const fileUrl = pathToFileURL(filePath).href;
          const importPromise = import(fileUrl)
            .then(module => {
              const command = module.default ?? module;
              if (command.data && typeof command.data.toJSON === 'function') {
                console.log(`✅ Slash command listo: ${command.data.name}`);
                return command.data.toJSON();
              }
              console.warn(`❌ Estructura inválida en comando: ${file}`);
              return null;
            })
            .catch(err => {
              console.error(`❌ Error cargando comando ${file}:`, err);
              return null;
            });
          commandImportPromises.push(importPromise);
        }
      }
    });

    const cmds = (await Promise.all(commandImportPromises)).filter(Boolean);
    await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: cmds });
    console.log('✅ Comandos Slash desplegados correctamente.');
  } catch (error) {
    console.error('❌ Error al desplegar comandos Slash:', error);
  }
};

// Eventos críticos
discordClient.on('error', error => {
  console.error('❌ Error en Discord client:', error);
});
process.on('unhandledRejection', error => {
  console.error('❌ Promesa no manejada:', error);
});
process.on('uncaughtException', error => {
  console.error('❌ Excepción no capturada:', error);
});

// Bot listo
discordClient.once('ready', () => {
  console.log(`✅ Bot conectado como: ${discordClient.user.tag}`);
  deployCommands();
});

discordClient.login(process.env.TOKEN);
