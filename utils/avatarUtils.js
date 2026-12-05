import { loadImage } from 'canvas';

export async function drawAvatar(ctx, user) {
  try {
    const avatarURL = user.displayAvatarURL({ extension: 'png', size: 256, forceStatic: true });
    const avatar = await loadImage(avatarURL);

    ctx.save();
    ctx.beginPath();
    ctx.arc(900, 400, 80, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 820, 320, 160, 160);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(900, 400, 80, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffd700';
    ctx.stroke();
  } catch (error) {
    console.error('Error loading avatar:', error);
    drawFallbackAvatar(ctx, user.username);
  }
}

function drawFallbackAvatar(ctx, username) {
  ctx.beginPath();
  ctx.arc(900, 400, 80, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd700';
  ctx.fill();

  ctx.font = 'bold 60px CustomArabic';
  ctx.fillStyle = '#1a237e';
  ctx.textAlign = 'center';
  ctx.fillText(username.charAt(0).toUpperCase(), 900, 420);
}