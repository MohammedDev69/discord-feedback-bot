export function wrapText(ctx, text, x, y, maxWidth, lineHeight, isRTL = false, maxY = Infinity) {
  const words = text.split(/\s+/).filter(Boolean);
  let line = '';
  let currentY = y;

  const draw = (value) => {
    const xPos = isRTL ? (maxWidth + x - ctx.measureText(value).width) : x;
    ctx.fillText(value, xPos, currentY);
  };

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;

    if (ctx.measureText(testLine).width > maxWidth && line) {
      if (currentY + lineHeight > maxY) {
        draw(`${line}…`);
        return currentY;
      }
      draw(line);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  draw(line);
  return currentY;
}

export function drawTitle(ctx, text, x, y, isRTL = true) {
  ctx.save();
  ctx.font = 'bold 36px CustomArabic';
  ctx.fillStyle = '#ffffff';

  if (isRTL) {
    ctx.textAlign = 'right';
    ctx.fillText(text, 950, y);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(text, 50, y);
  }

  ctx.restore();
}

export function drawUsername(ctx, username, x, y, isRTL = true) {
  ctx.save();
  ctx.font = 'bold 32px CustomArabic';
  ctx.fillStyle = '#ffd700';

  if (isRTL) {
    const arabicPrefix = 'المستخدم: ';
    ctx.textAlign = 'left';
    ctx.fillText(`${arabicPrefix}${username}`, 50, y);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(`User: ${username}`, 50, y);
  }

  ctx.restore();
}

export function isRTLText(text) {
  return /[\u0600-\u06FF]/.test(text);
}