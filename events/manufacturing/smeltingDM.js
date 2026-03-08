const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json")
    , smelting = require('./smelting');

const smeltedNames = {
    "الالمنيوم": "الالمنيوم_مصهور",
    "حديد": "حديد_مصهور",
    "بارود": "بارود_مصهور",
    "بلاستيك": "بلاستيك_مصهور"
};

module.exports = {
    name: `messageCreate`,
    run: async (message, client) => {
        if (message.author.bot) return;
        if (message.channel.type !== Discord.ChannelType.DM) return;

        const userData = smelting.imageVerification.get(message.author.id);
        if (!userData || !userData.waitingForImage) return;

        const attachment = message.attachments.first();
        if (!attachment || !attachment.contentType?.startsWith('image/')) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - يـجـب إرسـال صـورة فـقـط**`)]
            })
        }

        userData.userImage = attachment.url;
        userData.waitingForImage = false;
        userData.client = client;
        smelting.imageVerification.set(message.author.id, userData);

        try {
            const guild = client.guilds.cache.get(userData.guildId);
            if (guild) {
                const db = await guildBase.findOne({ guild: userData.guildId });
                if (db && db.make_log) {
                    const logChannel = guild.channels.cache.get(db.make_log);
                    if (logChannel) {
                        const logEmbed = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_252:1366866609414869092> - لـوق تـحـقـق الـصـهـر

<:emoji_215:1366865818775851139> - الـشـخـص | <@${message.author.id}>

<:emoji_226:1366866268610625558> - صـورة الـمـوقـع الـمـطـلـوب:**`)
                            .setImage(userData.locationImage)

                        const logEmbed2 = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_226:1366866313791672490> - صـورة الـمـسـتـخـدم:**`)
                            .setImage(userData.userImage)

                        logChannel.send({ embeds: [logEmbed, logEmbed2] })
                    }
                }
            }
        } catch (e) {
            console.error('Error sending log:', e);
        }

        let check;
        let characterData;
        try {
            const db = await guildBase.findOne({ guild: userData.guildId });
            check = db?.joins.find(c => c.user === message.author.id);
            if (check) {
                const userDb = await userBase.findOne({ guild: userData.guildId, user: message.author.id });
                characterData = userDb?.characters[check.character];
            }
        } catch (e) {
            console.error('Error fetching user data:', e);
        }

        const resources = ["الالمنيوم", "حديد", "بارود", "بلاستيك"];
        const availableResources = [];

        if (characterData) {
            for (const resource of resources) {
                const invItem = characterData.inv.find(i => i.item === resource);
                if (invItem && invItem.count >= 100) {
                    availableResources.push({
                        label: itemName(resource),
                        value: resource,
                        emoji: emojis[resource],
                        description: `لـديـك ${invItem.count} حـبـة`
                    });
                }
            }
        }

        if (availableResources.length === 0) {
            smelting.imageVerification.delete(message.author.id);
            return message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك مـوارد كـافـيـة لـلـصـهـر (100 عـلـى الأقـل)**`)]
            })
        }

        const successEmbed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&")
            .setDescription(`**<:South907:1369750926465699952> - تـم الـتـحـقـق بـنـجـاح!

<:emoji_226:1366866268610625558> - اخـتـر الـمـواد الـتـي تـريـد صـهـرهـا
<:emoji_285:1366866941947674794> - يـمـكـنـك اخـتـيـار مـادة واحـدة أو مـادتـيـن
<:emoji_220:1366866029304873010> - كـل 100 حـبـة = 1 حـبـة مـصـهـورة**`)

        const row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId(`smeltingMaterials_menu`)
                .setMaxValues(Math.min(2, availableResources.length))
                .setMinValues(1)
                .setPlaceholder("اخـتـر الـمـواد لـلـصـهـر")
                .addOptions(availableResources)
        )

        await message.reply({
            embeds: [successEmbed],
            components: [row]
        })
    }
};