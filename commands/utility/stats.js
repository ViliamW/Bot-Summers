import { SlashCommandBuilder } from '@discordjs/builders';
import { EmbedBuilder, version } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';

import os from 'os';


export default {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Muestra estadísticas del bot.'),
    async execute(interaction) {
        const { client } = interaction;
        const uptime = formatDuration(client.uptime);
        const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
        const totalGuilds = client.guilds.cache.size;
        const totalUsers = client.users.cache.size;
        const nodeVersion = process.version;
        const discordJsVersion = version;
        const cpuModel = os.cpus()[0].model;

        const embed = new EmbedBuilder()
            .setColor('Purple')
            .setTitle('📊 Bot estadisticas')
            .addFields(
                { name: 'Tiempo de actividad', value: uptime, inline: true },
                { name: 'Uso de memoria', value: `${memoryUsage} MB`, inline: true },
                { name: 'Servers', value: `${totalGuilds}`, inline: true },
                { name: 'Users', value: `${totalUsers}`, inline: true },
                { name: 'Node.js', value: nodeVersion, inline: true },
                { name: 'discord.js', value: `v${discordJsVersion}`, inline: true },
                { name: 'CPU', value: cpuModel, inline: false },
            )
            .setTimestamp();

        await ensureReply(interaction, { embeds: [embed] });
    },
};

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
