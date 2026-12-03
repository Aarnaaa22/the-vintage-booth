/**
 * High-resolution HTML5 Canvas photo strip generator and geometry layout helper.
 * Ensures the strip displayed on screen and the exported PNG are pixel-identical,
 * maintaining exact 4:3 image proportions, vertical capture order, paper texture,
 * and zero decorative overlap on photographs.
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

/**
 * Deterministic cross-browser pixel filter matching FILM_STYLES presets.
 * Works identically across Chrome, Safari, Firefox, and Edge without relying on ctx.filter.
 */
function applyFilmTone(ctx, x, y, width, height, filmId) {
  const imageData = ctx.getImageData(x, y, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    if (filmId === 'bw') {
      // Silver gelatin monochrome: luminance + gentle contrast + subtle warmth
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const contrasted = ((lum * 1.02 - 128) * 1.16) + 128;
      const clamped = Math.max(0, Math.min(255, contrasted));
      r = clamped;
      g = clamped * 0.992;
      b = clamped * 0.975;
    } else if (filmId === 'sepia') {
      // Aged sepia archival print
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      const amount = 0.48;
      r = r * (1 - amount) + sr * amount;
      g = g * (1 - amount) + sg * amount;
      b = b * (1 - amount) + sb * amount;

      r = ((r * 1.01 - 128) * 1.06) + 128;
      g = ((g * 1.01 - 128) * 1.06) + 128;
      b = ((b * 1.01 - 128) * 1.06) + 128;
    } else {
      // Warm daylight analog color
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      const amount = 0.12;
      r = r * (1 - amount) + sr * amount;
      g = g * (1 - amount) + sg * amount;
      b = b * (1 - amount) + sb * amount;

      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = 0.92;
      r = gray + (r - gray) * sat;
      g = gray + (g - gray) * sat;
      b = gray + (b - gray) * sat;

      r = ((r * 1.02 - 128) * 1.04) + 128;
      g = ((g * 1.02 - 128) * 1.04) + 128;
      b = ((b * 1.02 - 128) * 1.04) + 128;
    }

    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }

  ctx.putImageData(imageData, x, y);
}

/**
 * Deterministic fine paper grain overlay drawn strictly onto the strip paper background.
 */
function drawPaperGrain(ctx, width, height) {
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  ctx.save();
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const n = nextRand();
      if (n > 0.72) {
        ctx.fillStyle = 'rgba(37, 35, 33, 0.022)';
        ctx.fillRect(x, y, 2, 2);
      } else if (n < 0.22) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.024)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  ctx.restore();
}

