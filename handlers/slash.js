const { readdirSync } = require("node:fs");
const { guildID } = require("../configs/info.json");

module.exports = async (client) => {
    const folders = readdirSync(process.cwd() + '/slashCommands').filter(file => !file.endsWith('.js'))
    const array = [];

    for (const folder of folders) {
        const files = readdirSync(process.cwd() + `/slashCommands/${folder}`).filter(file => file.endsWith('.js'))

        for (const file of files) {
            const command = require(`../slashCommands/${folder}/${file}`)
            if (!command.name) return;

            client.slashCommands.set(command.name, command);
            array.push(command);
        }
    }

    client.on("ready", async () => {
        let guild = client.guilds.cache.get(guildID)
        await guild?.commands.set(array)
    });
}