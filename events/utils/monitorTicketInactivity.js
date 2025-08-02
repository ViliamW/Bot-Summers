export function monitorTicketInactivity(channel, minutes = 30, client) {
  const timeoutMs = minutes * 60 * 1000;

  setTimeout(async () => {
    try {
      const cached = channel.guild.channels.cache.get(channel.id);
      if (!cached) {
        console.warn(`⏱️ Monitor abortado: canal ${channel.id} ya no existe.`);
        return;
      }

      const messages = await cached.messages.fetch({ limit: 25 });
      const isInactive = messages.every(msg => Date.now() - msg.createdTimestamp > timeoutMs);

      if (isInactive) {
        await cached.send('⚠️ Ticket cerrado por inactividad.');
        setTimeout(() => cached.delete(), 5000);
      }
    } catch (err) {
      console.error('❌ Error en monitor de inactividad:', err.message);
    }
  }, timeoutMs);
}
