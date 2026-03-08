const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    { checkNumber } = require("../../configs/functions.js");

const activeTransfers = new Map(); // منع التكرار في التحويل

async function resetOldTransfers(client) {
    for (const userId of activeTransfers.keys()) {
        try {
            const user = await client.users.fetch(userId);
            await user.send({
                content: "**:warning: | تم إلغاء العملية القديمة بسبب إعادة تشغيل النظام أو انتهاء الوقت. يمكنك المحاولة مجددًا.*"
            });
        } catch {}
    }
    activeTransfers.clear();
}

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        if (!client.resetDone) {
            client.resetDone = true;
            resetOldTransfers(client);
        }

        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        // 1. عند الضغط على زر بدء التحويل
        if (interaction.customId === "bank_transfer") {
            if (activeTransfers.has(interaction.user.id)) {
                return interaction.reply({
                    content: "**:x: | لديك عملية تحويل جارية، يجب إنهاؤها أولاً بالتأكيد أو الإلغاء.**",
                    ephemeral: true
                });
            }

            let db = await guildBase.findOne({ guild: interaction.guild.id }) || new guildBase({ guild: interaction.guild.id });
            await db.save();

            let check = db.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: "**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام البنك**",
                ephemeral: true
            });

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) || new userBase({ guild: interaction.guild.id, user: interaction.user.id });
            await data.save();

            data = data.characters[check.character];
            if (data.clamped) return interaction.reply({
                ephemeral: true,
                content: "**<:OT_emoji_45:1367117681442160711> - أنـت مـكـلـبـش لا يـمـكـنـك أسـتـخـدام الـبـنـك**"
            });

            const modal = new Discord.ModalBuilder()
                .setCustomId("transferMoneyModal")
                .setTitle('بـنـك سـاوث سـايـد الـدولـي');

            const IdNumber = new Discord.TextInputBuilder()
                .setCustomId('id_number')
                .setLabel("رقم الهوية الذي تريد التحويل عليها")
                .setPlaceholder("مـثـل : 123456")
                .setStyle(Discord.TextInputStyle.Short)
                .setRequired(true);

            const idName = new Discord.TextInputBuilder()
                .setCustomId('idName')
                .setLabel("اسم الهوية الذي تريد التحويل عليها")
                .setPlaceholder("مـثـل : حسام شلفة")
                .setStyle(Discord.TextInputStyle.Short)
                .setRequired(true);

            const money = new Discord.TextInputBuilder()
                .setCustomId('money')
                .setLabel("المبلغ الذي تريد تحويله")
                .setPlaceholder("مـثـل : 2000")
                .setStyle(Discord.TextInputStyle.Short)
                .setRequired(true);

            const row1 = new Discord.ActionRowBuilder().addComponents(IdNumber);
            const row2 = new Discord.ActionRowBuilder().addComponents(idName);
            const row3 = new Discord.ActionRowBuilder().addComponents(money);

            modal.addComponents(row1, row2, row3);
            await interaction.showModal(modal);
        }

        // 2. عند إرسال بيانات النموذج
        else if (interaction.isModalSubmit() && interaction.customId === "transferMoneyModal") {
            let dataGuild = await guildBase.findOne({ guild: interaction.guild.id });
            let check = dataGuild?.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: "**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام البنك**",
                ephemeral: true
            });

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!userData) return interaction.reply({
                content: "**:x: | لم يتم العثور على بياناتك**",
                ephemeral: true
            });

            let characterData = userData.characters[check.character];
            if (characterData.clamped) return interaction.reply({
                content: "**<:OT_emoji_45:1367117681442160711> - أنت مكبلش لا يمكنك استخدام البنك**",
                ephemeral: true
            });

            let idNumber = interaction.fields.getTextInputValue('id_number');
            if (checkNumber(idNumber)) return interaction.reply({
                content: "**:x: - يجب عليك كتابة رقم الهوية بشكل صحيح**",
                ephemeral: true
            });
            idNumber = parseInt(idNumber);

            const recipientData = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: { "id.number": idNumber }
                }
            });

            if (!recipientData) return interaction.reply({
                content: `**:x: - لا يوجد هوية بهذا الرقم ${idNumber}، تأكد من الرقم وحاول مرة أخرى**`,
                ephemeral: true
            });

            if (recipientData.user === interaction.user.id) return interaction.reply({
                content: "**:x: | لا يمكنك تحويل أموال لنفسك**",
                ephemeral: true
            });

            let money = interaction.fields.getTextInputValue('money');
            if (checkNumber(money)) return interaction.reply({
                content: "**:x: | يجب عليك كتابة المبلغ المراد تحويله بشكل صحيح**",
                ephemeral: true
            });
            money = parseInt(money);

            if (characterData.bank < money) return interaction.reply({
                content: "**:x: | رصيدك في البنك أقل من المبلغ الذي تريد تحويله**",
                ephemeral: true
            });

            // إيجاد رقم شخصية المستلم
            const recipientCharIndex = recipientData.characters.findIndex(c => c && c.id.number === idNumber);

            // منع التحويل من شخصية أولى لشخصية ثانية
            if (check.character === 0 && recipientCharIndex === 1) {
                return interaction.reply({
                    content: `**:x: - لا يمكنك التحويل لشخص مسجل دخوله في الشخصية الثانية إذا كنت أنت في الشخصية الأولى**`,
                    ephemeral: true
                });
            }

            if (activeTransfers.has(interaction.user.id)) {
                return interaction.reply({
                    content: "**:x: | لديك عملية تحويل جارية يجب إنهاؤها أولاً بالتأكيد أو الإلغاء.**",
                    ephemeral: true
                });
            }
            activeTransfers.set(interaction.user.id, true);

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_224:1366866202236031007> - سـيـتـم إتـمـام عـمـلـيـة الـتـحـويـل هـل أنـت مـتـأكـد مـن إتـمـام الـعـمـلـيـة ؟**`);

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`transferConfirm_${money}_${check.character}_${recipientData.user}_${recipientCharIndex}_${idNumber}`)
                    .setLabel("تـحـويـل")
                    .setStyle(Discord.ButtonStyle.Success),
                new Discord.ButtonBuilder()
                    .setCustomId("transferCancel")
                    .setLabel("إلـغـاء")
                    .setStyle(Discord.ButtonStyle.Danger)
            );

            await interaction.reply({
                embeds: [embed],
                components: [row],
                ephemeral: true
            });

            setTimeout(async () => {
                if (activeTransfers.has(interaction.user.id)) {
                    activeTransfers.delete(interaction.user.id);
                    try {
                        await interaction.editReply({
                            content: "**:hourglass: | تم فشل عملية التحويل بسبب عدم التفاعل، يمكنك المحاولة مجدداً.**",
                            components: [],
                            embeds: []
                        });
                    } catch {}
                }
            }, 2 * 60 * 1000);
        }

        // 3. عند ضغط زر تأكيد التحويل
        else if (interaction.isButton() && interaction.customId.startsWith("transferConfirm")) {
            const [, money, charIndex, recipientUserId, recipientCharIndex, idNumber] = interaction.customId.split("_");
            const moneyValue = Number(money);
            const characterIndex = Number(charIndex);
            const recipientCharIdx = Number(recipientCharIndex);
            const idNum = Number(idNumber);

            let senderData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            senderData = senderData.characters[characterIndex];

            let recipientData = await userBase.findOne({ guild: interaction.guild.id, user: recipientUserId }) || new userBase({ guild: interaction.guild.id, user: recipientUserId });
            await recipientData.save();

            await userBase.bulkWrite([
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: interaction.user.id },
                        update: { $inc: { [`characters.${characterIndex}.bank`]: -moneyValue } }
                    }
                },
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: recipientUserId },
                        update: { $inc: { [`characters.${recipientCharIdx}.bank`]: moneyValue } }
                    }
                }
            ]);

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_215:1366865818775851139> - تـم الـتـحـويـل لـصـاحـب الـهـويـة | ${idNum}\n\n<:emoji_250:1366866402132099124> - بـأسـم | ${senderData.id.first}\n\n<:emoji_43:1367128329462874153> - الـمـبـلـغ | ${moneyValue}\n\n<:emoji_224:1366866202236031007> - South Bank.**`);

            await interaction.update({ embeds: [embed], components: [] });

            activeTransfers.delete(interaction.user.id);

            interaction.user.send({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_250:1366866402132099124> - إيـصـال تـحـويـل\n\n<:South907:1369750926465699952> - تـم الـتـحـويـل لـصـاحـب الـهـويـة | ${idNum}\n\n<:emoji_43:1367128329462874153> - بـمـبـلـغ | ${moneyValue}\n\n<:emoji_215:1366865818775851139> - بـأسـم | ${senderData.id.first}\n\n<:emoji_224:1366866202236031007> - South Bank.**`) ]
            }).catch(() => {});

            let member = interaction.guild.members.cache.get(recipientUserId);
            if (member) {
                member.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_224:1366866202236031007> - حـوالـة واردة\n\n<:emoji_215:1366865818775851139> - عـزيـزي عـمـيـل سـاوث بـنـك | ${recipientData.characters[recipientCharIdx].id.first}\n\n<:emoji_43:1367128329462874153> - تـم تـحـويـل ( ${moneyValue} ) مـن قـبـل | ${senderData.id.first}\n\n<:emoji_224:1366866202236031007> - South Bank.**`) ]
                }).catch(() => {});
            }

            let guildData = await guildBase.findOne({ guild: interaction.guild.id });
            if (guildData && guildData.bank_log) {
                let ch = interaction.guild.channels.cache.get(guildData.bank_log);
                if (ch) {
                    ch.send({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_224:1366866202236031007> - تـم إتـمـام عـمـلـيــة تـحـويـل مـن قـبـل | ${interaction.user}\n\n<:emoji_215:1366865818775851139> - الـمـسـتـلـم | <@${recipientUserId}>\n\n<:emoji_43:1366866202236031007> - الـمـبـلـغ | ${moneyValue}\n\n<:emoji_252:1366866609414869092> - South Side System.**`) ]
                    });
                }
            }
        }

        // 4. إلغاء التحويل
        else if (interaction.isButton() && interaction.customId === "transferCancel") {
            activeTransfers.delete(interaction.user.id);
            await interaction.update({
                components: [],
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription("**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـتـحـويـل بـنـجـاح**")]
            });
        }
    }
};
