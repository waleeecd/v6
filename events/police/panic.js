const Discord = require('discord.js'),
      guildBase = require("../../Database/guildBase"),
      { addPolicePoint } = require('../../configs/functions'),
      userBase = require("../../Database/userBase"),
      { roles } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        // اختيار نوع البلاغ من المنيو
        if (interaction.customId.startsWith("panic_menu")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            // تأكد أن المستخدم مسجل دخول في المباشرين
            let check = data.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر`,
                flags: [64]
            });

            // ===== التحقق من وجود "رادار" في حقيبة الشخصية المسجلة =====
            try {
                const userData = await userBase.findOne({ user: interaction.user.id, guild: interaction.guild.id });
                if (!userData || !userData.characters || userData.characters.length === 0) {
                    return interaction.reply({ content: `:x: | لم يتم العثور على شخصيتك.`, ephemeral: true });
                }

                // نحاول إيجاد الشخصية المناسبة بحسب ما يخزنه check.character
                let character = userData.characters.find(c => {
                    // حالات ممكنة لتخزين الـ id في الشخصيات: c.id, c.id.number, c._id, أو index
                    if (!c) return false;
                    if (check.character === undefined || check.character === null) return false;
                    // تحقق من عدة أشكال
                    if (typeof c.id === "object" && c.id !== null && ("number" in c.id)) {
                        if (c.id.number === check.character) return true;
                        // بعض الأحيان check.character قد يكون سترينج أو نمبر
                        if (String(c.id.number) === String(check.character)) return true;
                    }
                    if (typeof c.id === "string" || typeof c.id === "number") {
                        if (String(c.id) === String(check.character)) return true;
                    }
                    if (c._id && String(c._id) === String(check.character)) return true;
                    return false;
                });

                // إذا لم نجد الشخصية المطابقة نحاول أخذ أول شخصية مسجلة دخول (fallback)
                if (!character) character = userData.characters[0];

                const inventory = character.inv || [];

                // ادعم حقول item أو name عند التحقق
                const hasRadar = inventory.find(i => {
                    if (!i) return false;
                    const key = i.item || i.name || i.id || "";
                    return String(key).trim() === "رادار" && Number(i.count || 0) > 0;
                });

                if (!hasRadar) {
                    return interaction.reply({
                        content: `:x: | لا يمكنك إرسال البلاغ لأنك لا تملك **رادار** في الحقيبة.`,
                        ephemeral: true
                    });
                }
            } catch (err) {
                console.error("Error checking radar:", err);
                return interaction.reply({
                    content: `:x: | حدث خطأ أثناء التحقق من الحقيبة. حاول مرة أخرى لاحقًا.`,
                    ephemeral: true
                });
            }
            // ===== انتهى التحقق من الرادار =====

            // تابع إنشاء المودال بعد التأكيد أن المستخدم يملك رادار
            let value = interaction.values[0];

            let modal = new Discord.ModalBuilder()
                .setCustomId(`panicModal_${value}`)
                .setTitle('إرسـال بـلاغ');

            if (value === "shot" || value === "robbery_store") {
                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder()
                            .setCustomId('location')
                            .setLabel("أيـن هـو مـوقـعـك ؟")
                            .setStyle(Discord.TextInputStyle.Short)
                    )
                );

            } else if (value === "vehicle") {
                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('location').setLabel("أيـن هـو مـوقـعـك ؟").setStyle(Discord.TextInputStyle.Short)
                    ),
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('vehicle').setLabel("نـوع الـمركبة").setStyle(Discord.TextInputStyle.Short)
                    ),
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('color').setLabel("لـون المركبة").setStyle(Discord.TextInputStyle.Short)
                    )
                );

            } else if (value === "vehicleTheft") {
                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('location').setLabel("مـوقـع الـسـرقـة").setStyle(Discord.TextInputStyle.Short)
                    ),
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('type').setLabel("نـوع الـسـرقـة").setStyle(Discord.TextInputStyle.Short)
                    )
                );

            } else if (value === "ppanic") {
                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('location').setLabel("مـوقـعـك").setStyle(Discord.TextInputStyle.Short)
                    ),
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('code').setLabel("كـودك").setStyle(Discord.TextInputStyle.Short)
                    )
                );

            } else if (value === "code_0") {
                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('location').setLabel("موقعك").setStyle(Discord.TextInputStyle.Short)
                    ),
                    new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder().setCustomId('code').setLabel("كودك العسكري").setStyle(Discord.TextInputStyle.Short)
                    )
                );
            }

            interaction.message.edit({ components: interaction.message.components });
            await interaction.showModal(modal);
        }

        // استلام بيانات البلاغ من المودال
        else if (interaction.customId.startsWith("panicModal")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db.panic_cahnnel || !interaction.guild.channels.cache.get(db.panic_cahnnel)) return interaction.reply({
                content: `:x: | لا أستطع إيجاد روم البانيك`,
                flags: [64]
            });

            // بناء الإيمبد حسب نوع البلاغ
            let embed = new Discord.EmbedBuilder().setColor("#030292").setImage("https://i.imgur.com/wMRSMRY.png");
            let value = interaction.customId.split("_")[1];
            let row = [];

            if (value === "shot") {
                let location = interaction.fields.getTextInputValue('location');
                embed.setTitle(`<:emoji_211:1366863662563721347> - شـوت فـايـر .`)
                     .setDescription(`**يـوجـد طـلـق نـاري فـي الـمـوقـع ( ${location} )\n\n\`\` Police System . \`\` **`);
                row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder().setCustomId("panicClaim_2").setLabel("إسـتـلام").setStyle(Discord.ButtonStyle.Success)
                );

            } else if (value === "vehicle") {
                let location = interaction.fields.getTextInputValue('location');
                let vehicle = interaction.fields.getTextInputValue('vehicle');
                let color = interaction.fields.getTextInputValue('color');
                embed.setTitle(`<:GCRP:1352677200868147215> - 1-10 Vehicle chase operation .`)
                     .setDescription(`**Theft at ( ${location} ) \n\n<:GCRP:1352677160707555379> - Vehicle | ${vehicle}\n<:GCRP:1352677160707555379> - Color | ${color}\n\n\`\` Police System . \`\` **`);

            } else if (value === "vehicleTheft") {
                let location = interaction.fields.getTextInputValue('location');
                let type = interaction.fields.getTextInputValue('type');
                embed.setTitle(`<:GCRP:1352677200868147215> - 5-10 Vehicle Theft`)
                     .setDescription(`**Location | ${location}\n\n<:GCRP:1352677160707555379> - Theft Type | ${type}\n\n\`\` Police System . \`\` **`);
                row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder().setCustomId("panicClaim_3").setLabel("Claim").setStyle(Discord.ButtonStyle.Success)
                );

            } else if (value === "ppanic") {
                let location = interaction.fields.getTextInputValue('location');
                let code = interaction.fields.getTextInputValue('code');
                embed.setTitle(`🚨 - عسكري مسقط`)
                     .setDescription(`**الموقع | ${location}\n\nالكود | ${code}\n\n\`\` Police System . \`\` **`);
                row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder().setCustomId("panicClaim_3").setLabel("Claim").setStyle(Discord.ButtonStyle.Success)
                );

            } else if (value === "code_0") {
                let location = interaction.fields.getTextInputValue('location');
                let code = interaction.fields.getTextInputValue('code');
                embed.setTitle(`<:GCRP:1352677200868147215> - Code 0 .`)
                     .setDescription(`**يـوجـد عـسـكـري مـسـقـط \n\nمـوقـعـه: ${location}\nكـوده الـعـسـكـري: ${code}\n\n\`\` Police System . \`\` **`);
                row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder().setCustomId("panicClaim_2").setLabel("إستلام").setStyle(Discord.ButtonStyle.Success)
                );
            }

            await interaction.guild.channels.cache.get(db.panic_cahnnel)?.send({
                embeds: [embed],
                content: db.police_admin ? `<@&${db.police_admin}>` : undefined,
                components: row.length == 0 ? [] : [row]
            });

            interaction.reply({
                content: `:white_check_mark: | تم إرسال بلاغك للعساكر`,
                flags: [64]
            });
        }

        // استلام البلاغ (العاكف على استلام البلاغ)
        else if (interaction.customId.startsWith("panicClaim")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });

            if (!data.police_admin) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم تعيين رتبة العساكر`,
                flags: [64]
            });

            if (!interaction.guild.roles.cache.get(data.police_admin)) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم إيجاد رتبة العساكر داخل السيرفر`,
                flags: [64]
            });

            if (!interaction.member.roles.cache.has(data.police_admin)) return interaction.reply({
                content: `:x: | هذا الزر للعساكر فقط`,
                flags: [64]
            });

            // تأكد أن المُستلم مسجل دخول أيضاً (نفس الطريقة في الأصل)
            let check = data.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر`,
                flags: [64]
            });

            // تعطيل الزر في الرسالة بعد الاستلام
            try {
                let row = Discord.ActionRowBuilder.from(interaction.message.components[0]).setComponents(
                    Discord.ButtonBuilder.from(interaction.message.components[0].components[0]).setDisabled(true)
                );
                await interaction.message.edit({ components: [row] });
            } catch (err) {
                // في حال شكل الـ components مختلف، نتجاهل الخطأ لكن نعرض النقاط
                console.error("Failed to disable button:", err);
            }

            let amount = Number(interaction.customId.split("_")[1]) || 2;
            await addPolicePoint(interaction.guild.id, interaction.user.id, check.character, "taking_operations", amount);

            interaction.reply({
                content: `:white_check_mark: - تم إستلام البلاغ وحصلت على نقطتين إضافيتين`,
                flags: [64]
            });
        }
    }
};
