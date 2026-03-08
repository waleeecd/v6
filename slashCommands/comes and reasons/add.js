const guildBase = require('../../Database/guildBase')
const ms = require('ms')

module.exports = {
  name: `اضافة`,
  description: "للاضافات",
  default_member_permissions: "8",
  options: [
    {
      name: "استدعاء",
      description: "لإضافة استدعاءات جديدة",
      type: 1,
      options: [
        {
          name: "الاسم",
          type: 3,
          description: "ارفق نوع الاستدعاء الذي تريد اضافته",
          required: true
        }
      ]
    },


    {
      name: "عقوبة",
      description: "لإضافة عقوبات جديدة",
      type: 1,
      options: [
        {
          name: "الاسم",
          type: 3,
          description: "ارفق نوع الباند الذي تريد اضافته",
          required: true
        },
        {
          name: "المدة",
          type: 3,
          description: "أرفق مدة الباند الذي تريد إضافتها",
          required: true
        },
        {
          name: "الرتبة",
          type: 8,
          description: "أرفق الرتبة الذي تريد اضافتها للعضو بعد حصوله على الباند",
          required: true
        }
      ]   
    }
  ],
  run: async (client, interaction, Discord) => {
    if (interaction.commandName == "اضافة") {
      let db = await guildBase.findOne({ guild: interaction.guild.id })
      if (!db) {
        db = new guildBase({ guild: interaction.guild.id })
        await db.save()
      }

      const subcommand = interaction.options.getSubcommand();
      const name = interaction.options.getString("الاسم");

      if((subcommand === "استدعاء" ? db.comes?.all : db.reasons).length >= 25) return interaction.reply({
        content: `:x: - لقد وصلت للحد الاقصى`,
        flags: [64]
      })

      if (subcommand === "استدعاء") {
        db.comes.all.push(name)
      } 
      
      if (subcommand === "عقوبة") {
        const time = interaction.options.getString("المدة")
        if(!ms(time)) return interaction.reply({
          content: `:x: | يجب أن ترفق الوقت بشكل صحيح`,
          flags: [64]
        })
        const role = interaction.options.getRole("الرتبة")

        const check = db.reasons.find(reason => reason.name.toLowerCase() === name.toLowerCase())
        if(check) return interaction.reply({
          content: `:x: | تم إضافة هذه العقوبة من قبل`,
          ephemerl: true
        })

        db.reasons.push({ name: name, role: role.id, time: ms(time) })
      }

      await db.save();
      await interaction.reply({
        content: `:white_check_mark: - تمت الاضافة بنجاح`,
        flags: [64]
      })
    }
  }
};
