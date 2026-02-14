import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

DATE_REGEX = re.compile(r"\d{2}/\d{2}/\d{4}")
CR_REGEX = re.compile(r"\bC\s*R\.?\b", re.IGNORECASE)
DR_REGEX = re.compile(r"\bD\s*R\.?\b", re.IGNORECASE)

def parse_pnb(lines):
    transactions = []
    current = []

    def flush(block):
        text = " ".join(block)

        date_match = DATE_REGEX.search(text)
        if not date_match:
            return None

        date = date_match.group()

        amounts = re.findall(r"\d+\.\d{2}", text)
        if len(amounts) < 2:
            return None

        amount = float(amounts[0])
        balance = float(amounts[1])
        if CR_REGEX.search(text):
         txn_type = "credit"
        elif DR_REGEX.search(text):
          txn_type = "debit"
        else:
          txn_type = "unknown"

        narration = text
        narration = DATE_REGEX.sub("", narration)
        narration = re.sub(r"\d+\.\d{2}", "", narration)
        narration = narration.replace("Cr.", "").replace("Dr.", "")
        narration = narration.strip()
        narration = shorten_description(narration)

        return {
            "date": date,
            "description": narration,
            "amount": amount,
            "type": txn_type,
            "balance": balance,
            "bank": "PNB"
        }

    for line in lines:
        print(line)
        if DATE_REGEX.search(line):
            if current:
                txn = flush(current)
                if txn:
                    transactions.append(txn)
            current = [line]
        else:
            current.append(line)

    if current:
        txn = flush(current)
        if txn:
            transactions.append(txn)

    return transactions
