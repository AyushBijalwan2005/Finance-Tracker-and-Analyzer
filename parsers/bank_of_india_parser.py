import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description
from datetime import datetime

# Match date format: DD-MM-YYYY
DATE_RE = re.compile(r"^\d{2}-\d{2}-\d{4}")
# Amount regex for numbers with or without comma separators
AMOUNT_RE = re.compile(r"\d+(?:,\d{3})*(?:\.\d{2})?")

def clean_amount(x):
    """Convert amount string to float"""
    if not x:
        return 0
    return float(x.replace(",", ""))


def parse_bank_of_india(lines):
    """Parse Bank of India statement format
    Format: Sl No | Txn Date | Description | Amount | Balance
    Note: Only shows either Withdrawal or Deposits, not both
    """
    txns = []
    i = 0
    prev_balance = None
    
    DEBUG = False  # Set to True to debug
    
    # First pass: extract all transactions without determining type
    raw_txns = []
    
    while i < len(lines):
        line = lines[i].strip()
        
        # Skip header lines and empty lines
        if not line or "Sl No" in line or "Description" in line or "Cheque No" in line or "(in Rs.)" in line:
            i += 1
            continue
        
        parts = line.split()
        
        if len(parts) < 4:
            i += 1
            continue
        
        # First part should be Sl No (numeric)
        try:
            sl_no = int(parts[0])
        except:
            i += 1
            continue
        
        # Second part should be date (DD-MM-YYYY)
        if not DATE_RE.match(parts[1]):
            i += 1
            continue
        
        date = parts[1]
        
        if DEBUG:
            print(f"\n[{len(raw_txns)+1}] Line {i}: {line[:80]}")
            print(f"  Parts: {parts}")
        
        # Get all amounts - we need only decimal numbers (not the date components)
        amounts = []
        for part in parts:
            # Match amounts with commas: 10,624.00 or without: 92.00
            if re.match(r"^\d+(?:,\d{3})*\.\d{2}$", part):
                amounts.append(part)
        
        if DEBUG:
            print(f"  Decimal amounts: {amounts}")
        
        if len(amounts) < 2:
            i += 1
            continue
        
        # Last amount is balance
        balance = clean_amount(amounts[-1])
        # Second to last is the transaction amount
        amount_val = clean_amount(amounts[-2])
        
        # Extract description - everything between date and the first decimal amount
        desc_parts = []
        found_amount = False
        for j, part in enumerate(parts[2:]):
            if re.match(r"^\d+(?:,\d{3})*\.\d{2}$", part):
                found_amount = True
                break
            desc_parts.append(part)
        
        description = ' '.join(desc_parts) if desc_parts else "Transaction"
        
        if description:
            description = shorten_description(description)
        
        raw_txns.append({
            "date": date,
            "description": description,
            "amount": amount_val,
            "balance": balance
        })
        
        i += 1
    
    # Second pass: determine transaction type based on balance changes
    for idx, txn in enumerate(raw_txns):
        if idx == 0:
            # For first transaction we may not have a previous balance.
            # If the statement lists newest-first we can infer type by comparing
            # the first two balances (balance difference = effect of first txn).
            if len(raw_txns) > 1:
                # Parse dates to determine ordering (DD-MM-YYYY)
                try:
                    d0 = datetime.strptime(raw_txns[0]["date"], "%d-%m-%Y")
                    d1 = datetime.strptime(raw_txns[1]["date"], "%d-%m-%Y")
                except Exception:
                    d0 = None
                    d1 = None

                if d0 and d1 and d0 > d1:
                    # newest-first: first txn is the most recent, so its effect = b0 - b1
                    balance_diff = raw_txns[0]["balance"] - raw_txns[1]["balance"]
                    txn["type"] = "Credit" if balance_diff > 0 else "Debit"
                else:
                    # fallback to keyword scanning on description
                    desc_lower = txn["description"].lower()
                    if any(word in desc_lower for word in ['salary', 'deposit', 'credit', 'interest', 'loan', 'refund', 'neft', 'bei']):
                        txn["type"] = "Credit"
                    else:
                        txn["type"] = "Debit"
            else:
                txn["type"] = "Debit"
        else:
            # Compare with previous transaction's balance
            prev_balance = raw_txns[idx-1]["balance"]
            curr_balance = txn["balance"]
            balance_diff = curr_balance - prev_balance
            
            if balance_diff > 0:
                txn["type"] = "Credit"
            elif balance_diff < 0:
                txn["type"] = "Debit"
            else:
                txn["type"] = "Debit"  # Default if no change
        
        txn["bank"] = "Bank of India"
        txn["confidence"] = "MEDIUM"
        txns.append(txn)
    
    return txns
