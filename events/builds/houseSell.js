const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName, checkNumber } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("houseSell")) {
            const [, choosen_build] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر`,
                flags: [64]
            })

            // استبيان معلومات البيع
            const modal = new Discord.ModalBuilder()
                .setCustomId(`sellModal_${choosen_build}`)
                .setTitle('بـيـع الـمـنـزل');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`buyerId`)
                    .setLabel(`أيـدي الـشـخـص الـمـشـتـري`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            let row2 = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`housePrice`)
                    .setLabel(`سـعـر الـبـيـت الـمـبـاع`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row, row2)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("sellModal")) {
            const [, choosen_build] = interaction.customId.split("_")
            let buyerId = interaction.fields.getTextInputValue('buyerId')
            let housePrice = interaction.fields.getTextInputValue('housePrice')

            if (buyerId === interaction.user.id) return interaction.reply({
                content: `**:x: - لا يمكنك بيع العقار لنفسك!**`,
                flags: [64]
            })

            const member = interaction.guild.members.cache.get(buyerId)
            if (!member) return interaction.reply({
                content: `:x: - فشلت عملية البيع ، لا أستطيع إيجاد عضو داخل هذا السيرفر بهذا الايدي \`${buyerId}\``,
                flags: [64]
            })

            if (member.user.bot) return interaction.reply({
                content: `**:x: - لا يمكنك بيع العقار لبوت!**`,
                flags: [64]
            })

            if (checkNumber(housePrice)) return interaction.reply({
                content: `**:x: - فشلت عملية البيع ، سعر البيت الذي قمت بإرفاقه غير صحيح**`,
                flags: [64]
            })

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let check = data.joins.find(c => c.user === buyerId)
            if (!check) return interaction.update({
                content: `**:x: - فشل استكمال البيع ، يجب على المشتري تسجيل دخوله لتتمكن من بيع العقار له**`,
                flags: [64],
                components: [],
                embeds: []
            })

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`confirmSell_${choosen_build}_${buyerId}_${housePrice}`)
                    .setStyle("Success")
                    .setLabel("إكـمـال الـعـمـلـيـة"),

                new Discord.ButtonBuilder()
                    .setCustomId(`cancelSell`)
                    .setStyle("Danger")
                    .setLabel("إلـغـاء الـعـمـلـيـة")
            )

            const alertEmbed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_211:1366863662563721347> - تـحـذيـر قـبـل إتـمـام الـبـيـع

<:emoji_224:1366866183781089282> | في حال وجود أغراض داخل خزنة العقار سوف يتم نقلها للمشتري

<:emoji_224:1366866183781089282> | في حال وجود سيارات داخل كراج العقار سوف يتم نقلها للمشتري**`)

            await interaction.update({
                embeds: [alertEmbed],
                components: [row],
                flags: [64]
            })
        }

        if (interaction.customId === "cancelSell") {
            await interaction.update({
                embeds: [],
                components: [],
                flags: [64],
                content: `**:white_check_mark: - تم إلغاء عملية بيع العقار بنجاح**`
            })
        }

        if (interaction.customId.startsWith("confirmSell")) {
            const [, choosen_build, buyerId, housePrice] = interaction.customId.split("_");

            let guildData = await guildBase.findOne({ guild: interaction.guild.id })

            let check = guildData.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[check.character];

            const build = userData.builds.find(build => build.privateId == choosen_build) // بيانات البيت من داتا بيز الشخص
            if (!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            let member = interaction.guild.members.cache.get(buyerId)
            if (!member) return interaction.reply({
                content: `:x: - فشلت عملية البيع ، لا أستطيع إيجاد عضو داخل هذا السيرفر بهذا الايدي \`${buyerId}\``,
                flags: [64]
            })

            const sellerId = interaction.user.id // ايدي البائع
            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`acceptSell_${interaction.guild.id}_${choosen_build}_${sellerId}_${housePrice}`)
                    .setStyle("Success")
                    .setLabel("قـبـول الـشـراء"),

                new Discord.ButtonBuilder()
                    .setCustomId(`rejectSell_${sellerId}_${interaction.guild.id}`)
                    .setStyle("Danger")
                    .setLabel("رفـض الـشـراء")
            )

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_214:1366865738094215198> - عـرض بـيـع عـقـار

