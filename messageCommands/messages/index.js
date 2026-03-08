require("dotenv").config();
const { Client, GatewayIntentBits, EmbedBuilder ,ActionRowBuilder,ButtonBuilder,ButtonStyle} = require("discord.js");
const mongoose = require("mongoose");

const POINTS_CHANNEL_URL = process.env.POINTS_CHANNEL_URL;

const LOG_CHANNEL_ID = "1343897744468611114"; 
const LOGIN_CHANNEL_ID = "1343898170144325632"; 
const OPERATIONS_ROLE_ID = "1343323053899251722"; 
const POINTS_ROLE_ID = "1309606997213315216"; 
const MY_POINTS_CHANNEL_ID = "1309607334040961235";
const OPERATIONS_COMMANDS_CHANNEL_ID = "1309607334963581039"; 
const ADD_REMOVE_POINTS_CHANNEL_ID = "1309607336486113343"; 

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const userSchema = new mongoose.Schema({
  userId: String,
  totalPoints: { type: Number, default: 0 },
  loginPoints: { type: Number, default: 0 },
  logoutPoints: { type: Number, default: 0 },
  reportPoints: { type: Number, default: 0 },
  robberyPoints: { type: Number, default: 0 },
  criminalArrestPoints: { type: Number, default: 0 },
  citizenArrestPoints: { type: Number, default: 0 },
  finePoints: { type: Number, default: 0 },
  weaponConfiscationPoints: { type: Number, default: 0 },
  isLoggedIn: { type: Boolean, default: false },
});

