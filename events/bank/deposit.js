const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    { checkNumber } = require("../../configs/functions");

const activeDeposits = new Map(); // منع التكرار في الإيداع

async function resetOldDeposits(client) {
    for (const userId of activeDeposits.keys()) {
        try {
            const user = await client.users.fetch(userId);
            await user.send({
                content: "**:warning: | تم إلغاء العملية القديمة للإيداع بسبب إعادة تشغيل النظام أو انتهاء الوقت. يمكنك المحاولة مجددًا.**"
            });
        } catch {}
    }
    activeDeposits.clear();
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!client.resetDepositsDone) {
            client.resetDepositsDone = true;
            resetOldDeposits(client);
        }

        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("bank_deposit")) {
            if (activeDeposits.has(interaction.user.id)) {
                return interaction.reply({
                    content: `**:x: | لـديـك عـمـلـيـة إيـداع جـاريـة، يـجـب إنهـاؤهـا أولاً بـالـتـأكـيد أو الإلـغـاء.**`,
                    flags: [64]
                });
            }

            let db = await guildBase.findOne({ guild: interaction.guild.id }) || new guildBase({ guild: interaction.guild.id });
            await db.save();

            let check = db.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تــسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن أسـتـخـدام الـبـنـك **`,
                flags: [64]
            });

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) || new userBase({ guild: interaction.guild.id, user: interaction.user.id });
            await data.save();

            data = data.characters[check.character];
            if (data.clamped) return interaction.reply({
                flags: [64],
                content: `**<:OT_emoji_45:1367117681442160711> - أنـت مـكـلـبـش لا يـمـكـنـك إسـتـخـدام الـبـنـك**`
            });

            // ❌ تمت إزالة شرط الأكل والشرب هنا

            const modal = new Discord.ModalBuilder()
                .setCustomId(`depositMoney`)
                .setTitle('بـنـك سـاوث سـايـد الـدولـي');

            const money = new Discord.TextInputBuilder()
                .setCustomId('money')
                .setLabel("الـمـبـلـغ الـذي تـريـد إيـداعـه")
                .setPlaceholder("أكـتـب الـمـبـلـغ الـذي تـريـد إيـداعـه")
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(money);
            modal.addComponents(row1);

            await interaction.showModal(modal);
        }

        if (interaction.customId === "depositMoney") {
            let dataGuild = await guildBase.findOne({ guild: interaction.guild.id });
            let check = dataGuild?.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تــسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن أسـتـخـدام الـبـنـك **`,
                flags: [64]
            });

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            db = db.characters[check.character];

            if (db.clamped) return interaction.reply({
                flags: [64],
                content: `**<:OT_emoji_45:1367117681442160711> - أنـت مـكـلـبـش لا يـمـكـنـك إسـتـخـدام الـبـنـك**`
            });

            // ❌ تمت إزالة شرط الأكل والشرب هنا

            let money = interaction.fields.getTextInputValue('money');
            if (checkNumber(money)) return interaction.reply({
                content: `**:x: | يـجـب عـلـيـك ذكـر الـمـبـلـغ بـشـكـل صـحـيـح **`,
                flags: [64]
            });

            money = parseInt(money);
            if (db.cash < money) return interaction.reply({
                content: `**:x: | رصـيـد حـسـابـك الـكـاش أقـل مـن الـمـبـلـغ الـذي تـريـد إيـداعـه**`,
                flags: [64]
            });

            activeDeposits.set(interaction.user.id, true);

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_224:1366866202236031007> - سـيـتـم إتـمـام عـمـلـيـة الإيـداع هـل أنـت مـتـأكـد من إرادة إتـمـام الـعـمـلـيـة ؟**`);

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`depositConfirm_${money}_${check.character}`)
                    .setLabel("إيـداع")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId(`depositCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            );

            await interaction.reply({
                embeds: [embed],
                components: [row],
                flags: [64]
            });

            setTimeout(async () => {
                if (activeDeposits.has(interaction.user.id)) {
                    activeDeposits.delete(interaction.user.id);
                    try {
                        const reply = await interaction.fetchReply();
                        await interaction.editReply({
                            content: `**:hourglass: | تـم فـشـل عـمـلـيـة الإيـداع بـسـبب عـدم الـتـفـاعـل، يـمـكـنـك الـمـحـاولـة مـجـددًا.**`,
                            embeds: [],
                            components: []
                        });
                    } catch (e) {
                        console.error("فشل في تعديل الرسالة عند انتهاء الوقت:", e);
                    }
                }
            }, 2 * 60 * 1000);
        }

        if (interaction.customId.startsWith("depositConfirm")) {
            const [, money, characterIndex] = interaction.customId.split("_");
            const [moneyValue, charIndex] = [money, characterIndex].map(Number);

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            data = data.characters[charIndex];

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $inc: {
                        [`characters.${charIndex}.cash`]: -moneyValue,
                        [`characters.${charIndex}.bank`]: moneyValue
                    }
                }
            );

            const embed = new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_217:1366865864485245031> - تـم إبـداع مـبـلـغ ( ${moneyValue} ) إلـى حـسـابـك الـبـنـكـي\n\n<:emoji_224:1366866202236031007> - South Bank**`);

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: []
            });

            activeDeposits.delete(interaction.user.id);

            let guildData = await guildBase.findOne({ guild: interaction.guild.id });
            if (!guildData || !guildData.bank_log) return;
            let ch = interaction.guild.channels.cache.get(guildData.bank_log);
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_224:1366866202236031007> - تـم إتـمـام عـمـلـيـة إيـداع مـن قـبـل | ${interaction.user}\n\n<:emoji_217:1366865864485245031> - المبلغ | ${moneyValue}\n\n<:emoji_252:1366866609414869092> - South Side System .**`)]
            });
        }

        if (interaction.customId === "depositCancel") {
            activeDeposits.delete(interaction.user.id);
            await interaction.update({
                components: [],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الإيـداع بـنـجـاح**`)]
            });
        }
    }
};
