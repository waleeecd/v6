const guildBase = require('../../Database/guildBase')
module.exports = {
  name: `ازالة`,
  description: "للحذف",
  default_member_permissions: "8",
  options: [
    {
      name: "استدعاء",
      description: "لإزالة استدعاءات قديمة",
      type: 1,
      options: [
        {
          name: "الاسم",
          type: 3,
          description: "ارفق نوع الاستدعاء الذي تريد حذفه",
          required: true
        }
      ]
    },


    {
      name: "عقوبة",
      description: "لإزالة عقوبات قديمة",
      type: 1,
      options: [
        {
          name: "الاسم",
          type: 3,
          description: "ارفق نوع العقوبة الذي تريد حذفه",
          required: true
        }
      ]
    }
  ],
  run: async (client, interaction, Discord) => {
    if (interaction.commandName == "ازالة") {
      let db = await guildBase.findOne({ guild: interaction.guild.id })
      if (!db) {
        db = new guildBase({ guild: interaction.guild.id })
        await db.save()
      }

      const subcommand = interaction.options.getSubcommand();
      const name = interaction.options.getString("الاسم");

      if (subcommand === "استدعاء") {
        let index = db.comes.all.findIndex(c => c.toLowerCase() === name.toLowerCase())
        if (index === -1) return interaction.reply({
          content: `:x: | لا استطيع ايجاد استدعاءات بهذا الاسم`,
          flags: [64]
        })

        db.comes.all.splice(index, 1)
      }
      
      if (subcommand ==="عقوبة") {
        let index = db.reasons.findIndex(reason => reason.name.toLowerCase() === name.toLowerCase())
        if (index === -1) return interaction.reply({
          content: `:x: | لا استطيع ايجاد عقوبة بهذا الاسم`,
          flags: [64]
        })

        db.reasons.splice(index, 1)
      }

      await db.save();
      await interaction.reply({
        content: `:white_check_mark: - تمت الازالة بنجاح`,
        flags: [64]
      })
    }
  }
};
