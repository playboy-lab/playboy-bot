require('dotenv').config();

const { 
  Client, 
  GatewayIntentBits, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  Events 
} = require('discord.js');
const { createCanvas, loadImage } = require('canvas');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// 🟢 Ready
client.on('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// 🟢 Ping
client.on('messageCreate', message => {
  if (message.content === 'ping') {
    message.reply('pong 🏓');
  }

  // 🟢 Verify command
  if (message.content === '!verify') {
    const button = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('verify_btn')
        .setLabel('Verify')
        .setStyle(ButtonStyle.Success)
    );

    message.channel.send({
      content: 'לחץ כדי לקבל Verify ✅',
      components: [button]
    });
  }
});

// 🟢 Welcome with image
client.on('guildMemberAdd', async member => {
  const canvas = createCanvas(700, 250);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2b2d31';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.font = '30px Arial';
  ctx.fillText('Welcome!', 280, 100);

  ctx.font = '25px Arial';
  ctx.fillText(member.user.username, 280, 150);

  const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png' }));

  ctx.beginPath();
  ctx.arc(125, 125, 75, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.clip();

  ctx.drawImage(avatar, 50, 50, 150, 150);

  const buffer = canvas.toBuffer();

  const channel = member.guild.systemChannel;
  if (!channel) return;

  channel.send({
    content: `👋 ברוך הבא ${member.user.tag}!`,
    files: [{ attachment: buffer, name: 'welcome.png' }]
  });
});

// 🟢 Verify button
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'verify_btn') {
    const role = interaction.guild.roles.cache.find(r => r.name === 'Verified');

    if (!role) {
      return interaction.reply({ content: 'אין רול Verified', ephemeral: true });
    }

    await interaction.member.roles.add(role);
    await interaction.reply({ content: '✔ קיבלת Verify!', ephemeral: true });
  }
});
client.login(process.env.TOKEN);