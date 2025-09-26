const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

function splitLinesKeepBr(html) {
  // convert <p> and <br> to newlines then strip tags
  const replaced = html.replace(/<br\s*\/?>/gi, '\n').replace(/<p[^>]*>/gi, '\n').replace(/<\/p>/gi, '\n');
  return replaced.replace(/<[^>]+>/g, '').split(/\n+/).map(s => s.trim()).filter(Boolean);
}

function parseBlockToQuestion(blockLines) {
  // blockLines: array of lines belonging to one question
  const raw = blockLines.join('\n');
  // detect options A. B. or A) B)
  const optionRegex = /(^[A-Z][\.\)])\s*(.+)/; // simple per-line
  const options = [];
  const otherLines = [];
  for (const ln of blockLines) {
    const m = ln.match(/^[A-Z][\.\)]\s*(.+)$/);
    if (m) {
      options.push({ content: m[1].trim() });
    } else {
      otherLines.push(ln);
    }
  }
  // try to find answer lines like 答案：A 或 Answer: A
  let answer = null;
  for (const ln of otherLines.slice().reverse()) {
    const ma = ln.match(/(?:答案|Answer)[:：]\s*([A-Z,\s]+)/i);
    if (ma) {
      answer = ma[1].split(/[,\s]+/).map(s => s.trim()).filter(Boolean);
      break;
    }
  }
  // determine stem as first non-option lines until Answer/Explanation
  let stemLines = [];
  for (const ln of blockLines) {
    if (/^(?:[A-Z][\.\)])\s*/.test(ln)) break;
    if (/(?:答案|Answer)[:：]/i.test(ln)) break;
    stemLines.push(ln);
  }
  const stem = stemLines.join('\n');
  const qtype = options.length > 0 ? (answer && answer.length > 1 ? 'multi' : 'single') : 'short';
  return { type: qtype, stem, options: options.length ? options : null, answer: answer ? (answer.length === 1 ? answer[0] : answer) : null, explanation: null, tags: [] };
}

async function parseDocx(filePath) {
  const res = await mammoth.convertToHtml({ path: filePath });
  const html = res.value; // string
  const lines = splitLinesKeepBr(html);

  // group into question blocks: lines starting with digit. or Chinese numbering
  const blocks = [];
  let cur = [];
  for (const ln of lines) {
    if (/^\d+\.|^\d+、/.test(ln)) {
      if (cur.length) blocks.push(cur);
      cur = [ln.replace(/^\d+\.|^\d+、/, '').trim()];
    } else {
      if (!cur.length && /^第\d+题/.test(ln)) continue;
      cur.push(ln);
    }
  }
  if (cur.length) blocks.push(cur);

  const qs = blocks.map(b => parseBlockToQuestion(b));
  return qs;
}

if (require.main === module) {
  const file = process.argv[2] || path.join(__dirname, '..', 'docx', '海康威视图像算法工程师.docx');
  parseDocx(file).then(arr => {
    const out = path.join(__dirname, '..', 'data', 'parsed_preview.json');
    const dir = path.dirname(out);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(out, JSON.stringify(arr.slice(0, 200), null, 2), 'utf8');
    console.log('Wrote preview: ' + out + ' items=' + arr.length);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { parseDocx };
