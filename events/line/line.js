const { lineImage } = require("../../configs/info.json")
module.exports = {
    name: `-خط`,
    run: async (message, client) => {
        if (message.content.startsWith("tyht") || message.content.startsWith("t6tu")) {
            if (!message.member.permissions.has("8")) return;

            message.delete();

            await message.channel.send({ files: [lineImage] })
        }
    }
};
