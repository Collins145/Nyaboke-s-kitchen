"""Second pass: retry remaining items with broader search terms."""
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

# food id -> list of fallback search terms (tried in order)
SEARCH_TERMS = {
    7: ["chicken stew bowl", "chicken curry plate"],
    15: ["beef fry", "fried beef strips"],
    18: ["mashed potatoes peas", "kenyan food plate"],
    21: ["hominy kenya", "maize beans dish"],
    28: ["swahili rice cake", "mkate sinia"],
    40: ["coconut chicken curry", "chicken curry coconut milk"],
    42: ["maize beans bowl", "githeri"],
    49: ["collard greens ugali", "sukuma"],
    51: ["muthokoi", "maize beans stew"],
    53: ["coconut rice", "wali nazi"],
    55: ["beans stew", "chapati beans"],
    68: ["kenyan street food sausage", "smokie"],
    89: ["honey lime ginger drink", "hot toddy"],
    94: ["tamarind drink", "tamarind juice"],
}


def api(params):
    params = dict(params)
    params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    return json.load(urllib.request.urlopen(req, timeout=30))


def search_file(term):
    data = api({"action": "query", "list": "search", "srsearch": term, "srnamespace": 6, "srlimit": 5})
    hits = data.get("query", {}).get("search", [])
    titles = [h["title"] for h in hits if h["title"].lower().endswith((".jpg", ".jpeg", ".png"))]
    if not titles:
        return None
    info = api({"action": "query", "titles": titles[0], "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 800})
    for page in info.get("query", {}).get("pages", {}).values():
        iinfo = page.get("imageinfo", [])
        if iinfo:
            return iinfo[0].get("thumburl") or iinfo[0].get("url")
    return None


def download(url):
    req = urllib.request.Request(url, headers=HEADERS)
    return urllib.request.urlopen(req, timeout=60).read()


def main():
    done = 0
    for food_id, terms in SEARCH_TERMS.items():
        try:
            item = food.objects.get(pk=food_id)
        except food.DoesNotExist:
            continue
        if item.image and "kenyan_" in item.image.name:
            print(f"[skip] {food_id} {item.item_name}")
            done += 1
            continue
        got = False
        for term in terms:
            try:
                url = search_file(term)
                if not url:
                    continue
                data = download(url)
                item.image.save(f"kenyan_{food_id}.jpg", ContentFile(data), save=True)
                print(f"[ok]   {food_id} {item.item_name} ({term})")
                got = True
                break
            except Exception as exc:  # noqa: BLE001
                print(f"[err]  {food_id} {item.item_name} ({term}): {exc}")
                time.sleep(15)
        if not got:
            print(f"[none] {food_id} {item.item_name}")
        else:
            done += 1
        time.sleep(12)
    print(f"done, {done}/{len(SEARCH_TERMS)} items now have photos")


if __name__ == "__main__":
    main()
