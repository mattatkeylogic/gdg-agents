const fs = require('fs');
const path = require('path');

const LOG_FILE = process.env.LOG_FILE || path.join(__dirname, 'server.log');

function write(stream, text) {
  stream.write(text + '\n');
  fs.appendFileSync(LOG_FILE, text + '\n');
}

module.exports = {
  LOG_FILE,
  info: (line) => write(process.stdout, line),
  error: (line) => write(process.stderr, line),
};
