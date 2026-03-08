const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { checkImageURL, checkNumber } = require("../../configs/functions");

function message(choosen_headquarter, mission) {
    let row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
            .setCustomId(`deliveryContinue_${choosen_headquarter}_${mission}`)
            .setLabel("بـدء")
            .setStyle("Success")
    );

    let embed = new Discord.EmbedBuilder()
        .setColor("#470283")
        .setDescription(`> **<:SouthHS:1369757461065498675> - لأستكمال التوصيل قم بالضغط على زر ( بـدء ) بالاسفل**`)

    return { embeds: [embed], components: [row], flags: [64] }
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weedDelivery")) {
            const [, choosen_headquarter] = interaction.customId.split("_") // المقر المختار

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            let userData = data.characters[check.character]

            const headquarter = userData.headquarters.find(headquarter => headquarter.privateId == choosen_headquarter) // بيانات المقر من داتا بيز الشخص
            if (!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه**`
            })

            if (!Array.isArray(headquarter.safe)) {
                headquarter.safe = [];
            }

            let checkItem2 = headquarter.safe.find(item => item.item === "حشيش")
            if (!checkItem2 || checkItem2.count < headquarter.maxDelivery) return interaction.reply({
                content: `:x: | ليس لديك حشيش كافي للتوصيل ، يتطلب وجود **${headquarter.maxDelivery}** في خزنة المقر`,
                flags: [64]
            })

            checkItem2.count -= headquarter.maxDelivery // يخصم العدد من اللى في الخزنة
            headquarter.safe = headquarter.safe.filter(i => i.count > 0); // يفلتر الحشيش لو 0 يشيله

            data.characters[check.character] = userData;
            await data.save(); // حفظ التعديلات والتحديثات

            await interaction.update(message(choosen_headquarter, 0)) // رسالة Continue
        }

        if (interaction.customId.startsWith("deliveryContinue")) {
            const [, choosen_headquarter, mission] = interaction.customId.split("_") // المقر المختار

            const modal = new Discord.ModalBuilder()
                .setCustomId(`deliveryProof_${choosen_headquarter}_${mission}`)
                .setTitle('تـوصـيـل الـحـشـيـش');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`imageURL`)
                    .setLabel(`رابـط صـورة دلـيـل الـتـوصـيـل`)
                    .setPlaceholder(`مـثـل : https://i.imgur.com/RM9mmi0.png`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("deliveryProof")) {
            let [, choosen_headquarter, mission] = interaction.customId.split("_") // المقر المختار
            mission = Number(mission) + 1;

            let imageURL = interaction.fields.getTextInputValue('imageURL');
            let checkImage = await checkImageURL(imageURL)
            if (!checkImage) return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**> :x: | فشل التوصيل ، رابط الصورة غير صحيح**`)],
                flags: [64],
                components: []
            })

            let db = await guildBase.findOne({ guild: interaction.guild.id });

            let check = db.joins.find(c => c.user == interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | فشل التوصيل ، يجب تسجيل دخولك اولا`,
                flags: [64]
            });

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            let headquarter = data.headquarters.find(headquarter => headquarter.privateId == choosen_headquarter) // بيانات المقر في داتا بيز العضو
            if (!headquarter) return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**> :x: | فشل التوصيل ، لا استطيع ايجاد بيانات المقر ربما تم حذفه**`)],
                flags: [64],
                components: []
            })

            if (mission >= 5) {
                await interaction.update({
                    components: [],
                    content: `**<:South907:1369750926465699952> - أكـتـمـلـت عـمـلـيـة الـتـوصـيـل بـنـجـاح**`,
                    flags: [64],
                    embeds: []
                })
            } else {
                await interaction.update(message(choosen_headquarter, mission)) // رسالة Continue
            }

            // رسالة اللوق
            if (!db.deliveryLog) return;

            let channel = interaction.guild.channels.cache.get(db.deliveryLog)
            if (!channel) return;

            channel.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـص | ${interaction.user}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ( ${check.character + 1} )

<:emoji_220:1366866029304873010> - الـمـقـر | ( ${headquarter.location} )

<:SouthHS:1369757461065498675> - رقـم الـمـهـمـة | ( ${mission} )

<:emoji_214:1366865738094215198> - صـورة الـدلـيـل |**`)
                        .setImage(imageURL)
                ]
            })
        }
    }
};
