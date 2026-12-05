import { createCanvas } from 'canvas';
import { createGradientBackground, drawDecorations } from './canvasUtils.js';
import { drawAvatar } from './avatarUtils.js';
import { drawTitle, drawUsername, wrapText, isRTLText } from './textUtils.js';
import { drawStars } from './starRating.js';

export async function renderFeedback({ text, author, category, rating = null }) {
  const width = 1000;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  createGradientBackground(ctx, width, height);
  drawDecorations(ctx);

  drawTitle(ctx, category ? `ملاحظات: ${category}` : 'ملاحظات المستخدم:', 50, 80);

  const isRTL = isRTLText(text);
  ctx.font = '28px CustomArabic';
  ctx.fillStyle = '#ffffff';
  wrapText(ctx, text, 50, 130, 900, 40, isRTL, 400); // maxY يُبقي النص فوق سطر الاسم

  drawUsername(ctx, author.username, 50, 450, isRTL);
  await drawAvatar(ctx, author);

  if (rating) drawStars(ctx, rating);

  return canvas;
}
