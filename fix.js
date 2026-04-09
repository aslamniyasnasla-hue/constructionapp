const fs = require('fs');
let c = fs.readFileSync('public/js/app.js', 'utf8');
c = c.replace(/\\\${/g, '${').replace(/\\`/g, '`');
fs.writeFileSync('public/js/app.js', c);
