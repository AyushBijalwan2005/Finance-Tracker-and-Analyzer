import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

DATE_RE = re.compile(r"\b\d{1,2}\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b", re.I)
AMOUNT_RE = re.compile(r"[£$]?\d{1,3}(?:,\d{3})*\.\d{2}")

def clean(x):
    return float(x.replace(",", "").replace("£", "").replace("$", ""))


def parse_generic_loose(lines):
    txns = []

    for line in lines:
        if DATE_RE.search(line) and AMOUNT_RE.search(line):
            amounts = AMOUNT_RE.findall(line)

            txns.append({
                "date": DATE_RE.search(line).group(),
                "narration": shorten_description(line),
                "withdrawal": clean(amounts[0]) if amounts else None,
                "deposit": None,
                "closing_balance": clean(amounts[-1]) if len(amounts) > 1 else None,
                "confidence": "LOW"
            })

    return txns
