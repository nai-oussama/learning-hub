// Reads {spec, lang, code} as JSON on stdin and prints the full test program.
const Judge = require('../../js/judge.js');
let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  const { spec, lang, code } = JSON.parse(input);
  process.stdout.write(lang === 'starter' ? Judge.starter(spec, code) : Judge.program(spec, lang, code));
});
