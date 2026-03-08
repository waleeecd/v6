const { readdirSync, statSync } = require("node:fs")
const path = require("node:path")

module.exports = async (client) => {
    const eventsPath = path.join(process.cwd(), 'events');
    const folders = readdirSync(eventsPath).filter(file => {
        const fullPath = path.join(eventsPath, file);
        return statSync(fullPath).isDirectory();
    });

    console.log(`[EVENTS] Found folders: ${folders.join(', ')}`);

    for (const folder of folders) {
        const folderPath = path.join(eventsPath, folder);
        const files = readdirSync(folderPath).filter(file => file.endsWith('.js'));

        console.log(`[EVENTS] Folder "${folder}" has ${files.length} files: ${files.join(', ')}`);

        for (const file of files) {
            const filePath = path.join(folderPath, file);

            try {
                const event = require(filePath);
                if (!event.name) {
                    console.log(`[EVENTS] Skipped: ${folder}/${file} (no name)`);
                    continue;
                }

                client.on(event.name, (...args) => event.run(...args, client));
                console.log(`[EVENTS] ✅ Loaded: ${folder}/${file} -> ${event.name}`);
            } catch (err) {
                console.error(`[EVENTS] ❌ Error loading ${folder}/${file}:`, err.message);
            }
        }
    }
}
