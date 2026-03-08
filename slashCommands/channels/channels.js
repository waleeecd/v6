const guildBase = require('../../Database/guildBase');

module.exports = {
  name: `روم`,
  description: "لتعين الرومات",
  default_member_permissions: "8",
  options: [
    {
      name: "الهويات",
      description: "لتعين روم الهويات",
      type: 1,
      options: [
        {
          name: "الروم",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه لتقديمات الهويات",
          required: true
        }
      ]
    },
    {
      name: "البانيك",
      description: "لتعين روم البانيك",
      type: 1,
      options: [
        {
          name: "الروم",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للبانيك",
          required: true
        }
      ]
    },
    {
      name: "التغريدات",
      description: "لتعين روم التغريدات",
      type: 1,
      options: [
        {
          name: "الروم",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للتغريدات",
          required: true
        }
      ]
    },
    {
      name: "الهاتف",
      description: "لتعين رومات الهاتف",
      type: 1,
      options: [
        {
          name: "911",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للشرطة",
          required: true
        },
        {
          name: "gmc",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للحضور الرقابي",
          required: true
        }
      ]
    },
    {
      name: "التشهير",
      description: "لتعين روم التشهير",
      type: 1,
      options: [
        {
          name: "الروم",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للتشهير",
          required: true
        }
      ]
    },
    {
      name: "الاستدعاءات",
      description: "لتعين روم الاستدعاءات",
      type: 1,
      options: [
        {
          name: "الروم",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه للاستدعاءات",
          required: true
        }
      ]
    },
    {
      name: "الاقيام",
      description: "لتعين رومات الاقيام",
      type: 1,
      options: [
        {
          name: "الرحلة",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه لبدأ الاقيام",
          required: true
        },
        {
          name: "التنبيهات",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه لتنبيهات الاقيام",
          required: true
        },
        {
          name: "التسجيلات",
          type: 7,
          channel_types: [0],
          description: "ارفق الروم الذي تريد تعينه لتسجيل الدخول",
          required: true
        }
      ]
    },
    {
      name: "كشف",
      description: "لتعين روم كشف الحقيبة",
      type: 2,
      options: [
        {
          name: "الحقيبة",
          type: 1,
          description: "لتعين روم كشف الحقيبة",
          options: [
            {
              name: "الروم",
              type: 7,
              channel_types: [0],
              description: "ارفق الروم الذي تريد تعينه لكشف الحقيبة",
              required: true
            }
          ]
        }
      ]
    },
    {
      name: "حالة",
      description: "لتعين روم حالة السيرفر",
      type: 2,
      options: [
        {
          name: "السيرفر",
          type: 1,
          description: "لتعين روم حالة السيرفر",
          options: [
            {
              name: "الروم",
              type: 7,
              channel_types: [0],
              description: "ارفق الروم الذي تريد تعينه لحالة السيرفر",
              required: true
            }
          ]
        }
      ]
    }
  ],

  run: async (client, interaction, Discord) => {

    if (interaction.commandName === "روم") {

      // ================= منع استخدام الأمر إلا للي معه الرتبة =================
      const requiredRole = "1365464080097218662";
      if (!interaction.member.roles.cache.has(requiredRole)) {
        return interaction.reply({
          content: "❌ لا يمكنك استخدام هذا الأمر — تحتاج لامتلاك الرتبة المطلوبة!",
          ephemeral: true
        });
      }

      let db = await guildBase.findOne({ guild: interaction.guild.id });
      if (!db) {
        db = new guildBase({ guild: interaction.guild.id });
        await db.save();
      }

      const subcommand = interaction.options.getSubcommand();
      const group = interaction.options.getSubcommandGroup?.();

      let newChannels = [];

      if (subcommand === "الهويات") {
        const ch = interaction.options.getChannel("الروم");
        db.idd.channel = ch.id;
        newChannels.push(ch);
      }

      if (subcommand === "البانيك") {
        const ch = interaction.options.getChannel("الروم");
        db.panic_cahnnel = ch.id;
        newChannels.push(ch);
      }

      if (subcommand === "التغريدات") {
        const ch = interaction.options.getChannel("الروم");
        db.twitterPosts = ch.id;
        newChannels.push(ch);
      }

      if (subcommand === "الهاتف") {
        const ch1 = interaction.options.getChannel("911");
        const ch2 = interaction.options.getChannel("gmc");
        db.phone.nineoneone = ch1.id;
        db.phone.gmc = ch2.id;
        newChannels.push(ch1, ch2);
      }

      if (subcommand === "التشهير") {
        const ch = interaction.options.getChannel("الروم");
        db.tshher_channel = ch.id;
        newChannels.push(ch);
      }

      if (subcommand === "الاستدعاءات") {
        const ch = interaction.options.getChannel("الروم");
        db.comes.channel = ch.id;
        newChannels.push(ch);
      }

      if (subcommand === "الاقيام") {
        const ch1 = interaction.options.getChannel("الرحلة");
        const ch2 = interaction.options.getChannel("التنبيهات");
        const ch3 = interaction.options.getChannel("التسجيلات");
        db.game_channels = {
          start_game: ch1.id,
          ads: ch2.id,
          join: ch3.id
        };
        newChannels.push(ch1, ch2, ch3);
      }

      if (group === "كشف" && subcommand === "الحقيبة") {
        const ch = interaction.options.getChannel("الروم");
        db.show_inv_channel = ch.id;
        newChannels.push(ch);
      }

      if (group === "حالة" && subcommand === "السيرفر") {
        const channel = interaction.options.getChannel("الروم");

        let embed = new Discord.EmbedBuilder()
          .setColor("#470283")
          .setDescription("**حـالـة الأقـيـام |**")
          .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394414816784941166/IMG_7378.png");

        await channel.send({
          files: ["https://cdn.discordapp.com/attachments/1370090535108481095/1394414816784941166/IMG_7378.png"]
        });
        let msg = await channel.send({ embeds: [embed], content: `|| @everyone ||` });
        await channel.send({
          files: ["https://cdn.discordapp.com/attachments/1370090535108481095/1394414816784941166/IMG_7378.png"]
        });

        db.status = { channel: channel.id, message: msg.id };
        newChannels.push(channel);
      }

      await db.save();

      await interaction.reply({
        content: `✅ تم تغيير الإعدادات بنجاح`,
        flags: [64]
      });
    }
  }
};
