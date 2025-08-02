import { SlashCommandBuilder } from '@discordjs/builders';
import { EmbedBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000 % 60);
    const minutes = Math.floor(ms / (1000 * 60) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60) % 24);
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));

    const parts = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (seconds) parts.push(`${seconds}s`);

    return parts.join(' ');
}

export default{
    data: new SlashCommandBuilder()
        .setName('uptime')
        .setDescription('(Muestra el tiempo que el bot\' ha estado activo.'),
    async execute(interaction) {
        const uptime = formatDuration(interaction.client.uptime);

        const embed = new EmbedBuilder()
            .setColor('Green')
            .setTitle('🕒 Bot Uptime')
            .setDescription(`He estado en línea durante **${uptime}**.`)
            .setTimestamp();

        await ensureReply(interaction, { embeds: [embed] });
    },
};
