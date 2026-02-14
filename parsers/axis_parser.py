import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

# Match both date formats: DD-MM-YYYY and DD / MM / YYYY
DATE_RE = re.compile(r"^\d{2}-\d{2}-\d{4}|\d{2}\s/\s\d{2}\s/\s\d{4}")
# Better amount regex that matches numbers with or without comma separators
AMOUNT_RE = re.compile(r"\d+(?:,\d{3})*\.\d{2}")

def clean_amount(x):
    return float(x.replace(",", ""))


def parse_axis(lines):
    txns = []
    i = 0
    prev_balance = None
    
    # Find opening balance first
    for line in lines:
        if "OPENING BALANCE" in line.upper():
            amounts = AMOUNT_RE.findall(line)
            if amounts:
                prev_balance = clean_amount(amounts[0])
            break

    DEBUG = False  # Set to True to debug
    
    while i < len(lines):
        line = lines[i].strip()

        # skip noise - but be careful with "Tran" substring!
        if not line or "OPENING BALANCE" in line.upper() or "DATE" in line.upper() or "TRANSACTION" in line.upper():
            i += 1
            continue

        # ---- DATE line = NEW TRANSACTION ----
        if DATE_RE.match(line):
            if DEBUG:
                print(f"\n[{len(txns)+1}] At line {i}: {line[:50]}")
            
            # Extract date from beginning of line
            date_match = re.match(r"(\d{2}-\d{2}-\d{4}|\d{2}\s/\s\d{2}\s/\s\d{4})", line)
            if not date_match:
                i += 1
                continue
                
            date = date_match.group(1)
            narration_parts = []
            balance = None

            # Get the part after date
            remaining_line = line[len(date):].strip()
            
            # Extract all amounts from this line
            amounts = AMOUNT_RE.findall(remaining_line)
            
            if DEBUG and date == "21-02-2024":
                print(f"  Found amounts on date line: {amounts}")
            
            # Remove amounts from narration
            narr_part = re.sub(AMOUNT_RE, "", remaining_line).strip()
            narration_parts.append(narr_part)

            i += 1

            # ---- collect narration from following lines until next transaction ----
            while i < len(lines):
                curr = lines[i].strip()

                if DEBUG and date == "21-02-2024":
                    print(f"    Checking line {i}: {curr[:40]}")
                
                # stop if next transaction begins
                if DATE_RE.match(curr) or "OPENING BALANCE" in curr.upper():
                    if DEBUG and date == "21-02-2024":
                        print(f"    Found next date/opening balance at line {i}, breaking")
                    break

                # This is additional narration
                if curr:
                    narration_parts.append(curr)
                    if DEBUG and date == "21-02-2024":
                        print(f"    Added narration: {curr[:40]}")
                
                i += 1

            if DEBUG and date == "21-02-2024":
                print(f"  After inner loop, i={i}, len(amounts)={len(amounts)}")
            
            # Parse amounts based on Axis format:
            # Format: [transaction_amount, balance, ...other_amounts]
            if len(amounts) >= 2:
                balance = clean_amount(amounts[-1])  # Last amount is always balance
                
                if DEBUG and date == "21-02-2024":
                    print(f"  balance={balance}, prev_balance={prev_balance}")
                
                # Determine if debit or withdrawal using BALANCE COMPARISON
                # This is more reliable than keyword matching
                if prev_balance is not None and balance is not None:
                    balance_change = balance - prev_balance
                    
                    if balance_change > 0:
                        # Balance increased = DEPOSIT
                        deposit = abs(balance_change)
                        withdrawal = None
                    elif balance_change < 0:
                        # Balance decreased = WITHDRAWAL
                        withdrawal = abs(balance_change)
                        deposit = None
                    else:
                        # No change (shouldn't happen)
                        withdrawal = None
                        deposit = None
                        if DEBUG and date == "21-02-2024":
                            print(f"  NO CHANGE in balance!")
                    
                    prev_balance = balance
                else:
                    # No previous balance to compare, default to withdrawal
                    withdrawal = clean_amount(amounts[0])
                    deposit = None
                    if balance is not None:
                        prev_balance = balance
            else:
                withdrawal = None
                deposit = None

            txns.append({
                "date": date,
                "narration": shorten_description(" ".join(narration_parts).strip()),
                "withdrawal": withdrawal,
                "deposit": deposit,
                "closing_balance": balance
            })
            continue

        i += 1

    return txns
