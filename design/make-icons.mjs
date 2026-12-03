// Original Studio 149 pixel-loom icons. Run manually; the native PNGs are committed.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(name, data) {
  const type = Buffer.from(name);
  const header = Buffer.alloc(4); header.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([header, type, data, checksum]);
}
function png(rows, colors) {
  const width = rows[0].length, height = rows.length;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  const pixels = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    if (rows[y].length !== width) throw new Error('Uneven icon row');
    for (let x = 0; x < width; x++) {
      const rgba = colors[rows[y][x]];
      if (!rgba) throw new Error('Unknown icon color');
      pixels.set(rgba, y * (width * 4 + 1) + 1 + x * 4);
    }
  }
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
const transparent = [0, 0, 0, 0];
const front = png([
  '........', '.a.a.a..', '.222222.', '.a.a.a..', '.111111.', '.a.a.a..', '.000000.', '........',
], { '.': transparent, a: [120,100,72,255], 0: [230,99,67,255], 1: [245,219,163,255], 2: [117,134,209,255] });
const back = png([
  '...........', '..x.x.x.x..', '.xxxxxxxxx.', '..x.x.x.x..', '.xxxxxxxxx.', '..x.x.x.x..',
  '.xxxxxxxxx.', '..x.x.x.x..', '.xxxxxxxxx.', '..x.x.x.x..', '...........',
], { '.': transparent, x: [136,136,136,255] });
writeFileSync(new URL('../src/appmeta/icon_front_8x8.png', import.meta.url), front);
writeFileSync(new URL('../src/appmeta/icon_back_11x11.png', import.meta.url), back);
console.log('Wrote the native 8x8 colour and 11x11 monochrome icons.');
