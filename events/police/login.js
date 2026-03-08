const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    { addPolicePoint } = require('../../configs/functions'),
    userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("loginpolice_")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id, policejoins: [] });
                await data.save();
            }

            let check = data.joins?.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في القيم حتى تتمكن من استخدام الزر`,
                flags: [64]
            });

            let userDoc = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!userDoc) return interaction.reply({ content: `:x: | لم يتم العثور على بياناتك`, flags: [64] });

            let char = userDoc.characters?.[check.character];
            if (!char) return interaction.reply({ content: `:x: | شخصيتك غير موجودة`, flags: [64] });

            if (char.id?.job !== "police" && !interaction.member.roles.cache.has(data.police_high)) {
                return interaction.reply({
                    content: `:x: - هذا الزر للعساكر فقط`,
                    flags: [64]
                });
            }

            // دالة ترجع نص قائمة المباشرين (منشن + اسم الشخصية)
            const renderList = () => {
                const rows = (data.policejoins || []).map((b, i) =>
                    `${i + 1} - <@${b.user}> ${b.name} <a:90:1367113171801870420>`
                );
                return `**<:emoji_222:1366866131754811475> - قـائـمـة الـمـبـاشـريـن .\n\n${rows.length ? rows.join("\n") : "لا يوجد أحد مباشراً حالياً"}\n\n\`\` Police System . \`\`**`;
            };

            let value = interaction.customId.split("_")[1];
            const logChannel = interaction.guild.channels.cache.get("1395099584161910895"); // روم اللوق

            if (value === "join") {
                await addPolicePoint(interaction.guild.id, interaction.user.id, check.character, "login", 0);

                if (data.policejoins?.some(c => c.user === interaction.user.id)) {
                    return interaction.reply({
                        content: `:x: | أنت مسجل دخول بالفعل`,
                        flags: [64]
                    });
                }

                // نتأكد الحقل موجود
                if (!Array.isArray(data.policejoins)) data.policejoins = [];

                data.policejoins.push({ user: interaction.user.id, name: char.id?.first || "غير معروف", character: check.character });
                await data.save();

                let listChannel = interaction.guild.channels.cache.get(data.joinChannels?.list);
                if (!listChannel) return interaction.reply({ content: `:x: | لا استطيع إيجاد روم قائمة المباشرين`, flags: [64] });

                let listMessage = await listChannel.messages.fetch(data.listMessage).catch(() => null);
                if (!listMessage) return interaction.reply({ content: `:x: | لا أستطيع إيجاد رسالة قائمة المباشرين`, flags: [64] });

                let embed = Discord.EmbedBuilder.from(listMessage.embeds[0] || {})
                    .setDescription(renderList());

                await listMessage.edit({ embeds: [embed] });

                await interaction.reply({
                    content: `:white_check_mark: - تم تسجيلك بنجاح`,
                    flags: [64]
                });

                if (logChannel) {
                    const logEmbed = new Discord.EmbedBuilder()
                        .setColor("Green")
                        .setDescription(`**<:emoji_224:1366866183781089282> - قـام الـعـسـكـري ${interaction.user} بـتـسـجـيـل دخـول فـي قـائـمـة الـمـبـاشـريـن .**`)
                        .setTimestamp();
                    logChannel.send({ embeds: [logEmbed] });
                }

            } else {
                let index = data.policejoins?.findIndex(c => c.user === interaction.user.id) ?? -1;
                if (index === -1) {
                    return interaction.reply({
                        content: `:x: | يجب تسجيل دخولك اولا`,
                        flags: [64]
                    });
                }

                data.policejoins.splice(index, 1);
                await data.save();

                let listChannel = interaction.guild.channels.cache.get(data.joinChannels?.list);
                if (!listChannel) return interaction.reply({ content: `:x: | لا استطيع إيجاد روم قائمة المباشرين`, flags: [64] });

                let listMessage = await listChannel.messages.fetch(data.listMessage).catch(() => null);
                if (!listMessage) return interaction.reply({ content: `:x: | لا أستطيع إيجاد رسالة قائمة المباشرين`, flags: [64] });

                let embed = Discord.EmbedBuilder.from(listMessage.embeds[0] || {})
                    .setDescription(renderList());

                await listMessage.edit({ embeds: [embed] });

                await interaction.reply({
                    content: `:white_check_mark: - تم تسجيل خروجك بنجاح`,
                    flags: [64]
                });

                if (logChannel) {
                    const logEmbed = new Discord.EmbedBuilder()
                        .setColor("Red")
                        .setDescription(`**<:emoji_224:1366866183781089282> - قـام الـعـسـكـري ${interaction.user} بـتـسـجـيـل خـروج مـن قـائـمـة الـمـبـاشـريـن .**`)
                        .setTimestamp();
                    logChannel.send({ embeds: [logEmbed] });
                }
            }
        }
    }
}