const User = mongoose.model("User", userSchema);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
});

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const userId = message.author.id;
  const mention = `<@${userId}>`;
  let user = await User.findOne({ userId });

  if (!user) {
    user = new User({ userId });
    await user.save();
  }

  async function logAction(type, points) {
    const logChannel = client.channels.cache.get(LOG_CHANNEL_ID);
    if (!logChannel) return;

    const logEmbed = new EmbedBuilder()
      .setTitle("<:emoji_222:1327585086568271974>لوق العمليات")
      .setImage("https://cdn.discordapp.com/attachments/1330407106880213042/1343301707593027615/grai22.png?ex=67bcc6b4&is=67bb7534&hm=f5e8418c2a945168b102154d7150a46b4369e6038ba8ec6d7d1b5dcc05284ca6&")
      .setDescription(`** العسكري: ${mention}\n الحالة: ${type}\n🎖 النقاط:** ${user.totalPoints}`)
      .setColor("#470283")
      .setFooter({ text: "🚔 إدارة لوقات نورث سايد" });

    await logChannel.send({ embeds: [logEmbed] });
  }

  if (message.content === "=تسجيل دخول") {
    if (!message.member.roles.cache.has(OPERATIONS_ROLE_ID)) {
      return message.reply("❌ ليس لديك الصلاحية لاستخدام هذا الأمر!");
    }
    if (message.channel.id !== LOGIN_CHANNEL_ID) return message.reply("❌ يجب تسجيل الدخول في القناة المحددة!");
    if (user.isLoggedIn) return message.reply("❌ أنت مسجل دخول بالفعل!");

    user.isLoggedIn = true;
    user.totalPoints += 1;
    user.loginPoints += 1;
    await user.save();

    const embed = new EmbedBuilder()
    .setImage("https://cdn.discordapp.com/attachments/1330407106880213042/1343301707593027615/grai22.png?ex=67bcc6b4&is=67bb7534&hm=f5e8418c2a945168b102154d7150a46b4369e6038ba8ec6d7d1b5dcc05284ca6&")
      .setDescription(`
      <:emoji_224:1327585110132002898> ** تــســجــيل دخـــول
      
      الـــعـسـكـري: ${mention} <:North_ON_TOP:1330259535809740915>  
     
      
     
      تـم تـسـجـيلـك بـنـجـاح يــرجـى 
      تســـجيل دخــول فــيـه: https://discord.com/channels/1309605678696108183/1333059037692035134 <:emoji_249:1330260172278333500>
     
      

      حــــصلــت عـــلــى(1) مــن دخــلـــية نــــورث ســايد<:emoji_222:1327585086568271974> 
      
      نــــقـاطـك الــحـالـيـة: ${user.totalPoints}**`)
      .setColor("#470283");

    await logAction("تسجيل دخول", 1);
    return message.reply({ embeds: [embed] });
  }

  if (message.content === "=تسجيل خروج") {
    if (!message.member.roles.cache.has(OPERATIONS_ROLE_ID)) {
      return message.reply("❌ ليس لديك الصلاحية لاستخدام هذا الأمر!");
    }
    if (message.channel.id !== LOGIN_CHANNEL_ID) return message.reply("❌ يجب تسجيل الخروج في القناة المحددة!");
    if (!user.isLoggedIn) return message.reply("❌ أنت غير مسجل دخول!");

    user.isLoggedIn = false;
    user.logoutPoints += 1;
    await user.save();

    const embed = new EmbedBuilder()
    .setImage("https://cdn.discordapp.com/attachments/1330407106880213042/1343301707593027615/grai22.png?ex=67bcc6b4&is=67bb7534&hm=f5e8418c2a945168b102154d7150a46b4369e6038ba8ec6d7d1b5dcc05284ca6&")
      .setDescription(`
      <:emoji_224:1327585110132002898> **__ تــســجــيل خــروج
      
      الـــعـسـكـري: ${mention} <:North_ON_TOP:1330259535809740915>
      
      تـم خــروجك بـنـجـاح يــرجـى 
      تســـجيل خــروج فــيـه: https://discord.com/channels/1309605678696108183/1333059037692035134 <:emoji_249:1330260172278333500>
      
      نــــقـاطـك الــحـالـيـة: ${user.totalPoints}
      __**`)
      .setColor("#470283");

    await logAction("تسجيل خروج", 0);
    return message.reply({ embeds: [embed] });
  }

  const actions = {
    "=استلام بلاغ": { field: "reportPoints", points: 1, name: "استلام بلاغ" },
    "=حالة سرقة": { field: "robberyPoints", points: 2, name: "حالة سرقة" },
    "=القبض على مجرم": { field: "criminalArrestPoints", points: 2, name: "القبض على مجرم" },
    "=القبض على مواطن": { field: "citizenArrestPoints", points: 1, name: "القبض على مواطن" },
    "=مخالفة مواطن": { field: "finePoints", points: 1, name: "مخالفة مواطن" },
    "=مصادرة سلاح": { field: "weaponConfiscationPoints", points: 2, name: "مصادرة سلاح" }
  };

  if (actions[message.content]) {
    if (!message.member.roles.cache.has(OPERATIONS_ROLE_ID)) {
      return message.reply("❌ ليس لديك الصلاحية لاستخدام هذا الأمر!");
    }
    
    
    if (message.channel.id !== OPERATIONS_COMMANDS_CHANNEL_ID) return;

    if (!user.isLoggedIn) return message.reply("❌ يجب تسجيل الدخول أولاً!");

    const action = actions[message.content];
    user[action.field] += 1;
    user.totalPoints += action.points;
    await user.save();
    
    const embed = new EmbedBuilder()
    .setImage("https://cdn.discordapp.com/attachments/1330407106880213042/1343301707593027615/grai22.png?ex=67bcc6b4&is=67bb7534&hm=f5e8418c2a945168b102154d7150a46b4369e6038ba8ec6d7d1b5dcc05284ca6&")
      .setDescription(`**__
      <:emoji_222:1327585086568271974> - تـمـت الـعـمـلـيـة بـنـجـاح
      
      الــعــســكـري: ${mention} <:North_ON_TOP:1330259535809740915>
      
      <:emoji_224:1327585110132002898> - نـوع الـعـمـلـيـة: ${action.name}
      حـــصــلـت:(${action.points}) نقطة
      
      <:emoji_249:1330260172278333500> - نـقـاطـك الـحـالـيـة: ${user.totalPoints}
      __**`)
      .setColor("#470283");

    return message.reply({ embeds: [embed] });
  }
});
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const userId = message.author.id;
  const mention = `<@${userId}>`;
  let user = await User.findOne({ userId });

  if (!user) {
    user = new User({ userId });
    await user.save();
  }
  if (message.channel.id !== MY_POINTS_CHANNEL_ID) return;
  if (message.content === "=نقاطي") {
    const embed = new EmbedBuilder()
    .setImage("https://cdn.discordapp.com/attachments/1330407106880213042/1343301707593027615/grai22.png?ex=67bcc6b4&is=67bb7534&hm=f5e8418c2a945168b102154d7150a46b4369e6038ba8ec6d7d1b5dcc05284ca6&")
      .setTitle("<:emoji_222:1327585086568271974> نقاطك عسكرية")
      .setDescription(`**__${mention}, هذه نقاطك المفصلة:__**\n\n` +
        `**إجمالي النقاط: ${user.totalPoints}\n` +
        `- تسجيل الدخول: ${user.loginPoints}\n` +
        `- تسجيل الخروج: ${user.logoutPoints}\n` +
        `- استلام بلاغات: ${user.reportPoints}\n` +
        `- حالات سرقة: ${user.robberyPoints}\n` +
        `- القبض على مجرمين: ${user.criminalArrestPoints}\n` +
        `- القبض على مواطنين: ${user.citizenArrestPoints}\n` +
        `- مخالفات المواطنين: ${user.finePoints}\n` +
        `- مصادرة الأسلحة: ${user.weaponConfiscationPoints}**`)
      .setColor("#470283")
      .setFooter({ text: "POLICE" });

    return message.reply({ embeds: [embed] });
  }
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  const args = message.content.split(/\s+/);
  const command = args[0];
  const member = message.member;
  const mentionedUser = message.mentions.users.first();
  const points = parseInt(args[2]);

  if (["=اضافة", "=ازالة"].includes(command)) {
    if (!message.member.roles.cache.has(POINTS_ROLE_ID)) {
      return message.reply("❌ ليس لديك الصلاحية لاستخدام هذا الأمر!");
    }
    if (message.channel.id !== ADD_REMOVE_POINTS_CHANNEL_ID) return;

    if (!mentionedUser) {
      return message.reply("❌ يجب منشن الشخص المستهدف!");
    }
    if (isNaN(points) || points <= 0) {
      return message.reply("❌ يجب إدخال رقم صحيح موجب!");
    }

    let user = await User.findOne({ userId: mentionedUser.id });
    if (!user) {
      user = new User({ userId: mentionedUser.id });
    }

    const mentionMilitary = `<@${message.author.id}>`;
    const mentionUser = `<@${mentionedUser.id}>`;

    if (command === "=اضافة") {
      user.totalPoints += points;
      user.addedPoints += points;
      await user.save();

      // رسالة DM للمستخدم المستهدف
      const embed = new EmbedBuilder()
        .setColor("#470283")
        .setTitle("🔹 إشعار بإضافة نقاط 🔹")
        .setDescription(`
        **عزيزي العضو:** ${mentionUser}  
        ** حصلت على (${points}) نقطة**  
        ** من قبل العسكري:** ${mentionMilitary}  
        
        ** نشكرك على جهودك في خدمة الوطن**  
        ** لمراجعة نقاطك اضغط على الزر أدناه**  
        `)
        .setFooter({ text: "🚔 نظام النقاط العسكري" });

      const button = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("🔗 عرض نقاطي")
          .setStyle(ButtonStyle.Link)
          .setURL(POINTS_CHANNEL_URL)
      );

      await mentionedUser.send({ embeds: [embed], components: [button] }).catch(() => {
        message.reply("❌ لا يمكن إرسال رسالة خاصة لهذا المستخدم.");
      });

      return message.reply(`✅ تم إضافة **${points}** نقطة لـ ${mentionUser}`);
    }

    if (command === "=ازالة") {
      const removed = Math.min(points, user.totalPoints);
      user.totalPoints -= removed;
      user.removedPoints += removed;
      await user.save();

      // رسالة DM للمستخدم المستهدف
      const embed = new EmbedBuilder()
        .setColor("#470283")
        .setTitle("🔹 إشعار بإزالة نقاط 🔹")
        .setDescription(`
        **عزيزي العضو:** ${mentionUser}  
        **❌ تم إزالة (${removed}) نقطة منك**  
        **من قبل العسكري:** ${mentionMilitary}  
        
        ** نشكرك على جهودك في خدمة الوطن**  
        ** لمراجعة نقاطك اضغط على الزر أدناه**  
        `)
        .setFooter({ text: "🚔 نظام النقاط العسكري" });

      const button = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("🔗 عرض نقاطي")
          .setStyle(ButtonStyle.Link)
          .setURL(POINTS_CHANNEL_URL)
      );

      await mentionedUser.send({ embeds: [embed], components: [button] }).catch(() => {
        message.reply("❌ لا يمكن إرسال رسالة خاصة لهذا المستخدم.");
      });

      return message.reply(`✅ تم إزالة **${removed}** نقطة من ${mentionUser}`);
    }
  }
});



client.login(process.env.TOKEN);
