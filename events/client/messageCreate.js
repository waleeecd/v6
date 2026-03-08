const Discord = require('discord.js'), { prefix } = require('../../configs/info.json')

module.exports = {
    name: 'messageCreate',
    run: async (message, client) => {        
        if (message.author.bot || !message.channel || !message.content.startsWith(prefix)) return;

        let args = message.content.slice(prefix.length).split(/ +/);

        const cmd = args.shift().toLowerCase();

        const command = client.messageCommands.get(cmd);
        if (!command) return;

        command.run(client, message, args, Discord);
    }
}
