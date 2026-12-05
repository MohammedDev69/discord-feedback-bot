import { fileURLToPath } from 'node:url';
import { Client, GatewayIntentBits, AttachmentBuilder, EmbedBuilder, MessageFlags } from 'discord.js';
import { registerFont } from 'canvas';
import { config, assertConfig } from './config.js';
import { renderFeedback } from './utils/feedback.js';
import { createRatingButtons } from './utils/starRating.js';
import { buildCommandData, buildFeedbackModal } from './utils/commands.js';
import { loadStore, addFeedback, getStats } from './utils/store.js';
import { checkCopyright } from './utils/copyrightCheck.js';

const RATING_TIMEOUT = 60_000;

assertConfig();
await checkCopyright();
const stored = await loadStore(config.dataFile);

registerFont(fileURLToPath(new URL('./l.q1fount.ttf', import.meta.url)), { family: 'CustomArabic' });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

function toRecord({ id, user, category, text, rating }) {
  return {
    id,
    userId: user.id,
    username: user.username,
    category,
    text,
    rating,
    createdAt: new Date().toISOString(),
  };
}

async function ratedAttachment({ text, user, category, rating }) {
  const canvas = await renderFeedback({ text, author: user, category, rating });
  return new AttachmentBuilder(canvas.toBuffer(), { name: 'feedback.png' });
}

// يجمّع ضغطة زر النجمة ثم يعطّل الأزرار عند انتهاء الوقت
function collectRating(holder, authorId, onRating) {
  const collector = holder.createMessageComponentCollector({
    filter: (i) => i.user.id === authorId,
    time: RATING_TIMEOUT,
  });

  collector.on('collect', async (interaction) => {
    collector.stop();
    try {
      await onRating(Number.parseInt(interaction.customId.split('_')[1], 10));
    } catch (error) {
      console.error('Rating handling failed:', error);
    }
  });

  collector.on('end', async (collected) => {
    if (collected.size === 0) await holder.edit({ components: [] }).catch(() => {});
  });
}

async function sendSeparator(channel) {
  if (config.separatorGif) await channel.send({ files: [config.separatorGif] }).catch(() => {});
}

client.on('ready', async () => {
  console.log(`Logged in as ${client.user.tag}! (${stored} تقييم محفوظ)`);

  const data = buildCommandData([...new Set(config.channels.values())]);
  try {
    if (config.guildId) await client.application.commands.set(data, config.guildId);
    else await client.application.commands.set(data);
    console.log(`Registered ${data.length} slash commands.`);
  } catch (error) {
    console.error('Failed to register commands:', error);
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const category = config.channels.get(message.channelId);
  if (!category) return;

  const text = message.content.trim();
  const channel = message.channel;
  if (!text) {
    await message.react('❓').catch(() => {});
    return;
  }

  try {
    const reply = await message.reply({
      files: [await ratedAttachment({ text, user: message.author, category })],
      components: createRatingButtons(),
    });

    collectRating(reply, message.author.id, async (rating) => {
      await addFeedback(toRecord({ id: message.id, user: message.author, category, text, rating }));

      await message.delete().catch(() => {});
      await reply.delete().catch(() => {});

      const attachment = await ratedAttachment({ text, user: message.author, category, rating });
      await channel.send({ files: [attachment] });
      await sendSeparator(channel);
    });
  } catch (error) {
    console.error('Feedback flow failed:', error);
    await message.reply('عذراً، حدث خطأ أثناء إنشاء الصورة.').catch(() => {});
  }
});

async function handleStats(interaction) {
  const selected = interaction.options.getString('category');
  const { total, average, categories } = getStats();

  const lines = Object.entries(categories)
    .filter(([name]) => !selected || name === selected)
    .map(([name, v]) => `**${name}** — ${v.count} تقييم • المعدل ⌀ ${v.average.toFixed(2)}`);

  const shown = selected ? (categories[selected] ?? { count: 0, average: 0 }) : { count: total, average };

  const embed = new EmbedBuilder()
    .setColor(0xffd700)
    .setTitle(selected ? `إحصائيات: ${selected}` : 'إحصائيات الفيدباك')
    .setDescription(lines.join('\n') || 'لا توجد تقييمات بعد.')
    .addFields(
      { name: 'الإجمالي', value: String(shown.count), inline: true },
      { name: 'المعدل', value: shown.average.toFixed(2), inline: true },
    );

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleFeedbackModal(interaction) {
  const text = interaction.fields.getTextInputValue('feedback_text').trim();
  if (!text) return interaction.reply({ content: 'الرجاء كتابة نص الملاحظة.', flags: MessageFlags.Ephemeral });

  const category = config.channels.get(interaction.channelId) ?? 'أمر /feedback';
  await interaction.reply({
    files: [await ratedAttachment({ text, user: interaction.user, category })],
    components: createRatingButtons(),
    flags: MessageFlags.Ephemeral,
  });

  const reply = await interaction.fetchReply();
  collectRating(reply, interaction.user.id, async (rating) => {
    await addFeedback(toRecord({ id: interaction.id, user: interaction.user, category, text, rating }));

    const attachment = await ratedAttachment({ text, user: interaction.user, category, rating });
    await interaction.channel.send({ files: [attachment] });
    await sendSeparator(interaction.channel);
    await interaction.editReply({ content: 'تم تسجيل تقييمك، شكراً لك! 🌟', files: [], components: [] });
  });
}

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'stats') return await handleStats(interaction);
      if (interaction.commandName === 'feedback') return await interaction.showModal(buildFeedbackModal());
    }
    if (interaction.isModalSubmit() && interaction.customId === 'feedback_modal') {
      return await handleFeedbackModal(interaction);
    }
  } catch (error) {
    console.error('Interaction failed:', error);
    const payload = { content: 'حدث خطأ، حاول مرة أخرى.', flags: MessageFlags.Ephemeral };
    if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

client.on('error', (error) => console.error('Client error:', error));

await client.login(config.token);
