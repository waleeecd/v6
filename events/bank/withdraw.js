const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    { checkNumber } = require("../../configs/functions");

const activeWithdrawals = new Map();

async function resetOldWithdrawals(client) {
    for (const userId of activeWithdrawals.keys()) {
        try {
            const user = await client.users.fetch(userId);
            await user.send({
                content: "**:warning: | تم إلغاء العملية القديمة للسحب بسبب إعادة تشغيل النظام أو انتهاء الوقت. يمكنك المحاولة مجددًا.**"
            });
        } catch {}
    }
    activeWithdrawals.clear();
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!client.resetWithdrawalsDone) {
            client.resetWithdrawalsDone = true;
            resetOldWithdrawals(client);
        }

        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("bank_withdraw")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id }) || new guildBase({ guild: interaction.guild.id });
            await db.save();

            let check = db.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك لأسـتـخـدام الـبـنـك**`,
                flags: [64]
            });

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) || new userBase({ guild: interaction.guild.id, user: interaction.user.id });
            await data.save();

            data = data.characters[check.character];
            if (data.clamped) return interaction.reply({
                flags: [64],
                content: `**<:OT_emoji_45:1367117681442160711> - أنـت مـكـلـبـش لا يـمـكـنـك أسـتـخـدام الـبـنـك**`
            });

            const modal = new Discord.ModalBuilder()
                .setCustomId(`withdrawMoney`)
                .setTitle('بـنـك سـاوث سـايـد الـدولـي');

            const money = new Discord.TextInputBuilder()
                .setCustomId('money')
                .setLabel("الـمـبـلـغ الـذي تـريـد سـحـبـه")
                .setPlaceholder("مثال: 2000")
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(money);
            modal.addComponents(row1);

            await interaction.showModal(modal);
        }

        if (interaction.customId === "withdrawMoney") {
            let data = await guildBase.findOne({ guild: interaction.guild.id }) || new guildBase({ guild: interaction.guild.id });
            await data.save();

            let check = data.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك لاستخدام البنك**`,
                flags: [64]
            });

            if (activeWithdrawals.has(interaction.user.id)) {
                return interaction.reply({
                    content: `**:x: | لديك عملية سحب جارية، يجب إنهاؤها أولاً بالتأكيد أو الإلغاء.**`,
                    flags: [64]
                });
            }

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            db = db.characters[check.character];

            let money = interaction.fields.getTextInputValue('money');
            if (checkNumber(money)) return interaction.reply({
                content: `**:x: | يجب كتابة المبلغ بشكل صحيح**`,
                flags: [64]
            });

            money = parseInt(money);
            if (db.bank < money) return interaction.reply({
                content: `**:x: | رصيد حسابك البنكي أقل من المبلغ الذي تريد سحبه**`,
                flags: [64]
            });

            activeWithdrawals.set(interaction.user.id, true);

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_224:1366866202236031007> - سـيـتـم إتـمـام عـمـلـيـة الـسـحـب هـل أنـت مـتـأكـد مـن إرادة إتـمـام الـعـمـلـيـة ؟**`);

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`withdrawConfirm_${money}_${check.character}`)
                    .setLabel("سـحـب")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId(`withdrawCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            );

            await interaction.reply({
                embeds: [embed],
                components: [row],
                flags: [64]
            });

            setTimeout(async () => {
                if (activeWithdrawals.has(interaction.user.id)) {
                    activeWithdrawals.delete(interaction.user.id);
                    try {
                        const reply = await interaction.fetchReply();
                        await interaction.editReply({
                            content: `**:hourglass: | تم فشل عملية السحب بسبب عدم التفاعل، يمكنك المحاولة مجددًا.**`,
                            embeds: [],
                            components: []
                        });
                    } catch {}
                }
            }, 2 * 60 * 1000);
        }

        if (interaction.customId.startsWith("withdrawConfirm")) {
            const [, money, characterIndex] = interaction.customId.split("_");
            const [moneyValue, charIndex] = [money, characterIndex].map(Number);

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            data = data.characters[charIndex];

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $inc: {
                        [`characters.${charIndex}.bank`]: -moneyValue,
                        [`characters.${charIndex}.cash`]: moneyValue
                    }
                }
            );

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_43:1367128329462874153> - تـم سـحـب مـبـلـغ ( ${moneyValue} ) مـن حـسـابـك الـبـنـكـي\n\n<:emoji_224:1366866202236031007> - South Bank .**`);

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: []
            });

            activeWithdrawals.delete(interaction.user.id);

            let guildData = await guildBase.findOne({ guild: interaction.guild.id });
            if (!guildData || !guildData.bank_log) return;

            let ch = interaction.guild.channels.cache.get(guildData.bank_log);
            if (!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_224:1366866202236031007> - تـم اتـمـام عـمـلـيـة سـحـب مـن قـبـل | ${interaction.user}\n\n<:emoji_43:1367128329462874153> - الـمـبـلـغ | ${moneyValue}\n\n<:emoji_252:1366866609414869092> - South Side System .**`)
                ]
            });
        }

        if (interaction.customId === "withdrawCancel") {
            activeWithdrawals.delete(interaction.user.id);
            await interaction.update({
                components: [],
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـسـحـب بـنـجـاح**`)
                ]
            });
        }
    }
};
