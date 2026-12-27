from datetime import date, datetime, timedelta
import hashlib
import json
import os
import re
from pathlib import Path
import sys
import tempfile
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get("PROMOS_SOURCE_XLSX", ROOT.parent / "Credit Card Promos.xlsx"))
OUTPUT = Path(os.environ.get("PROMOS_DATA_OUTPUT", ROOT / "app" / "data"))
MANILA_TZ = ZoneInfo("Asia/Manila")
EXPIRED_RETENTION_DAYS = 90
IMAGE_CACHE_BANKS = {"BPI", "RCBC"}
IMAGE_URL_OVERRIDES = {
    "https://www.bpi.com.ph/content/dam/bau/promos/2026-promos/hue,-laud,-wright,-the-aurora/content_card_hue_boracay.jpg_boracay.png":
        "https://www.bpi.com.ph/content/dam/bau/promos/2026-promos/hue,-laud,-wright,-the-aurora/content_card_hue_boracay.jpg",
}
CATEGORY_ORDER = [
    "Dining",
    "Shopping",
    "Travel & Leisure",
    "Installments & Financing",
    "Online",
    "Services",
    "Health & Wellness",
    "Welcome Gift",
    "Other",
]


def scalar(value):
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    return "" if value is None else str(value).strip()


def manila_today():
    return datetime.now(MANILA_TZ).date()


def is_current_end_date(value, today=None):
    if not value:
        return True
    try:
        return date.fromisoformat(value[:10]) >= (today or manila_today())
    except ValueError:
        return True


def is_recently_expired(value, today=None, retention_days=EXPIRED_RETENTION_DAYS):
    if not value:
        return False
    try:
        parsed = date.fromisoformat(value[:10])
        ref = today or manila_today()
        return (ref - timedelta(days=retention_days)) <= parsed < ref
    except ValueError:
        return False


def has_any_pattern(text, patterns):
    return any(re.search(pattern, text) for pattern in patterns)


DINING_TITLE_PATTERNS = (
    r"\b(?:dine|dining|restaurant|resto|cafe|café|coffee|bakery|bakeshop|patisserie|buffet|bistro|grill|steakhouse|ramen|sushi|eatery|bar\s*&\s*grill|kitchen|bento|ensaimada|matcha|pizza|noodle|dim\s*sum|samgyupsal|izakaya|shabu|cuisine|foodlab|gourmet|sutukil|lechon)\b",
    r"\b(?:red ribbon|yoshinoya|starbucks|jollibee|chowking|mang inasal|shakeys|shakey's|vikings|ni[uú] by vikings|bistro group|italianni|tgifridays|tgi fridays|texas roadhouse|watami|denny's|modern shang|wildflour|mary grace|conti's|goldilocks|krispy kreme|j\.?co|tim hortons|bo's coffee|cibo|manam|din tai fung)\b",
)
DINING_TITLE_EXCLUDES = (
    r"\bkitchen\s*aid\b",
    r"\bkitchenware\b",
)
HEALTH_TITLE_PATTERNS = (
    r"\b(?:health|wellness|beauty|diagnostic|clinic|dental|dentist|skin|aesthetics?|dermatolog\w*|slimming|spa|salon|pharmacy|drugstore|optical|optometr\w*|fitness|gym|yoga|pilates|kinetix|curves|hospital|medical|massage|nails?|hair\s*care|color\s+my\s+hair|belo|aivee|remedy|moesthetics|healthway|ogawa|veterinary)\b",
)
INSTALLMENT_TITLE_PATTERNS = (
    r"(?<!\d)0%\b",
    r"\b(?:installments?|buy\s+now\s+pay\s+later|pay\s+later|bnpl|flexipay\w*|cash2go|unli\s*zero|easyplan|paylite|charge\s*light|light\s+plan|zero\s+interest|balance\s+conversion|s\.?i\.?p\.?)\b",
)
TRAVEL_TITLE_PATTERNS = (
    r"\b(?:travel|hotel|hotels|resort|resorts|stay|stays|staycation|flight|flights|airline|airlines|airasia|airmiles|agoda|booking\.com|klook|trip\.com|tour|vacation|airport|naia|pagss|marhaba|priority\s+pass|dragonpass|loungekey|plaza\s+premium|cruise|disneyland|accor|wyndham|crowne\s+plaza|holiday\s+inn|boracay|safaris?|visa\s+processing|esim|cherry\s+roam|car\s+rental|rent\s+a\s+car)\b",
)
SHOPPING_TITLE_PATTERNS = (
    r"\b(?:shopping|shop|store|stores|mall|grocery|groceries|supermarket|puregold|fashion|apparel|technology|appliance|appliances|electronics|jewelry|jewelmer|miniso|lazada|shopee|zalora|zara|sperry|keds|merrell|gap|old\s+navy|banana\s+republic|rustan's|power\s+mac|beyond\s+the\s+box|digital\s+walker|silicon\s+valley|luggage|bags|our\s+home|ikea|ace\s+hardware|potico|flowerstore|bodega\s+sale|outlets?|sm\s+store|robinsons|unimart|s&r|landers|watsons|7-eleven|lawson)\b",
)
ONLINE_TITLE_PATTERNS = (
    r"\b(?:online|e-?commerce|foodpanda|grabfood|grab|qr\s*ph|digital|bdo\s+pay|payeasy|google\s+pay|apple\s+pay|shopee|lazada|zalora|agoda|klook|booking\.com|photobook|waltermart\.com|potico\.ph|flowerstore\.ph|esim)\b",
)
SERVICES_TITLE_PATTERNS = (
    r"\b(?:services?|insurance|automotive|car\s+care|fuel|gasoline|gas\s+station|petron|shell|caltex|seaoil|unioil|utility|utilities|bills2pay|bills\s+payment|auto-?charge|vfs\s+global|uitf|fx\s+conversion|events?\s+hall|conference|convention\s+center|veterinary)\b",
)
WELCOME_TITLE_PATTERNS = (
    r"\b(?:welcome\s+(?:gift|cashback|bonus|offer|reward)|naffl|no\s+annual\s+fee\s+for\s+life|free[\s-]for[\s-]life|annual\s+fee\s+for\s+life|new\s+card|member-get-member|referral|acquisition|second\s+\w+\s+credit\s+card)\b",
)


