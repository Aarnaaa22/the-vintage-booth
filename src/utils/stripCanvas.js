/**
 * Renders the 4 captured photos, selected film filter, and selected vintage frame
 * onto a high-resolution offscreen canvas and returns a PNG data URL for download.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCoverImage(ctx, img, x, y, width, height) {
  const imgRatio = img.width / img.height;
  const targetRatio = width / height;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, width, height);
}

export async function renderPhotoStripDataUrl({ photos, frame, film }) {
  const stripWidth = 640;
  const sidePadding = frame.hasSprockets ? 74 : 46;
  const topHeaderHeight = 84;
  const bottomFooterHeight = 112;
  const slotWidth = stripWidth - sidePadding * 2;
  const slotHeight = Math.round(slotWidth * 0.75); // 4:3 aspect ratio
  const slotGap = 24;

  const stripHeight =
    topHeaderHeight +
    photos.length * slotHeight +
    (photos.length - 1) * slotGap +
    bottomFooterHeight;

  const canvas = document.createElement('canvas');
  canvas.width = stripWidth;
  canvas.height = stripHeight;
  const ctx = canvas.getContext('2d');

  // Paper background
  ctx.fillStyle = frame.stripBg;
  ctx.fillRect(0, 0, stripWidth, stripHeight);

  // Outer hairline border
  ctx.strokeStyle = frame.stripBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, stripWidth - 3, stripHeight - 3);

  // Double rule for Retro Strip
  if (frame.hasDoubleRule) {
    ctx.strokeStyle = frame.stripBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, stripWidth - 28, stripHeight - 28);
  }

  // 35mm Sprocket holes along left and right rails
  if (frame.hasSprockets) {
    ctx.fillStyle = '#F4EFE5';
    for (let y = 40; y < stripHeight - 32; y += 34) {
      ctx.beginPath();
      ctx.roundRect(18, y, 22, 14, 4);
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(stripWidth - 40, y, 22, 14, 4);
      ctx.fill();
    }
  }

  // Top studio mark
  ctx.fillStyle = frame.accentColor;
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    frame.hasSprockets ? '35MM · K-400' : 'THE VINTAGE BOOTH',
    sidePadding,
    46,
  );

  ctx.textAlign = 'right';
  ctx.fillText(film.name.toUpperCase(), stripWidth - sidePadding, 46);

  ctx.strokeStyle = `${frame.accentColor}55`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sidePadding, 62);
  ctx.lineTo(stripWidth - sidePadding, 62);
  ctx.stroke();

  // Draw each captured frame
  const loadedImages = await Promise.all(photos.map((src) => loadImage(src)));

  loadedImages.forEach((img, index) => {
    const x = sidePadding;
    const y = topHeaderHeight + index * (slotHeight + slotGap);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, slotWidth, slotHeight);
    ctx.clip();

    ctx.filter = film.cssFilter || 'none';
    drawCoverImage(ctx, img, x, y, slotWidth, slotHeight);
    ctx.restore();

    // Thin frame around each photo
    ctx.strokeStyle = `${frame.accentColor}66`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, slotWidth, slotHeight);

    // Scrapbook corner mounts
    if (frame.hasCornerMounts) {
      const m = 18;
      ctx.strokeStyle = frame.textColor;
      ctx.lineWidth = 3;

      // Top-left
      ctx.beginPath();
      ctx.moveTo(x, y + m);
      ctx.lineTo(x, y);
      ctx.lineTo(x + m, y);
      ctx.stroke();

      // Top-right
      ctx.beginPath();
      ctx.moveTo(x + slotWidth - m, y);
      ctx.lineTo(x + slotWidth, y);
      ctx.lineTo(x + slotWidth, y + m);
      ctx.stroke();

      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(x, y + slotHeight - m);
      ctx.lineTo(x, y + slotHeight);
      ctx.lineTo(x + m, y + slotHeight);
      ctx.stroke();

      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(x + slotWidth - m, y + slotHeight);
      ctx.lineTo(x + slotWidth, y + slotHeight);
      ctx.lineTo(x + slotWidth, y + slotHeight - m);
      ctx.stroke();
    }

    // Film roll edge code
    if (frame.hasSprockets) {
      ctx.fillStyle = '#F4EFE5CC';
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${index + 1}A`, x + slotWidth - 10, y + slotHeight - 10);
    }
  });

  // Footer rule & stamp
  const footerLineY = stripHeight - bottomFooterHeight + 24;
  ctx.strokeStyle = `${frame.accentColor}55`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sidePadding, footerLineY);
  ctx.lineTo(stripWidth - sidePadding, footerLineY);
  ctx.stroke();

  const dateText = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  ctx.fillStyle = frame.textColor;
  ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Vintage Booth', sidePadding, footerLineY + 42);

  ctx.fillStyle = frame.accentColor;
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(dateText.toUpperCase(), stripWidth - sidePadding, footerLineY + 40);

  return canvas.toDataURL('image/png');
}

