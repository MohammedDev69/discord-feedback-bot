import {
  SlashCommandBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from 'discord.js';

export function buildCommandData(categoryNames) {
  const stats = new SlashCommandBuilder()
    .setName('stats')
    .setDescription('عرض إحصائيات تقييمات الفيدباك');

  stats.addStringOption((option) => {
    option.setName('category').setDescription('تصنيف محدد (اختياري)');
    for (const name of categoryNames) option.addChoices({ name, value: name });
    return option;
  });

  const feedback = new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('إرسال ملاحظة وتقييمها بالنجوم');

  return [stats.toJSON(), feedback.toJSON()];
}

export function buildFeedbackModal() {
  return new ModalBuilder()
    .setCustomId('feedback_modal')
    .setTitle('إرسال ملاحظة')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('feedback_text')
          .setLabel('نص الملاحظة')
          .setStyle(TextInputStyle.Paragraph)
          .setMaxLength(1000)
          .setRequired(true),
      ),
    );
}
