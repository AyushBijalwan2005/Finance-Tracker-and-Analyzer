import pdfplumber
import re

def extract_full_text(pdf_path, max_pages=2):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages[:max_pages]:
            page_text = page.extract_text()
            if page_text:
                text += page_text.upper() + "\n"
    return text


def detect_bank(pdf_path):
    text = extract_full_text(pdf_path)

    # Check in order of specificity - check more specific banks FIRST
    
    # Check AXIS first (before PNB, as PNB might appear in transactions)
    # if "AXIS BANK" in text or "AXIS0" in text or "UTIB" in text:
    #     return "AXIS"
    
    # if "PUNJAB NATIONAL BANK" in text or "PUNB" in text:
    #     return "PNB"
     
    # if "ICICI BANK" in text or "ICICIBANK" in text:
    #     return "ICICI"
    
    # if "HDFC BANK" in text or "HDFC000" in text or "HDFCBANK" in text:
    #     return "HDFC"
    
    # # Check SBI last since "SBI" is very short and might match accidentally
    # if "STATE BANK OF INDIA" in text or "SBIN" in text or " SBI " in text:
    #     return "SBI"

    # return "UNKNOWN"
    if "HDFC000" in text:
        return "HDFC"
    
    if "ICICIBANK.COM" in text:
        return "ICICI"
    
    # PUNB is PNB-specific code
    if "PUNB" in text:
        return "PNB"
    
    # UTIB is Axis's SWIFT code (might have spaces in PDF: UT IB)
    if "UTIB" in text or re.search(r"UT\s*IB", text):
        return "AXIS"
    
    # SBIN is SBI's SWIFT code
    if "SBIN" in text:
        return "SBI"
    
    # Indian Bank detection - look for Indian Bank specific identifiers
    if "INDIAN BANK" in text or re.search(r"KUNDAN\s+NAYAK|CHAIBASA", text):
        return "INDIAN"
    
    # Bank of India detection
    if "BANK OF INDIA" in text or "BOI" in text or re.search(r"SL\s+NO.*TXN\s+DATE.*DESCRIPTION", text):
        return "BOI"
    
    return "UNKNOWN"