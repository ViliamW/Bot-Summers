import { AttachmentBuilder } from 'discord.js';
import Canvas from 'canvas';
import path from 'path';
import { fileURLToPath } from 'url';

// Para obtener __dirname en ESM:
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Frases aleatorias
const frases = [
  "¡JAJAJAJA MIREN ALGUIEN FUE BANEADO, RIANSE JAJAJAJAJAJA!",
  "Esperamos que haya valido la pena, si no que pena 😂",
  "Que tengas un buen viaje... lejos.",
  "¿Tienes el sistema digestivo invertido?.",
  "Todos descendemos de los monos, pero lo tuyo es un abuso."
];

export default {
  name: 'guildBanAdd',
  async execute(ban) {
    const { guild, user } = ban;

    // Crear un canvas con una imagen base
    const canvas = Canvas.createCanvas(700, 400);
    const context = canvas.getContext('2d');

    // Cargar la imagen personalizada que subiste y dibujarla
    const background = await Canvas.loadImage(path.join(__dirname, 'assets', 'ban.jpg'));
    context.drawImage(background, 0, 0, canvas.width, canvas.height);

    // Cargar el avatar del usuario y dibujarlo en un círculo recortado
    const avatar = await Canvas.loadImage(user.displayAvatarURL({ extension: 'png', size: 128 }));
    context.save();
    context.beginPath();
    context.arc(canvas.width / 2 + 50, canvas.height / 2 - 60, 65, 0, Math.PI * 2, true);
    context.closePath();
    context.clip();
    context.drawImage(avatar, (canvas.width / 2 + 50) - 65, (canvas.height / 2 - 60) - 65, 130, 130);
    context.restore();
    
    // Añadir el texto del nombre de usuario al centro de la imagen
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.font = 'bold 25px sans-serif';
    context.fillText(user.username, canvas.width / 2, (canvas.height / 2) + 90);

    // Seleccionar una frase aleatoria y escribirla
    const fraseRandom = frases[Math.floor(Math.random() * frases.length)];
    context.font = 'italic 20px sans-serif';
    context.fillText(fraseRandom, canvas.width / 2, (canvas.height / 2) + 120);

    // Generar y enviar el archivo
    const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'baneo.png' });
    const channel = guild.channels.cache.get('1362875490242789757'); // Reemplaza con la ID de tu canal
    if (channel) {
      await channel.send({ content: `¡Atención! ${user.username} ha sido baneado.`, files: [attachment] });
    } else {
      console.log("No se encontró el canal con la ID proporcionada.");
    }
  }
};
