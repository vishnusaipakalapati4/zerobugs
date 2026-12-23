"""
Multilingual text preprocessing and transparent heuristic language identification
for Telugu Unicode, Roman Telugu, English, and Telugu-English code-mixed text.
"""

import re
import unicodedata
from sklearn.base import BaseEstimator, TransformerMixin

# Telugu Unicode block: U+0C00..U+0C7F
TELUGU_CHAR_RE = re.compile(r"[\u0C00-\u0C7F]")
URL_RE = re.compile(
    r"(https?://\S+|www\.\S+|\b[a-z0-9-]+\.(?:xyz|top|click|tk|ml|ga|cf|info|club|live|site|online)\S*|\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|wa\.me|t\.me)/\S*)",
    re.IGNORECASE,
)

# Keeps complete Telugu Unicode words (including vowel signs & virama) intact
WORD_TOKEN_PATTERN = r"[\u0C00-\u0C7F]+|[a-zA-Z0-9_]+|[₹$!?]+"

# Safe spelling normalization for common Roman Telugu transliteration variants
ROMAN_TELUGU_VARIANT_MAP = {
    "cheyandi": "cheyyandi",
    "cheyali": "cheyyali",
    "cheyachu": "cheyyachu",
    "cheyadaniki": "cheyyadaniki",
    "chepandi": "cheppandi",
    "avutundi": "avuthundi",
    "avthundi": "avuthundi",
    "vacchindi": "vachindi",
    "ochindi": "vachindi",
    "bahumati": "bahumathi",
    "khatha": "khata",
    "ventaney": "ventane",
    "tondaraga": "thondaraga",
    "pampinchandi": "pampandi",
    "ekyc": "kyc",
    "e-kyc": "kyc",
}

ROMAN_TELUGU_MARKERS = {
    "mee", "meeku", "miku", "meeru", "miru", "nenu", "memu", "manam", "naa", "naaku",
    "cheyyandi", "cheyandi", "cheyali", "cheyyali", "cheppandi", "chepandi",
    "cheyyadaniki", "cheyadaniki", "cheyyachu", "cheyachu", "cheste", "chesi",
    "avuthundi", "avutundi", "avthundi", "avvakapothe", "ayindi", "ayyindi",
    "vachindi", "vacchindi", "ochindi", "vundi", "undi", "ledu", "kadu", "kaadu",
    "ventane", "ventaney", "ippude", "ippudu", "thondaraga", "tondaraga",
    "khata", "khatha", "dabbulu", "dabbu", "pampandi", "pampinchandi",
    "geluchukunnaru", "gelicharu", "bahumathi", "bahumati", "namaskaram", "dhanyavadalu",
    "ga", "kosam", "nundi", "nunchi", "unte", "vunte", "ekkuva", "takkuva",
    "linku", "ikkada", "chudandi", "ivvandi", "ivvali", "teesukondi", "kavali", "kaavali",
    "kattandi", "poyindi", "bandh", "vastanu", "vasthunna", "veltanu",
    "repu", "eroju", "roju", "intlo", "intiki", "udayam", "sayantram", "gantalaku",
    "bagunnara", "bagunnanu", "subhodayam", "subhakankshalu", "tinnara", "bhojanam",
    "vivaralu", "lekapothe", "mariyu", "chestam", "avasaram", "undandi", "chuddam",
    "pettaru", "randi", "korukuntunna", "jaragalani", "sarigga", "kotha", "istharu",
    "untayi", "ayithe", "dorikayi", "teeskodaniki", "kottandi", "matrame", "cheppakandi",
    "cheste", "chudandi", "kaluddam", "avuthunnayi", "pondu", "raavali",
}

ROMAN_TELUGU_SUFFIX_RE = re.compile(
    r"\b[a-z]{3,}(?:cheyyandi|cheyandi|avuthundi|avutundi|pampandi|kattandi|cheppandi|vachindi|kunnaru|daniki|kapothe)\b",
    re.IGNORECASE,
)

COMMON_ACRONYMS = {
    "otp", "kyc", "ekyc", "upi", "pin", "atm", "pan", "cvv", "sms",
    "sbi", "hdfc", "icici", "rbi", "npci", "trai", "epfo", "uidai", "am", "pm", "rs",
}


def normalize_text(text: str) -> str:
    """Normalize Unicode (NFC), whitespace, currency spacing, and Roman Telugu spelling variants."""
    if not isinstance(text, str):
        return ""

    # Preserve Telugu Unicode glyphs in canonical composed form
    cleaned = unicodedata.normalize("NFC", text)

    # Normalize currency symbols so ₹50,000 and ₹ 50,000 tokenize consistently
    cleaned = re.sub(r"₹\s*", "₹", cleaned)
    cleaned = re.sub(r"\$\s*", "$", cleaned)

    # Tag URLs while preserving domain/path text for character n-grams
    cleaned = URL_RE.sub(lambda m: f" __url__ {m.group(0).lower()} ", cleaned)

    # Normalize Roman Telugu spelling variants on Latin words without touching Telugu Unicode
    def _normalize_latin_word(match):
        word = match.group(0)
        low = word.lower()
        return ROMAN_TELUGU_VARIANT_MAP.get(low, low)

    cleaned = re.sub(r"\b[a-zA-Z]+(?:-[a-zA-Z]+)?\b", _normalize_latin_word, cleaned)

    # Collapse excessive whitespace while preserving meaningful punctuation
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def detect_language(text: str) -> dict:
    """
    Transparent heuristic language identification.
    Distinguishes Telugu, Roman Telugu, English, and Mixed (code-mixed).
    NOTE: This is a deterministic script/lexicon heuristic, not a trained LID model.
    """
    cleaned = unicodedata.normalize("NFC", (text or "").strip())
    if not cleaned:
        return {"language": "Unknown", "method": "heuristic", "telugu_chars": 0, "roman_telugu_hits": 0}

    telugu_chars = len(TELUGU_CHAR_RE.findall(cleaned))
    # Strip URLs before counting English/Roman prose words so URLs don't skew Telugu LID
    prose_only = URL_RE.sub(" ", cleaned)
    latin_words = re.findall(r"[a-zA-Z]+", prose_only.lower())

    roman_hits = sum(1 for w in latin_words if w in ROMAN_TELUGU_MARKERS)
    if roman_hits == 0 and ROMAN_TELUGU_SUFFIX_RE.search(cleaned):
        roman_hits = 1

    non_roman_words = [w for w in latin_words if w not in ROMAN_TELUGU_MARKERS]
    substantive_english = [w for w in non_roman_words if w not in COMMON_ACRONYMS]

    has_telugu = telugu_chars >= 2
    has_roman_telugu = roman_hits >= 1

    if has_telugu and (has_roman_telugu or len(substantive_english) >= 2):
        language = "Mixed"
    elif has_telugu:
        language = "Telugu"
    elif has_roman_telugu:
        # If English content words strongly outnumber Roman Telugu markers, label Mixed
        if len(substantive_english) >= 6 and roman_hits == 1:
            language = "Mixed"
        else:
            language = "Roman Telugu"
    elif latin_words:
        language = "English"
    else:
        language = "Unknown"

    return {
        "language": language,
        "method": "heuristic",
        "telugu_chars": telugu_chars,
        "roman_telugu_hits": roman_hits,
        "english_word_count": len(substantive_english),
    }


class TextNormalizer(BaseEstimator, TransformerMixin):
    """Scikit-learn compatible transformer applying normalize_text."""

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        return [normalize_text(item) for item in X]
