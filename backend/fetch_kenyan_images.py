"""Fetch real dish photos from Wikimedia Commons for the Kenyan menu.

Downloads one image per food item into backend/media/food_images/ using the
Django storage (so it works locally and on any deployment). Skips items that
already have a kenyan_*.jpg image.
"""
import os
import sys
import time
import json
import urllib.request
import urllib.parse

import django

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from django.core.files.base import ContentFile
from foodordering.models import food

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "nyabokes-kitchen-menu/1.0 (local dev)"}

# food id -> search term on Wikimedia Commons
SEARCH_TERMS = {
    1: "nyama choma ugali",
    2: "vanilla ice cream scoop",
    3: "beef pilau rice",
    7: "kienyeji chicken stew",
    8: "beef stew ugali",
    9: "chicken pilau rice",
    10: "mukimo kenya",
    11: "githeri kenya",
    12: "matoke uganda dish",
    13: "goat meat stew",
    14: "kuku paka",
    15: "beef fry indian dish",
    16: "omena fish kenya",
    17: "tilapia fish grilled",
    18: "irio kenyan food",
    19: "fish curry coconut",
    20: "chicken biryani kenyan",
    21: "muthokoi",
    22: "black beans rice",
    23: "ugali sukuma wiki",
    24: "beans chapati",
    25: "mandazi",
    26: "kaimati",
    27: "mahamri",
    28: "mkate wa sinia",
    29: "sweet potato pudding",
    30: "rice pudding coconut",
    31: "baobab fruit seeds",
    32: "tamarind candy",
    33: "cassava cake",
    34: "mbuzi choma",
    35: "grilled chicken kenya",
    36: "beef skewers grilled",
    37: "grilled goat ribs",
    38: "grilled tilapia",
    39: "fish coconut curry",
    40: "kuku paka curry",
    41: "beef fry kenya",
    42: "githeri bowl",
    43: "mukimo",
    44: "sukuma wiki ugali",
    45: "kidney beans coconut curry",
    46: "mung bean curry",
    47: "amaranth leaves cooked",
    48: "cowpea leaves dish",
    49: "amaranth greens ugali",
    50: "black bean stew",
    51: "muthokoi kenya",
    52: "irio",
    53: "wali wa nazi",
    54: "green gram curry",
    55: "bean stew chapati",
    56: "pumpkin leaves cooked",
    57: "vegetable pilau",
    58: "sweet potato bean stew",
    59: "roasted maize kenya",
    60: "kachumbari",
    61: "beef samosa",
    62: "viazi karai",
    63: "potato bhajia",
    64: "beef kebab skewers",
    65: "cassava crisps",
    66: "masala chips fries",
    67: "roasted maize cob",
    68: "smokie pasua",
    69: "boiled arrowroot",
    70: "kachumbari salad",
    71: "chicken chow mein",
    72: "crispy chicken wings",
    73: "beef burger",
    74: "chicken fried rice",
    75: "margherita pizza",
    76: "spaghetti bolognese",
    77: "alfredo pasta",
    78: "fish and chips",
    79: "grilled cheese sandwich",
    80: "beef tacos",
    81: "chocolate ice cream scoop",
    82: "strawberry ice cream scoop",
    83: "mango sorbet",
    84: "coconut ice cream",
    85: "salted caramel ice cream",
    86: "cookies and cream ice cream",
    87: "passion fruit sorbet",
    88: "peanut butter ice cream",
    89: "dawa cocktail honey",
    90: "kenyan chai tea",
    91: "passion fruit juice",
    92: "mango juice glass",
    93: "coconut water young coconut",
    94: "tamarind juice drink",
    95: "hibiscus juice drink",
    96: "lime soda glass",
    97: "pineapple ginger juice",
    98: "kenyan chapati",
    99: "whole wheat chapati",
    100: "layered chapati",
    101: "coconut chapati",
    102: "mombasa mahamri",
    103: "sweet potato chapati",
    104: "cassava flatbread",
}


def api(params):
    params = dict(params)
    params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    return json.load(urllib.request.urlopen(req, timeout=30))


def search_file(term):
    data = api({
        "action": "query",
        "list": "search",
        "srsearch": term,
        "srnamespace": 6,
        "srlimit": 5,
    })
    hits = data.get("query", {}).get("search", [])
    titles = [h["title"] for h in hits if h["title"].lower().endswith((".jpg", ".jpeg", ".png"))]
    if not titles:
        return None
    # Resolve chosen title to an actual image URL
    info = api({
        "action": "query",
        "titles": titles[0],
        "prop": "imageinfo",
        "iiprop": "url",
        "iiurlwidth": 800,
    })
    pages = info.get("query", {}).get("pages", {})
    for page in pages.values():
        iinfo = page.get("imageinfo", [])
        if iinfo:
            return iinfo[0].get("thumburl") or iinfo[0].get("url")
    return None


def download(url):
    req = urllib.request.Request(url, headers=HEADERS)
    return urllib.request.urlopen(req, timeout=60).read()


def main():
    updated = 0
    for food_id, term in SEARCH_TERMS.items():
        try:
            item = food.objects.get(pk=food_id)
        except food.DoesNotExist:
            continue
        if item.image and "kenyan_" in item.image.name:
            print(f"[skip] {food_id} {item.item_name}")
            updated += 1
            continue
        try:
            url = search_file(term)
            if not url:
                print(f"[none] {food_id} {item.item_name} ({term})")
                continue
            data = download(url)
            item.image.save(f"kenyan_{food_id}.jpg", ContentFile(data), save=True)
            print(f"[ok]   {food_id} {item.item_name}")
            updated += 1
        except Exception as exc:  # noqa: BLE001
            print(f"[err]  {food_id} {item.item_name}: {exc}")
        time.sleep(20.0)
    print(f"done, {updated}/{len(SEARCH_TERMS)} items updated")


if __name__ == "__main__":
    main()
