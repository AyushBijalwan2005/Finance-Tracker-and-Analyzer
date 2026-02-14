import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

# Match date format: DD/MM/YYYY
DATE_RE = re.compile(r"^\d{2}/\d{2}/\d{4}")
# Amount regex for numbers with or without comma separators
AMOUNT_RE = re.compile(r"\d+(?:,\d{3})*\.\d{2}")

def clean_amount(x):
    """Convert amount string to float"""
    return float(x.replace(",", ""))


def parse_indian_bank(lines):
    """Parse Indian Bank statement format"""
    txns = []
    i = 0
    
    DEBUG = False  # Set to True to debug
    
    while i < len(lines):
        line = lines[i].strip()
        
        # Skip header lines and empty lines
        if not line or "Transaction History" in line or "Post Date" in line or "Description" in line:
            i += 1
            continue
        
        # Skip lines with account info (contains branch names, balance info)
        if "Balance" in line or "SB" in line or "Kundan" in line or "CHAIBASA" in line:
            i += 1
            continue
            
        # Check if line starts with a date (Post Date format: DD/MM/YYYY)
        if DATE_RE.match(line):
            if DEBUG:
                print(f"\n[{len(txns)+1}] At line {i}: {line}")
            
            # Extract date
            date_match = re.match(r"(\d{2}/\d{2}/\d{4})", line)
            if not date_match:
                i += 1
                continue
            
            post_date = date_match.group(1)
            
            # Get the remainder after post_date
            remaining = line[len(post_date):].strip()
            
            # Extract value date (DD/MM/YYYY format after post date)
            value_date_match = re.match(r"(\d{2}/\d{2}/\d{4})", remaining)
            if not value_date_match:
                i += 1
                continue
                
            value_date = value_date_match.group(1)
            
            # Get description and amounts part
            remaining = remaining[len(value_date):].strip()
            
            # Extract all amounts from the line
            amounts = AMOUNT_RE.findall(remaining)
            
            if DEBUG:
                print(f"  Post Date: {post_date}, Value Date: {value_date}")
                print(f"  Amounts found: {amounts}")
                print(f"  Remaining text: {remaining}")
            
            # Parse amounts - typically: Debit, Credit, Balance
            # Format: Description Debit Credit Balance
            # OR: Description Credit Balance (for credit transactions, debit is blank)
            
            # Split remaining text to extract description and amounts
            # Remove trailing amounts and work backwards
            text_parts = remaining
            
            debit = None
            credit = None
            balance = None
            description = ""
            
            # Find all amounts and their positions
            if len(amounts) >= 3:
                # 3 amounts: Debit, Credit, Balance
                balance = clean_amount(amounts[-1])
                # Need to determine which amount is debit and which is credit
                # Check description keywords to infer transaction type
                desc_text_lower = text_parts.lower()
                
                # If description has debit keywords, first amount is debit
                if any(word in desc_text_lower for word in ['withdrawal', 'transfer', 'debit', 'paid', 'purchase']):
                    debit = clean_amount(amounts[-3])
                    credit_candidate = clean_amount(amounts[-2])
                    credit = credit_candidate if credit_candidate > 0 else None
                # If description has credit keywords, first amount is credit
                elif any(word in desc_text_lower for word in ['upi credit', 'credit', 'deposit', 'received', 'salary']):
                    credit = clean_amount(amounts[-3])
                    debit_candidate = clean_amount(amounts[-2])
                    debit = debit_candidate if debit_candidate > 0 else None
                else:
                    # Default: assume first is debit, second is credit
                    debit = clean_amount(amounts[-3])
                    credit = clean_amount(amounts[-2])
                
                # Description is everything before the amounts
                # Remove amounts from the text to get description
                desc_text = text_parts
                for amt in amounts:
                    desc_text = desc_text.replace(amt, "").strip()
                description = desc_text
                
            elif len(amounts) == 2:
                # 2 amounts: typically Amount and Balance
                balance = clean_amount(amounts[-1])
                amount_val = clean_amount(amounts[-2])
                
                # Determine if it's debit or credit based on description
                desc_text_lower = text_parts.lower()
                
                if any(word in desc_text_lower for word in ['withdrawal', 'transfer', 'debit', 'paid', 'purchase', 'charge', 'fee']):
                    debit = amount_val
                    credit = None
                elif any(word in desc_text_lower for word in ['upi credit', 'credit', 'deposit', 'received', 'salary', 'income']):
                    credit = amount_val
                    debit = None
                else:
                    # Default to credit if unsure
                    credit = amount_val
                    debit = None
                
            elif len(amounts) == 1:
                # 1 amount: only balance (description might continue)
                balance = clean_amount(amounts[0])
                # Check next line for more info
                if i + 1 < len(lines):
                    next_line = lines[i + 1].strip()
                    if not DATE_RE.match(next_line):  # If next line is not a date
                        description = next_line
                        i += 1  # Skip next line since we processed it
            
            # Determine transaction type
            if credit and credit > 0 and (not debit or debit == 0):
                txn_type = "Credit"
                amount = credit
            elif debit and debit > 0 and (not credit or credit == 0):
                txn_type = "Debit"
                amount = debit
            elif credit and debit and credit > debit:
                txn_type = "Credit"
                amount = credit - debit
            elif credit and debit and debit > credit:
                txn_type = "Debit"
                amount = debit - credit
            else:
                # Default to credit if we see credit amount
                if credit and credit > 0:
                    txn_type = "Credit"
                    amount = credit
                elif debit and debit > 0:
                    txn_type = "Debit"
                    amount = debit
                else:
                    i += 1
                    continue
            
            # Shorten and clean description
            if description:
                description = shorten_description(description)
            else:
                description = "UPI/Transfer"
            
            # Use value_date for the transaction date
            txn = {
                "date": value_date,
                "description": description,
                "amount": amount,
                "type": txn_type,
                "balance": balance if balance else 0,
                "bank": "Indian Bank",
                "confidence": "MEDIUM"
            }
            
            if DEBUG:
                print(f"  Transaction: {txn}")
            
            txns.append(txn)
        
        i += 1
    
    return txns
