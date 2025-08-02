// commands/moderation/giveaway.js

import { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } from 'discord.js';
import Giveaway from '../../database/models/Giveaway.js';
import { ensureReply } from '../../events/interactionGuard.js';


// Convierte duración tipo '1h', '10s' a milisegundos
function parseDuration(duration) {
  const timeUnitRegex = /(\d+)([smhwd])/g;
  let totalMilliseconds = 0;
  let match;
  while ((match = timeUnitRegex.exec(duration)) !== null) {
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
      case 's': totalMilliseconds += value * 1000; break;
      case 'm': totalMilliseconds += value * 60 * 1000; break;
      case 'h': totalMilliseconds += value * 60 * 60 * 1000; break;
      case 'd': totalMilliseconds += value * 24 * 60 * 60 * 1000; break;
      case 'w': totalMilliseconds += value * 7 * 24 * 60 * 60 * 1000; break;
    }
  }
  return totalMilliseconds;
}

// ✨ Manejador seguro de interacción.reply()
async function safeReply(interaction, content) {
  if (!interaction.replied && !interaction.deferred) {
    return await // ⚠️ reply reemplazado por ensureReply
ensureReply(interaction, typeof content === 'string' ? { content, ephemeral: true } : content);
  }
  if (interaction.replied || interaction.deferred) {
    return await interaction.followUp(typeof content === 'string' ? { content, ephemeral: true } : content);
  }
}

async function startGiveaway(interaction) {
  const durationInput = interaction.options.getString('duration');
  const winners = interaction.options.getInteger('winners');
  const prize = interaction.options.getString('premio');
  const duration = parseDuration(durationInput);

  if (duration <= 0) return await safeReply(interaction, '⏱️ Duración no válida.');

  try {
  // ⚠️ deferReply protegido con try/catch
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}

  const endTime = Date.now() + duration;

  const embed = new EmbedBuilder()
    .setTitle('🎉 Sorteo en marcha')
    .setDescription(`🏆 Premio: **${prize}**\n👥 Ganadores: ${winners}\n📆 Termina en: ${durationInput}`)
    .setFooter({ text: `Termina en: ${new Date(endTime).toLocaleString()}` });

  const message = await interaction.channel.send({ embeds: [embed] });
  await message.react('🎉');

  const giveaway = new Giveaway({
    messageId: message.id,
    channelId: interaction.channel.id,
    guildId: interaction.guild.id,
    duration,
    winners,
    prize,
    participants: [],
    ended: false,
  });
  await giveaway.save();

  const collector = message.createReactionCollector({
    filter: (r, u) => r.emoji.name === '🎉' && !u.bot,
    time: duration,
  });

  collector.on('collect', async (_, user) => {
    if (!giveaway.participants.includes(user.id)) {
      giveaway.participants.push(user.id);
      await giveaway.save();
    }
  });

  collector.on('remove', async (_, user) => {
    giveaway.participants = giveaway.participants.filter(id => id !== user.id);
    await giveaway.save();
  });

  const interval = setInterval(async () => {
    const timeLeft = endTime - Date.now();
    if (timeLeft <= 0) {
      clearInterval(interval);
      await endGiveawayById(message.id, interaction.guild, interaction);
    } else if (timeLeft % 10000 < 1000) {
      embed.setDescription(`🏆 Premio: **${prize}**\n👥 Ganadores: ${winners}\n⏳ Quedan: ${Math.floor(timeLeft / 1000)}s`);
      await message.edit({ embeds: [embed] });
    }
  }, 1000);

  await ensureReply(interaction, (`✅ Sorteo iniciado. Termina en ${durationInput}.`));
}