def normalize_categories(raw_categories, promo, summary):
    raw_text = " ".join(raw_categories).lower()
    categories = []

    def add(category):
        if category not in categories:
            categories.append(category)

    if any(term in raw_text for term in ("dine", "dining", "restaurant")):
        add("Dining")
    if any(term in raw_text for term in ("shopping", "shop", "essentials", "technology")):
        add("Shopping")
    if any(term in raw_text for term in ("travel", "leisure", "stay", "entertainment")):
        add("Travel & Leisure")
    if any(term in raw_text for term in ("installment", "buy now pay later")):
        add("Installments & Financing")
    if any(term in raw_text for term in ("online", "e-commerce", "ecommerce")):
        add("Online")
    if "service" in raw_text:
        add("Services")
    if any(term in raw_text for term in ("health", "wellness", "beauty")):
        add("Health & Wellness")
    if "welcome" in raw_text:
        add("Welcome Gift")

    title_lower = promo.lower()
    summary_lower = summary.lower()
    combined_lower = f"{title_lower} {summary_lower}".strip()

    title_is_dining = has_any_pattern(title_lower, DINING_TITLE_PATTERNS) and not has_any_pattern(
        title_lower, DINING_TITLE_EXCLUDES
    )
    title_is_health = has_any_pattern(title_lower, HEALTH_TITLE_PATTERNS) and not (
        re.search(r"\b(?:hotel|resort)\b", title_lower) and not re.search(r"\b(?:spa|wellness|clinic|hospital)\b", title_lower)
    )
    title_is_installment = has_any_pattern(title_lower, INSTALLMENT_TITLE_PATTERNS)
    title_is_travel = has_any_pattern(title_lower, TRAVEL_TITLE_PATTERNS)
    title_is_welcome = has_any_pattern(title_lower, WELCOME_TITLE_PATTERNS)

    # High-confidence title enrichments & corrections for common bank CMS mislabels.
    if title_is_installment:
        add("Installments & Financing")
    if title_is_dining:
        add("Dining")
    if title_is_health:
        add("Health & Wellness")
    if title_is_welcome:
        add("Welcome Gift")
    if re.search(r"\b(?:airline|airlines|airasia|airport|naia|pagss|marhaba|priority\s+pass|dragonpass|loungekey)\b", title_lower):
        add("Travel & Leisure")

    # Correct clear single-tag CMS mislabels (e.g., BPI tagging restaurants under Health & Wellness,
    # pure fitness/medical/optical promos under Shopping, or airline installments under Dining).
    if raw_categories:
        if (
            "Health & Wellness" in categories
            and title_is_dining
            and not title_is_health
            and not has_any_pattern(summary_lower, (r"\b(?:spa|wellness|clinic|dental|skin|gym|fitness|yoga|massage|medical|hospital|optical)\b",))
        ):
            categories = [c for c in categories if c != "Health & Wellness"]

        if (
            "Dining" in categories
            and re.search(r"\b(?:airline|airlines|airasia|flights?)\b", title_lower)
            and not title_is_dining
            and not re.search(r"\b(?:dine|dining|restaurant|food|buffet|meal)\b", summary_lower)
        ):
            categories = [c for c in categories if c != "Dining"]

        if (
            "Shopping" in categories
            and title_is_health
            and not has_any_pattern(title_lower, SHOPPING_TITLE_PATTERNS)
            and not re.search(r"\b(?:retail|apparel|fashion|electronics|appliance|grocery|department\s+store|merchandise)\b", summary_lower)
        ):
            categories = [c for c in categories if c != "Shopping"]

    # Fallback when raw bank labels are generic/absent (e.g. RCBC, BankCom, or unlabeled BPI entries).
    if not categories:
        if has_any_pattern(combined_lower, DINING_TITLE_PATTERNS) and not has_any_pattern(
            title_lower, DINING_TITLE_EXCLUDES
        ):
            add("Dining")
        if has_any_pattern(combined_lower, SHOPPING_TITLE_PATTERNS):
            add("Shopping")
        if has_any_pattern(combined_lower, TRAVEL_TITLE_PATTERNS) or re.search(
            r"\b(?:entertainment|concert|musical|theater|theatre|tickets?|overseas|abroad)\b", combined_lower
        ):
            add("Travel & Leisure")
        if has_any_pattern(combined_lower, INSTALLMENT_TITLE_PATTERNS):
            add("Installments & Financing")
        if has_any_pattern(combined_lower, ONLINE_TITLE_PATTERNS):
            add("Online")
        if has_any_pattern(combined_lower, SERVICES_TITLE_PATTERNS):
            add("Services")
        if has_any_pattern(combined_lower, HEALTH_TITLE_PATTERNS) and not (
            re.search(r"\b(?:hotel|resort)\b", title_lower) and not re.search(r"\b(?:spa|wellness|clinic|hospital)\b", title_lower)
        ):
            add("Health & Wellness")
        if has_any_pattern(combined_lower, WELCOME_TITLE_PATTERNS):
            add("Welcome Gift")

    if not categories:
        add("Other")

    return sorted(categories, key=CATEGORY_ORDER.index)


