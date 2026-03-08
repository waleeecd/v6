const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , userBase = require('../../Database/userBase.js');

const ANNOUNCEMENT_CHANNEL_ID = "1400283672141107210"; 
const ANNOUNCEMENT_LOG_CHANNEL_ID = "1400285294082785340"; //  

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "phone_menu" && interaction.values[0] === "announcement") {
            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الامر`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has("1365464298612195338")) {
                return interaction.reply({
                    content: "❌ **لا تملك تصريح إعلامي**",
                    flags: [64]
                });
            }

            const modal = new Discord.ModalBuilder()
                .setCustomId(`announcement_modal`)
                .setTitle('إنـشـاء إعـلان');

            let contentRow = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`announcement_content`)
                    .setLabel(`الإعـلان`)
                    .setStyle("Paragraph")
                    .setRequired(true)
            );

            let targetRow = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`target_person`)
                    .setLabel(`الإعـلان مـوجـه إلـى`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(contentRow, targetRow)
            await interaction.showModal(modal);
        }

        if (interaction.customId === "announcement_modal") {
            global.announcementContent = interaction.fields.getTextInputValue('announcement_content');
            global.targetPerson = interaction.fields.getTextInputValue('target_person');

            const row = new Discord.ActionRowBuilder()
                .addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId('announcement_type_citizen')
                        .setLabel('مـواطـن')
                        .setStyle('Primary'),
                    new Discord.ButtonBuilder()
                        .setCustomId('announcement_type_justice')
                        .setLabel('وزارة الـعـدل')
                        .setStyle('Primary'),
                    new Discord.ButtonBuilder()
                        .setCustomId('announcement_type_health')
                        .setLabel('وزارة الـصـحـة')
                        .setStyle('Primary'),
                    new Discord.ButtonBuilder()
                        .setCustomId('announcement_type_interior')
                        .setLabel('وزارة الـداخـلـيـة')
                        .setStyle('Primary'),
                    new Discord.ButtonBuilder()
                        .setCustomId('announcement_type_gang')
                        .setLabel('عـصـابـات')
                        .setStyle('Danger')
                );

            await interaction.reply({
                content: "**اخـتـر نـوع الإعـلان :**",
                components: [row],
                flags: [64]
            });
        }

        if (interaction.customId.startsWith('announcement_type_')) {
            const type = interaction.customId.split('_')[2];
            

            
            const row = new Discord.ActionRowBuilder()
                .addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`announcement_media_yes_${type}`)
                        .setLabel('نـعـم')
                        .setStyle('Success'),
                    new Discord.ButtonBuilder()
                        .setCustomId(`announcement_media_no_${type}`)
                        .setLabel('لا')
                        .setStyle('Danger')
                );

            await interaction.update({
                content: '**هل تريد إضافة صورة للإعلان؟**',
                components: [row]
            });
        }

        // معالجة استبيان "الموجه إلى" لوزارة العدل
        if (interaction.customId.startsWith('justice_target_')) {
            const type = interaction.customId.split('_')[2];
            global.targetPerson = interaction.fields.getTextInputValue('target_person');
            
            const row = new Discord.ActionRowBuilder()
                .addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`announcement_media_yes_${type}`)
                        .setLabel('نـعـم')
                        .setStyle('Success'),
                    new Discord.ButtonBuilder()
                        .setCustomId(`announcement_media_no_${type}`)
                        .setLabel('لا')
                        .setStyle('Danger')
                );

            await interaction.reply({
                content: '**هـل تـريـد إضـافـة صـورة للإعـلان؟**',
                components: [row],
                flags: [64]
            });
        }

        if (interaction.customId.startsWith('announcement_media_')) {
            const [, , choice, type] = interaction.customId.split('_');
            const content = interaction.message.content;
            
            let reply = await interaction.update({
                content: choice === 'yes' ? '**يرجى إرسال الصورة خلال 60 ثانية في الخاص**' : '**جاري إرسال الإعلان...**',
                components: []
            });

            if (choice === 'yes') {
                try {
                    await interaction.user.send("**يرجى إرسال الصورة هنا خلال 60 ثانية**");
                    const dmChannel = await interaction.user.createDM();
                    
                    const filter = m => m.author.id === interaction.user.id && (m.attachments.size > 0);
                    const collected = await dmChannel.awaitMessages({
                        filter,
                        max: 1,
                        time: 60000,
                        errors: ['time']
                    });

                    if (collected && collected.first()) {
                        const attachment = collected.first().attachments.first();
                        await sendAnnouncement(interaction, type, true, attachment.url);
                        await dmChannel.send("✅ **تم استلام الصورة وإرسال الإعلان بنجاح**");
                        await interaction.editReply({
                            content: '✅ **تم إرسال إعلانك بنجاح**',
                            components: []
                        });
                    }
                } catch (error) {
                    await interaction.editReply({
                        content: '❌ **انتهت المهلة. تم إلغاء الإعلان.**',
                        components: []
                    });
                }
            } else {
                await sendAnnouncement(interaction, type, false);
                await interaction.editReply({
                    content: '✅ **تم إرسال إعلانك بنجاح**',
                    components: []
                });
            }
        }
    }
};

async function sendAnnouncement(interaction, type, hasMedia, mediaUrl = null) {
    const typeLabels = {
        'citizen': 'مواطن',
        'justice': 'وزارة العدل',
        'health': 'وزارة الصحة',
        'interior': 'وزارة الداخلية',
        'gang': 'عصابات'
    };

    const typeInfo = {
        'citizen': {
            footer: '> شكراً لتعاونكم معنا .',
            thumbnail: 'https://cdn.discordapp.com/attachments/1365464948356157512/1400301990101254225/IMG_7773.png?ex=688c245a&is=688ad2da&hm=aa85043d053cbc6508c75d8a9a41dc3b53a6a00340986b3ebcbae2ed9221149c&'
        },
        'justice': {
            footer: '> نشكركم على حسن تعاونكم مع وزارة العدل .',
            thumbnail: 'https://cdn.discordapp.com/attachments/1365464948356157512/1400302010267340820/IMG_7774.png?ex=688c245f&is=688ad2df&hm=5cfa9986644d61d30e888bc9820bf7b606cd44891bd405ee90bda45264ae5601&'
        },
        'health': {
            footer: '> نتمنى لكم الصحة والعافية .',
            thumbnail: 'https://cdn.discordapp.com/attachments/1365464948356157512/1400301968236216512/IMG_7775.png?ex=688c2455&is=688ad2d5&hm=26a8f5234c5f6fa0d6f3949c94f8c5dfec1d54748e62699dff9a86a78f8f330d&',
        },
        'interior': {
            footer: '> شكراً لتعاونكم مع وزارة الداخلية .',
            thumbnail: 'https://cdn.discordapp.com/attachments/1365464948356157512/1400301311219601560/IMG_7532.png?ex=688c23b8&is=688ad238&hm=14b8ec2756f390eb4882aafbf78073ecf42be632ff575c17cffe3b8abc24afdc&',
            info: ` الدوريات الأمنية متواجدة على مدار الساعة`
        },
        'gang': {
            footer: '> تحذير: هذا إعلان من العصابات',
            thumbnail: 'https://cdn.discordapp.com/attachments/1365464948356157512/1400301950540710000/IMG_7776.png?ex=688c2451&is=688ad2d1&hm=3c0623796a4255aeb90c298450bb712d8b98f2d7a4d6eea06d337e4c83986f0b&',
            info: `يرجى اخذ حذر وانتباه <:knife_se3:1377008952939642910> <:T5:1368129370014748722>`
        }
    };

    const embed = new Discord.EmbedBuilder()
        .setColor("#470283")
        // Logo at the top (replace with your logo URL if needed)
        .setAuthor({ name: "South Side System", iconURL: "https://cdn.discordapp.com/attachments/1365464948356157512/1400476800349503579/IMG_6134.gif?ex=688cc728&is=688b75a8&hm=044ac84960496c021660d2760c0ca43e43e029a2df1af90afd3f172935e5469e&" })
        .setThumbnail(typeInfo[type].thumbnail)
        .setDescription(`**__
<:emoji_211:1366863662563721347> - إعـلان هـام

<:emoji_251:1366866688901120021> - أعـزائـي مـواطـنـيـن دولـة سـاوث سـايـد

<:emoji_251:1366866688901120021> - تـم الإعـلان عـن :  
${global.announcementContent}

<:emoji_215:1366865818775851139> - صـاحـب الإعلان :   ${typeLabels[type]}

<:emoji_220:1366866029304873010> - الإعـلان مـوجـه إلـى :   ${global.targetPerson}

شـاكـريـن لـكـم
__**`);

    if (hasMedia && mediaUrl) {
        embed.setImage(mediaUrl);
    } else {
        embed.setImage(typeInfo[type].thumbnail);
    }

    let db = await guildBase.findOne({ guild: interaction.guild.id });
    const announcementChannel = interaction.guild.channels.cache.get(ANNOUNCEMENT_CHANNEL_ID);
    if (announcementChannel) {
        await announcementChannel.send({
            content: "|| @here ||",
            embeds: [embed]
        });

        const logChannel = interaction.guild.channels.cache.get(ANNOUNCEMENT_LOG_CHANNEL_ID);
        if (logChannel) {
            const logEmbed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**صاحب الاعلان : ${interaction.user}
                
نوع اعلان : ${typeLabels[type]}
الاعلان موجه إلى : ${global.targetPerson}

ما هو اعلان : ${global.announcementContent}**`);

            await logChannel.send({ embeds: [logEmbed] });
        }

    }
}
