// Reads and rewrites the `name` table of a TrueType/OpenType (sfnt) font. No dependencies.
//
// Used by scripts/font-subset.mjs to rename subset fonts whose licence reserves their name
// (SIL OFL 1.1, "Reserved Font Name"), and by scripts/check-font-coverage.mjs to verify it.

const NAME_IDS_KEPT_AS_IS = new Set([0, 13, 14]); // copyright, licence description, licence URL

function tables(buf) {
  const numTables = buf.readUInt16BE(4);
  const list = [];
  for (let i = 0; i < numTables; i++) {
    const r = 12 + i * 16;
    list.push({
      tag: buf.toString('latin1', r, r + 4),
      offset: buf.readUInt32BE(r + 8),
      length: buf.readUInt32BE(r + 12),
    });
  }
  return list;
}

function decode(platformID, bytes) {
  if (platformID === 0 || platformID === 3) {
    let s = '';
    for (let i = 0; i + 1 < bytes.length; i += 2) s += String.fromCharCode(bytes.readUInt16BE(i));
    return s;
  }
  return bytes.toString('latin1');
}

function encode(platformID, text) {
  if (platformID === 0 || platformID === 3) {
    const out = Buffer.alloc(text.length * 2);
    for (let i = 0; i < text.length; i++) out.writeUInt16BE(text.charCodeAt(i), i * 2);
    return out;
  }
  return Buffer.from(text, 'latin1');
}

/** All name records: { platformID, encodingID, languageID, nameID, text }. */
export function readNames(sfnt) {
  const t = tables(sfnt).find((x) => x.tag === 'name');
  if (!t) return [];
  const base = t.offset;
  const count = sfnt.readUInt16BE(base + 2);
  const strings = base + sfnt.readUInt16BE(base + 4);
  const records = [];
  for (let i = 0; i < count; i++) {
    const r = base + 6 + i * 12;
    const platformID = sfnt.readUInt16BE(r);
    const length = sfnt.readUInt16BE(r + 8);
    const offset = sfnt.readUInt16BE(r + 10);
    records.push({
      platformID,
      encodingID: sfnt.readUInt16BE(r + 2),
      languageID: sfnt.readUInt16BE(r + 4),
      nameID: sfnt.readUInt16BE(r + 6),
      text: decode(platformID, sfnt.subarray(strings + offset, strings + offset + length)),
    });
  }
  return records;
}

function checksum(buf) {
  const padded = Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4)]);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
}

function buildNameTable(records) {
  const sorted = [...records].sort(
    (a, b) => a.platformID - b.platformID || a.encodingID - b.encodingID || a.languageID - b.languageID || a.nameID - b.nameID,
  );
  const header = Buffer.alloc(6 + sorted.length * 12);
  header.writeUInt16BE(0, 0); // format 0
  header.writeUInt16BE(sorted.length, 2);
  header.writeUInt16BE(header.length, 4);
  const blobs = [];
  let offset = 0;
  sorted.forEach((rec, i) => {
    const bytes = encode(rec.platformID, rec.text);
    const r = 6 + i * 12;
    header.writeUInt16BE(rec.platformID, r);
    header.writeUInt16BE(rec.encodingID, r + 2);
    header.writeUInt16BE(rec.languageID, r + 4);
    header.writeUInt16BE(rec.nameID, r + 6);
    header.writeUInt16BE(bytes.length, r + 8);
    header.writeUInt16BE(offset, r + 10);
    blobs.push(bytes);
    offset += bytes.length;
  });
  return Buffer.concat([header, ...blobs]);
}

/** Returns a new sfnt with the name table replaced, table checksums and head.checkSumAdjustment recomputed. */
export function writeNames(sfnt, records) {
  const list = tables(sfnt);
  const data = new Map(list.map((t) => [t.tag, Buffer.from(sfnt.subarray(t.offset, t.offset + t.length))]));
  data.set('name', buildNameTable(records));
  const head = data.get('head');
  head.writeUInt32BE(0, 8); // checkSumAdjustment is computed last

  const numTables = list.length;
  const dir = Buffer.alloc(12 + numTables * 16);
  sfnt.copy(dir, 0, 0, 12); // sfntVersion, numTables, searchRange, entrySelector, rangeShift
  const tags = list.map((t) => t.tag).sort(); // table records must be sorted by tag
  let offset = dir.length;
  const bodies = [];
  tags.forEach((tag, i) => {
    const body = data.get(tag);
    const r = 12 + i * 16;
    dir.write(tag, r, 'latin1');
    dir.writeUInt32BE(checksum(body), r + 4);
    dir.writeUInt32BE(offset, r + 8);
    dir.writeUInt32BE(body.length, r + 12);
    const pad = Buffer.alloc((4 - (body.length % 4)) % 4);
    bodies.push(body, pad);
    offset += body.length + pad.length;
  });
  const out = Buffer.concat([dir, ...bodies]);
  const headOffset = out.readUInt32BE(12 + tags.indexOf('head') * 16 + 8);
  out.writeUInt32BE((0xb1b0afba - checksum(out)) >>> 0, headOffset + 8);
  return out;
}

/**
 * Renames a font: every name record except copyright and licence (IDs 0, 13, 14) has each
 * `from` pattern replaced by its `to` text. `description` is written as name ID 10.
 */
export function renameFont(sfnt, { replace, description }) {
  const records = readNames(sfnt).map((rec) => {
    if (NAME_IDS_KEPT_AS_IS.has(rec.nameID)) return rec;
    let text = rec.text;
    for (const [from, to] of replace) text = text.replace(from, to);
    return { ...rec, text };
  });
  const withoutDesc = records.filter((r) => r.nameID !== 10);
  const platforms = [...new Map(records.filter((r) => r.nameID === 1).map((r) => [`${r.platformID}/${r.encodingID}/${r.languageID}`, r])).values()];
  for (const p of platforms) {
    withoutDesc.push({ platformID: p.platformID, encodingID: p.encodingID, languageID: p.languageID, nameID: 10, text: description });
  }
  return writeNames(sfnt, withoutDesc);
}

/** Name records (other than copyright and licence) that still contain `word`. */
export function namesContaining(sfnt, word) {
  const re = new RegExp(word, 'i');
  return readNames(sfnt).filter((r) => !NAME_IDS_KEPT_AS_IS.has(r.nameID) && re.test(r.text));
}
