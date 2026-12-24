const { spawn } = require('child_process');
const path = require('path');

const RECEIPT_SCRIPT_PATH = path.join(__dirname, '..', 'print_receipt.py');

/**
 * Spawns the Python ESC/POS receipt printer script and streams order JSON via stdin.
 */
function printReceipt(orderData) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('py', ['-3.10', RECEIPT_SCRIPT_PATH]);

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('error', (err) => {
      reject(new Error(`Failed to launch printer script: ${err.message}`));
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput || 'Unknown printing error'));
      } else {
        resolve(output);
      }
    });

    pythonProcess.stdin.write(JSON.stringify(orderData), 'utf8');
    pythonProcess.stdin.end();
  });
}

module.exports = { printReceipt };
