const guildBase = require('../../Database/guildBase')
module.exports = {
  name: `اعادة`,
  description: "لإعادة التعيين",
  default_member_permissions: "8",
  options: [
    {
      name: "تعيين",
      description: "لإعادة التعيين",
      type: 2,
      options: [
        {
          name: "التفعيل",
          type: 1,
          description: "لإعادة تعيين رتب التفعيل"
        },

        
        {
          name: "الاستدعاءات",
          description: "لإعادة تعيين جميع الاستدعاءات",
          type: 1
        },


        {
          name: "العقوبات",
          description: "لإعادة تعيين جميع العقوبات",
          type: 1
        },
      ]
    }
  ],
  run: async (client, interaction, Discord) => {
    if (interaction.commandName == "اعادة") {
      let db = await guildBase.findOne({ guild: interaction.guild.id })
      if (!db) {
        db = new guildBase({ guild: interaction.guild.id })
        await db.save()
      }

      const subcommand = interaction.options.getSubcommand();
      const group = interaction.options.getSubcommandGroup?.();

      if(group === "تعيين") {
        if(subcommand === "الاستدعاءات") {
          db.comes.all = []
        }

        if(subcommand === "العقوبات") {
          db.reasons = []
        }

        if(subcommand === "التفعيل") {
          db.tf3el = { add: [], remove: [] }
        }

        await db.save();
        await interaction.reply({
          content: `:white_check_mark: - تم اعادة التعيين بنجاح`,
          flags: [64]
        })
      }
    }
  }
};
