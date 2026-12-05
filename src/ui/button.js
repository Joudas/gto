// Canvas buttons drawn in world units. A button is { x, y, width, height }.

export function hitTest(button, x, y) {
  return x >= button.x && x < button.x + button.width && y >= button.y && y < button.y + button.height;
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number,width:number,height:number}} button
 * @param {{label?: string, primary?: boolean, fontSize?: number}} options
 */
export function drawButton(ctx, button, { label = '', primary = false, fontSize = 20 } = {}) {
  const { x, y, width, height } = button;
  roundedRect(ctx, x, y, width, height, Math.min(14, height / 2));
  ctx.fillStyle = primary ? '#f2994a' : '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b2340';
  ctx.stroke();

  ctx.fillStyle = '#2b2340';
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + width / 2, y + height / 2 + 1);
}
