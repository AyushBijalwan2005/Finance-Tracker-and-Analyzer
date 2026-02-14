import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

DATE_RE = re.compile(r"\d{2}-\d{2}-\d{4}")
AMOUNT_RE = re.compile(r"\d{1,3}(?:,\d{3})*\.\d{2}")

def clean(x):
    return float(x.replace(",", ""))


def parse_generic_indian(lines):
    txns = []
    current = None

    for line in lines:
        line = line.strip()
        if not line:
            continue

        date_match = DATE_RE.search(line)

        if date_match:
            if current:
                finalize(current, txns)

            current = {
                "date": date_match.group(),
                "raw": line
            }
        else:
            if current:
                current["raw"] += " " + line

    if current:
        finalize(current, txns)

    return txns


def finalize(txn, txns):
    text = txn["raw"]
    amounts = AMOUNT_RE.findall(text)

    debit = credit = balance = None

    if len(amounts) >= 3:
        debit = clean(amounts[-3])
        credit = clean(amounts[-2])
        balance = clean(amounts[-1])

    elif len(amounts) == 2:
        debit = clean(amounts[0])
        balance = clean(amounts[1])

    narration = text
    for a in amounts:
        narration = narration.replace(a, "")
    narration = narration.replace(txn["date"], "").strip()
    narration = shorten_description(narration)

    txns.append({
        "date": txn["date"],
        "narration": narration,
        "withdrawal": debit,
        "deposit": credit,
        "closing_balance": balance,
        "confidence": "MEDIUM"
    })
