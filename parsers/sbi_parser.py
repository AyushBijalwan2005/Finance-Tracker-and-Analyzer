import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import shorten_description

TXN_START_REGEX = re.compile(
    r"^\d{1,2}\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)",
    re.IGNORECASE
)

DAY_MONTH_REGEX = re.compile(
    r"(\d{1,2}\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))",
    re.IGNORECASE
)

YEAR_REGEX = re.compile(r"\b(20\d{2})\b")

AMOUNT_REGEX = re.compile(r"\d[\d,]*\.\d{2}")

DEBIT_KEYWORDS = [    "TO ",
    "WITHDRAWAL",
    "CHEQUE",
    "CLEARING",
    "PMSBY",
    "CHARGES",
    "CHARGE",
    "FEE",
    "FEES",
    "PENALTY"]
CREDIT_KEYWORDS = ["BY ", "CREDIT", "IMPS", "INTEREST", "BULK POSTING"]

# Month mapping for date conversion
MONTH_MAP = {
    "JAN": "01", "FEB": "02", "MAR": "03", "APR": "04", "MAY": "05", "JUN": "06",
    "JUL": "07", "AUG": "08", "SEP": "09", "OCT": "10", "NOV": "11", "DEC": "12"
}

def parse_sbi(lines):
    transactions = []
    current = []
    prev_balance = None

    def flush(block):
        nonlocal prev_balance
        text = " ".join(block)

        # 1️⃣ day + month
        dm_match = DAY_MONTH_REGEX.search(text)
        if not dm_match:
            return None

        day_month = dm_match.group(1)

        # 2️⃣ year (may be on another line)
        year_match = YEAR_REGEX.search(text)
        if not year_match:
            return None

        year = year_match.group(1)
        
        # Convert "3 May 2018" to "03-05-2018" format
        parts = day_month.split()
        day = parts[0].zfill(2)  # Pad day to 2 digits
        month = MONTH_MAP.get(parts[1].upper(), "01")
        date_formatted = f"{day}-{month}-{year}"

        # 3️⃣ amounts
        amounts = AMOUNT_REGEX.findall(text)
        if len(amounts) < 2:
            return None

        amount = float(amounts[-2].replace(",", ""))
        balance = float(amounts[-1].replace(",", ""))

        # 4️⃣ narration cleanup
        narration = text
        narration = DAY_MONTH_REGEX.sub("", narration)
        narration = YEAR_REGEX.sub("", narration)
        narration = AMOUNT_REGEX.sub("", narration)
        narration = re.sub(r"\b\d+\b", "", narration)
        narration = re.sub(r"\s+", " ", narration).strip()

        narration_upper = narration.upper()

        # Determine debit or credit using BALANCE COMPARISON (more reliable)
        withdrawal = None
        deposit = None
        
        if prev_balance is not None and balance is not None:
            balance_change = balance - prev_balance
            
            if balance_change > 0:
                # Balance increased = DEPOSIT
                deposit = abs(balance_change)
            elif balance_change < 0:
                # Balance decreased = WITHDRAWAL
                withdrawal = abs(balance_change)
            else:
                # No balance change, use keywords
                if any(k in narration_upper for k in DEBIT_KEYWORDS):
                    withdrawal = amount
                elif any(k in narration_upper for k in CREDIT_KEYWORDS):
                    deposit = amount
        else:
            # No previous balance, use keywords
            if any(k in narration_upper for k in DEBIT_KEYWORDS):
                withdrawal = amount
            elif any(k in narration_upper for k in CREDIT_KEYWORDS):
                deposit = amount
            else:
                # Default: if amount doesn't match balance change, use keywords or assume debit
                if any(k in narration_upper for k in CREDIT_KEYWORDS):
                    deposit = amount
                else:
                    withdrawal = amount
        
        prev_balance = balance
        narration = shorten_description(narration)

        return {
            "date": date_formatted,
            "narration": narration,
            "withdrawal": withdrawal,
            "deposit": deposit,
            "closing_balance": balance,
            "bank": "SBI"
        }

    for line in lines:
        if TXN_START_REGEX.match(line):
            if current:
                txn = flush(current)
                if txn:
                    transactions.append(txn)
            current = [line]
        else:
            if current:
                current.append(line)

    if current:
        txn = flush(current)
        if txn:
            transactions.append(txn)

    return transactions
