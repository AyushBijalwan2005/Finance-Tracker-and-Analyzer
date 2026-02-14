import pdfplumber
import re

def extract_lines(pdf_path):
    lines = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if not text:
                continue
            for line in text.split("\n"):
                line = re.sub(r"\s+", " ", line).strip()
                if line:
                    lines.append(line)
    return lines

def shorten_description(narration, max_length=60):
    """
    Shorten transaction description for frontend display
    Removes redundant info, keeps key merchant/activity info
    
    Args:
        narration: Original transaction description/narration
        max_length: Maximum length of output (default 60 chars)
    
    Returns:
        Shortened but clear description
    """
    if not narration or not isinstance(narration, str):
        return "Transaction"
    
    narration = narration.strip()
    
    # Remove common redundant prefixes/suffixes and cleanup
    removals = [
        r"^(DEBIT\s+CARD|CREDIT\s+CARD|ATM|UPI|NEFT|RTGS|IMPS|TRANSFER)\s*/?",
        r"\s*(REF\s+DT|DT|REF\s+NO|TXN\s+ID|TXN|ID)\s*\d*",  # Remove reference info
        r"^/+|/+$",  # Remove leading/trailing slashes
        r"\s*/{2,}\s*",  # Remove multiple slashes
        r"\s*//\s*",  # Remove double slashes
        r"\/\d{4,}",  # Remove IDs with slashes like /XXXX
        r"\d{10,}",  # Remove long number sequences
        r"(?:INR|RS|₹|\$|\s*CR\s*|\s*DR\s*)\s*[\d.,]+",  # Remove amounts
        r"\bDEBIT\b|\bCREDIT\b",  # Remove debit/credit
        r"\s*-\s*$",  # Remove trailing dashes
        r"^\s*\d+\s+",  # Remove leading numbers
    ]
    
    result = narration
    for pattern in removals:
        result = re.sub(pattern, " ", result, flags=re.IGNORECASE)
    
    # Clean up extra spaces and special chars
    result = re.sub(r"\s+", " ", result).strip()
    result = result.rstrip("- /")
    
    # If still too long, truncate at word boundary
    if len(result) > max_length:
        truncated = result[:max_length].rsplit(" ", 1)[0]
        result = truncated.rstrip("- /") if truncated else result[:max_length]
    
    # If empty after cleaning, return original (shortened)
    if not result or result == narration:
        original = narration[:max_length].rstrip("- /") if len(narration) > max_length else narration
        return original if original else "Transaction"
    
    return result
