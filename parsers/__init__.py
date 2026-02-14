"""
Bank Statement Parsers
Modular parsers for different Indian banks
"""

from .sbi_parser import parse_sbi
from .pnb_parser import parse_pnb
from .hdfc_parser import parse_hdfc
from .icici_parser import parse_icici
from .axis_parser import parse_axis
from .indian_bank_parser import parse_indian_bank
from .bank_of_india_parser import parse_bank_of_india
from .generic_parser import parse_generic_indian
from .generic_loose_parser import parse_generic_loose

__all__ = [
    'parse_sbi',
    'parse_pnb',
    'parse_hdfc',
    'parse_icici',
    'parse_axis',
    'parse_indian_bank',
    'parse_bank_of_india',
    'parse_generic_indian',
    'parse_generic_loose',
]