<:emoji_215:1366865818775851139> - مـن الـعـضـو | ${interaction.user} ( \`${interaction.user.id}\` )

<:emoji_289:1366866888012988476> - أسـم الـعـقـار | ( ${build.name} )
🚗 - سـعـة الـكـراج | ( ${build.garage} )
📦 - سـعـة الـمـخـزن | ( ${build.storage} )
<:emoji_217:1366865933066567871> - مـكـان الـعـقـار | ( ${build.location || "Unknown"} )
<:emoji_43:1367128329462874153> - سـعـر الـعـقـار | ( ${build.price} )

<:emoji_43:1367128329462874153> - الـسـعـر الـمـعـروض لـلـبـيـع | ( ${housePrice} )**`)

            member.send({
                embeds: [embed],
                components: [row]
            }).then(() => {
                return interaction.update({
                    components: [],
                    embeds: [],
                    content: `**:white_check_mark: | تم إرسال عرضك للعضو ${member} بنجاح**`,
                    flags: [64]
                });
            }).catch(() => {
                return interaction.update({
                    components: [],
                    embeds: [],
                    content: `**:x: | فشلت عملية البيع ، حدث خطأ أثناء إرسال العرض للعضو ${member}**`,
                    flags: [64]
                });
            })
        }

        if(interaction.customId.startsWith("rejectSell")) {
            const [, sellerId, guildId] = interaction.customId.split("_");

            await interaction.update({
                content: `**:white_check_mark: - تم رفض عرض بيع العقار بنجاح**`,
                components: []
            })

            let u = client.guilds.cache.get(guildId)?.members.cache.get(sellerId)
            if (u) { // يبعت للبائع تنبيه ان المشتري رفض العرض
                u.user.send({
                    content: `**:white_check_mark: | قام العضو ${interaction.user} رفض عرض بيع العقار الذي ارسلته إليه**`
                }).catch(() => 0)
            }
        }

        if (interaction.customId.startsWith("acceptSell")) {
            let [, guildId, choosen_build, sellerId, housePrice] = interaction.customId.split("_"); // sellerId = ايدي البائع "صاحب العقار" 
            const buyerId = interaction.user.id // ايدي المشتري

            let guildData = await guildBase.findOne({ guild: guildId })

            let check1 = guildData.joins.find(c => c.user === buyerId) // فحص تسجيل دخول المشتري
            if (!check1) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let check2 = guildData.joins.find(c => c.user === sellerId) // فحص تسجيل دخول البائع صاحب العقار
            if (!check2) return interaction.reply({
                content: `**:x: | لا يمكنك استخدام الزر حتى يقوم البائع بتسجيل دخوله اولا**`,
                flags: [64]
            })

            let db1 = await userBase.findOne({ guild: guildId, user: buyerId });
            const buyerData = db1.characters[check1.character]; // شخصية المشتري

            let db2 = await userBase.findOne({ guild: guildId, user: sellerId });
            const sellerData = db2.characters[check2.character]; // شخصية البائع

            const build = sellerData.builds.find(build => build.privateId == choosen_build) // بيانات البيت من داتا بيز البائع
            if (!build) return interaction.update({
                components: [],
                content: `**:x: | فشلت عملية الشراء ، لا أستطيع إيجاد هذا العقار في بيانات البائع ربما تم بيعه أو حذفه**`
            })

            housePrice = Number(housePrice)

            if (buyerData.bank < housePrice) return interaction.reply({
                content: `**:x: | رصيدك في البنك أقل من السعر المعروض للبيع**`,
                flags: [64]
            })

            await userBase.bulkWrite([
                // تحديثات البائع
                {
                    updateOne: {
                        filter: { guild: guildId, user: sellerId },
                        update: {
                            $inc: { [`characters.${check2.character}.bank`]: housePrice }, // يضيف الفلوس في حساب بنك البائع
                            $pull: {
                                [`characters.${check2.character}.builds`]: { privateId: build.privateId }, // يشيل البيت من بيانات البائع
                                [`characters.${check2.character}.cars`]: { carId: { $in: build.cars.map(c => c.carId) } } // يشيل السيارات من بيانات البائع
                            }
                        }
                    }
                },

                // تحديثات المشتري
                {
                    updateOne: {
                        filter: { guild: guildId, user: buyerId },
                        update: {
                            $inc: { [`characters.${check1.character}.bank`]: -housePrice }, // يخصم الفلوس من حساب بنك المشتري
                            $push: {
                                [`characters.${check1.character}.builds`]: build, // يضيف البيت في بيانات المشتري
                                [`characters.${check1.character}.cars`]: { $each: build.cars } // يضيف السيارات في سيارات الشخصية
                            }
                        }
                    }
                }
            ]);

            await interaction.update({
                components: [],
                content: `**:white_check_mark: | تم شراء العقار بنجاح وخصم \`${housePrice}\` من رصيدك البنكي**`
            }) // يشيل الازرار من الرسالة ويقوله تم الشراء

            let u = client.guilds.cache.get(guildId)?.members.cache.get(sellerId)
            if (u) { // يبعت للبائع تنبيه ان البيت اتباع وجاله الفلوس
                u.user.send({
                    content: `**:white_check_mark: | لقد حصلت على \`${housePrice}\` في رصيدك البنكي من بيع العقار للعضو ${interaction.user}**`
                }).catch(() => 0)
            }

            // رسالة اللوق
            let channel = client.channels.cache.get(guildData.real_estateLog)
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم بـيـع عـقـار بـنـجـاح

<:emoji_215:1366865818775851139> - مـن قـبـل الـعـضـو | <@${sellerId}>

<:emoji_215:1366865818775851139> - إلـى الـعـضـو | ${interaction.user}

<:GCRP:1352677184019366050> - أسـم الـعـقـار | ${build.name}

<:emoji_43:1367128329462874153> - مـقـابـل | ${housePrice}**`)]
            })
        }

    }
};
