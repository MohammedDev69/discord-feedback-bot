try {
  process.loadEnvFile();
} catch (err) {
  if (err.code !== 'ENOENT') throw err; // ملف موجود لكن تالف
  // لا يوجد ملف .env — نعتمد على متغيرات البيئة الفعلية
}

// "id:التصنيف" مفصولة بفواصل
function parseChannels(raw) {
  const map = new Map();
  for (const part of (raw ?? '').split(',')) {
    const [id, name] = part.split(':').map((s) => s?.trim());
    if (id) map.set(id, name || 'عام');
  }
  return map;
}

export const config = {
  token: process.env.BOT_TOKEN ?? '',
  channels: parseChannels(process.env.FEEDBACK_CHANNELS),
  separatorGif: process.env.SEPARATOR_GIF ?? '',
  dataFile: process.env.DATA_FILE || 'data/feedback.json',
  guildId: process.env.GUILD_ID ?? '',
};

export function assertConfig() {
  const problems = [];
  if (!config.token) problems.push('BOT_TOKEN مفقود');
  if (config.channels.size === 0) problems.push('FEEDBACK_CHANNELS فارغ (الصيغة: "id:التصنيف,id:التصنيف")');
  if (problems.length) {
    console.error(`❌ إعدادات ناقصة:\n- ${problems.join('\n- ')}`);
    console.error('انسخ .env.example إلى .env واملأ القيم.');
    process.exit(1);
  }
  if (!config.separatorGif) {
    console.warn('⚠️ SEPARATOR_GIF غير مضبوط — لن يُرسل GIF فاصل بعد الصورة.');
  }
}
