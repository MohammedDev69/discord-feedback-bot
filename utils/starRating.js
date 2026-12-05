import { ButtonBuilder, ButtonStyle, ActionRowBuilder } from 'discord.js';

const STAR = '⭐';

export function drawStars(ctx, rating) {
  ctx.save();

  const ratingBoxWidth = 200;
  const ratingBoxHeight = 45;
  const boxX = 50;    
  const boxY = 30;    

  ctx.fillStyle = 'rgba(26, 35, 126, 0.7)';  
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, ratingBoxWidth, ratingBoxHeight, 22);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const starSize = 24;
  const spacing = 5;
  const startX = boxX + 45;  
  const starsY = boxY + ratingBoxHeight/2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let currentX = startX;

  for (let i = 0; i < 5; i++) {
    if (i < rating) {
      ctx.save();

      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      const gradient = ctx.createLinearGradient(
        currentX, starsY - starSize/2,
        currentX, starsY + starSize/2
      );
      gradient.addColorStop(0, '#FFD700');
      gradient.addColorStop(1, '#FFA500');   

      ctx.fillStyle = gradient;
      ctx.font = `${starSize}px Arial`;
      ctx.fillText('★', currentX, starsY);

      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = `${starSize}px Arial`;
      ctx.fillText('☆', currentX, starsY);
    }

    currentX += starSize + spacing;
  }

  ctx.restore();
}

export function createRatingButtons() {
  const row = new ActionRowBuilder();

  for (let i = 1; i <= 5; i++) {
    const stars = STAR.repeat(i);

    const button = new ButtonBuilder()
      .setCustomId(`rate_${i}`)
      .setLabel(stars)
      .setStyle(ButtonStyle.Primary);

    row.addComponents(button);
  }

  return [row];
}