function drawStarIcon(ctx, cx, cy, outerRadius, innerRadius, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Computes deterministic vertical strip coordinates for 4-photo or 8-photo sessions.
 */
export function computeStripLayout({ photoCount, frame }) {
  const stripWidth = 900;
  const sidePadding = frame.hasSprockets ? 104 : 68;
  const topHeaderHeight = 118;
  const bottomFooterHeight = 164;

  const matPadding = frame.hasCornerMounts ? 16 : frame.matBg ? 10 : 0;
  const outerSlotWidth = stripWidth - sidePadding * 2;
  const photoWidth = outerSlotWidth - matPadding * 2;
  const photoHeight = Math.round(photoWidth * 0.75); // Exact 4:3 proportion
  const outerSlotHeight = photoHeight + matPadding * 2;

  const filmCaptionHeight = frame.hasSprockets ? 30 : 0;
  const rowGap = 32;

  const stripHeight =
    topHeaderHeight +
    photoCount * (outerSlotHeight + filmCaptionHeight) +
    Math.max(photoCount - 1, 0) * rowGap +
    bottomFooterHeight;

  const slots = Array.from({ length: photoCount }, (_, index) => {
    const outerX = sidePadding;
    const outerY =
      topHeaderHeight + index * (outerSlotHeight + filmCaptionHeight + rowGap);
    return {
      index,
      outerX,
      outerY,
      outerWidth: outerSlotWidth,
      outerHeight: outerSlotHeight,
      photoX: outerX + matPadding,
      photoY: outerY + matPadding,
      photoWidth,
      photoHeight,
    };
  });

  return {
    stripWidth,
    stripHeight,
    sidePadding,
    topHeaderHeight,
    bottomFooterHeight,
    matPadding,
    slots,
  };
}

export async function renderPhotoStripDataUrl({ photos, frame, film }) {
  if (!Array.isArray(photos) || photos.length === 0) {
    throw new Error('Cannot render photo strip without captured photos.');
  }

  // Wait for custom editorial fonts if available in browser
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback gracefully to system serif/monospace if fonts fail
    }
  }

  const layout = computeStripLayout({ photoCount: photos.length, frame });
  const { stripWidth, stripHeight, sidePadding, bottomFooterHeight, slots } = layout;

  const canvas = document.createElement('canvas');
  canvas.width = stripWidth;
  canvas.height = stripHeight;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Outer strip shape (Retro Strip uses rounded edges)
  const outerR = frame.outerRadius ? Math.round(frame.outerRadius * 1.5) : 0;
  ctx.beginPath();
  ctx.roundRect(0, 0, stripWidth, stripHeight, outerR);
  ctx.clip();

  // Paper background + subtle paper fiber grain
  ctx.fillStyle = frame.stripBg;
  ctx.fillRect(0, 0, stripWidth, stripHeight);
  drawPaperGrain(ctx, stripWidth, stripHeight);

  // Outer hairline border
  ctx.strokeStyle = frame.stripBorder;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(2, 2, stripWidth - 4, stripHeight - 4, Math.max(outerR - 2, 0));
  ctx.stroke();

  // Retro Strip inner double rule
  if (frame.hasDoubleRule) {
    ctx.strokeStyle = `${frame.stripBorder}A6`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(18, 18, stripWidth - 36, stripHeight - 36, Math.max(outerR - 12, 0));
    ctx.stroke();
  }

  // Warm Vintage aged inner border
  if (frame.hasAgedBorder) {
    ctx.strokeStyle = `${frame.accentColor}66`;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, stripWidth - 40, stripHeight - 40);
  }

  // Scrapbook dashed stitching border
  if (frame.hasDashedStitch) {
    ctx.save();
    ctx.strokeStyle = `${frame.accentColor}8C`;
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.strokeRect(18, 18, stripWidth - 36, stripHeight - 36);
    ctx.restore();
  }

  // 35mm Sprocket holes along left and right rails
  if (frame.hasSprockets) {
    ctx.fillStyle = '#F4EFE5';
    for (let y = 52; y < stripHeight - 44; y += 44) {
      ctx.beginPath();
      ctx.roundRect(24, y, 28, 18, 5);
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(stripWidth - 52, y, 28, 18, 5);
      ctx.fill();
    }
  }

  // Top studio mark
  ctx.fillStyle = frame.accentColor;
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    frame.hasSprockets ? '35MM · ISO 400' : 'THE VINTAGE BOOTH',
    sidePadding,
    64,
  );

  ctx.textAlign = 'right';
  ctx.fillText(film.name.toUpperCase(), stripWidth - sidePadding, 64);

  ctx.strokeStyle = `${frame.accentColor}55`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sidePadding, 86);
  ctx.lineTo(stripWidth - sidePadding, 86);
  ctx.stroke();

  // Draw each captured photo in exact capture order
  const loadedImages = await Promise.all(photos.map((src) => loadImage(src)));
  const slotR = frame.slotRadius ? Math.round(frame.slotRadius * 1.5) : 0;

  loadedImages.forEach((img, index) => {
    const slot = slots[index];
    const {
      outerX,
      outerY,
      outerWidth,
      outerHeight,
      photoX,
      photoY,
      photoWidth,
      photoHeight,
    } = slot;

    // Paper mat behind photo (Warm Vintage / Scrapbook)
    if (frame.matBg) {
      ctx.fillStyle = frame.matBg;
      ctx.fillRect(outerX, outerY, outerWidth, outerHeight);
      ctx.strokeStyle = `${frame.accentColor}50`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(outerX, outerY, outerWidth, outerHeight);
    }

    // Scrapbook corner mounts positioned strictly on the outer paper mat
    if (frame.hasCornerMounts) {
      const m = 22;
      const inset = 4;
      ctx.strokeStyle = frame.textColor;
      ctx.lineWidth = 3.5;

      // Top-left
      ctx.beginPath();
      ctx.moveTo(outerX + inset, outerY + inset + m);
      ctx.lineTo(outerX + inset, outerY + inset);
      ctx.lineTo(outerX + inset + m, outerY + inset);
      ctx.stroke();

      // Top-right
      ctx.beginPath();
      ctx.moveTo(outerX + outerWidth - inset - m, outerY + inset);
      ctx.lineTo(outerX + outerWidth - inset, outerY + inset);
      ctx.lineTo(outerX + outerWidth - inset, outerY + inset + m);
      ctx.stroke();

      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(outerX + inset, outerY + outerHeight - inset - m);
      ctx.lineTo(outerX + inset, outerY + outerHeight - inset);
      ctx.lineTo(outerX + inset + m, outerY + outerHeight - inset);
      ctx.stroke();

      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(outerX + outerWidth - inset - m, outerY + outerHeight - inset);
      ctx.lineTo(outerX + outerWidth - inset, outerY + outerHeight - inset);
      ctx.lineTo(outerX + outerWidth - inset, outerY + outerHeight - inset - m);
      ctx.stroke();
    }

    // Draw image onto a small temporary canvas so pixel film filter stays cleanly clipped
    const photoCanvas = document.createElement('canvas');
    photoCanvas.width = photoWidth;
    photoCanvas.height = photoHeight;
    const pCtx = photoCanvas.getContext('2d');
    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = 'high';
    drawCoverImage(pCtx, img, 0, 0, photoWidth, photoHeight);
    applyFilmTone(pCtx, 0, 0, photoWidth, photoHeight, film.id);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoWidth, photoHeight, slotR);
    ctx.clip();
    ctx.drawImage(photoCanvas, photoX, photoY);
    ctx.restore();

    // Thin aperture border
    ctx.strokeStyle = `${frame.accentColor}75`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoWidth, photoHeight, slotR);
    ctx.stroke();

    // 35mm exposure mark placed in the margin below the photo
    if (frame.hasSprockets) {
      ctx.fillStyle = frame.accentColor;
      ctx.font = '500 16px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `EXP ${String(index + 1).padStart(2, '0')}A`,
        outerX + 2,
        outerY + outerHeight + 22,
      );

      ctx.textAlign = 'right';
      ctx.fillText('▷', outerX + outerWidth - 2, outerY + outerHeight + 22);
    }
  });

  // Footer rule & studio stamp
  const footerLineY = stripHeight - bottomFooterHeight + 28;
  ctx.strokeStyle = `${frame.accentColor}55`;
  ctx.lineWidth = 1.5;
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
  ctx.font = 'italic 600 38px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Vintage Booth', sidePadding, footerLineY + 54);

  ctx.fillStyle = frame.accentColor;
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    dateText.toUpperCase(),
    stripWidth - sidePadding,
    footerLineY + 52,
  );

  // Subtle creator credit with crisp vector star icon & elegant serif typography
  const creditY = footerLineY + 98;
  const creditText = 'Aarna Chopdekar';
  ctx.font = 'italic 500 20px "Cormorant Garamond", Georgia, serif';
  const textWidth = ctx.measureText(creditText).width;
  const starSize = 6;
  const starGap = 10;
  const totalCreditWidth = starSize * 2 + starGap + textWidth;
  const creditStartX = (stripWidth - totalCreditWidth) / 2;

  ctx.save();
  ctx.globalAlpha = 0.82;
  drawStarIcon(
    ctx,
    creditStartX + starSize,
    creditY - 6,
    starSize,
    starSize * 0.45,
    frame.accentColor,
  );
  ctx.fillStyle = frame.accentColor;
  ctx.textAlign = 'left';
  ctx.fillText(creditText, creditStartX + starSize * 2 + starGap, creditY);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

/**
 * Converts a PNG data URL into a Blob for reliable desktop and mobile browser downloads.
 */
export function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
