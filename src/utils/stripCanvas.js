/**
 * Renders the captured photos (4 or 8), selected film filter, and selected vintage frame
 * onto a high-resolution offscreen canvas and returns a PNG data URL for download.
 * All borders and decorative elements sit strictly outside the photograph apertures.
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
  const isEight = photos.length > 4;
  const columns = isEight ? 2 : 1;
  const rows = Math.ceil(photos.length / columns);

  const stripWidth = isEight ? 960 : 640;
  const sidePadding = frame.hasSprockets ? 74 : 48;
  const columnGap = 28;
  const topHeaderHeight = 88;
  const bottomFooterHeight = 114;

  const matPadding = frame.hasCornerMounts ? 12 : frame.matBg ? 8 : 0;
  const outerSlotWidth =
    (stripWidth - sidePadding * 2 - (columns - 1) * columnGap) / columns;
  const photoWidth = outerSlotWidth - matPadding * 2;
  const photoHeight = Math.round(photoWidth * 0.75); // Consistent 4:3 proportion
  const outerSlotHeight = photoHeight + matPadding * 2;

  const filmCaptionHeight = frame.hasSprockets ? 24 : 0;
  const rowGap = 24;

  const stripHeight =
    topHeaderHeight +
    rows * (outerSlotHeight + filmCaptionHeight) +
    (rows - 1) * rowGap +
    bottomFooterHeight;

  const canvas = document.createElement('canvas');
  canvas.width = stripWidth;
  canvas.height = stripHeight;
  const ctx = canvas.getContext('2d');

  // Outer strip shape with optional rounded corners (Retro Strip)
  const outerR = frame.outerRadius ? frame.outerRadius * 1.5 : 0;
  ctx.beginPath();
  ctx.roundRect(0, 0, stripWidth, stripHeight, outerR);
  ctx.clip();

  // Paper background
  ctx.fillStyle = frame.stripBg;
  ctx.fillRect(0, 0, stripWidth, stripHeight);

  // Outer hairline border
  ctx.strokeStyle = frame.stripBorder;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, stripWidth - 3, stripHeight - 3, Math.max(outerR - 1.5, 0));
  ctx.stroke();

  // Retro Strip double rule
  if (frame.hasDoubleRule) {
    ctx.strokeStyle = `${frame.stripBorder}99`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 14, stripWidth - 28, stripHeight - 28, Math.max(outerR - 10, 0));
    ctx.stroke();
  }

  // Warm Vintage aged inner border
  if (frame.hasAgedBorder) {
    ctx.strokeStyle = `${frame.accentColor}55`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, stripWidth - 32, stripHeight - 32);
  }

  // Scrapbook dashed stitching border
  if (frame.hasDashedStitch) {
    ctx.save();
    ctx.strokeStyle = `${frame.accentColor}88`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(14, 14, stripWidth - 28, stripHeight - 28);
    ctx.restore();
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
    frame.hasSprockets ? '35MM · ISO 400' : 'THE VINTAGE BOOTH',
    sidePadding,
    48,
  );

  ctx.textAlign = 'right';
  ctx.fillText(film.name.toUpperCase(), stripWidth - sidePadding, 48);

  ctx.strokeStyle = `${frame.accentColor}55`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sidePadding, 64);
  ctx.lineTo(stripWidth - sidePadding, 64);
  ctx.stroke();

  // Draw each captured photo cleanly without any overlap
  const loadedImages = await Promise.all(photos.map((src) => loadImage(src)));
  const slotR = frame.slotRadius ? frame.slotRadius * 1.4 : 0;

  loadedImages.forEach((img, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);

    const outerX = sidePadding + col * (outerSlotWidth + columnGap);
    const outerY =
      topHeaderHeight + row * (outerSlotHeight + filmCaptionHeight + rowGap);

    // Paper mat behind photo (Warm Vintage / Scrapbook)
    if (frame.matBg) {
      ctx.fillStyle = frame.matBg;
      ctx.fillRect(outerX, outerY, outerSlotWidth, outerSlotHeight);
      ctx.strokeStyle = `${frame.accentColor}45`;
      ctx.lineWidth = 1;
      ctx.strokeRect(outerX, outerY, outerSlotWidth, outerSlotHeight);
    }

    // Scrapbook corner mounts on the outer paper mat (outside photo bounds)
    if (frame.hasCornerMounts) {
      const m = 16;
      const inset = 3;
      ctx.strokeStyle = frame.textColor;
      ctx.lineWidth = 2.5;

      // Top-left
      ctx.beginPath();
      ctx.moveTo(outerX + inset, outerY + inset + m);
      ctx.lineTo(outerX + inset, outerY + inset);
      ctx.lineTo(outerX + inset + m, outerY + inset);
      ctx.stroke();

      // Top-right
      ctx.beginPath();
      ctx.moveTo(outerX + outerSlotWidth - inset - m, outerY + inset);
      ctx.lineTo(outerX + outerSlotWidth - inset, outerY + inset);
      ctx.lineTo(outerX + outerSlotWidth - inset, outerY + inset + m);
      ctx.stroke();

      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(outerX + inset, outerY + outerSlotHeight - inset - m);
      ctx.lineTo(outerX + inset, outerY + outerSlotHeight - inset);
      ctx.lineTo(outerX + inset + m, outerY + outerSlotHeight - inset);
      ctx.stroke();

      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(
        outerX + outerSlotWidth - inset - m,
        outerY + outerSlotHeight - inset,
      );
      ctx.lineTo(
        outerX + outerSlotWidth - inset,
        outerY + outerSlotHeight - inset,
      );
      ctx.lineTo(
        outerX + outerSlotWidth - inset,
        outerY + outerSlotHeight - inset - m,
      );
      ctx.stroke();
    }

    const photoX = outerX + matPadding;
    const photoY = outerY + matPadding;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoWidth, photoHeight, slotR);
    ctx.clip();

    ctx.filter = film.cssFilter || 'none';
    drawCoverImage(ctx, img, photoX, photoY, photoWidth, photoHeight);
    ctx.restore();

    // Thin frame around photo aperture
    ctx.strokeStyle = `${frame.accentColor}70`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoWidth, photoHeight, slotR);
    ctx.stroke();

    // 35mm exposure mark placed in the margin below the photo
    if (frame.hasSprockets) {
      ctx.fillStyle = frame.accentColor;
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `EXP ${String(index + 1).padStart(2, '0')}A`,
        outerX + 2,
        outerY + outerSlotHeight + 17,
      );

      ctx.textAlign = 'right';
      ctx.fillText('▷', outerX + outerSlotWidth - 2, outerY + outerSlotHeight + 17);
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
  ctx.fillText(
    dateText.toUpperCase(),
    stripWidth - sidePadding,
    footerLineY + 40,
  );

  return canvas.toDataURL('image/png');
}
