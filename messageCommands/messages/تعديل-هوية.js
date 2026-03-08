const Discord = require("discord.js")
const userBase = require("../../Database/userBase")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `تعديل-هوية`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        const allowedRoleId = "1368126773195313173";
        if (!message.member.roles.cache.has(allowedRoleId)) {
            return message.reply({
                content: `**:x: | عـذراً، لـيـس لـديـك صـلاحـيـة اسـتـخـدام هـذا الأمـر**`
            });
        }

        let user = message.mentions.users.first();
        if (!user) {
            return message.reply({
                content: `**:x: | يـجـب عـلـيـك مـنـشـن الـشـخـص الـذي تـريـد تـعـديـل هـويـتـه**`
            });
        }

        let character = args[1];
        let only = ["1", "2", "3", "4"];
        if (!character || !only.includes(character)) {
            return message.reply({
                content: `**:x: | يـجـب عـلـيـك تـحـديـد رقـم الـشـخـصـيـة ( 1 / 2 / 3 / 4 )**`
            });
        }

        let userDb = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!userDb) {
            return message.reply({
                content: `**:x: | هـذا الـشـخـص لـيـس لـديـه بـيـانـات فـي الـسـيـرفـر**`
            });
        }

        let characterIndex = Number(character) - 1;
        let characterData = userDb.characters[characterIndex];

        if (!characterData || !characterData.id || !characterData.id.number) {
            return message.reply({
                content: `**:x: | هـذه الـشـخـصـيـة لـيـس لـديـهـا هـويـة**`
            });
        }

        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("تـعـديـل الـهـويـة")
            .setDescription(`**━━━━━━━━━━━━━━━━━━━━

<:emoji_215:1366865818775851139> الـمـسـتـخـدم: ${user}
<:emoji_215:1366865818775851139> الـشـخـصـيـة: \`${character}\`

━━━━━━━━━━━━━━━━━━━━

الـبـيـانـات الـحـالـيـة:

> رقـم الـهـويـة: \`${characterData.id.number}\`
> الاسـم الأول: \`${characterData.id.first || "غير محدد"}\`
> الاسـم الأخـيـر: \`${characterData.id.last || "غير محدد"}\`
> تـاريـخ الـمـيـلاد: \`${characterData.id.date || "غير محدد"}\`
> الـجـنـس: \`${characterData.id.gender || "غير محدد"}\`
> مـكـان الـمـيـلاد: \`${characterData.id.place || "غير محدد"}\`
> الـوظـيـفـة: \`${characterData.id.job || "غير محدد"}\`

━━━━━━━━━━━━━━━━━━━━

اخـتـر مـا تـريـد تـعـديـلـه:**`)
            .setThumbnail(user.displayAvatarURL())
            .setTimestamp();

        const selectMenu = new Discord.StringSelectMenuBuilder()
            .setCustomId(`edit_id_${user.id}_${characterIndex}_${message.author.id}`)
            .setPlaceholder("اخـتـر الـحـقـل الـمـراد تـعـديـلـه")
            .addOptions([
                {
                    label: "رقم الهوية",
                    description: `الحالي: ${characterData.id.number}`,
                    value: "number"
                },
                {
                    label: "الاسم الأول",
                    description: `الحالي: ${characterData.id.first || "غير محدد"}`,
                    value: "first"
                },
                {
                    label: "الاسم الأخير",
                    description: `الحالي: ${characterData.id.last || "غير محدد"}`,
                    value: "last"
                },
                {
                    label: "تاريخ الميلاد",
                    description: `الحالي: ${characterData.id.date || "غير محدد"}`,
                    value: "date"
                },
                {
                    label: "الجنس",
                    description: `الحالي: ${characterData.id.gender || "غير محدد"}`,
                    value: "gender"
                },
                {
                    label: "مكان الميلاد",
                    description: `الحالي: ${characterData.id.place || "غير محدد"}`,
                    value: "place"
                },
                {
                    label: "الوظيفة",
                    description: `الحالي: ${characterData.id.job || "غير محدد"}`,
                    value: "job"
                }
            ]);

        const row = new Discord.ActionRowBuilder().addComponents(selectMenu);

        await message.reply({ embeds: [embed], components: [row] });
    }
};
