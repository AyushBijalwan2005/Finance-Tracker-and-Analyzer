
function calculateCreditScore(transactions, totalIncome, totalExpenses) {
  if (!transactions || transactions.length === 0) {
    return 300; // Minimum score if no data
  }

  let score = 500; 

  // 1. Income to Expense Ratio (0-150 points)
  if (totalIncome > 0) {
    const ratio = totalIncome / totalExpenses;
    if (ratio >= 2.5) score += 150;
    else if (ratio >= 2.0) score += 130;
    else if (ratio >= 1.5) score += 100;
    else if (ratio >= 1.2) score += 70;
    else if (ratio >= 1.0) score += 40;
    else score += 0;  
  }

  // 2. Savings Rate (0-100 points)
  if (totalIncome > 0) {
    const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    if (savingsRate >= 40) score += 100;
    else if (savingsRate >= 30) score += 80;
    else if (savingsRate >= 20) score += 60;
    else if (savingsRate >= 10) score += 40;
    else if (savingsRate >= 0) score += 20;
    else score -= 50; 
  }

  // 3. Payment Consistency (0-80 points)
  // Check if user has regular monthly transactions (sign of stability)
  const dates = transactions.map(t => new Date(t.date));
  if (dates.length > 0) {
    const minDate = new Date(Math.min(...dates));
    const maxDate = new Date(Math.max(...dates));
    const monthsSpan = (maxDate - minDate) / (1000 * 60 * 60 * 24 * 30);
    
    if (monthsSpan > 0) {
      const avgTransactionsPerMonth = transactions.length / monthsSpan;
      if (avgTransactionsPerMonth >= 20) score += 80; // Very active
      else if (avgTransactionsPerMonth >= 10) score += 60;
      else if (avgTransactionsPerMonth >= 5) score += 40;
      else if (avgTransactionsPerMonth >= 1) score += 20;
    }
  }

  // 4. Loan/EMI Payment (0-70 points)
  const loanTransactions = transactions.filter(t => 
    t.category && t.category.toLowerCase().includes('loan')
  );
  const emiTransactions = transactions.filter(t => 
    t.category && t.category.toLowerCase().includes('emi')
  );
  
  if (loanTransactions.length > 0 || emiTransactions.length > 0) {
    // Paying loans regularly is good
    const totalLoans = loanTransactions.length + emiTransactions.length;
    if (totalLoans >= 5) score += 70; // Regular loan payments
    else if (totalLoans >= 3) score += 50;
    else score += 30;
  } else {
    // No loans is also good (no debt)
    score += 35;
  }

  // 5. Spending Diversity (0-60 points)
  // Diverse spending categories indicate mature financial behavior
  const categories = new Set(transactions.map(t => t.category));
  if (categories.size >= 8) score += 60;
  else if (categories.size >= 6) score += 45;
  else if (categories.size >= 4) score += 30;
  else if (categories.size >= 2) score += 15;

  // 6. Bank Account Health (0-40 points)
  // Multiple bank accounts might indicate better financial management
  const banks = new Set(transactions.map(t => t.bank || "Unknown"));
  if (banks.size >= 3) score += 40;
  else if (banks.size >= 2) score += 25;
  else score += 10;

  // 7. Cash Withdrawal Ratio (penalty: -0 to -50)
  const cashTransactions = transactions.filter(t => 
    t.category && t.category.toLowerCase().includes('cash')
  );
  const cashRatio = transactions.length > 0 ? (cashTransactions.length / transactions.length) * 100 : 0;
  
  if (cashRatio > 30) score -= 50; // Too much cash withdrawal (less trackable)
  else if (cashRatio > 20) score -= 30;
  else if (cashRatio > 10) score -= 15;

  // 8. Investment Behavior (0-50 points)
  // Indicates forward thinking and financial planning
  const investmentTransactions = transactions.filter(t => 
    t.category && t.category.toLowerCase().includes('investment')
  );
  if (investmentTransactions.length > 0) {
    const invAmount = investmentTransactions.reduce((sum, t) => sum + t.amount, 0);
    if (invAmount > totalExpenses * 0.2) score += 50; // Good investment
    else if (invAmount > totalExpenses * 0.1) score += 35;
    else score += 15;
  }

  // 9. Insurance/Health (0-30 points)
  // Health insurance indicates responsibility
  const insuranceTransactions = transactions.filter(t => 
    t.category && (t.category.toLowerCase().includes('insurance') || 
                  t.category.toLowerCase().includes('medical'))
  );
  if (insuranceTransactions.length > 0) score += 30;

  // 10. Utility Payment (0-20 points)
  // Regular utility payments indicate responsibility
  const utilityTransactions = transactions.filter(t => 
    t.category && t.category.toLowerCase().includes('utilit')
  );
  if (utilityTransactions.length > 0) score += 20;

  // Normalize score to 300-900 range
  let finalScore = Math.min(900, Math.max(300, score));
  
  return Math.round(finalScore);
}

/**
 * Get credit rating/grade based on score
 */
function getCreditGrade(score) {
  if (score >= 800) return { grade: 'Excellent', color: '#10b981', emoji: '⭐⭐⭐⭐⭐' };
  else if (score >= 750) return { grade: 'Very Good', color: '#3b82f6', emoji: '⭐⭐⭐⭐' };
  else if (score >= 700) return { grade: 'Good', color: '#f59e0b', emoji: '⭐⭐⭐' };
  else if (score >= 650) return { grade: 'Fair', color: '#ef4444', emoji: '⭐⭐' };
  else return { grade: 'Poor', color: '#7f1d1d', emoji: '⭐' };
}

module.exports = { calculateCreditScore, getCreditGrade };
