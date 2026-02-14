// const fs= require("fs");
// const pdfparse=require("pdf-parse-new")

async function extractData(filepath) {
    const pdf= fs.readFileSync(filepath)
    const data= await pdfparse(pdf);
   return  parseBankStatement(data.text);
}
// bank-statement-parser.js - PDF to CSV Converter using pdf.js
// Usage: Include in your HTML with pdf.js CDN and call parseBankStatement(file)
// bank-statement-parser.js - Node.js Backend Module
const pdfParse = require('pdf-parse-new');
const fs = require('fs');

class BankStatementParser {
    constructor() {
        this.transactionRegex = /(\d{1,2}\/\d{1,2}\/\d{2,4})\s+([A-Z]{3,})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+(.+)/i;
    }

    async parseFromFile(pdfPath) {
        try {
            const dataBuffer = fs.readFileSync(pdfPath);
            const data = await pdfParse(dataBuffer);
            return this.extractTransactions(data.text);
        } catch (error) {
            throw new Error(`Failed to parse PDF: ${error.message}`);
        }
    }

    async parseFromBuffer(pdfBuffer) {
        const data = await pdfParse(pdfBuffer);
        return this.extractTransactions(data.text);
    }

    extractTransactions(text) {
        const lines = text.split('\n').filter(line => line.trim().length > 10);
        const transactions = [];
        let balance = 0;

        lines.forEach(line => {
            const match = line.match(this.transactionRegex);
            if (match) {
                const [, date, description, debitStr, creditStr, payee] = match;
                
                const debit = parseFloat(debitStr.replace(/[^\d.]/g, '')) || 0;
                const credit = parseFloat(creditStr.replace(/[^\d.]/g, '')) || 0;
                
                const amount = credit > 0 ? credit : -debit;
                balance += amount;

                transactions.push({
                    date: date.trim(),
                    description: description.trim(),
                    debit: debit.toFixed(2),
                    credit: credit.toFixed(2),
                    amount: amount.toFixed(2),
                    balance: balance.toFixed(2),
                    payee: payee ? payee.trim() : ''
                });
            }
        });

        return transactions;
    }

    toCSV(transactions, filename = null) {
        if (transactions.length === 0) {
            throw new Error('No transactions found');
        }

        const headers = ['Date', 'Description', 'Debit', 'Credit', 'Amount', 'Balance', 'Payee'];
        const csvContent = [
            headers.join(','),
            ...transactions.map(t => [
                `"${t.date}"`,
                `"${t.description}"`,
                t.debit,
                t.credit,
                t.amount,
                t.balance,
                `"${t.payee}"`
            ].join(','))
        ].join('\n');

        if (filename) {
            fs.writeFileSync(filename, csvContent);
            return filename;
        }
        return csvContent;
    }
}

// Export the class and a convenience function
module.exports = {
    BankStatementParser,
    parseBankStatement: async (pdfPath) => {
        const parser = new BankStatementParser();
        return await parser.parseFromFile(pdfPath);
    },
    parseBankStatementBuffer: async (pdfBuffer) => {
        const parser = new BankStatementParser();
        return await parser.parseFromBuffer(pdfBuffer);
    }
};