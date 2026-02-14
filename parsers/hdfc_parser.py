import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

DATE_RE = re.compile(r"^\d{2}/\d{2}/\d{2}")
AMOUNT_RE = re.compile(r"\d+(?:,\d{3})*\.\d{2}")

def clean_amount(x):
    return float(x.replace(",", ""))


def parse_hdfc(lines):
    transactions = []
    prev_balance = None
    
    # Find opening balance - look for first transaction and work backwards
    current = None
    all_txns_raw = []

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # ---- New transaction starts ----
        if DATE_RE.match(line):
            if current:
                all_txns_raw.append(current)

            current = {
                "date": DATE_RE.match(line).group(),
                "raw": line,
            }
        else:
            if current:
                current["raw"] += " " + line

    # last transaction
    if current:
        all_txns_raw.append(current)
    
    # If we have transactions, use first one to find opening balance
    if all_txns_raw:
        amounts = AMOUNT_RE.findall(all_txns_raw[0]["raw"])
        if len(amounts) >= 2:
            closing_first = clean_amount(amounts[-1])
            transaction_first = clean_amount(amounts[-2])
            
            # Assume first transaction is a debit (most common)
            # Opening balance = closing + transaction if debit, or closing - transaction if credit
            # We'll determine this by looking at keywords
            text_first = all_txns_raw[0]["raw"].upper()
            if any(kw in text_first for kw in ["DEBIT", "WITHDRAWAL", "TO ", "PAY", "DR", "CHARGE", "FEE"]):
                prev_balance = closing_first + transaction_first
            else:
                prev_balance = closing_first - transaction_first

    # Now parse all transactions
    for txn_raw in all_txns_raw:
        finalize_transaction(txn_raw, transactions, prev_balance)
        # Update prev_balance after each transaction
        if transactions[-1].get("closing_balance"):
            prev_balance = transactions[-1]["closing_balance"]

    return transactions


def finalize_transaction(txn, transactions, prev_balance):
    text = txn["raw"]
    amounts = AMOUNT_RE.findall(text)

    withdrawal = deposit = closing = None

    # Try to extract amounts: look for transaction amount and closing balance
    if len(amounts) >= 2:
        # Last amount is closing balance
        closing = clean_amount(amounts[-1])
        # Second to last is transaction amount
        transaction_amount = clean_amount(amounts[-2])
        
        # Use balance comparison to determine debit/credit
        if prev_balance is not None and closing is not None:
            balance_change = closing - prev_balance
            
            if balance_change > 0:
                # Balance increased = deposit/credit
                deposit = abs(balance_change)
            elif balance_change < 0:
                # Balance decreased = withdrawal/debit
                withdrawal = abs(balance_change)
    elif len(amounts) == 1:
        # Only one amount found - try keyword matching
        closing = clean_amount(amounts[0])

    # narration cleanup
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
