const guildBase = require('../../Database/guildBase')

module.exports = {
  name: 'waleed',
  description: 'إضافة مخالفة عسكرية',
  default_member_permissions: '8',
  options: [
    {
      name: 'اضافة',
      description: 'إضافة مخالفة عسكرية جديدة',
      type: 1,
      options: [
        {
          name: 'اسم',
          type: 3,
          description: 'اسم المخالفة',
          required: true
        },
        {
          name: 'قيمة',
          type: 4,
          description: 'قيمة المخالفة',
          required: true
        }
      ]
    }
  ],
  run: async (client, interaction, Discord) => {
    if (interaction.commandName == 'waleed') {
      const subcommand = interaction.options.getSubcommand();
      if (subcommand === 'اضافة') {
        const name = interaction.options.getString('اسم');
        const value = interaction.options.getInteger('قيمة');
        let db = await guildBase.findOne({ guild: interaction.guild.id });
        if (!db) {
          db = new guildBase({ guild: interaction.guild.id });
          await db.save();    
        }
        if (!db.militaryViolations) db.militaryViolations = [];
        db.militaryViolations.push({ name, value });
        await db.save();
        await interaction.reply({ content: `تمت إضافة المخالفة العسكرية: ${name} بقيمة ${value}`, flags: [64] });
      }
    }
  }
};
