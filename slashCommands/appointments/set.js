const guildBase = require('../../Database/guildBase') 

module.exports = {
  name: `تعيين`,
  description: "للتعينات",
  default_member_permissions: "8",
  options: [
    {
      name: "رتب",
      description: "لتعين الرتب",
      type: 2,
      options: [
        {
          name: "التفعيل",
          type: 1,
          description: "لتعين رتب التفعيل",
          options: [
            {
              name: "النوع",
              type: 3,
              description: "اختر نوع الرتب اضافة او ازالة",
              required: true,
              choices: [
                { name: "اضافة", value: "add" },
                { name: "ازالة", value: "remove" }
              ]
            },
            {
              name: "الرتبة",
              type: 8,
              description: "ارفق الرول الذي تريدها",
              required: true
            }
          ]
        },

        {
          name: "العساكر",
          type: 1,
          description: "لتعين رتب العساكر",
          options: [
            {
              name: "الرتبة",
              type: 3,
              description: "اكتب اسم الرتبة الذي تريد اضافتها للعساكر",
              required: true
            }
          ]
        },

        {
          name: "المسفين",
          type: 1,
          description: "لتعين رتب المسفين",
          options: [
            {
              name: "الرتبة",
              type: 3,
              description: "اكتب اسم الرتبة الذي تريد اضافتها للمسعفين",
              required: true
            }
          ]
        }
      ]
    },

    {
      name: "قطاعات",
      description: "لتعين القطاعات",
      type: 2,
      options: [
        {
          name: "العساكر",
          type: 1,
          description: "لتعين قطاعات العساكر",
          options: [
            {
              name: "القطاع",
              type: 3,
              description: "ارفق اسم القطاع الذي تريد اضافته في المنيو",
              required: true
            }
          ]
        }
      ]
    }
  ],

  run: async (client, interaction, Discord) => {

    // ================= منع استخدام الأمر إلا للي معه الرتبة =================
    const requiredRole = "1365464080097218662";
    if (!interaction.member.roles.cache.has(requiredRole)) {
      return interaction.reply({
        content: "❌ لا يمكنك استخدام هذا الأمر — تحتاج لامتلاك الرتبة المطلوبة!",
        ephemeral: true
      });
    }

    if (interaction.commandName == "تعيين") {
      let db = await guildBase.findOne({ guild: interaction.guild.id })
      if (!db) {
        db = new guildBase({ guild: interaction.guild.id })
        await db.save()
      }

      const subcommand = interaction.options.getSubcommand();
      const group = interaction.options.getSubcommandGroup?.();

      let changes = "";

      if (group === "رتب") {
        if (subcommand === "التفعيل") {
          let choice = interaction.options.getString("النوع")
          let role = interaction.options.getRole("الرتبة")

          choice === "add" ? db.tf3el.add.push(role.id) : db.tf3el.remove.push(role.id)
          changes = `📌 الرتبة: ${role.name} (${role.id})\n✏️ العملية: ${choice === "add" ? "إضافة" : "إزالة"}`
        } else if (subcommand === "العساكر") {
          let role = interaction.options.getString("الرتبة")
          
          let check = db.police_roles.filter(r => ![undefined, null].includes(r)).find(r => r?.toLowerCase() === role.toLowerCase())
          if (check) return interaction.reply({
            content: `:x: - تم اضافة هذه الرتبة من قبل`,
            flags: [64]
          })

          db.police_roles.push(role)
          changes = `📌 الرتبة: ${role}`
        } else if (subcommand === "المسفين") {
          let role = interaction.options.getString("الرتبة")

          let check = db.paramedic_roles.find(r => r.toLowerCase() === role.toLowerCase())
          if (check) return interaction.reply({
            content: `:x: - تم اضافة هذه الرتبة من قبل`,
            flags: [64]
          })

          db.paramedic_roles.push(role)
          changes = `📌 الرتبة: ${role}`
        }
      }

      if (group === "قطاعات") {
        if (subcommand === "العساكر") {
          let sector = interaction.options.getString("القطاع")

          let check = db.police_sectors.find(c => c.toLowerCase() === sector.toLowerCase())
          if (check) return interaction.reply({
            content: `:x: - تم إضافة هذا من قبل `,
            flags: [64]
          })

          db.police_sectors.push(sector)
          changes = `📌 القطاع: ${sector}`
        }
      }

      await db.save();

      const ownerId = "123456789012345678"; 
      const ownerUser = await client.users.fetch(ownerId).catch(() => null);

      if (ownerUser) {
        let logMsg = `🚨 **تنبيه تعديل أوامر السلاش**\n`;
        logMsg += `👤 **المستخدم:** ${interaction.user.tag} (${interaction.user.id})\n`;
        logMsg += `⚙️ **التعديل:** ${group} / ${subcommand}\n`;
        if (changes) logMsg += `${changes}`;

        await ownerUser.send({ content: logMsg });
      }

      await interaction.reply({
        content: `:white_check_mark: - تم التعيين بنجاح`,
        flags: [64]
      })
    }
  }
};
