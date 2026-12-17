// ZINORA site text in four languages. Pick with the switcher or ?lang=en|de|tr|ar
(function () {
  const FLAV_KEYS = ['bbq', 'honey', 'cheese', 'thyme'];
  const L = {
    en: {
      'nav.flavors': 'Flavors', 'nav.features': 'Features', 'nav.logistics': 'Logistics', 'nav.partners': 'Partners', 'nav.markets': 'Markets', 'nav.contact': 'Contact',
      'hero.tag': 'PREMIUM SNACKS & CONFECTIONERY',
      'hero.h1': 'Rice chips, <em>popped</em> not fried.',
      'hero.p': 'Crunchy triangles made from popped rice in Türkiye. Four bold flavors, a clean label and a multilingual pack, ready for export retail.',
      'hero.wa': 'WhatsApp us', 'hero.see': 'See the flavors', 'hero.cat': 'Catalogue (PDF)', 'hero.hint': 'DRAG OR TAP A BAG',
      'fact.flavors': 'flavors', 'fact.bag': 'per bag', 'fact.protein': 'protein per 100 g', 'fact.sugar': 'sugar per 100 g',
      'brand.tl': 'Healthy crunch. Irresistible taste.',
      'flv.kick': 'The range · Rice Chips 60 g', 'flv.h2': 'Four flavors. <em>One premium line.</em>',
      'flv.bbq': 'Barbecue', 'flv.honey': 'Honey & Mustard', 'flv.cheese': 'Cheese & Chilli', 'flv.thyme': 'Thyme & Olive',
      'flvd.bbq': 'Smoky, rich and bold.', 'flvd.honey': 'Sweet, tangy and smooth.', 'flvd.cheese': 'Cheesy, with a chilli kick.', 'flvd.thyme': 'Mediterranean herbs and olive.',
      'ft.kick': 'Why ZINORA · all four flavors', 'ft.h2': 'Good taste, <em>clean label.</em>', 'ft.cert': 'Certified', 'ft.all': 'True for all four flavors',
      'ft.list': ['Zero sugar', 'Gluten free', 'Non-GMO', 'Halal', 'Popped, not fried', 'No trans fat', 'No palm oil', 'No artificial colours', 'Source of fibre', 'Low in saturated fat', '6.3 g protein per 100 g'],
      'nut.protein': 'Protein', 'nut.fibre': 'Fibre', 'nut.sat': 'Saturated fat', 'nut.sugar': 'Sugars',
      'ft.note': 'Per 100 g, from the manufacturer\'s product specification. All claims are certified; certificates and full nutrition and allergen information are available on request.',
      'jy.k1': "21,120 BAGS · ONE CONTAINER", 'jy.k2': "SEALED · CHECKED · EXPORT-READY", 'jy.k3': "FROM TÜRKİYE TO THE WORLD", 'jy.w1': "Sealed. Checked. <em>On the road.</em>", 'jy.w2': "Next stop: <em>the port.</em>", 'jy.w3': "Across <em>the sea.</em>", 'jy.w4': "Samples <em>take off.</em>", 'jy.kick': "The ZINORA journey", 'jy.h2': "From our line <em>to your shelf.</em>", 'jy.bags': "BAGS LOADED", 'jy.cta': "Ask for samples →", 'jy.hint': "Tap a chapter to jump", 'jy.play': "Play", 'jy.pause': "Pause", 'jy.c1': "Production", 'jy.t1': "Packed fresh in Türkiye", 'jy.p1': "Every 60 g bag is filled and sealed on an automatic line, then packed ten to a carton.", 'jy.m1': "60 g · 10 bags per carton", 'jy.c2': "Loading", 'jy.t2': "One container, 21,120 bags", 'jy.p2': "88 cartons on each pallet, 24 pallets in one 40 ft container — all four flavours can be mixed.", 'jy.m2': "24 pallets · 2,112 cartons", 'jy.c3': "On the road", 'jy.t3': "Sealed and on its way", 'jy.p3': "The container is sealed at the factory and trucked to the port with its export documents.", 'jy.m3': "Export documents ready", 'jy.c4': "At the port", 'jy.t4': "Loaded on board", 'jy.p4': "At the Turkish port chosen for each shipment, the container is cleared and lifted on board.", 'jy.m4': "Customs cleared in Türkiye", 'jy.c5': "Across the sea", 'jy.t5': "To your market", 'jy.p5': "Shipped to the Gulf, Europe and beyond, as full or mixed containers.", 'jy.m5': "Gulf · Europe · Worldwide", 'jy.c6': "By air", 'jy.t6': "Samples by air", 'jy.p6': "Want to taste first? We send samples of all four flavours by air.", 'jy.m6': "From Türkiye to the world.",
      'lg.kick': 'Ready for export', 'lg.h2': 'From bag <em>to container.</em>',
      'ct.title': 'Scroll to load one 40 ft container', 'ct.sub': '24 PALLETS · 88 CARTONS PER PALLET · 10 BAGS PER CARTON',
      'ct.p': 'PALLETS / 24', 'ct.c': 'CARTONS', 'ct.b': 'BAGS',
      'st.bag': 'bag · 18 × 26 cm', 'st.c1': '10 bags', 'st.c2': 'per carton', 'st.p1': '88 cartons', 'st.p2': 'per pallet', 'st.k1': '24 pallets', 'st.k2': 'per 40 ft',
      'box.one': 'One 40 ft container', 'box.bags': '21,120 bags', 'box.ct': '2,112 cartons · 24 pallets', 'box.mix': 'All 4 flavors can be mixed',
      'tbl': [['Product', 'ZINORA Rice Chips, popped, triangle shape'], ['Flavors', 'Barbecue · Honey & Mustard · Cheese & Chilli · Thyme & Olive'], ['Net weight', '60 g per bag'], ['Bag size', '18 × 26 cm'], ['Carton', '10 bags'], ['Pallet', '88 cartons'], ['40 ft container', '24 pallets · 2,112 cartons · 21,120 bags'], ['Certificates', 'Halal · Gluten free · Non-GMO'], ['Origin', 'Made in Türkiye']],
      'pt.kick': 'Partnership', 'pt.h2': 'We grow <em>with our partners.</em>',
      'pt.list': [['Marketing kit', 'Catalogue, product images and ready-to-post social media designs.'], ['Product samples', 'Samples of all four flavors to evaluate taste and quality before ordering.'], ['Export documents', 'Health certificate, certificate of origin, Halal, invoice and packing list prepared for you.'], ['Mixed containers', 'Combine all four flavors in one 40 ft container to match your market.'], ['Dedicated support', 'One direct contact on WhatsApp and email in English, Arabic and Turkish, from first sample to delivery.'], ['Grow with us', 'Open to distributors, agents and retailers worldwide.']],
      'mk.tag': 'GLOBAL REACH', 'mk.h2': 'From İstanbul <em>to the world.</em>',
      'mk.p': 'Shipped from Türkiye as full or mixed 40 ft containers, with export documents prepared for each market.',
      'mk.list': ['Europe', 'Gulf & Middle East', 'North America', 'Africa', 'Asia', 'Other markets on request'],
      'co.tag': 'LET\'S GROW TOGETHER', 'co.h2': 'Become a <em>ZINORA</em> partner.',
      'co.p': 'Distributors, agents and retailers worldwide: ask for samples, the catalogue and our price list.',
      'co.email': 'EMAIL', 'co.phone': 'WHATSAPP · PHONE', 'co.cat': 'CATALOGUE', 'co.send': 'Send an email →', 'co.chat': 'Chat on WhatsApp →', 'co.dl': 'Download PDF →', 'co.catname': 'ZINORA Catalogue 2026',
      'ft.by': 'Produced by ACHIEVE GLOBAL DANIŞMANLIK VE DIŞ TİCARET LTD. ŞTİ. · İstanbul, Türkiye', 'ft.copy': '© 2026 ZINORA · Made in Türkiye'
    },
    de: {
      'nav.flavors': 'Sorten', 'nav.features': 'Vorteile', 'nav.logistics': 'Logistik', 'nav.partners': 'Partner', 'nav.markets': 'Märkte', 'nav.contact': 'Kontakt',
      'hero.tag': 'PREMIUM SNACKS & CONFECTIONERY',
      'hero.h1': 'Rice Chips, <em>gepufft</em> statt frittiert.',
      'hero.p': 'Knusprige Dreiecke aus gepufftem Reis, hergestellt in der Türkei. Vier kräftige Sorten, eine klare Zutatenliste und eine mehrsprachige Verpackung, bereit für den Export.',
      'hero.wa': 'WhatsApp', 'hero.see': 'Sorten ansehen', 'hero.cat': 'Katalog (PDF)', 'hero.hint': 'ZIEHEN ODER BEUTEL ANTIPPEN',
      'fact.flavors': 'Sorten', 'fact.bag': 'pro Beutel', 'fact.protein': 'Protein pro 100 g', 'fact.sugar': 'Zucker pro 100 g',
      'brand.tl': 'Gesunder Crunch. Unwiderstehlicher Geschmack.',
      'flv.kick': 'Das Sortiment · Rice Chips 60 g', 'flv.h2': 'Vier Sorten. <em>Eine Premium-Linie.</em>',
      'flv.bbq': 'Barbecue', 'flv.honey': 'Honig & Senf', 'flv.cheese': 'Käse & Chili', 'flv.thyme': 'Thymian & Olive',
      'flvd.bbq': 'Rauchig, kräftig und intensiv.', 'flvd.honey': 'Süß, würzig und mild.', 'flvd.cheese': 'Käsig, mit Chili-Schärfe.', 'flvd.thyme': 'Mediterrane Kräuter und Olive.',
      'ft.kick': 'Warum ZINORA · alle vier Sorten', 'ft.h2': 'Guter Geschmack, <em>klare Zutaten.</em>', 'ft.cert': 'Zertifiziert', 'ft.all': 'Gilt für alle vier Sorten',
      'ft.list': ['Ohne Zucker', 'Glutenfrei', 'Ohne Gentechnik', 'Halal', 'Gepufft, nicht frittiert', 'Ohne Transfette', 'Ohne Palmöl', 'Ohne künstliche Farbstoffe', 'Ballaststoffquelle', 'Wenig gesättigte Fette', '6,3 g Protein pro 100 g'],
      'nut.protein': 'Protein', 'nut.fibre': 'Ballaststoffe', 'nut.sat': 'Gesättigte Fette', 'nut.sugar': 'Zucker',
      'ft.note': 'Pro 100 g, laut Produktspezifikation des Herstellers. Alle Angaben sind zertifiziert; Zertifikate sowie vollständige Nährwert- und Allergeninformationen erhalten Sie auf Anfrage.',
      'jy.k1': "21.120 BEUTEL · EIN CONTAINER", 'jy.k2': "VERSIEGELT · GEPRÜFT · EXPORTBEREIT", 'jy.k3': "AUS DER TÜRKEI IN DIE WELT", 'jy.w1': "Versiegelt. Geprüft. <em>Unterwegs.</em>", 'jy.w2': "Nächster Halt: <em>der Hafen.</em>", 'jy.w3': "Über <em>das Meer.</em>", 'jy.w4': "Muster <em>heben ab.</em>", 'jy.kick': "Die ZINORA-Reise", 'jy.h2': "Von unserer Linie <em>in Ihr Regal.</em>", 'jy.bags': "BEUTEL VERLADEN", 'jy.cta': "Muster anfragen →", 'jy.hint': "Kapitel antippen zum Springen", 'jy.play': "Abspielen", 'jy.pause': "Pause", 'jy.c1': "Produktion", 'jy.t1': "Frisch verpackt in der Türkei", 'jy.p1': "Jeder 60-g-Beutel wird auf einer automatischen Linie gefüllt und versiegelt, dann zu zehnt in einen Karton gepackt.", 'jy.m1': "60 g · 10 Beutel pro Karton", 'jy.c2': "Verladung", 'jy.t2': "Ein Container, 21.120 Beutel", 'jy.p2': "88 Kartons pro Palette, 24 Paletten in einem 40-Fuß-Container – alle vier Sorten lassen sich mischen.", 'jy.m2': "24 Paletten · 2.112 Kartons", 'jy.c3': "Auf der Straße", 'jy.t3': "Versiegelt und unterwegs", 'jy.p3': "Der Container wird im Werk versiegelt und mit den Exportdokumenten zum Hafen gefahren.", 'jy.m3': "Exportdokumente bereit", 'jy.c4': "Im Hafen", 'jy.t4': "An Bord verladen", 'jy.p4': "Im jeweils gewählten türkischen Hafen wird der Container abgefertigt und an Bord gehoben.", 'jy.m4': "Zollabfertigung in der Türkei", 'jy.c5': "Über das Meer", 'jy.t5': "In Ihren Markt", 'jy.p5': "Versand in die Golfstaaten, nach Europa und weltweit – als volle oder gemischte Container.", 'jy.m5': "Golf · Europa · Weltweit", 'jy.c6': "Per Luftfracht", 'jy.t6': "Muster per Luftfracht", 'jy.p6': "Sie möchten zuerst probieren? Wir senden Muster aller vier Sorten per Luftfracht.", 'jy.m6': "Aus der Türkei in die Welt.",
      'lg.kick': 'Exportbereit', 'lg.h2': 'Vom Beutel <em>zum Container.</em>',
      'ct.title': 'Scrollen Sie, um einen 40-Fuß-Container zu beladen', 'ct.sub': '24 PALETTEN · 88 KARTONS PRO PALETTE · 10 BEUTEL PRO KARTON',
      'ct.p': 'PALETTEN / 24', 'ct.c': 'KARTONS', 'ct.b': 'BEUTEL',
      'st.bag': 'Beutel · 18 × 26 cm', 'st.c1': '10 Beutel', 'st.c2': 'pro Karton', 'st.p1': '88 Kartons', 'st.p2': 'pro Palette', 'st.k1': '24 Paletten', 'st.k2': 'pro 40 ft',
      'box.one': 'Ein 40-Fuß-Container', 'box.bags': '21.120 Beutel', 'box.ct': '2.112 Kartons · 24 Paletten', 'box.mix': 'Alle 4 Sorten kombinierbar',
      'tbl': [['Produkt', 'ZINORA Rice Chips, gepufft, Dreiecksform'], ['Sorten', 'Barbecue · Honig & Senf · Käse & Chili · Thymian & Olive'], ['Nettogewicht', '60 g pro Beutel'], ['Beutelgröße', '18 × 26 cm'], ['Karton', '10 Beutel'], ['Palette', '88 Kartons'], ['40-Fuß-Container', '24 Paletten · 2.112 Kartons · 21.120 Beutel'], ['Zertifikate', 'Halal · Glutenfrei · Ohne Gentechnik'], ['Herkunft', 'Hergestellt in der Türkei']],
      'pt.kick': 'Partnerschaft', 'pt.h2': 'Wir wachsen <em>mit unseren Partnern.</em>',
      'pt.list': [['Marketing-Kit', 'Katalog, Produktbilder und fertige Social-Media-Designs.'], ['Produktmuster', 'Muster aller vier Sorten, um Geschmack und Qualität vor der Bestellung zu prüfen.'], ['Exportdokumente', 'Gesundheitszeugnis, Ursprungszeugnis, Halal-Zertifikat, Rechnung und Packliste – für Sie vorbereitet.'], ['Gemischte Container', 'Kombinieren Sie alle vier Sorten in einem 40-Fuß-Container, passend zu Ihrem Markt.'], ['Persönliche Betreuung', 'Ein direkter Ansprechpartner per WhatsApp und E-Mail auf Englisch, Arabisch und Türkisch – vom ersten Muster bis zur Lieferung.'], ['Gemeinsam wachsen', 'Offen für Distributoren, Agenten und Händler weltweit.']],
      'mk.tag': 'WELTWEITE REICHWEITE', 'mk.h2': 'Von İstanbul <em>in die Welt.</em>',
      'mk.p': 'Versand aus der Türkei in vollen oder gemischten 40-Fuß-Containern, mit Exportdokumenten für jeden Markt.',
      'mk.list': ['Europa', 'Golfstaaten & Naher Osten', 'Nordamerika', 'Afrika', 'Asien', 'Weitere Märkte auf Anfrage'],
      'co.tag': 'GEMEINSAM WACHSEN', 'co.h2': 'Werden Sie <em>ZINORA</em>-Partner.',
      'co.p': 'Distributoren, Agenten und Händler weltweit: Fordern Sie Muster, unseren Katalog und unsere Preisliste an.',
      'co.email': 'E-MAIL', 'co.phone': 'WHATSAPP · TELEFON', 'co.cat': 'KATALOG', 'co.send': 'E-Mail senden →', 'co.chat': 'Per WhatsApp schreiben →', 'co.dl': 'PDF herunterladen →', 'co.catname': 'ZINORA Katalog 2026',
      'ft.by': 'Produziert von ACHIEVE GLOBAL DANIŞMANLIK VE DIŞ TİCARET LTD. ŞTİ. · İstanbul, Türkei', 'ft.copy': '© 2026 ZINORA · Hergestellt in der Türkei'
    },
    tr: {
      'nav.flavors': 'Lezzetler', 'nav.features': 'Özellikler', 'nav.logistics': 'Lojistik', 'nav.partners': 'İş Ortaklığı', 'nav.markets': 'Pazarlar', 'nav.contact': 'İletişim',
      'hero.tag': 'PREMIUM SNACKS & CONFECTIONERY',
      'hero.h1': 'Pirinç cipsi: <em>patlatılmış,</em> kızartılmamış.',
      'hero.p': 'Türkiye\'de patlatılmış pirinçten üretilen çıtır üçgenler. Dört güçlü lezzet, sade içerik ve ihracata hazır çok dilli ambalaj.',
      'hero.wa': 'WhatsApp', 'hero.see': 'Lezzetleri gör', 'hero.cat': 'Katalog (PDF)', 'hero.hint': 'SÜRÜKLEYİN VEYA PAKETE DOKUNUN',
      'fact.flavors': 'lezzet', 'fact.bag': 'paket başına', 'fact.protein': '100 g\'da protein', 'fact.sugar': '100 g\'da şeker',
      'brand.tl': 'Sağlıklı çıtırlık. Karşı konulmaz lezzet.',
      'flv.kick': 'Ürün gamı · Pirinç Cipsi 60 g', 'flv.h2': 'Dört lezzet. <em>Tek premium seri.</em>',
      'flv.bbq': 'Barbekü', 'flv.honey': 'Bal & Hardal', 'flv.cheese': 'Peynir & Acı Biber', 'flv.thyme': 'Kekik & Zeytin',
      'flvd.bbq': 'Füme, yoğun ve güçlü.', 'flvd.honey': 'Tatlı, ekşimsi ve yumuşak.', 'flvd.cheese': 'Peynirli, acı biber dokunuşlu.', 'flvd.thyme': 'Akdeniz otları ve zeytin.',
      'ft.kick': 'Neden ZINORA · dört lezzette de', 'ft.h2': 'Güzel lezzet, <em>sade içerik.</em>', 'ft.cert': 'Sertifikalı', 'ft.all': 'Dört lezzet için de geçerli',
      'ft.list': ['Şekersiz', 'Glutensiz', 'GDO\'suz', 'Helal', 'Patlatılmış, kızartılmamış', 'Trans yağ içermez', 'Palm yağı içermez', 'Yapay renklendirici içermez', 'Lif kaynağı', 'Düşük doymuş yağ', '100 g\'da 6,3 g protein'],
      'nut.protein': 'Protein', 'nut.fibre': 'Lif', 'nut.sat': 'Doymuş yağ', 'nut.sugar': 'Şeker',
      'ft.note': '100 g için, üreticinin ürün spesifikasyonuna göre. Tüm beyanlar sertifikalıdır; sertifikalar ile tam besin ve alerjen bilgileri talep üzerine gönderilir.',
      'jy.k1': "21.120 PAKET · TEK KONTEYNER", 'jy.k2': "MÜHÜRLÜ · KONTROLLÜ · İHRACATA HAZIR", 'jy.k3': "TÜRKİYE'DEN DÜNYAYA", 'jy.w1': "Mühürlendi. Kontrol edildi. <em>Yolda.</em>", 'jy.w2': "Sonraki durak: <em>liman.</em>", 'jy.w3': "Denizlerin <em>ötesine.</em>", 'jy.w4': "Numuneler <em>havalanıyor.</em>", 'jy.kick': "ZINORA yolculuğu", 'jy.h2': "Üretim hattımızdan <em>rafınıza.</em>", 'jy.bags': "YÜKLENEN PAKET", 'jy.cta': "Numune isteyin →", 'jy.hint': "Atlamak için bir bölüme dokunun", 'jy.play': "Oynat", 'jy.pause': "Duraklat", 'jy.c1': "Üretim", 'jy.t1': "Türkiye'de taze paketlenir", 'jy.p1': "Her 60 g paket otomatik hatta doldurulup kapatılır, ardından koliye onar onar yerleştirilir.", 'jy.m1': "60 g · koli başına 10 paket", 'jy.c2': "Yükleme", 'jy.t2': "Bir konteyner, 21.120 paket", 'jy.p2': "Palet başına 88 koli, 40 ft konteynerde 24 palet. Dört lezzet karışık yüklenebilir.", 'jy.m2': "24 palet · 2.112 koli", 'jy.c3': "Yolda", 'jy.t3': "Mühürlendi, yola çıktı", 'jy.p3': "Konteyner fabrikada mühürlenir ve ihracat belgeleriyle limana taşınır.", 'jy.m3': "İhracat belgeleri hazır", 'jy.c4': "Limanda", 'jy.t4': "Gemiye yüklenir", 'jy.p4': "Her sevkiyat için seçilen Türkiye limanında konteynerin gümrük işlemleri yapılır ve gemiye yüklenir.", 'jy.m4': "Gümrük işlemleri Türkiye'de", 'jy.c5': "Denizde", 'jy.t5': "Pazarınıza", 'jy.p5': "Körfez'e, Avrupa'ya ve dünyaya; tam veya karışık konteyner olarak.", 'jy.m5': "Körfez · Avrupa · Dünya", 'jy.c6': "Havayolu", 'jy.t6': "Numuneler havayoluyla", 'jy.p6': "Önce tatmak mı istersiniz? Dört lezzetin numunelerini havayoluyla gönderiyoruz.", 'jy.m6': "Türkiye'den dünyaya.",
      'lg.kick': 'İhracata hazır', 'lg.h2': 'Paketten <em>konteynere.</em>',
      'ct.title': 'Kaydırın, 40 ft konteyneri yükleyin', 'ct.sub': '24 PALET · PALET BAŞINA 88 KOLİ · KOLİ BAŞINA 10 PAKET',
      'ct.p': 'PALET / 24', 'ct.c': 'KOLİ', 'ct.b': 'PAKET',
      'st.bag': 'paket · 18 × 26 cm', 'st.c1': '10 paket', 'st.c2': 'koli başına', 'st.p1': '88 koli', 'st.p2': 'palet başına', 'st.k1': '24 palet', 'st.k2': '40 ft başına',
      'box.one': 'Bir 40 ft konteyner', 'box.bags': '21.120 paket', 'box.ct': '2.112 koli · 24 palet', 'box.mix': '4 lezzet karışık yüklenebilir',
      'tbl': [['Ürün', 'ZINORA Pirinç Cipsi, patlatılmış, üçgen'], ['Lezzetler', 'Barbekü · Bal & Hardal · Peynir & Acı Biber · Kekik & Zeytin'], ['Net ağırlık', 'Paket başına 60 g'], ['Paket ölçüsü', '18 × 26 cm'], ['Koli', '10 paket'], ['Palet', '88 koli'], ['40 ft konteyner', '24 palet · 2.112 koli · 21.120 paket'], ['Sertifikalar', 'Helal · Glutensiz · GDO\'suz'], ['Menşei', 'Türkiye\'de üretilmiştir']],
      'pt.kick': 'İş birliği', 'pt.h2': 'İş ortaklarımızla <em>birlikte büyüyoruz.</em>',
      'pt.list': [['Pazarlama kiti', 'Katalog, ürün görselleri ve paylaşıma hazır sosyal medya tasarımları.'], ['Ürün numuneleri', 'Sipariş öncesi tat ve kaliteyi denemeniz için dört lezzetten numune.'], ['İhracat belgeleri', 'Sağlık sertifikası, menşe şahadetnamesi, helal sertifikası, fatura ve çeki listesi sizin için hazırlanır.'], ['Karışık konteyner', 'Dört lezzeti pazarınıza göre tek bir 40 ft konteynerde birleştirin.'], ['Birebir destek', 'İlk numuneden teslimata kadar WhatsApp ve e-postada İngilizce, Arapça ve Türkçe tek bir muhatap.'], ['Birlikte büyüyelim', 'Dünya genelinde distribütör, acente ve perakendecilere açığız.']],
      'mk.tag': 'KÜRESEL ERİŞİM', 'mk.h2': 'İstanbul\'dan <em>dünyaya.</em>',
      'mk.p': 'Türkiye\'den tam veya karışık 40 ft konteynerlerle, her pazar için hazırlanan ihracat belgeleriyle gönderilir.',
      'mk.list': ['Avrupa', 'Körfez & Orta Doğu', 'Kuzey Amerika', 'Afrika', 'Asya', 'Diğer pazarlar talep üzerine'],
      'co.tag': 'BİRLİKTE BÜYÜYELİM', 'co.h2': '<em>ZINORA</em> iş ortağı olun.',
      'co.p': 'Dünya genelindeki distribütörler, acenteler ve perakendeciler: numune, katalog ve fiyat listemizi isteyin.',
      'co.email': 'E-POSTA', 'co.phone': 'WHATSAPP · TELEFON', 'co.cat': 'KATALOG', 'co.send': 'E-posta gönderin →', 'co.chat': 'WhatsApp\'tan yazın →', 'co.dl': 'PDF indirin →', 'co.catname': 'ZINORA Katalog 2026',
      'ft.by': 'Üretici: ACHIEVE GLOBAL DANIŞMANLIK VE DIŞ TİCARET LTD. ŞTİ. · İstanbul, Türkiye', 'ft.copy': '© 2026 ZINORA · Türkiye\'de üretilmiştir'
    },
    ar: {
      'nav.flavors': 'النكهات', 'nav.features': 'المميزات', 'nav.logistics': 'الشحن', 'nav.partners': 'الشراكة', 'nav.markets': 'الأسواق', 'nav.contact': 'تواصل معنا',
      'hero.tag': 'PREMIUM SNACKS & CONFECTIONERY',
      'hero.h1': 'رقائق أرز، <em>منفوخة</em> لا مقلية.',
      'hero.p': 'مثلثات مقرمشة من الأرز المنفوخ، مصنوعة في تركيا. أربع نكهات قوية، مكونات واضحة، وعبوة متعددة اللغات جاهزة للتصدير.',
      'hero.wa': 'راسلنا على واتساب', 'hero.see': 'شاهد النكهات', 'hero.cat': 'الكتالوج (PDF)', 'hero.hint': 'اسحب أو اضغط على أي كيس',
      'fact.flavors': 'نكهات', 'fact.bag': 'للكيس', 'fact.protein': 'بروتين لكل 100 جم', 'fact.sugar': 'سكر لكل 100 جم',
      'brand.tl': 'قرمشة صحية… وطعم لا يُقاوم.',
      'flv.kick': 'التشكيلة · رقائق الأرز 60 جم', 'flv.h2': 'أربع نكهات. <em>خط فاخر واحد.</em>',
      'flv.bbq': 'باربكيو', 'flv.honey': 'العسل والخردل', 'flv.cheese': 'جبن وفلفل حار', 'flv.thyme': 'زعتر وزيتون',
      'flvd.bbq': 'مدخّن، غني وجريء.', 'flvd.honey': 'حلو، منعش وناعم.', 'flvd.cheese': 'بالجبن مع لسعة فلفل.', 'flvd.thyme': 'أعشاب متوسطية وزيتون.',
      'ft.kick': 'لماذا زينورا · لجميع النكهات الأربع', 'ft.h2': 'طعم رائع، <em>ومكونات واضحة.</em>', 'ft.cert': 'معتمد', 'ft.all': 'لجميع النكهات الأربع',
      'ft.list': ['بدون سكر', 'خالٍ من الجلوتين', 'غير معدّل وراثياً', 'حلال', 'منفوخ وغير مقلي', 'بدون دهون متحولة', 'بدون زيت النخيل', 'بدون ألوان صناعية', 'مصدر للألياف', 'قليل الدهون المشبعة', '6.3 جم بروتين لكل 100 جم'],
      'nut.protein': 'بروتين', 'nut.fibre': 'ألياف', 'nut.sat': 'دهون مشبعة', 'nut.sugar': 'سكريات',
      'ft.note': 'لكل 100 جم، حسب مواصفات المنتج من المصنّع. جميع الادعاءات معتمدة بشهادات، والشهادات ومعلومات القيمة الغذائية ومسببات الحساسية الكاملة متاحة عند الطلب.',
      'jy.k1': "21,120 كيساً · حاوية واحدة", 'jy.k2': "مختومة · مفحوصة · جاهزة للتصدير", 'jy.k3': "من تركيا إلى العالم", 'jy.w1': "مختومة. مفحوصة. <em>على الطريق.</em>", 'jy.w2': "المحطة التالية: <em>الميناء.</em>", 'jy.w3': "عبر <em>البحار.</em>", 'jy.w4': "العيّنات <em>تُقلع.</em>", 'jy.kick': "رحلة ZINORA", 'jy.h2': "من خط إنتاجنا <em>إلى رفوفك.</em>", 'jy.bags': "كيس محمّل", 'jy.cta': "اطلب عيّنات ←", 'jy.hint': "اضغط على مرحلة للانتقال إليها", 'jy.play': "تشغيل", 'jy.pause': "إيقاف مؤقت", 'jy.c1': "الإنتاج", 'jy.t1': "تُعبّأ طازجة في تركيا", 'jy.p1': "يُملأ كل كيس 60 غرام ويُغلق على خط تعبئة آلي، ثم توضع كل عشرة أكياس في كرتونة.", 'jy.m1': "60 غرام · 10 أكياس في الكرتونة", 'jy.c2': "التحميل", 'jy.t2': "حاوية واحدة، 21,120 كيساً", 'jy.p2': "88 كرتونة في كل طبلية، و24 طبلية في حاوية 40 قدماً، ويمكن خلط النكهات الأربع.", 'jy.m2': "24 طبلية · 2,112 كرتونة", 'jy.c3': "على الطريق", 'jy.t3': "مختومة وفي طريقها", 'jy.p3': "تُختم الحاوية في المصنع وتُنقل إلى الميناء مع مستندات التصدير.", 'jy.m3': "مستندات التصدير جاهزة", 'jy.c4': "في الميناء", 'jy.t4': "التحميل على السفينة", 'jy.p4': "في الميناء التركي المناسب لكل شحنة، تُخلَّص الحاوية جمركياً وتُرفع على متن السفينة.", 'jy.m4': "التخليص الجمركي في تركيا", 'jy.c5': "عبر البحر", 'jy.t5': "إلى سوقك", 'jy.p5': "نشحن إلى الخليج وأوروبا وحول العالم، بحاويات كاملة أو مختلطة.", 'jy.m5': "الخليج · أوروبا · العالم", 'jy.c6': "جواً", 'jy.t6': "العيّنات جواً", 'jy.p6': "تريد التذوق أولاً؟ نرسل عيّنات من النكهات الأربع بالشحن الجوي.", 'jy.m6': "من تركيا إلى العالم.",
      'lg.kick': 'جاهز للتصدير', 'lg.h2': 'من الكيس <em>إلى الكونتينر.</em>',
      'ct.title': 'مرّر لأسفل لتحميل كونتينر 40 قدم', 'ct.sub': '24 بالتة · 88 كرتونة لكل بالتة · 10 أكياس لكل كرتونة',
      'ct.p': 'بالتة / 24', 'ct.c': 'كرتونة', 'ct.b': 'كيس',
      'st.bag': 'كيس · 18 × 26 سم', 'st.c1': '10 أكياس', 'st.c2': 'لكل كرتونة', 'st.p1': '88 كرتونة', 'st.p2': 'لكل بالتة', 'st.k1': '24 بالتة', 'st.k2': 'لكل 40 قدم',
      'box.one': 'كونتينر 40 قدم واحد', 'box.bags': '21,120 كيس', 'box.ct': '2,112 كرتونة · 24 بالتة', 'box.mix': 'يمكن خلط النكهات الأربع',
      'tbl': [['المنتج', 'رقائق أرز زينورا، منفوخة، بشكل مثلث'], ['النكهات', 'باربكيو · العسل والخردل · جبن وفلفل حار · زعتر وزيتون'], ['الوزن الصافي', '60 جم للكيس'], ['مقاس الكيس', '18 × 26 سم'], ['الكرتونة', '10 أكياس'], ['البالتة', '88 كرتونة'], ['كونتينر 40 قدم', '24 بالتة · 2,112 كرتونة · 21,120 كيس'], ['الشهادات', 'حلال · خالٍ من الجلوتين · غير معدّل وراثياً'], ['المنشأ', 'صُنع في تركيا']],
      'pt.kick': 'الشراكة', 'pt.h2': 'ننمو <em>مع شركائنا.</em>',
      'pt.list': [['مواد تسويقية جاهزة', 'كتالوج وصور للمنتج وتصاميم سوشيال ميديا جاهزة للنشر.'], ['عينات للتجربة', 'عينات من النكهات الأربع لتجربة الطعم والجودة قبل الطلب.'], ['تجهيز مستندات التصدير', 'الشهادة الصحية وشهادة المنشأ وشهادة الحلال والفاتورة وقائمة التعبئة جاهزة لك.'], ['كونتينر مشكّل', 'اجمع النكهات الأربع في كونتينر 40 قدم واحد حسب سوقك.'], ['متابعة مباشرة', 'تواصل مباشر على واتساب والبريد بالعربي والإنجليزي والتركي، من أول عينة حتى التسليم.'], ['نرحب بالموزعين والوكلاء', 'نرحب بالموزعين والوكلاء وتجار التجزئة حول العالم.']],
      'mk.tag': 'حضور عالمي', 'mk.h2': 'من إسطنبول <em>إلى العالم.</em>',
      'mk.p': 'نشحن من تركيا بكونتينرات 40 قدم كاملة أو مشكّلة، مع تجهيز مستندات التصدير لكل سوق.',
      'mk.list': ['أوروبا', 'الخليج والشرق الأوسط', 'أمريكا الشمالية', 'أفريقيا', 'آسيا', 'أسواق أخرى عند الطلب'],
      'co.tag': 'لننمو معاً', 'co.h2': 'كن شريكاً <em>لزينورا.</em>',
      'co.p': 'للموزعين والوكلاء وتجار التجزئة حول العالم: اطلب العينات والكتالوج وقائمة الأسعار.',
      'co.email': 'البريد الإلكتروني', 'co.phone': 'واتساب · هاتف', 'co.cat': 'الكتالوج', 'co.send': 'أرسل بريداً ←', 'co.chat': 'تواصل عبر واتساب ←', 'co.dl': 'تحميل PDF ←', 'co.catname': 'كتالوج زينورا 2026',
      'ft.by': 'إنتاج ACHIEVE GLOBAL DANIŞMANLIK VE DIŞ TİCARET LTD. ŞTİ. · إسطنبول، تركيا', 'ft.copy': '© 2026 زينورا · صُنع في تركيا'
    }
  };
  // Arabic accent lines shown next to the English text (English page only)
  const ACC = { 'flv.bbq': 'باربكيو', 'flv.honey': 'العسل والخردل', 'flv.cheese': 'جبن وفلفل حار', 'flv.thyme': 'زعتر وزيتون',
    'ft.list': L.ar['ft.list'], 'pt.list': L.ar['pt.list'].map(x => x[0]) };
  const FLV_COL = { bbq: ['#7A1A2A', '#F4E4E2'], honey: ['#B88A0A', '#FBF0CC'], cheese: ['#D9631F', '#FCE6D6'], thyme: ['#2A4A34', '#E1EEDD'] };
  const FT_ICONS = ['nosugar', 'wheat', 'dna', 'halal', 'pop', 'drop', 'sun', 'palette', 'fibre', 'heart', 'protein'];
  const PT_ICONS = ['megaphone', 'sample', 'doc', 'mix', 'chat', 'globe'];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let cur = 'en';
  const t = k => (L[cur][k] !== undefined ? L[cur][k] : L.en[k]);
  window.ZT = t;

  function render() {
    const en = cur === 'en', I = window.ZICONS || {}, ic = k => `<div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg></div>`;
    document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
    document.querySelectorAll('[data-h]').forEach(el => { el.innerHTML = t(el.dataset.h); });
    const flv = document.getElementById('flv');
    if (flv) flv.innerHTML = FLAV_KEYS.map(k => `<article class="fc" style="--c:${FLV_COL[k][0]};--t:${FLV_COL[k][1]}"><div class="ph"><img src="img/${k}.webp" alt="ZINORA ${esc(L.en['flv.' + k])}" loading="lazy"></div><div class="tx"><h3>${esc(t('flv.' + k))}</h3>${en ? `<div class="ar acc">${ACC['flv.' + k]}</div>` : ''}<p>${esc(t('flvd.' + k))}</p></div></article>`).join('');
    const ft = document.getElementById('ft');
    if (ft) ft.innerHTML = t('ft.list').map((x, i) => `<div class="fi">${ic(FT_ICONS[i])}<div><b>${esc(x)}</b><span class="cert">${esc(t('ft.cert'))}</span>${en ? `<div class="ar acc">${ACC['ft.list'][i]}</div>` : ''}</div></div>`).join('') +
      `<div class="fi all"><div><b>${esc(t('ft.all'))}</b>${en ? '<div class="ar acc">لجميع النكهات الأربع</div>' : ''}</div></div>`;
    const tb = document.getElementById('tbl');
    if (tb) tb.innerHTML = t('tbl').map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
    const pt = document.getElementById('pt');
    if (pt) pt.innerHTML = t('pt.list').map(([a, b], i) => `<div class="pc"><div class="top">${ic(PT_ICONS[i])}<div><b>${esc(a)}</b>${en ? `<div class="ar acc">${ACC['pt.list'][i]}</div>` : ''}</div></div><p>${esc(b)}</p></div>`).join('');
    const mk = document.getElementById('mkl');
    if (mk) mk.innerHTML = t('mk.list').map(x => `<li>${esc(x)}</li>`).join('');
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === cur));
    document.querySelectorAll('[data-cat]').forEach(a => { a.href = `ZINORA-Catalogue-2026-${cur.toUpperCase()}.pdf`; });
  }
  function set(l, save) {
    if (!L[l]) l = 'en';
    cur = l;
    const h = document.documentElement; h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (save) { try { localStorage.setItem('zlang', l); } catch (e) {} const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); }
    render();
    document.dispatchEvent(new CustomEvent('zlang', { detail: l }));
  }
  window.ZSETLANG = set;
  let start = new URLSearchParams(location.search).get('lang');
  if (!L[start]) { try { start = localStorage.getItem('zlang'); } catch (e) {} }
  if (!L[start]) { const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); start = L[n] ? n : 'en'; }
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => set(b.dataset.l, true)));
    set(start, false);
  });
})();
