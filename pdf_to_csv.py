# # extract_pdf.py
# import sys
# import tabula
# import pandas as pd

# pdf_path = sys.argv[1]
# output_csv = sys.argv[2]

# tables = tabula.read_pdf(pdf_path, pages="all", multiple_tables=True)
# df = pd.concat(tables, ignore_index=True)
# df.to_csv(output_csv, index=False)

# print("PDF processed")
 
import sys
import json
import pandas as pd

from utils import extract_lines
from bank_detector import detect_bank



# pdf_path = sys.argv[1]
# output_csv = sys.argv[2]

# def save_output(data, csv_path):
#     with open(f(csv_path), "w") as f:
#         json.dump(data, f, indent=2)

#     df = pd.DataFrame(data)
#     df.to_csv(f(csv_path), index=False)


# def parse_statement(pdf_path):
#     bank = detect_bank(pdf_path)
#     print(f"Detected Bank: {bank}")

#     lines = extract_lines(pdf_path)

#     if bank == "SBI":
#         txns = parse_sbi(lines)

#     elif bank == "PNB":
#         txns = parse_pnb(lines)

#     elif bank == "HDFC":
#         txns = parse_hdfc(lines)

#     elif bank == "ICICI":
#         txns = parse_icici(lines)

#     elif bank == "AXIS":
#         txns = parse_axis(lines)

#     else:
#         raise ValueError("Unsupported or unknown bank")

#     for t in txns:
#         t["bank"] = bank

#     save_output(txns, bank.lower())
#     print(f"{bank} parsing complete. {len(txns)} transactions.\n")


# ================= RUN =================

# pdf_files = [
#     "SBI-statement-sample-1-2-1.pdf",
#     "PNB-BANK-STATEMENT-1.pdf",
#     "HDFC-BANK-STATEMENT-pdf-1.pdf",
#     "ICICI-BANK-STATEMENT (1)-1 (1).pdf",
#     "Axis-Bank-Statement-2024-1.pdf"
# ]

# for pdf in pdf_files:
#     parse_statement(pdf)

from parsers import (
    parse_sbi,
    parse_pnb,
    parse_hdfc,
    parse_icici,
    parse_axis,
    parse_indian_bank,
    parse_bank_of_india,
    parse_generic_indian,
    parse_generic_loose,
)


def add_confidence(txns, bank_known=True):
    for t in txns:
        score = 0

        if bank_known:
            score += 30
        else:
            score += 10

        if t.get("date"):
            score += 10
        if t.get("narration"):
            score += 10
        if t.get("closing_balance") is not None:
            score += 20
        if t.get("withdrawal") is not None or t.get("deposit") is not None:
            score += 10

        if score >= 80:
            label = "HIGH"
        elif score >= 50:
            label = "MEDIUM"
        else:
            label = "LOW"

        t["confidence"] = label
        t["confidence_score"] = score

    return txns


def parse_statement(pdf_path, output_json):
    bank = detect_bank(pdf_path)
    print(f"[INFO] Detected Bank: {bank}")

    lines = extract_lines(pdf_path)

    bank_known = True

    if bank == "SBI":
        txns = parse_sbi(lines)
    elif bank == "PNB":
        txns = parse_pnb(lines)
    elif bank == "HDFC":
        txns = parse_hdfc(lines)
    elif bank == "ICICI":
        txns = parse_icici(lines)
    elif bank == "AXIS":
        txns = parse_axis(lines)
    elif bank == "INDIAN":
        txns = parse_indian_bank(lines)
    elif bank == "BOI":
        txns = parse_bank_of_india(lines)
    else:
        print("[WARN] Unknown bank — using generic parser")
        bank = "UNKNOWN"
        bank_known = False
        txns = parse_generic_indian(lines)
        if not txns:
            txns=parse_generic_loose(lines)

    # Check if no transactions were found
    if not txns or len(txns) == 0:
        print("[ERROR] No transactions found in PDF")
        error_response = {
            "error": True,
            "message": "No bank statement transactions found in the uploaded PDF. This might be an LLM-generated report, summary document, or an unsupported format. Please upload a valid bank statement.",
            "bank_detected": bank,
            "transaction_count": 0
        }
        with open(output_json, "w") as f:
            json.dump(error_response, f, indent=2)
        return

    txns = add_confidence(txns, bank_known)

    for t in txns:
        t["bank"] = bank

    with open(output_json, "w") as f:
        json.dump(txns, f, indent=2)

    print(f"[SUCCESS] Parsed {len(txns)} transactions")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python pdf_to_csv.py <input.pdf> <output.json>")
        sys.exit(1)

    pdf_path = sys.argv[1]
    output_json = sys.argv[2]

    parse_statement(pdf_path, output_json)