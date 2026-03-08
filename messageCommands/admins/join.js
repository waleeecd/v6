const guildBase = require("../../Database/guildBase")
const whitelist = ["1260498471119486986"]
const { joinVoiceChannel } = require('@discordjs/voice');

module.exports = {
    name: `join`,
    run: async (client, message, args) => {
        if (!whitelist.includes(message.author.id)) return;

        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        let channelId = args[0]
        if (!channelId) return message.reply({
            content: `:x: | يجب عليك كتابة ايدي الروم الذي تريد البوت الدخول له`
        })

        const channel = await client.channels.fetch(channelId);
        if (!channel) return message.reply(':x: | لا استطيع ايجاد هذا الروم');
        
        if (channel.type !== 2) return message.reply(':x: | يجب عليك إرفاق ايدي روم صوتي فقط');

        try {
            joinVoiceChannel({
                channelId: channelId,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
                selfDeaf: true,
                selfMute: true
            });

            message.reply(`:white_check_mark: | تم الانضمام بنجاح إلي ${channel}`);
        } catch (error) {
            console.error(error);
            message.reply(':x: | فشل الانضمام للروم الصوتي حاول مرة آخرى بعد قليل');
        }

    }
};
