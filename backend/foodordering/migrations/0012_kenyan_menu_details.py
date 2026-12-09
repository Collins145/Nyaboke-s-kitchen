from django.db import migrations


# Maps food id -> (image filename in media/food_images/, description, quantity/serving text)
# Prices, ids, availability and all other functionality are left untouched.
FOOD_DETAILS = {
    1: ("cat.jpg", "Sizzling platter of flame-grilled beef (nyama choma) served with a soft mound of ugali, fresh kachumbari and a side of sukuma wiki.", "1 plate (serves 1)"),
    2: ("c_icecream.jpg", "Smooth, creamy vanilla bean ice cream served chilled, with real vanilla seed flecks throughout.", "1 scoop"),
    3: ("Jeera_Rice.jpg", "Fragrant beef pilau: rice slow-cooked with tender beef, cardamom, cumin and cloves in a rich, spiced broth.", "1 plate"),
    7: ("chicken_curry.jpg", "Free-range kienyeji chicken simmered in a rich tomato-onion stew with local herbs, best enjoyed with ugali or rice.", "1 bowl"),
    8: ("chicken_curry.jpg", "Hearty beef stew slow-cooked with carrots and potatoes, served alongside a warm, soft slab of ugali.", "1 plate"),
    9: ("Jeera_Rice.jpg", "Aromatic chicken pilau: rice cooked with succulent chicken pieces and East African spices until fluffy and golden.", "1 plate"),
    10: ("chicken_curry.jpg", "Traditional Kikuyu mukimo (mashed potatoes, maize and greens) served with a rich beef stew.", "1 plate"),
    11: ("aloo_jeera.jpg", "Home-style githeri: boiled maize and beans tossed with onions, tomatoes and a touch of curry spice.", "1 bowl"),
    12: ("aloo_jeera.jpg", "Soft, slow-cooked matoke (green bananas) in a hearty groundnut stew with onions and tomatoes.", "1 bowl"),
    13: ("chicken_sukka.jpg", "Tender goat meat wet-fried with onions, tomatoes, garlic and a blend of Kenyan spices until rich and glossy.", "1 plate"),
    14: ("fish_curry.jpg", "Creamy coconut kuku paka chicken served over fragrant wali wa nazi (coconut rice).", "1 plate"),
    15: ("chicken_sukka.jpg", "Pan-fried beef strips cooked with onions, tomatoes and spices, served with soft ugali.", "1 plate"),
    16: ("aloo_jeera.jpg", "Tiny silver cyprinus (omena) fried with onions and tomatoes, served with a fresh mound of ugali.", "1 plate"),
    17: ("fish_curry.jpg", "Whole tilapia wet-fried in a rich tomato-onion gravy with local spices, served hot.", "1 plate"),
    18: ("chicken_curry.jpg", "Irio (mashed potatoes with peas and maize) served with juicy grilled chicken.", "1 plate"),
    19: ("fish_curry.jpg", "Flaky fish curry in a fragrant coconut broth, served over coconut rice (wali wa nazi).", "1 plate"),
    20: ("Jeera_Rice.jpg", "Coastal-style chicken biryani layered with spiced rice, fried onions and aromatic masala.", "1 plate"),
    21: ("aloo_jeera.jpg", "Muthokoi (de-hulled maize) slow-cooked with beans into a thick, comforting stew.", "1 bowl"),
    22: ("Jeera_Rice.jpg", "Black beans (njahi) simmered in a savoury gravy and served with steamed rice.", "1 plate"),
    23: ("chicken_sukka.jpg", "Classic Kenyan trio: soft ugali, sautéed sukuma wiki and hearty beef pieces.", "1 plate"),
    24: ("chapati.jpg", "Beans simmered in a creamy coconut curry, served with soft, layered chapati.", "1 plate"),
    25: ("chapati.jpg", "Freshly fried mandazi served with a cup of hot Kenyan spiced chai.", "1 mandazi + 1 cup chai"),
    26: ("chiroti.jpg", "Golden kaimati: sweet fried dumplings soaked in sticky sugar syrup with a hint of cardamom.", "1 plate (6 pieces)"),
    27: ("chiroti.jpg", "Mahamri: soft, pillow-like Swahili flatbreads made with coconut milk and lightly spiced with cardamom.", "1 plate (3 pieces)"),
    28: ("chiroti.jpg", "Mkate wa sinia: a soft, spongy Swahili rice cake baked golden with coconut milk.", "1 slice"),
    29: ("ukadiche_modak.jpg", "Warm sweet potato pudding cooked slowly with coconut milk, sugar and a hint of spice.", "1 bowl"),
    30: ("ukadiche_modak.jpg", "Creamy coconut rice pudding simmered with sugar and a touch of cardamom, served warm.", "1 bowl"),
    31: ("sitafal_basundi.jpg", "Chewy mabuyu candy made from baobab fruit seeds coated in a sweet, tangy sugar shell.", "1 packet"),
    32: ("kharvas.jpg", "Chewy tamarind sweets with a perfect balance of tangy and sweet flavours.", "1 packet"),
    33: ("chiroti.jpg", "Moist cassava cake baked golden with coconut milk and a hint of vanilla.", "1 slice"),
    34: ("chicken_sukka.jpg", "Mbuzi choma: flame-grilled goat meat with crispy charred edges, served with kachumbari.", "1 plate"),
    35: ("chicken_sukka.jpg", "Kuku choma: marinated chicken grilled over charcoal until smoky and juicy.", "1 plate"),
    36: ("chicken_sukka.jpg", "Beef mishkaki: skewers of marinated beef grilled over open flame until tender and smoky.", "1 plate (2 skewers)"),
    37: ("chicken_sukka.jpg", "Slow-grilled goat ribs with a smoky char, served with a side of kachumbari.", "1 plate"),
    38: ("fish_curry.jpg", "Whole tilapia grilled over charcoal and brushed with garlic-lime butter.", "1 plate (1 whole fish)"),
    39: ("fish_curry.jpg", "Fresh fish simmered in a rich coastal coconut curry with garlic, ginger and spices.", "1 bowl"),
    40: ("chicken_curry.jpg", "Kuku paka: chicken simmered in a creamy coconut curry with grilled smoky notes.", "1 bowl"),
    41: ("chicken_sukka.jpg", "Nyama fry: pan-fried beef tossed with onions, tomatoes and Kenyan spices.", "1 plate"),
    42: ("aloo_jeera.jpg", "Githeri special: maize and beans cooked with potatoes and a rich spiced gravy.", "1 bowl"),
    43: ("aloo_jeera.jpg", "Mukimo made with njahi (black beans) mashed with potatoes and maize, served hot.", "1 plate"),
    44: ("aloo_jeera.jpg", "Freshly sautéed sukuma wiki with onions and tomatoes, served with soft ugali.", "1 plate"),
    45: ("aloo_jeera.jpg", "Maharagwe ya nazi: red kidney beans simmered in a creamy coconut curry.", "1 bowl"),
    46: ("aloo_jeera.jpg", "Green gram (ndengu) stew cooked with tomatoes and spices, served with rice.", "1 plate"),
    47: ("aloo_jeera.jpg", "Mchicha (amaranth greens) cooked in coconut milk with onions and garlic.", "1 bowl"),
    48: ("aloo_jeera.jpg", "Kunde (cowpea leaves) sautéed with onions and tomatoes, served with soft ugali.", "1 plate"),
    49: ("aloo_jeera.jpg", "Terere greens lightly stir-fried with garlic and onions, served with ugali.", "1 plate"),
    50: ("aloo_jeera.jpg", "Njahi (black beans) slow-cooked in a rich tomato-onion gravy.", "1 bowl"),
    51: ("aloo_jeera.jpg", "Muthokoi and mixed greens cooked together into a hearty, wholesome plate.", "1 plate"),
    52: ("aloo_jeera.jpg", "Irio ya nyumbani: home-style mashed potatoes blended with peas and maize.", "1 plate"),
    53: ("Jeera_Rice.jpg", "Wali wa nazi: fragrant coconut rice steamed to fluffy perfection.", "1 plate"),
    54: ("aloo_jeera.jpg", "Green gram cooked in a rich coconut curry with garlic and mild spices.", "1 bowl"),
    55: ("chapati.jpg", "Hearty bean stew served with soft, warm chapati.", "1 plate"),
    56: ("aloo_jeera.jpg", "Tender pumpkin leaves sautéed with onions and tomatoes, served with ugali.", "1 plate"),
    57: ("Jeera_Rice.jpg", "Vegetable pilau: fragrant rice cooked with mixed vegetables and East African spices.", "1 plate"),
    58: ("aloo_jeera.jpg", "Sweet potatoes and beans simmered together into a rich, comforting stew.", "1 bowl"),
    59: ("aloo_jeera.jpg", "Roasted maize kernels tossed with creamy avocado slices and a squeeze of lime.", "1 bowl"),
    60: ("aloo_jeera.jpg", "Fresh kachumbari (tomato-onion salad) served with a warm slab of ugali.", "1 plate"),
    61: ("chicken_tikka_s.jpg", "Crispy beef samosa: spiced minced beef wrapped in a golden, flaky pastry.", "1 plate (4 pieces)"),
    62: ("aloo_jeera.jpg", "Viazi karai: potato slices dipped in a spiced gram-flour batter and deep-fried golden.", "1 plate (6 pieces)"),
    63: ("aloo_jeera.jpg", "Bhajia za viazi: thinly sliced potatoes fried in a light, spiced batter until crispy.", "1 plate"),
    64: ("chicken_tikka_s.jpg", "Kenyan beef kebabs: marinated beef skewers grilled until charred and juicy.", "1 plate (3 skewers)"),
    65: ("khakhra.jpg", "Cassava crisps: thin cassava slices fried until golden and lightly salted.", "1 packet"),
    66: ("aloo_jeera.jpg", "Masala chips: hot fries tossed in a tangy, spicy tomato-onion sauce.", "1 plate"),
    67: ("nagali.jpg", "Roasted maize: charcoal-grilled green maize seasoned with chilli and lime.", "1 piece"),
    68: ("chicken_tikka_s.jpg", "Smokie pasua: grilled sausage sliced open and stuffed with kachumbari.", "1 piece"),
    69: ("khakhra.jpg", "Crispy nduma: boiled and lightly fried arrowroot, served warm.", "1 plate"),
    70: ("aloo_jeera.jpg", "Fresh kachumbari: a vibrant salad of tomato, onion, coriander and lime.", "1 bowl"),
    71: ("hakka.jpg", "Chicken chow mein: stir-fried noodles tossed with chicken, vegetables and soy sauce.", "1 plate"),
    72: ("chicken_tikka_s.jpg", "Crispy chicken wings tossed in a tangy, spicy glaze.", "1 plate (6 pieces)"),
    73: ("hakka.jpg", "Classic beef burger: juicy grilled beef patty with fresh lettuce, tomato and cheese in a soft bun.", "1 burger"),
    74: ("hakka.jpg", "Chicken fried rice: wok-tossed rice with chicken pieces, vegetables and soy sauce.", "1 plate"),
    75: ("hakka.jpg", "Margherita pizza: thin-crust pizza topped with tomato sauce, mozzarella and fresh basil.", "1 medium pizza"),
    76: ("hakka.jpg", "Spaghetti bolognese: pasta in a rich, slow-simmered beef and tomato sauce.", "1 plate"),
    77: ("hakka.jpg", "Creamy alfredo pasta: fettuccine tossed in a rich, velvety cream sauce with herbs.", "1 plate"),
    78: ("fish_curry.jpg", "Fish & chips: crispy battered fish served with hot fries and tartar sauce.", "1 plate"),
    79: ("hakka.jpg", "Grilled cheese sandwich: golden, buttery bread filled with melted cheese.", "1 sandwich"),
    80: ("chicken_tikka_s.jpg", "Beef tacos: seasoned beef in soft tortillas topped with salsa and cheese.", "1 plate (3 tacos)"),
    81: ("vanila.jpg", "Rich chocolate fudge ice cream: deep, cocoa-heavy and velvety smooth.", "1 scoop"),
    82: ("straberry.jpg", "Strawberry swirl ice cream: creamy vanilla base rippled with sweet strawberry sauce.", "1 scoop"),
    83: ("straberry.jpg", "Mango sorbet: light, refreshing frozen dessert made from real mango pulp.", "1 scoop"),
    84: ("kesar.jpg", "Coconut cream ice cream: rich, dairy-free scoop with real coconut flakes.", "1 scoop"),
    85: ("rosted_almond.jpg", "Salted caramel ice cream: buttery caramel with a hint of sea salt.", "1 scoop"),
    86: ("alpanzo.jpg", "Cookies & cream ice cream: vanilla base loaded with crunchy chocolate cookie pieces.", "1 scoop"),
    87: ("sitaphal.jpg", "Passion fruit sorbet: tangy, bright and refreshing frozen treat.", "1 scoop"),
    88: ("tender_coconut.jpg", "Peanut butter ice cream: creamy scoop swirled with rich peanut butter ribbons.", "1 scoop"),
    89: ("solkadhi.jpg", "Dawa: Kenyan honey-lime-ginger hot toddy, warming and soothing.", "1 glass"),
    90: ("chaas.jpg", "Kenyan spiced chai: strong black tea simmered with milk, ginger and cardamom.", "1 cup"),
    91: ("lassi.jpg", "Fresh passion fruit juice blended with a touch of sugar, served chilled.", "1 glass"),
    92: ("mosambi.jpg", "Fresh mango juice made from ripe Kenyan mangoes, served chilled.", "1 glass"),
    93: ("ganga_jamuna.jpg", "Madafu: fresh, chilled coconut water straight from the young coconut.", "1 glass"),
    94: ("kokum.jpg", "Tamarind juice: sweet-and-tangy chilled drink made from real tamarind.", "1 glass"),
    95: ("kokum.jpg", "Hibiscus juice: deep-red, floral and refreshing, served over ice.", "1 glass"),
    96: ("lime_soda.jpg", "Fresh lime soda: fizzy, tangy and refreshing with your choice of sweet or salted.", "1 glass"),
    97: ("virgin_majito.jpg", "Pineapple ginger juice: sweet pineapple blended with a spicy ginger kick.", "1 glass"),
    98: ("chapati.jpg", "Kenyan chapati: soft, layered flatbread cooked on a griddle with a touch of oil.", "1 piece"),
    99: ("phulka.jpg", "Wholemeal chapati: hearty whole-wheat flatbread, soft and lightly oiled.", "1 piece"),
    100: ("roti.jpg", "Layered chapati: flaky, multi-layered flatbread with a crisp golden exterior.", "1 piece"),
    101: ("butter_roti.jpg", "Coconut chapati: Swahili-style flatbread enriched with coconut milk.", "1 piece"),
    102: ("naan.jpg", "Mombasa mahamri: cardamom-scented Swahili flatbread made with coconut milk.", "1 piece"),
    103: ("bajra.jpg", "Sweet potato chapati: soft flatbread made with mashed sweet potato in the dough.", "1 piece"),
    104: ("rice_bhakari.jpg", "Cassava flatbread: simple, soft flatbread made from cassava flour.", "1 piece"),
}


def forwards(apps, schema_editor):
    Food = apps.get_model("foodordering", "food")
    for food_id, (image, description, quantity) in FOOD_DETAILS.items():
        Food.objects.filter(pk=food_id).update(
            image=f"food_images/{image}",
            description=description,
            quantity=quantity,
        )


def backwards(apps, schema_editor):
    # No-op: original (Indian/Chinese) detail values are not preserved.
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("foodordering", "0011_kenyan_menu"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
