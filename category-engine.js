class TransactionCategorizer {
  constructor() {
    this.rules = {
      'Income': [
        'salary', 'yourjob', 'direct deposit', 'income', 
        'credited', 'payment received', 'freelance', 'remuneration',
        'by transfer', 'imps', 'neft', 'credit', 'received', 'cashless in'
      ],
      'Fuel': [
        'petrol', 'fuel', 'diesel', 'cng', 'shell', 'bp', 'hp petrol', 
        'ioc', 'hpcl', 'gas station', 'fuel station', 'filling', 'pump'
      ],
      'Rent': [
        'rent', 'lease', 'house rent', 'flat rent', 'apartment rent',
        'pg rent', 'housing', 'accommodation'
      ],
      'Groceries': [
        'grocery', 'supermarket', 'bigbasket', 'blinkit', 'dmart', 
        'reliance fresh', 'more', 'spencers', 'hypercity', 'food bazaar',
        'nature basket', 'daily needs'
      ],
      'Dining Out': [
        'restaurant', 'mcdonald', 'kfc', 'dominos', 'pizza', 'cafe', 
        'starbucks', 'burger king', 'subway', 'dining', 'dinner',
        'food court', 'biryani', 'zomato', 'swiggy', 'food delivery'
      ],
      'Shopping': [
        'amazon', 'flipkart', 'myntra', 'ajio', 'shopping', 'online order',
        'retail', 'mall', 'store', 'nykaa', 'ebay', 'etsy', 'buy'
      ],
      'Transport': [
        'uber', 'ola', 'taxi', 'cab', 'auto', 'bus pass', 'metro card',
        'irctc', 'train', 'flight', 'travel', 'meru', 'logistics'
      ],
      'Utilities': [
        'electricity', 'water bill', 'gas bill', 'electric', 'bescom',
        'mescom', 'cesc', 'utility', 'power', 'internet bill'
      ],
      'Telecom': [
        'airtel', 'jio', 'vi', 'vodafone', 'idea', 'mobile recharge',
        'phone bill', 'broadband', 'airtel payment', 'jio prepaid'
      ],
      'Insurance': [
        'insurance', 'lic', 'health insurance', 'life insurance', 'premium',
        'claim', 'medical insurance', 'vehicle insurance'
      ],
      'Cash': [
        'atm', 'cash withdrawal', 'cash wdl', 'cash out', 'withdrawal',
        'withdrawal transfer'
      ],
      'Investment': [
        'mutual fund', 'sip', 'fund transfer', 'investment', 'demat',
        'nifty', 'sensex', 'stock', 'trading', 'broker'
      ],
      'Interest': ['interest', 'profit', 'dividend', 'fd interest', 'maturity'],
      'Loan': ['loan emi', 'emi', 'repayment', 'personal loan', 'housing loan'],
      'Medical': [
        'hospital', 'pharmacy', 'medicine', 'doctor', 'clinic',
        'health', 'medical', 'healthcare', 'chemist'
      ],
      'Entertainment': [
        'cinema', 'movie', 'theater', 'netflix', 'amazon prime', 'youtube',
        'entertainment', 'spotify', 'games', 'gaming'
      ],
      'Education': [
        'education', 'school', 'college', 'university', 'tuition',
        'course', 'coaching', 'fees', 'exam'
      ],
      'Hair & Personal Care': [
        'salon', 'haircut', 'hair', 'barber', 'spa', 'beauty',
        'grooming', 'personal care', 'spa treatment', 'shine hair'
      ],
      'Bank Charges': [
        'charge', 'fee', 'service charge', 'maintenance', 'penalty',
        'mcc issue', 'annual charge'
      ],
      'Personal Transfer': [
        'upi', 'bank transfer', 'to transfer', 'mobile banking',
        'bank of', 'debit card'
      ],
      'Utilities & Services': [
        'service', 'servicing', 'subscription', 'membership',
        'annual', 'renewal'
      ]
    };

    this.userPreferences = new Map();  
    this.globalMerchants = new Map();  
  }

  categorize(description, userId = 'default') {
    if (!description || typeof description !== 'string') {
      return 'Others';
    }

    const text = description.toLowerCase().trim();
    const userKey = `${userId}:${text}`;

    // Check user preferences first (highest priority)
    if (this.userPreferences.has(userKey)) {
      return this.userPreferences.get(userKey);
    }

    // Check learned merchant patterns
    for (let [merchant, category] of this.globalMerchants) {
      if (text.includes(merchant)) {
        return category;
      }
    }

    // Check category rules - prioritize longer, more specific keywords
    let bestMatch = null;
    let longestKeyword = 0;

    for (const [category, keywords] of Object.entries(this.rules)) {
      for (const keyword of keywords) {
        if (text.includes(keyword) && keyword.length > longestKeyword) {
          bestMatch = category;
          longestKeyword = keyword.length;
        }
      }
    }

    // If no match found and contains UPI/transfer patterns, categorize as Personal Transfer
    if (!bestMatch && (text.includes('upi') || text.includes('mobile banking'))) {
      return 'Personal Transfer';
    }

    return bestMatch || 'Others';
  }

  correctCategory(userId, description, correctCategory) {
    const text = description.toLowerCase().trim();
    const userKey = `${userId}:${text}`;
    
    this.userPreferences.set(userKey, correctCategory);
    
    // Extract potential merchants (3+ letters, excluding common words)
    const commonWords = new Set([
      'the', 'and', 'for', 'with', 'from', 'transfer', 'bank', 'account',
      'upi', 'ref', 'date', 'bank', 'state', 'axis', 'hdfc'
    ]);
    const merchants = text.match(/\b[a-z]{3,}\b/g) || [];
    merchants.forEach(merchant => {
      if (merchant.length > 2 && !commonWords.has(merchant)) {
        this.globalMerchants.set(merchant, correctCategory);
      }
    });
    
    console.log(` Learned: "${description}" → ${correctCategory}`);
    return true;
  }

  getUserRules(userId) {
    const userRules = [];
    for (let [key, category] of this.userPreferences) {
      if (key.startsWith(userId + ':')) {
        userRules.push({
          description: key.split(':')[1],
          category
        });
      }
    }
    return userRules;
  }

  exportAllRules() {
    return {
      userPreferences: Object.fromEntries(this.userPreferences),
      globalMerchants: Object.fromEntries(this.globalMerchants)
    };
  }

  importRules(data) {
    if (data.userPreferences) {
      for (let [key, category] of Object.entries(data.userPreferences)) {
        this.userPreferences.set(key, category);
      }
    }
    if (data.globalMerchants) {
      for (let [key, category] of Object.entries(data.globalMerchants)) {
        this.globalMerchants.set(key, category);
      }
    }
  }
}

module.exports = TransactionCategorizer;
