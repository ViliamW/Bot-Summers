import { Events } from 'discord.js';

let lastDeletedMessage = null;

export default {
  name: Events.MessageDelete,
  execute(message) {
    // Comprueba si el mensaje no es parcial (es decir, está completamente cargado)
    if (!message.partial && !message.author.bot) {
      lastDeletedMessage = message;
    }
  },
  getLastDeletedMessage() {
    return lastDeletedMessage;
  }
};

