# Discord Feedback Bot

بوت فيدباك: يقرأ ملاحظات المستخدمين من قنوات محددة، يرسم كل ملاحظة على صورة (canvas)، ويطلب تقييماً بالنجوم (1–5). تُحفظ التقييمات محلياً في ملف JSON ويُقدَّم تصنيفها عبر أمر `/stats`.

## الإعداد

```bash
npm install
```

انسخ `.env.example` إلى `.env` واملأ:

| المتغير | الوصف |
|---|---|
| `BOT_TOKEN` | توكن البوت |
| `FEEDBACK_CHANNELS` | قنوات التقييم بصيغة `id:التصنيف` مفصولة بفواصل |
| `GUILD_ID` | اختياري: معرّف السيرفر لنشر أوامر Slash فوراً |
| `SEPARATOR_GIF` | اختياري: رابط GIF يُرسل بعد كل صورة |
| `DATA_FILE` | مسار ملف التقييمات (افتراضي `data/feedback.json`) |

الشروط الأولية في Discord Developer Portal: تمكين **Message Content Intent** في تبويب Bot، وصلاحيتي **Read/Send Messages** و **Manage Messages** (لحذف الرسالة الأصلية بعد التقييم).

```bash
npm start
```

## الأوامر

- **إرسال ملاحظة**: اكتب نصاً في إحدى قنوات `FEEDBACK_CHANNELS` → يظهر ردّ بالصورة مع أزرار النجوم.
- `/feedback` — إرسال ملاحظة عبر نموذج (modal) من أي قناة.
- `/stats [category]` — عدد التقييمات والمعدل العام أو لتصنيف محدد.

## بنية المشروع

```
index.js            نقطة البداية: الرسائل، أوامر Slash، ربط الأزرار
config.js           قراءة .env والتحقق منها
utils/feedback.js   رسم صورة الملاحظة
utils/commands.js   تعريف أوامر Slash والنموذج
utils/store.js      حفظ التقييمات وإحصاؤها
utils/copyrightCheck.js  التحقق من ملكية المشروع عند الإقلاع
utils/*.js          أدوات canvas النص والأفاتار والنجوم
```

التقييمات تُحفظ فقط عند اختيار المستخدم نجمة، وتُخزَّن في `DATA_FILE` (مستثنى من git).
