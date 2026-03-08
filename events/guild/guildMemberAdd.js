const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "guildMemberAdd",
    run: async (member, client) => {

        const rulesRoom = "https://discord.com/channels/872243913279299584/1365464972187926618";  
        const verifyRoom = "https://discord.com/channels/872243913279299584/1369607534662647880"; 

        const embed = new EmbedBuilder()
            .setColor("#470283")
            .setTitle("<:emoji_252:1366866609414869092> - South Side System")
            .setDescription(
`** مـرحـبـا بـك فـي سـيـرفـر South side <:South_Side:1369372298959654924> <a:AnimEmoteLoveRed:1367113045729345538> 

<:emoji_215:1366865818775851139> - Player | ${member}
<:emoji_220:1366866029304873010> - Invite By | <@1260498471119486986>
<:emoji_217:1366865876166508675> - Member Number | ${member.guild.memberCount}

<:emoji_220:1366865981632155649> - تـاريـخ دخـولـك للـسـيـرفـر | ${new Date().toLocaleDateString()}

<:SouthHS:1369757461065498675> - مـرحـبـا بـك فـي سـاوث سـايـد , يـسـرنـا انـضـمـامـك إلـى الـسـيـرفـر و نـأمـل تـقـديـم لـك أفـضـل تـجـربـة لـلـحيـاة الـواقـعـيـة 
والادارة فـي الـخـدمـة 24h لاتـتـرد فـي الـتـواصـل مـع الإدارة فـي حـال احـتـجـت لأي مـسـاعـدة .

<:emoji_224:1366866183781089282> - روم الـقـوانـيـن و الـتـفعـيـل بالأسـفـل

<a:AnimEmoteLoveRed:1367113045729345538> - نـتـمـنـى لـك الـتـوفـيق**`
            )
            .setImage("https://i.imgur.com/CiuZFiO.png");

        try {
            await member.send({
                embeds: [embed],
                components: [{
                    type: 1,
                    components: [
                        {
                            type: 2,
                            style: 5,
                            label: " الـقـوانـيـن",
                            url: rulesRoom,
                            emoji: { id: "1366866402132099124" } // emoji_250
                        },
                        {
                            type: 2,
                            style: 5,
                            label: " الـتـفـعـيـل",
                            url: verifyRoom,
                            emoji: { id: "1366866546793779352" } // emoji_252
                        }
                    ]
                }]
            });
        } catch (e) {
            console.log("❌ لم يتمكن البوت من إرسال رسالة ترحيب للعضو");
        }
    }
};
