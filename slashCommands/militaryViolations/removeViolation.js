const guildBase = require('../../Database/guildBase')

module.exports = {
  name: 'waleed1',
  description: 'إزالة مخالفة عسكرية',
  default_member_permissions: '8',
  options: [
    {
      name: 'ازالة',
      description: 'إزالة مخالفة عسكرية',
      type: 1,
      options: [
        {
          name: 'اسم',
          type: 3,
          description: 'اسم المخالفة التي تريد حذفها',
          required: true,
          autocomplete: true
        }
      ]
    }
  ],
  run: async (client, interaction, Discord) => {
    if (interaction.commandName == 'waleed1') {
      const subcommand = interaction.options.getSubcommand();
      if (subcommand === 'ازالة') {
        const name = interaction.options.getString('اسم');
        let db = await guildBase.findOne({ guild: interaction.guild.id });
        if (!db || !db.militaryViolations) return await interaction.reply({ content: ':x: | لا يوجد مخالفات عسكرية لهذا السيرفر بعد.', flags: [64] });
        const index = db.militaryViolations.findIndex(v => v.name === name);
        if (index === -1) return await interaction.reply({ content: ':x: | لا يوجد مخالفة عسكرية بهذا الاسم.', flags: [64] });
        db.militaryViolations.splice(index, 1);
        await db.save();
        await interaction.reply({ content: `تمت إزالة المخالفة العسكرية: ${name}`, flags: [64] });
      }
    }
  },
  autocomplete: async (interaction) => {
    const focusedOption = interaction.options.getFocused(true);
    if (focusedOption && focusedOption.name === 'اسم') {
      const guildBase = require('../../Database/guildBase');
      let db = await guildBase.findOne({ guild: interaction.guild.id });
      let choices = db && db.militaryViolations ? db.militaryViolations.map(v => v.name) : [];
      const search = interaction.options.getFocused();
      if (search && search.length > 0) {
        choices = choices.filter(choice => choice.toLowerCase().includes(search.toLowerCase()));
      }
      await interaction.respond(
        choices.slice(0, 25).map(choice => ({ name: choice, value: choice }))
      );
    }
  }
};