async function endGiveaway(interaction) {
  try {
  // ⚠️ deferReply protegido con try/catch
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  const messageId = interaction.options.getString('message_id');
  const giveaway = await Giveaway.findOne({ messageId });
  if (!giveaway || giveaway.ended) return ensureReply(interaction, ('❌ Sorteo no encontrado o ya finalizado.'));
  await endGiveawayById(messageId, interaction.guild, interaction);
  await ensureReply(interaction, ('✅ Sorteo finalizado.'));
}

async function cancelGiveaway(interaction) {
  try {
  // ⚠️ deferReply protegido con try/catch
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  const messageId = interaction.options.getString('message_id');
  const giveaway = await Giveaway.findOne({ messageId });
  if (!giveaway) return await interaction.editReply('❌ Sorteo no encontrado.');
  const channel = await interaction.guild.channels.fetch(giveaway.channelId);
  const message = await channel.messages.fetch(messageId);
  await message.delete();
  await giveaway.delete();
  await ensureReply(interaction, ('🚫 Sorteo cancelado.'));
}

async function dropGiveaway(interaction) {
  try {
  // ⚠️ deferReply protegido con try/catch
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  const winners = interaction.options.getInteger('winners');
  const prize = interaction.options.getString('premio');

  const embed = new EmbedBuilder()
    .setTitle('🎁 Entrega instantánea')
    .setDescription(`Premio: **${prize}**\nGanadores: ${winners}\nReacciona con 🎉 para participar.`);

  const message = await interaction.channel.send({ embeds: [embed] });
  await message.react('🎉');

  const giveaway = new Giveaway({
    messageId: message.id,
    channelId: interaction.channel.id,
    guildId: interaction.guild.id,
    duration: 0,
    winners,
    prize,
    participants: [],
    ended: false,
  });
  await giveaway.save();

  await ensureReply(interaction, ('🎁 Sorteo lanzado en el canal.'));
}

async function editGiveaway(interaction) {
  try {
  // ⚠️ deferReply protegido con try/catch
  if (!interaction.replied && !interaction.deferred) {
    try {
  if (!interaction.replied && !interaction.deferred) {
    await interaction.deferReply({ ephemeral: true });
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  }
} catch (error) {
  console.error('❌ Error en deferReply:', error);
  return;
}
  const messageId = interaction.options.getString('message_id');
  const durationInput = interaction.options.getString('duration');
  const winners = interaction.options.getInteger('winners');
  const prize = interaction.options.getString('premio');

  const giveaway = await Giveaway.findOne({ messageId });
  if (!giveaway) return ensureReply(interaction, ('❌ Sorteo no encontrado.'));

  if (durationInput) giveaway.duration = parseDuration(durationInput);
  if (winners) giveaway.winners = winners;
  if (prize) giveaway.prize = prize;

  await giveaway.save();
  await ensureReply(interaction, ('✏️ Sorteo editado con éxito.'));
}

async function endGiveawayById(messageId, guild, interaction) {
  const giveaway = await Giveaway.findOne({ messageId });
  if (!giveaway || giveaway.ended) return;

  const channel = await guild.channels.fetch(giveaway.channelId);
  const message = await channel.messages.fetch(messageId);
  const participants = giveaway.participants;

  if (participants.length === 0) {
    await message.channel.send('⚠️ Nadie participó en el sorteo.');
    giveaway.ended = true;
    await giveaway.save();
    return;
  }

  const winners = [];
  while (winners.length < giveaway.winners && participants.length > 0) {
    const selected = participants.splice(Math.floor(Math.random() * participants.length), 1)[0];
    winners.push(selected);
  }

  const winnerMentions = winners.map(id => `<@${id}>`).join(', ');
  const embed = new EmbedBuilder()
    .setTitle('🎉 Sorteo Finalizado')
    .setDescription(`🏆 Premio: ${giveaway.prize}\n🎊 Ganadores: ${winnerMentions}`);

  await message.channel.send({ embeds: [embed] });

  giveaway.ended = true;
  await giveaway.save();
}

export default {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Gestiona sorteos automáticos')
    .addSubcommand(sub => sub.setName('start').setDescription('Iniciar sorteo')
      .addStringOption(opt => opt.setName('duration').setDescription('Ej: 10s, 2m, 1h').setRequired(true))
      .addIntegerOption(opt => opt.setName('winners').setDescription('Número de ganadores').setRequired(true))
      .addStringOption(opt => opt.setName('premio').setDescription('Premio del sorteo').setRequired(true)))
    .addSubcommand(sub => sub.setName('end').setDescription('Finalizar sorteo')
      .addStringOption(opt => opt.setName('message_id').setDescription('ID del mensaje').setRequired(true)))
    .addSubcommand(sub => sub.setName('cancel').setDescription('Cancelar sorteo')
      .addStringOption(opt => opt.setName('message_id').setDescription('ID del mensaje').setRequired(true)))
        .addSubcommand(sub => sub.setName('drop').setDescription('Sortear directamente en el canal')
      .addIntegerOption(opt => opt.setName('winners').setDescription('Número de ganadores').setRequired(true))
      .addStringOption(opt => opt.setName('premio').setDescription('Premio del sorteo').setRequired(true)))
    .addSubcommand(sub => sub.setName('edit').setDescription('Editar sorteo')
      .addStringOption(opt => opt.setName('message_id').setDescription('ID del mensaje').setRequired(true))
      .addStringOption(opt => opt.setName('duration').setDescription('Nueva duración').setRequired(false))
      .addIntegerOption(opt => opt.setName('winners').setDescription('Nuevo número de ganadores').setRequired(false))
      .addStringOption(opt => opt.setName('premio').setDescription('Nuevo premio').setRequired(false))),
      
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'start':
        return await startGiveaway(interaction);
      case 'end':
        return await endGiveaway(interaction);
      case 'cancel':
        return await cancelGiveaway(interaction);
      case 'drop':
        return await dropGiveaway(interaction);
      case 'edit':
        return await editGiveaway(interaction);
      default:
        return await safeReply(interaction, '❌ Subcomando no reconocido.');
    }
  },
};
