const guildBase = require('../../Database/guildBase');

module.exports = {
  name: `لوق`,
  description: "لتعين اللوقات",
  default_member_permissions: "8",

  options: [ /* نفس خياراتك بدون أي تعديل */ ],

  run: async (client, interaction, Discord) => {
    if (interaction.commandName !== "لوق") return;

    let db = await guildBase.findOne({ guild: interaction.guild.id });
    if (!db) db = new guildBase({ guild: interaction.guild.id });

    const sub = interaction.options.getSubcommand();
    const roomsList = [];

    // ================= الاستدعاءات =================
    if (sub === "الاستدعاءات") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.comes) db.comes = {};
      db.comes.log = ch.id;
      roomsList.push(`- الاستدعاءات: ${ch.name} (${ch.id})`);
    }

    // ================= التوصيل =================
    if (sub === "التوصيل") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.drug_delivery) db.drug_delivery = {};
      db.drug_delivery.log = ch.id;
      roomsList.push(`- التوصيل: ${ch.name} (${ch.id})`);
    }

    // ================= العقوبات =================
    if (sub === "العقوبات") {
      const p = interaction.options.getChannel("اللوق");
      const b = interaction.options.getChannel("الباند");
      if (!db.punishments) db.punishments = {};
      db.punishments.log = p.id;
      db.punishments.ban = b.id;
      roomsList.push(`- العقوبات: ${p.name} (${p.id})`);
      roomsList.push(`- الباند: ${b.name} (${b.id})`);
    }

    // ================= التفعيل =================
    if (sub === "التفعيل") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.activation) db.activation = {};
      db.activation.log = ch.id;
      roomsList.push(`- التفعيل: ${ch.name} (${ch.id})`);
    }

    // ================= البنك =================
    if (sub === "البنك") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.bank) db.bank = {};
      db.bank.log = ch.id;
      roomsList.push(`- البنك: ${ch.name} (${ch.id})`);
    }

    // ================= الهويات =================
    if (sub === "الهويات") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.idd) db.idd = {};
      db.idd.log = ch.id;
      roomsList.push(`- الهويات: ${ch.name} (${ch.id})`);
    }

    // ================= التصنيع =================
    if (sub === "التصنيع") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.craft) db.craft = {};
      db.craft.log = ch.id;
      roomsList.push(`- التصنيع: ${ch.name} (${ch.id})`);
    }

    // ================= الانعاش =================
    if (sub === "الانعاش") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.revive) db.revive = {};
      db.revive.log = ch.id;
      roomsList.push(`- الانعاش: ${ch.name} (${ch.id})`);
    }

    // ================= العقارات =================
    if (sub === "العقارات") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.houses) db.houses = {};
      db.houses.log = ch.id;
      roomsList.push(`- العقارات: ${ch.name} (${ch.id})`);
    }

    // ================= التويتر =================
    if (sub === "التويتر") {
      const ch = interaction.options.getChannel("الروم");
      if (!db.twitter) db.twitter = {};
      db.twitter.log = ch.id;
      roomsList.push(`- التويتر: ${ch.name} (${ch.id})`);
    }

    // ================= العسكر =================
    if (sub === "العسكر") {
      const main = interaction.options.getChannel("اللوق");
      const up = interaction.options.getChannel("الترقية");
      const fire = interaction.options.getChannel("الفصل");
      if (!db.police) db.police = {};
      db.police.log = main.id;
      db.police.up = up.id;
      db.police.fire = fire.id;
      roomsList.push(`- عسكر: ${main.name}`);
      roomsList.push(`- ترقيات: ${up.name}`);
      roomsList.push(`- فصل: ${fire.name}`);
    }

    // ================= المسعفين =================
    if (sub === "المسعفين") {
      const main = interaction.options.getChannel("اللوق");
      const up = interaction.options.getChannel("الترقية");
      const fire = interaction.options.getChannel("الفصل");
      if (!db.paramedic) db.paramedic = {};
      db.paramedic.log = main.id;
      db.paramedic.up = up.id;
      db.paramedic.fire = fire.id;
      roomsList.push(`- مسعفين: ${main.name}`);
      roomsList.push(`- ترقيات: ${up.name}`);
      roomsList.push(`- فصل: ${fire.name}`);
    }

    // ================= الاقيام =================
    if (sub === "الاقيام") {
      const trip = interaction.options.getChannel("الرحلة");
      const alerts = interaction.options.getChannel("التنبيهات");
      const reg = interaction.options.getChannel("التسجيلات");
      if (!db.games) db.games = {};
      db.games.trip = trip.id;
      db.games.alerts = alerts.id;
      db.games.reg = reg.id;
      roomsList.push(`- الرحلة: ${trip.name}`);
      roomsList.push(`- التنبيهات: ${alerts.name}`);
      roomsList.push(`- التسجيلات: ${reg.name}`);
    }

    await db.save();

    // ================= تنبيه صاحب البوت =================
    try {
      const owner = await client.users.fetch("1260498471119486986");
      await owner.send({
        content:
`🚨 **تنبيه تعديل أوامر السلاش**
👤 المستخدم: ${interaction.user.tag} (${interaction.user.id})
⚙️ التعديل: ${sub}
📌 الرومات التي تم تعيينها:
${roomsList.join("\n")}`
      });
    } catch (e) {
      console.log("فشل إرسال رسالة لصاحب البوت");
    }

    await interaction.reply({
      content: `✅ - تم تعيين إعدادات (${sub}) بنجاح`,
      ephemeral: true
    });
  }
};
