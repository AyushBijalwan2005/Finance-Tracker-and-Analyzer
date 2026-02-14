const csv = require('csv-parser')
const fs = require('fs')
const results = [];

fs.createReadStream('./outputs/1767090494356-sample_bank_statement.csv')
  .pipe(csv())
  .on('data', (data) => results.push(data))
  .on('end', () => {
    console.log(results);
    // [
    //   { NAME: 'Daffy Duck', AGE: '24' },
    //   { NAME: 'Bugs Bunny', AGE: '22' }
    // ]
  });