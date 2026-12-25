import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const output = path.join(dist, "mcraft-offline.zip");
const extra = {
  "run-mcraft.bat": `@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8765
  py -3 -m http.server 8765 --bind 127.0.0.1
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    start "" http://127.0.0.1:8765
    python -m http.server 8765 --bind 127.0.0.1
  ) else (
    echo Python 3 is required. Install Python 3, then run this file again.
    pause
  )
)
`,
  "run-mcraft.sh": `#!/bin/sh
cd "$(dirname "$0")"
echo "MCRAFT is running at http://127.0.0.1:8765"
python3 -m http.server 8765 --bind 127.0.0.1
`,
  "OFFLINE-README.txt": `MCRAFT OFFLINE WORLD BUILDER

1. Extract the entire ZIP file into a folder.
2. On Windows, double-click run-mcraft.bat.
   On macOS/Linux, run: sh run-mcraft.sh
3. Open http://127.0.0.1:8765 in your browser if it does not open automatically.
4. Keep the terminal window open while using MCRAFT.
5. Your worlds are automatically saved in this browser profile on this computer.

REQUIREMENT
Python 3 must be installed. It is used only as a tiny local web server.
No internet connection, cloud account, npm install, or Node.js is required.
All MCRAFT app code and the Three.js engine are included in this ZIP.

WORLD DATA
Automatic saves use browser IndexedDB on this computer. Use the in-app Export
button regularly to create a portable .mcraft world backup. Browser data may
be lost if site data is cleared or the browser profile is deleted.

To stop MCRAFT, close the terminal window.
`
};

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function dosDateTime(date = new Date()) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}
const files = [];
async function walk(folder, prefix = "") {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    const name = prefix ? prefix + "/" + entry.name : entry.name;
    if (name === "mcraft-offline.zip") continue;
    if (entry.isDirectory()) await walk(full, name);
    else if (entry.isFile()) files.push({ name, data: await readFile(full) });
  }
}
await walk(dist);
for (const [name, content] of Object.entries(extra)) files.push({ name, data: Buffer.from(content, "utf8") });
files.sort((a, b) => a.name.localeCompare(b.name));

const localParts = [], centralParts = [];
let offset = 0;
const stamp = dosDateTime();
for (const file of files) {
  const name = Buffer.from(file.name.replaceAll("\\", "/"), "utf8");
  const data = file.data;
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(0, 8);
  local.writeUInt16LE(stamp.time, 10);
  local.writeUInt16LE(stamp.day, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  localParts.push(local, name, data);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(0, 10);
  central.writeUInt16LE(stamp.time, 12);
  central.writeUInt16LE(stamp.day, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt16LE(0, 30);
  central.writeUInt16LE(0, 32);
  central.writeUInt16LE(0, 34);
  central.writeUInt16LE(0, 36);
  central.writeUInt32LE(0, 38);
  central.writeUInt32LE(offset, 42);
  centralParts.push(central, name);
  offset += local.length + name.length + data.length;
}
const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20);
await writeFile(output, Buffer.concat([...localParts, ...centralParts, end]));
console.log(`Created ${output} with ${files.length} files.`);
