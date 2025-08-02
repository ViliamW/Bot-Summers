import { SlashCommandBuilder } from '@discordjs/builders';
import { EmbedBuilder } from 'discord.js';
import { ensureReply } from '../../events/interactionGuard.js';


export default {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Muestra el avatar\ de un usuario')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('El usuario del que obtener el avatar')
                .setRequired(false)),
    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;
        const avatarURL = user.displayAvatarURL({ dynamic: true, size: 1024 });

        const embed = new EmbedBuilder()
            .setColor('Random')
            .setTitle(`${user.tag}'s Avatar`)
            .setImage(avatarURL)
            .setTimestamp();

        await ensureReply(interaction, { embeds: [embed] });
    },
};
