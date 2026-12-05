export function createGradientBackground(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#1a237e');
  gradient.addColorStop(1, '#4a148c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function drawDecorations(ctx) {
  ctx.beginPath();
  ctx.arc(900, 100, 150, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(100, 400, 100, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
}