const { readdirSync } = require("node:fs")

module.exports = async (client) => {
    const folders = readdirSync(process.cwd() + '/messageCommands').filter(file => !file.endsWith('.js'))

    for (const folder of folders) {
        const files = readdirSync(process.cwd() + `/messageCommands/${folder}`).filter(file => file.endsWith('.js'))

        for (const file of files) {
            try {
                const command = require(`../messageCommands/${folder}/${file}`)
                if(!command.name) {
                    console.log(`ملف بدون اسم أمر: ${folder}/${file}`);
                    continue;
                }
                client.messageCommands.set(command.name, command)
                if (Array.isArray(command.aliases)) {
                    for (const alias of command.aliases) {
                        client.messageCommands.set(alias, command);
                    }
                }
                console.log(`تم تحميل أمر كتابي: ${command.name} من ${folder}/${file}`);
            } catch (err) {
                console.error(`خطأ في تحميل ${folder}/${file}:`, err);
            }
        }
    }
}