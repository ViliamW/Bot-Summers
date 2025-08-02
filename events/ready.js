import { Events, ActivityType } from 'discord.js';

export default {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`¡Listo! Conectado como ${client.user.tag}`);

        setInterval(() => {
            let status = [
                { name: "Imperial Network", type: ActivityType.Playing },
                { name: "Documentación de Imperial Network", type: ActivityType.Watching },
                { name: "Apoderándome del mundo", type: ActivityType.Custom },
                { name: "Imperial Network", type: ActivityType.Streaming },
            ];
            let random = Math.floor(Math.random() * status.length);
            client.user.setActivity(status[random]);
        }, 5000);
    },
};

