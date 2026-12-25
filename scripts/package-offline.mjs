import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const output = path.join(dist, "mcraft-offline.zip");
const extra = {
  "run-mcraft.bat": `@echo off\ncd /d "%~dp0"\nwhere py >nul 2>nul\nif %errorlevel%==0 (\n  start "" http://127.0.0.1:8765\n  py -3 server.py\n) else (\n  where python >nul 2>nul\n  if %errorlevel%==0 (\n    start "" http://127.0.0.1:8765\n    python server.py\n  ) else (\n    echo Python 3 is required. Install Python 3, then run this file again.\n    pause\n  )\n)\n`,\n  "run-mcraft.sh": `#!/bin/sh\ncd "$(dirname "$0")"\necho "MCRAFT is running at http://127.0.0.1:8765"\npython3 server.py\n`,\n  "server.py": `from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer\nfrom pathlib import Path\nimport json\n\nROOT = Path(__file__).resolve().parent\nDATA_FILE = ROOT / "world-data.json"\n\nclass MCRAFTHandler(SimpleHTTPRequestHandler):\n    def __init__(self, *args, **kwargs):\n        super().__init__(*args, directory=str(ROOT), **kwargs)\n\n    def do_GET(self):\n        if self.path.split("?", 1)[0] == "/api/world":\n            if DATA_FILE.exists():\n                payload = DATA_FILE.read_bytes()\n                self.send_response(200)\n            else:\n                payload = b"null"\n                self.send_response(200)\n            self.send_header("Content-Type", "application/json; charset=utf-8")\n            self.send_header("Content-Length", str(len(payload)))\n            self.send_header("Cache-Control", "no-store")\n            self.end_headers()\n            self.wfile.write(payload)\n            return\n        super().do_GET()\n\n    def do_POST(self):\n        if self.path.split("?", 1)[0] != "/api/world":\n            self.send_error(404)\n            return\n        length = int(self.headers.get("Content-Length", "0"))\n        if length > 20 * 1024 * 1024:\n            self.send_error(413)\n            return\n        try:\n            data = json.loads(self.rfile.read(length))\n            temp = DATA_FILE.with_suffix(".json.tmp")\n            temp.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")\n            temp.replace(DATA_FILE)\n        except Exception:\n            self.send_error(400, "Invalid world data")\n            return\n        self.send_response(204)\n        self.send_header("Cache-Control", "no-store")\n        self.end_headers()\n\nif __name__ == "__main__":\n    print("MCRAFT offline server: http://127.0.0.1:8765")\n    print("World save file: " + str(DATA_FILE))\n    ThreadingHTTPServer(("127.0.0.1", 8765), MCRAFTHandler).serve_forever()\n`,\n  "world-data.json": "null\\n",
  "OFFLINE-README.txt": `MCRAFT OFFLINE WORLD BUILDER\n\n1. Extract the ZIP file into a folder.\n2. On Windows, double-click run-mcraft.bat. On macOS/Linux, run: sh run-mcraft.sh\n3. Open http://127.0.0.1:8765 if it does not open automatically.\n4. Keep the terminal window open while using MCRAFT.\n\nREQUIREMENT\nPython 3 is required as the local server runtime. No internet, cloud account,\nnpm install, or Node.js is needed. The complete app and Three.js engine are bundled.\n\nWORLD DATA FILE\nYour world is automatically saved to world-data.json in this extracted folder.\nKeep this file with the app folder; it stores blocks, player position, camera,\nselected block and build settings. Back up this file or use Export for portability.\n\nTo stop MCRAFT, close the terminal window.\n`\n};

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