def cache_bank_image(bank, url):
    if not url.startswith(("http://", "https://")):
        return ""

    parsed = urllib.parse.urlsplit(url)
    extension = Path(urllib.parse.unquote(parsed.path)).suffix.lower()
    if extension not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
        extension = ".jpg"
    filename = f"{hashlib.sha1(url.encode()).hexdigest()[:16]}{extension}"
    cache_dir = ROOT / "public" / "promo-images" / bank.lower()
    target = cache_dir / filename

    if not target.exists() or target.stat().st_size == 0:
        cache_dir.mkdir(parents=True, exist_ok=True)
        encoded_path = urllib.parse.quote(
            urllib.parse.unquote(parsed.path),
            safe="/:@-._~!$&'()*+,;=",
        )
        request_url = urllib.parse.urlunsplit(
            (parsed.scheme, parsed.netloc, encoded_path, parsed.query, parsed.fragment)
        )
        try:
            request = urllib.request.Request(request_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = response.read()
            if not payload:
                raise RuntimeError("empty response")
            with tempfile.NamedTemporaryFile(dir=cache_dir, delete=False) as temporary:
                temporary.write(payload)
                temporary_path = Path(temporary.name)
            temporary_path.replace(target)
        except Exception as error:
            print(f"Warning: could not cache {bank} image {url}: {error}", file=sys.stderr)
            return url

    return f"/promo-images/{bank.lower()}/{filename}"


def write_json(path, payload, **kwargs):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(payload, **kwargs), encoding="utf-8")
    temporary.replace(path)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    workbook = load_workbook(SOURCE, data_only=True)
    sheet = workbook["All Promos"]
    headers = [scalar(sheet.cell(row=6, column=column).value) for column in range(1, sheet.max_column + 1)]
    columns = {header: index + 1 for index, header in enumerate(headers)}

    def value(row, header):
        cell = sheet.cell(row=row, column=columns[header])
        if cell.hyperlink and cell.hyperlink.target:
            return cell.hyperlink.target
        return scalar(cell.value)

    today = manila_today()
    promos = []
    expired_promos = []
    seen_id_keys: dict[str, int] = {}
    for row in range(7, sheet.max_row + 1):
        if not any(sheet.cell(row=row, column=column).value is not None for column in range(1, sheet.max_column + 1)):
            continue

        bank = value(row, "Bank")
        promo = value(row, "Promo")
        offer_url = value(row, "Offer page")
        end_date = value(row, "End date") or None
        is_current = not end_date or is_current_end_date(end_date, today)
        is_recent_expired = bool(end_date) and is_recently_expired(end_date, today)
        if not is_current and not is_recent_expired:
            continue
        categories_raw = value(row, "Category")
        raw_categories = [part.strip() for part in re.split(r"\s*;\s*", categories_raw) if part.strip()]
        summary = value(row, "Offer summary")
        categories = normalize_categories(raw_categories, promo, summary)
        id_base = f"{bank}|{promo}|{offer_url}"
        seen_count = seen_id_keys.get(id_base, 0) + 1
        seen_id_keys[id_base] = seen_count
        id_seed = id_base if seen_count == 1 else f"{id_base}#{seen_count}"
        identifier = hashlib.sha1(id_seed.encode()).hexdigest()[:16]

        image_url = value(row, "Image")
        image_url = image_url if image_url.startswith(("http://", "https://")) else ""
        image_url = IMAGE_URL_OVERRIDES.get(image_url, image_url)
        if is_current and bank in IMAGE_CACHE_BANKS and image_url:
            image_url = cache_bank_image(bank, image_url)

        record = {
            "id": identifier,
            "bank": bank,
            "promo": promo,
            "category": "; ".join(categories),
            "categories": categories,
            "summary": summary,
            "startDate": value(row, "Start date") or None,
            "endDate": end_date,
            "dateCheck": value(row, "Date check"),
            "cardTypes": value(row, "Card types (listing)"),
            "offerUrl": offer_url if offer_url.startswith(("http://", "https://")) else "",
            "imageUrl": image_url,
            "originalDateWording": value(row, "Original date wording"),
            "checkedDate": value(row, "Checked date"),
            "dateAdded": value(row, "Date added") or None,
            "sourceRow": row,
        }
        if is_current:
            promos.append(record)
        else:
            expired_promos.append(record)

    metadata = {
        "sourceFile": SOURCE.name,
        "sheet": "All Promos",
        "checkedAt": scalar(sheet.cell(row=3, column=2).value),
        "listedOffers": len(promos),
        "banks": sorted({promo["bank"] for promo in promos if promo["bank"]}),
        "categories": sorted({category for promo in promos for category in promo["categories"]}),
    }

    client_promos = [
        {
            "id": promo["id"],
            "bank": promo["bank"],
            "promo": promo["promo"],
            "category": promo["category"],
            "categories": promo["categories"],
            "summary": promo["summary"],
            "startDate": promo["startDate"],
            "endDate": promo["endDate"],
            "dateCheck": promo["dateCheck"],
            "cardTypes": promo["cardTypes"],
            "offerUrl": promo["offerUrl"],
            "imageUrl": promo["imageUrl"],
            "originalDateWording": promo["originalDateWording"],
            "dateAdded": promo["dateAdded"],
        }
        for promo in promos
    ]

    write_json(OUTPUT / "promos.json", promos, ensure_ascii=True, separators=(",", ":"))
    write_json(OUTPUT / "expired-promos.json", expired_promos, ensure_ascii=True, separators=(",", ":"))
    write_json(OUTPUT / "promos-client.json", client_promos, ensure_ascii=True, separators=(",", ":"))
    write_json(OUTPUT / "meta.json", metadata, ensure_ascii=True, indent=2)
    print(f"Exported {len(promos)} active and {len(expired_promos)} recently expired promotions from {SOURCE.name}")


if __name__ == "__main__":
    main()
