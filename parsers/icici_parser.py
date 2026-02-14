import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

DATE_RE = re.compile(r"^\d{2}-\d{2}-\d{4}")
AMOUNT_RE = re.compile(r"\d+(?:,\d{3})*\.\d{2}")

def clean_amount(x):
    return float(x.replace(",", ""))


def parse_icici(lines):
    transactions = []
    
    # Collect all transactions first
    all_txns_raw = []
    current = None

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # ---- New transaction ----
        if DATE_RE.match(line):
            if current:
                all_txns_raw.append(current)

            current = {
                "date": DATE_RE.match(line).group(),
                "raw": line
            }
        else:
            if current:
                current["raw"] += " " + line

    if current:
        all_txns_raw.append(current)
    
    # Skip B/F (opening balance) line
    if all_txns_raw and "B/F" in all_txns_raw[0]["raw"]:
        all_txns_raw = all_txns_raw[1:]

    # Now parse all transactions
    for txn_raw in all_txns_raw:
        finalize_icici(txn_raw, transactions)

    return transactions


def finalize_icici(txn, transactions):
    text = txn["raw"]
    amounts = AMOUNT_RE.findall(text)

    withdrawal = deposit = closing = None
    prev_balance = None

    # If we have previous transaction, get its balance
    if transactions:
        prev_balance = transactions[-1].get("closing_balance")

    # ICICI format: DEPOSITS WITHDRAWALS BALANCE (3 amounts)
    # Some transactions may only have 2 amounts (DEPOSITS/WITHDRAWALS and BALANCE)
    if len(amounts) >= 3:
        # Most common: deposit, withdrawal, balance
        deposit = clean_amount(amounts[-3]) if clean_amount(amounts[-3]) > 0 else None
        withdrawal = clean_amount(amounts[-2]) if clean_amount(amounts[-2]) > 0 else None
        closing = clean_amount(amounts[-1])
        
        # Handle case where both deposit and withdrawal might be 0
        if deposit == 0:
            deposit = None
        if withdrawal == 0:
            withdrawal = None
            
    elif len(amounts) == 2:
        # Only one amount and balance
        txn_amount = clean_amount(amounts[0])
        closing = clean_amount(amounts[1])
        
        # Use balance comparison to determine if debit or credit
        if prev_balance is not None and closing is not None:
            balance_change = closing - prev_balance
            
            if balance_change > 0:
                # Balance increased = deposit
                deposit = abs(balance_change)
            elif balance_change < 0:
                # Balance decreased = withdrawal
                withdrawal = abs(balance_change)
            else:
                # No balance change, classify by keywords
                if "DEBIT" in text.upper() or "WITHDRAWAL" in text.upper():
                    withdrawal = txn_amount
                else:
                    deposit = txn_amount
        else:
            # No previous balance, use keywords
            if "DEBIT" in text.upper() or "WITHDRAWAL" in text.upper():
                withdrawal = txn_amount
            else:
                deposit = txn_amount
            
    elif len(amounts) == 1:
        # Only closing balance
        closing = clean_amount(amounts[0])

    narration = text
    narration = DATE_RE.sub("", narration)
    for a in amounts:
        narration = narration.replace(a, "")
    narration = narration.strip()
    narration = shorten_description(narration)

    transactions.append({
        "date": txn["date"],
        "narration": narration,
        "withdrawal": withdrawal,
        "deposit": deposit,
        "closing_balance": closing
    })
