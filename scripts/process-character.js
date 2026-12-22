import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function processImage() {
  const inputPath = path.resolve('assets/anushka_character.jpg');
  const outputPath = path.resolve('assets/anushka_character_cutout.png');

  console.log('Reading image:', inputPath);
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  console.log(`Image dimensions: ${metadata.width}x${metadata.height}, channels: ${metadata.channels}`);

  // Get raw pixel buffer (RGBA)
  const { data, info } = await image
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const channels = info.channels; // 4

  // Let's create an alpha mask by analyzing pixels.
  // The background is deep black, but hair edges and shadows might be dark.
  // We can do a flood-fill or edge-aware connected background removal starting from the 4 corners,
  // or a distance-to-black threshold with edge feathering!
  // Let's inspect the corner pixel colors first:
  console.log('Top-left corner RGB:', data[0], data[1], data[2]);
  console.log('Top-right corner RGB:', data[(width - 1) * 4], data[(width - 1) * 4 + 1], data[(width - 1) * 4 + 2]);

  // Use a connected BFS from borders to remove background:
  // Any pixel reachable from borders where brightness is below threshold is background.
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  // Function to check if a pixel is considered "black background"
  function isBgPixel(idx) {
    const r = data[idx * 4];
    const g = data[idx * 4 + 1];
    const b = data[idx * 4 + 2];
    // Black threshold: brightness < 32
    return (r < 35 && g < 35 && b < 35);
  }

  // Push borders to queue
  for (let x = 0; x < width; x++) {
    // top row
    const topIdx = x;
    if (isBgPixel(topIdx)) {
      visited[topIdx] = 1;
      queue[tail++] = topIdx;
    }
    // bottom row
    const btmIdx = (height - 1) * width + x;
    if (isBgPixel(btmIdx)) {
      visited[btmIdx] = 1;
      queue[tail++] = btmIdx;
    }
  }

  for (let y = 0; y < height; y++) {
    // left column
    const leftIdx = y * width;
    if (isBgPixel(leftIdx) && !visited[leftIdx]) {
      visited[leftIdx] = 1;
      queue[tail++] = leftIdx;
    }
    // right column
    const rightIdx = y * width + (width - 1);
    if (isBgPixel(rightIdx) && !visited[rightIdx]) {
      visited[rightIdx] = 1;
      queue[tail++] = rightIdx;
    }
  }

  // BFS to fill connected black background
  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    // Neighbors (4-way)
    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < width - 1 ? curr + 1 : -1,
      cy > 0 ? curr - width : -1,
      cy < height - 1 ? curr + width : -1
    ];

    for (let i = 0; i < 4; i++) {
      const nIdx = neighbors[i];
      if (nIdx !== -1 && !visited[nIdx]) {
        if (isBgPixel(nIdx)) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
  }

  // Apply transparency to visited pixels and feather edges
  for (let i = 0; i < width * height; i++) {
    if (visited[i] === 1) {
      data[i * 4 + 3] = 0; // Completely transparent
    } else {
      // Check if neighboring any visited pixel for soft anti-aliased edge
      const cx = i % width;
      const cy = Math.floor(i / width);
      let bgNeighborCount = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            if (visited[ny * width + nx] === 1) {
              bgNeighborCount++;
            }
          }
        }
      }

      if (bgNeighborCount > 0) {
        // Soft edge feathering
        const brightness = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3;
        const feather = Math.min(255, Math.max(40, Math.floor(brightness * 2.5)));
        data[i * 4 + 3] = Math.min(data[i * 4 + 3], feather);
      }
    }
  }

  // Save the cutout
  await sharp(data, {
    raw: {
      width,
      height,
      channels: 4
    }
  })
  .png()
  .toFile(outputPath);

  console.log('Cutout saved successfully to:', outputPath);
}

processImage().catch(console.error);
