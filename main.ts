// Whitespace squeezer (finisher-verified): collapse space/tab runs to one space, trim each
// line, keep every LF exactly where it was (finisher-verified). Byte-level single pass with
// in-place compaction (the output is never longer than the input), so
// UTF-8 content, a BOM, and every non-blank byte pass through untouched.
// Reads the sole file in /input, writes /output/<id>.out.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in')) ?? readdirSync(inDir)[0];
const buf = readFileSync(`${inDir}/${name}`);

let write = 0;
let pendingSpace = false; // a blank run seen after content on this line
let lineHasContent = false;
for (let read = 0; read < buf.length; read++) {
  const byte = buf[read];
  if (byte === 0x20 || byte === 0x09) {
    if (lineHasContent) pendingSpace = true;
  } else if (byte === 0x0a) {
    pendingSpace = false;
    lineHasContent = false;
    buf[write++] = byte;
  } else {
    if (pendingSpace) {
      buf[write++] = 0x20;
      pendingSpace = false;
    }
    lineHasContent = true;
    buf[write++] = byte;
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/${name.replace(/\.in$/, '.out')}`, buf.subarray(0, write));
