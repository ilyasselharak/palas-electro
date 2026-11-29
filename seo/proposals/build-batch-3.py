"""Builds seo/proposals/2026-11-29-products-batch-3-climatisation.json (16 air conditioners).

Facts come from each product's database record (specs or the spec sheet pasted in its description).
No manufacturer sheet was found online for Daiko, Fitco or the LG JETCOOL TV**SDH0 codes, so every entry
is specsVerified=false. Excluded until fixed: Samsung "INVERTER WIFI AI 12BTU" (name 12k vs reference
18k), LG "ARTCOOL MIRROR UVnano" (no capacity), and the duplicate Daiko 9000 listing "split-mural-smart-inverter-9000-btu".
Run: python3 seo/proposals/build-batch-3.py
"""
import json
import pathlib

SRC = {p["slug"]: p for p in json.load(open("backups/seo/batch3-source.json"))}

ROOM = {  # indicative sizing, same wording as the category buying guide
    9000: ("environ 10 à 15 m² (une chambre)", "حوالي 10 إلى 15 م² (غرفة نوم)"),
    12000: ("environ 15 à 25 m² (une grande chambre ou un petit salon)", "حوالي 15 إلى 25 م² (غرفة كبيرة أو صالون صغير)"),
    18000: ("environ 25 à 35 m² (un salon)", "حوالي 25 إلى 35 م² (صالون)"),
    24000: ("environ 35 à 50 m² (un grand salon ou un espace ouvert)", "حوالي 35 إلى 50 م² (صالون كبير أو فضاء مفتوح)"),
}
SIZING_NOTE_FR = "Ces repères varient selon l'isolation, l'exposition au soleil et le nombre d'occupants : indiquez-nous la surface de votre pièce pour un conseil précis."
SIZING_NOTE_AR = "تختلف هذه المؤشرات حسب العزل والتعرض للشمس وعدد الأشخاص: أخبرونا بمساحة الغرفة لنصيحة دقيقة."
SPLIT_INSTALL_FR = "Un climatiseur split se compose d'une unité intérieure et d'une unité extérieure reliées par des liaisons frigorifiques : la pose doit être réalisée par un installateur qualifié, qui vérifie aussi le circuit électrique."
SPLIT_INSTALL_AR = "يتكون المكيف السبليت من وحدة داخلية وأخرى خارجية مربوطتين بأنابيب التبريد: يجب أن يركبه مختص مؤهل يتحقق أيضاً من الدائرة الكهربائية."
INVERTER_FR = "La technologie inverter fait varier la vitesse du compresseur au lieu de l'arrêter et de le relancer sans cesse : la température reste plus stable, le fonctionnement est plus silencieux et la consommation généralement plus faible qu'avec un climatiseur classique."
INVERTER_AR = "تقنية الإنفرتر تغيّر سرعة الضاغط بدل إيقافه وتشغيله باستمرار: تبقى الحرارة أكثر استقراراً ويكون التشغيل أهدأ والاستهلاك عادة أقل من المكيف العادي."



INVERTER_V = [
    (INVERTER_FR, INVERTER_AR),
    ("Un compresseur inverter module sa puissance en permanence : une fois la pièce à la bonne température, il ralentit au lieu de s'arrêter. Résultat, moins d'à-coups de température, moins de bruit et, en général, une facture d'électricité plus légère.",
     "ضاغط الإنفرتر يعدّل قوته باستمرار: عندما تصل الغرفة إلى الحرارة المطلوبة يبطئ بدل التوقف، فتقل تقلبات الحرارة والضجيج وعادة فاتورة الكهرباء."),
    ("Là où un climatiseur classique fonctionne en tout ou rien, l'inverter ajuste la vitesse du compresseur à la demande réelle de la pièce. Il atteint vite la température choisie puis la maintient en douceur, avec une consommation généralement réduite.",
     "حيث يشتغل المكيف العادي بنظام تشغيل وإيقاف، يعدّل الإنفرتر سرعة الضاغط حسب حاجة الغرفة، فيصل بسرعة إلى الحرارة المختارة ويحافظ عليها بهدوء مع استهلاك أقل عادة."),
]
INSTALL_V = [
    (SPLIT_INSTALL_FR, SPLIT_INSTALL_AR),
    ("La pose d'un split demande un installateur frigoriste : il fixe l'unité intérieure, place l'unité extérieure à l'abri, relie les deux par les liaisons frigorifiques et contrôle l'alimentation électrique.",
     "تركيب السبليت يحتاج إلى مختص في التبريد: يثبت الوحدة الداخلية ويضع الخارجية في مكان محمي ويربطهما بأنابيب التبريد ويراقب التغذية الكهربائية."),
    ("Faites installer l'appareil par un professionnel du froid : un raccordement mal fait peut réduire les performances et la durée de vie du climatiseur. Prévoyez aussi l'évacuation de l'eau de condensation.",
     "اطلبوا تركيب الجهاز من مختص في التبريد، فالربط غير الصحيح يقلل الأداء وعمر المكيف، وفكروا أيضاً في تصريف ماء التكاثف."),
]
PLACE_ALT = {
    9000: ("### Bien le placer dans la chambre", "Évitez de diriger l'air vers la tête de lit : orientez les volets vers le plafond, l'air frais redescend naturellement. Pour la nuit, une température de consigne modérée suffit et évite les réveils dus au froid.",
           "### المكان المناسب في غرفة النوم", "تجنبوا توجيه الهواء نحو رأس السرير، ووجهوا الشفرات نحو السقف لأن الهواء البارد ينزل وحده. في الليل تكفي حرارة معتدلة."),
    12000: ("### Où l'installer ?", "Choisissez un mur dégagé, loin d'une source de chaleur comme une fenêtre plein sud ou un four, pour que le capteur de température mesure l'air réel de la pièce.",
            "### أين يُركب؟", "اختاروا حائطاً خالياً بعيداً عن مصادر الحرارة مثل نافذة مشمسة أو فرن، ليقيس الجهاز حرارة الغرفة الحقيقية."),
    18000: ("### Le bon emplacement au salon", "Un emplacement en hauteur, dégagé de rideaux et de meubles, permet à l'air de balayer toute la pièce. Fermer les volets aux heures chaudes réduit nettement l'effort demandé à l'appareil.",
            "### المكان المناسب في الصالون", "مكان مرتفع وخالٍ من الستائر والأثاث يسمح للهواء بالوصول إلى كل الغرفة، وإغلاق النوافذ في ساعات الحر يخفف العمل على الجهاز."),
    24000: ("### Grands espaces : quelques conseils", "Plus la pièce est grande, plus l'emplacement compte : visez le centre du mur le plus long et laissez au moins un mètre libre devant l'appareil. Dans un commerce, tenez compte des ouvertures fréquentes de la porte.",
            "### نصائح للمساحات الكبيرة", "كلما كبرت الغرفة زادت أهمية المكان: اختاروا وسط الحائط الأطول واتركوا متراً على الأقل أمام الجهاز، وفي المحل انتبهوا لفتح الباب المتكرر."),
}

PLACE = {
    9000: ("### Dans une chambre", "Placez l'unité intérieure en hauteur, de façon que le flux d'air ne souffle pas directement sur le lit. Le soir, une consigne autour de 25 à 26 °C suffit souvent pour bien dormir sans écart de température trop fort avec l'extérieur.",
           "### في غرفة النوم", "ضعوا الوحدة الداخلية في الأعلى بحيث لا يتجه الهواء مباشرة نحو السرير. في الليل، حرارة حوالي 25 إلى 26 درجة تكفي غالباً لنوم مريح."),
    12000: ("### Grande chambre ou petit salon", "Le 12 000 BTU est souvent le bon compromis quand la pièce est lumineuse ou exposée l'après-midi. Installez-le sur le mur le plus long pour que l'air se répartisse dans toute la pièce.",
            "### غرفة كبيرة أو صالون صغير", "12000 BTU غالباً حل وسط جيد عندما تكون الغرفة مشمسة بعد الظهر. ركّبوه على الحائط الأطول ليتوزع الهواء في كل الغرفة."),
    18000: ("### Dans le salon", "Dans une pièce de vie, visez une position centrale, au-dessus d'un passage plutôt que face au canapé. Gardez portes et fenêtres fermées quand il fonctionne : c'est la meilleure façon de limiter la consommation.",
            "### في الصالون", "في غرفة المعيشة، اختاروا موقعاً وسطياً فوق ممر بدل مواجهة الكنبة، وأغلقوا الأبواب والنوافذ أثناء التشغيل لتقليل الاستهلاك."),
    24000: ("### Pour les grands volumes", "Dans un espace ouvert, placez l'unité de façon que l'air puisse circuler vers le fond de la pièce, sans obstacle devant. Pour un local très long ou en L, deux appareils moins puissants répartissent parfois mieux le froid qu'un seul.",
            "### للمساحات الكبيرة", "في الفضاء المفتوح، ضعوا الوحدة بحيث يصل الهواء إلى عمق الغرفة بدون عوائق. في المحل الطويل جداً أو على شكل L، قد يوزع جهازان أصغر البرودة أفضل من جهاز واحد."),
}


def daiko_qinv(slug, btu, model, heat, pcool, pheat, nin, nout, dims, weight, colour, energy, timer, extras_fr, extras_ar, intro_fr, intro_ar):
    room_fr, room_ar = ROOM[btu]
    k = f"{btu:,}".replace(",", " ")
    vi = ({9000: 0, 12000: 1, 18000: 2, 24000: 0}[btu] + 0) % 3
    inv_fr, inv_ar = INVERTER_V[vi]
    ins_fr, ins_ar = INSTALL_V[(vi + 1) % 3]
    pl = PLACE[btu]
    return {
        "slug": slug,
        "verify": [f"Database spec sheet only (model {model}): {btu}/{heat} BTU, {pcool}/{pheat} W, {nin}/{nout} dB, class {energy}, R410A. No public manufacturer page found."],
        "nameAr": f"مكيف Daiko سبليت حائطي إنفرتر واي فاي {btu} BTU تبريد وتدفئة",
        "short": f"Climatiseur Daiko {model} : split mural inverter Wi-Fi de {k} BTU, froid et chaud ({heat:,} BTU en chauffage), classe énergétique {energy}.".replace(",", " "),
        "shortAr": f"مكيف Daiko {model}: سبليت حائطي إنفرتر بالواي فاي بقوة {btu} BTU للتبريد والتدفئة، فئة الطاقة {energy}.",
        "desc": [
            intro_fr,
            "### Inverter et Wi-Fi",
            inv_fr + " Le Wi-Fi intégré permet de piloter le climatiseur depuis un smartphone, par exemple pour lancer le rafraîchissement avant de rentrer.",
            "### Froid l'été, chaud l'hiver",
            f"Réversible, il fournit {k} BTU en refroidissement et {heat:,} BTU en chauffage, ce qui en fait un appareil utile toute l'année.".replace(",", " "),
            "### Quelle surface ?",
            f"À titre indicatif, {k} BTU conviennent à {room_fr}. {SIZING_NOTE_FR}",
            "### Caractéristiques",
            "\n".join([
                f"- Marque et modèle : Daiko {model}",
                "- Type : split mural inverter, froid et chaud, Wi-Fi",
                f"- Puissance frigorifique : {k} BTU/h ; calorifique : {heat:,} BTU/h".replace(",", " "),
                f"- Puissance absorbée : {pcool} W en froid, {pheat} W en chaud",
                f"- Bruit : {nin} dB (unité intérieure), {nout} dB (unité extérieure)",
                f"- Unité intérieure : {dims} mm, {weight} kg, {colour}",
                f"- Gaz : R410A ; classe énergétique {energy}",
                f"- Minuterie : {timer}",
            ] + extras_fr),
            pl[0],
            pl[1],
            "### Installation",
            ins_fr,
        ],
        "descAr": [
            intro_ar,
            "### إنفرتر وواي فاي",
            inv_ar + " الواي فاي المدمج يسمح بالتحكم في المكيف من الهاتف، مثلاً لتشغيل التبريد قبل الوصول إلى البيت.",
            "### تبريد في الصيف وتدفئة في الشتاء",
            f"هو مكيف عكسي يعطي {btu} BTU في التبريد و{heat} BTU في التدفئة، فيصلح طوال السنة.",
            "### أي مساحة؟",
            f"على سبيل الإرشاد، {btu} BTU تناسب {room_ar}. {SIZING_NOTE_AR}",
            "### الخصائص",
            "\n".join([
                f"- العلامة والموديل: Daiko {model}",
                "- النوع: سبليت حائطي إنفرتر، تبريد وتدفئة، واي فاي",
                f"- قوة التبريد: {btu} BTU، قوة التدفئة: {heat} BTU",
                f"- الاستهلاك: {pcool} واط تبريد، {pheat} واط تدفئة",
                f"- الضجيج: {nin} ديسيبل داخلياً، {nout} ديسيبل خارجياً",
                f"- الوحدة الداخلية: {dims} ملم، {weight} كلغ",
                f"- الغاز: R410A، فئة الطاقة {energy}",
            ] + extras_ar),
            pl[2],
            pl[3],
            "### التركيب",
            ins_ar,
        ],
        "metaTitle": f"Climatiseur Daiko {btu} BTU Wi-Fi {model}",
        "meta": f"Climatiseur Daiko {model} : split inverter Wi-Fi {k} BTU, froid et chaud, {nin} dB en intérieur, classe {energy}, gaz R410A. Pour {room_fr.split(' (')[0]}.",
        "titleAr": f"مكيف Daiko إنفرتر واي فاي {btu} BTU",
        "metaAr": f"مكيف Daiko {model}: سبليت إنفرتر بالواي فاي بقوة {btu} BTU للتبريد والتدفئة، {nin} ديسيبل داخلياً وفئة الطاقة {energy}.",
        "kw": f"climatiseur Daiko {btu} BTU, Daiko {model}, climatiseur {btu} BTU inverter, climatiseur wifi Maroc, climatiseur chaud froid {btu}, split mural inverter",
        "kwAr": f"مكيف Daiko, كليماتيزور دايكو, مكيف {btu}, مكيف إنفرتر واي فاي, كليما {btu}, مكيف تبريد وتدفئة",
        "faq": [
            (f"Pour quelle surface choisir {k} BTU ?", f"À titre indicatif pour {room_fr}, à ajuster selon l'isolation et l'exposition.", f"لأي مساحة أختار {btu} BTU؟", f"على سبيل الإرشاد لـ {room_ar}، حسب العزل والتعرض للشمس."),
            ("Peut-on le commander depuis son téléphone ?", "Oui, le climatiseur dispose du Wi-Fi intégré pour un pilotage depuis une application.", "هل يمكن التحكم فيه من الهاتف؟", "نعم، المكيف يتوفر على واي فاي مدمج للتحكم عبر تطبيق."),
            ("Est-il bruyant ?", f"La fiche indique {nin} dB pour l'unité intérieure, ce qui reste discret pour une pièce de vie.", "هل هو مزعج؟", f"تشير الخصائص إلى {nin} ديسيبل للوحدة الداخلية، وهو مستوى هادئ."),
        ],
        "alts": [(f"Climatiseur split mural Daiko {model} {k} BTU inverter Wi-Fi", f"مكيف سبليت حائطي Daiko {model} بقوة {btu} BTU"), (f"Unité extérieure du climatiseur Daiko {k} BTU", f"الوحدة الخارجية لمكيف Daiko بقوة {btu} BTU")],
    }


def daiko_lvi(slug, btu, model, intro_fr, intro_ar, verify_extra=None):
    room_fr, room_ar = ROOM[btu]
    k = f"{btu:,}".replace(",", " ")
    vi = ({9000: 0, 12000: 1, 18000: 2, 24000: 0}[btu] + 1) % 3
    inv_fr, inv_ar = INVERTER_V[vi]
    ins_fr, ins_ar = INSTALL_V[(vi + 1) % 3]
    pl = PLACE[btu]
    model_fr = f" {model}" if model else ""
    return {
        "slug": slug,
        "verify": ["Database text only: Daiko Smart Inverter, Wi-Fi, heat/cool, capacity from the product name; no detailed spec sheet recorded (noise, power, energy class). Add it."] + (verify_extra or []),
        "nameAr": f"مكيف Daiko سمارت إنفرتر {btu} BTU تبريد وتدفئة",
        "short": f"Climatiseur Daiko Smart Inverter{model_fr} de {k} BTU : split mural réversible chaud/froid avec Wi-Fi intégré.",
        "shortAr": f"مكيف Daiko سمارت إنفرتر بقوة {btu} BTU: سبليت حائطي للتبريد والتدفئة مع واي فاي مدمج.",
        "desc": [
            intro_fr,
            "### Pourquoi l'inverter ?",
            inv_fr,
            "### Connecté",
            ["Le Wi-Fi intégré permet de régler la température, le mode et la minuterie depuis un smartphone, sans chercher la télécommande.", "Grâce au Wi-Fi, l'application du smartphone remplace la télécommande : on peut lancer l'appareil à distance et retrouver une pièce déjà agréable en arrivant.", "Connecté en Wi-Fi, il se pilote depuis le téléphone, pratique pour programmer un départ avant de rentrer ou couper l'appareil oublié en marche."][vi],
            "### Toute l'année",
            ["En été il rafraîchit, en hiver il chauffe : un seul appareil pour les deux saisons, pratique dans les régions où les nuits d'hiver sont fraîches.", "Réversible, il chauffe aussi : utile dans les villes de l'intérieur où l'hiver est froid, sans ajouter un chauffage d'appoint.", "Le mode chaud prend le relais à l'automne et en hiver, ce qui évite d'acheter un appareil de chauffage séparé pour cette pièce."][vi],
            "### Quelle surface ?",
            f"À titre indicatif, {k} BTU conviennent à {room_fr}. {SIZING_NOTE_FR}",
            "### Caractéristiques",
            "\n".join([f"- Marque : Daiko" + (f" (modèle {model})" if model else ""), "- Type : split mural Smart Inverter", f"- Puissance : {k} BTU", "- Modes : froid et chaud", "- Connectivité : Wi-Fi intégré", "- Garantie indiquée : 12 mois"]),
            pl[0],
            pl[1],
            "### Installation",
            ins_fr,
        ],
        "descAr": [
            intro_ar,
            "### لماذا الإنفرتر؟",
            inv_ar,
            "### متصل",
            "الواي فاي المدمج يسمح بضبط الحرارة والوضع والمؤقت من الهاتف.",
            "### طوال السنة",
            "يبرد في الصيف ويدفئ في الشتاء: جهاز واحد للفصلين.",
            "### أي مساحة؟",
            f"على سبيل الإرشاد، {btu} BTU تناسب {room_ar}. {SIZING_NOTE_AR}",
            "### الخصائص",
            "\n".join(["- العلامة: Daiko", "- النوع: سبليت حائطي سمارت إنفرتر", f"- القوة: {btu} BTU", "- الأوضاع: تبريد وتدفئة", "- الاتصال: واي فاي مدمج", "- الضمان المذكور: 12 شهراً"]),
            pl[2],
            pl[3],
            "### التركيب",
            ins_ar,
        ],
        "metaTitle": f"Climatiseur Daiko Smart Inverter {btu} BTU",
        "meta": f"Climatiseur Daiko Smart Inverter {k} BTU : split mural réversible chaud et froid avec Wi-Fi intégré. Pour {room_fr.split(' (')[0]}.",
        "titleAr": f"مكيف Daiko سمارت إنفرتر {btu} BTU",
        "metaAr": f"مكيف Daiko سمارت إنفرتر بقوة {btu} BTU: سبليت حائطي عكسي للتبريد والتدفئة مع واي فاي مدمج، مناسب لـ {room_ar.split(' (')[0]}.",
        "kw": f"climatiseur Daiko Smart Inverter {btu}, climatiseur {btu} BTU chaud froid, climatiseur Daiko wifi, split inverter {btu} BTU, climatiseur réversible Maroc",
        "kwAr": f"مكيف Daiko سمارت, كليماتيزور {btu}, مكيف تبريد وتدفئة, مكيف إنفرتر, كليما دايكو",
        "faq": [
            ("Chauffe-t-il aussi en hiver ?", "Oui, c'est un climatiseur réversible chaud et froid.", "هل يدفئ في الشتاء؟", "نعم، هو مكيف عكسي للتبريد والتدفئة."),
            (f"Pour quelle surface ?", f"À titre indicatif pour {room_fr}.", "لأي مساحة؟", f"على سبيل الإرشاد لـ {room_ar}."),
        ],
        "alts": [(f"Climatiseur split mural Daiko Smart Inverter {k} BTU", f"مكيف سبليت حائطي Daiko سمارت إنفرتر {btu} BTU")],
    }


def daiko_portable(slug, btu, model, intro_fr, intro_ar, extra_fr, extra_ar):
    room_fr, room_ar = ROOM[btu]
    k = f"{btu:,}".replace(",", " ")
    return {
        "slug": slug,
        "verify": [f"Database text only (model {model}): {btu} BTU, 4-in-1 (cool, heat, fan, dehumidify), 24 h timer, touch control, remote. Power, noise and refrigerant not recorded."],
        "nameAr": f"مكيف متنقل Daiko سمارت 4 في 1 بقوة {btu} BTU",
        "short": f"Climatiseur portable Daiko {model}, {k} BTU, 4 en 1 : refroidit, chauffe, ventile et déshumidifie, sans installation fixe.",
        "shortAr": f"مكيف متنقل Daiko {model} بقوة {btu} BTU، 4 في 1: تبريد وتدفئة وتهوية وإزالة الرطوبة بدون تركيب ثابت.",
        "desc": [
            intro_fr,
            "### Quatre fonctions",
            "- Refroidissement pour les journées chaudes\n- Chauffage pour les soirées d'hiver\n- Ventilation seule, sans refroidir\n- Déshumidification quand l'air est lourd et humide",
            "### Pratique au quotidien",
            ("L'écran tactile, la télécommande et la minuterie programmable jusqu'à 24 heures permettent de régler l'appareil sans effort. Monté sur roulettes, il passe d'une pièce à l'autre selon les besoins." if btu == 12000 else "On le règle du bout des doigts sur l'écran tactile ou à distance avec la télécommande, et la minuterie 24 heures l'arrête toute seule après l'endormissement. Ses roulettes permettent de le suivre de pièce en pièce."),
            extra_fr,
            "### Bien l'utiliser",
            ("Un climatiseur portable rejette l'air chaud par une gaine qu'il faut faire sortir par une fenêtre entrouverte ou une ouverture prévue à cet effet. Fermez au mieux le reste de l'ouverture pour garder la fraîcheur, et videz ou raccordez l'évacuation de l'eau de condensation selon la notice." if btu == 12000 else "Pour qu'il rafraîchisse vraiment, la gaine d'air chaud doit sortir à l'extérieur, par exemple par une fenêtre entrebâillée avec un kit de calfeutrage. Pensez aussi à l'eau de condensation : selon la notice, elle se vide ou s'évacue par un tuyau."),
            "### Caractéristiques",
            "\n".join([f"- Marque et modèle : Daiko {model}", "- Type : climatiseur portable Smart 4 en 1", f"- Puissance : {k} BTU", "- Fonctions : froid, chaud, ventilation, déshumidification", "- Commandes : écran tactile, télécommande, minuterie 24 h", "- Couleur : noir", "- Garantie indiquée : 12 mois"]),
        ],
        "descAr": [
            intro_ar,
            "### أربع وظائف",
            "- التبريد في الأيام الحارة\n- التدفئة في أمسيات الشتاء\n- التهوية بدون تبريد\n- إزالة الرطوبة عندما يكون الهواء ثقيلاً",
            "### عملي يومياً",
            "شاشة لمس وجهاز تحكم عن بعد ومؤقت حتى 24 ساعة. بفضل العجلات، ينتقل من غرفة إلى أخرى حسب الحاجة.",
            extra_ar,
            "### الاستعمال الصحيح",
            "يطرد المكيف المتنقل الهواء الساخن عبر أنبوب يجب إخراجه من نافذة نصف مفتوحة، مع إغلاق باقي الفتحة قدر الإمكان، وتفريغ ماء التكاثف حسب الدليل.",
            "### الخصائص",
            "\n".join([f"- العلامة والموديل: Daiko {model}", "- النوع: مكيف متنقل سمارت 4 في 1", f"- القوة: {btu} BTU", "- الوظائف: تبريد، تدفئة، تهوية، إزالة الرطوبة", "- التحكم: شاشة لمس، جهاز تحكم، مؤقت 24 ساعة", "- اللون: أسود", "- الضمان المذكور: 12 شهراً"]),
        ],
        "metaTitle": f"Climatiseur portable Daiko {btu} BTU 4 en 1",
        "meta": f"Climatiseur portable Daiko {model} {k} BTU : froid, chaud, ventilation et déshumidification, écran tactile, minuterie 24 h, sur roulettes.",
        "titleAr": f"مكيف متنقل Daiko بقوة {btu} BTU 4 في 1",
        "metaAr": f"مكيف متنقل Daiko {model} بقوة {btu} BTU: تبريد وتدفئة وتهوية وإزالة الرطوبة، شاشة لمس ومؤقت 24 ساعة وعجلات للنقل.",
        "kw": f"climatiseur portable Daiko, climatiseur mobile {btu} BTU, climatiseur portable 4 en 1, climatiseur sans installation, Daiko {model}",
        "kwAr": f"مكيف متنقل, كليماتيزور متحرك, مكيف بدون تركيب, مكيف Daiko {btu}, مكيف 4 في 1",
        "faq": [
            ("Faut-il percer un mur ?", "Non, mais la gaine d'évacuation de l'air chaud doit sortir par une fenêtre ou une ouverture.", "هل يجب ثقب الحائط؟", "لا، لكن أنبوب الهواء الساخن يجب أن يخرج من نافذة أو فتحة."),
            ("Peut-il chauffer ?", "Oui, il fait aussi chauffage, en plus du froid, de la ventilation et de la déshumidification.", "هل يدفئ؟", "نعم، يدفئ أيضاً إضافة إلى التبريد والتهوية وإزالة الرطوبة."),
        ],
        "alts": [(f"Climatiseur portable Daiko {model} {k} BTU noir", f"مكيف متنقل Daiko {model} بقوة {btu} BTU أسود")],
    }


def fitco(slug, btu, ref, intro_fr, intro_ar):
    room_fr, room_ar = ROOM[btu]
    k = f"{btu:,}".replace(",", " ")
    vi = ({9000: 0, 12000: 1, 18000: 2, 24000: 0}[btu] + 2) % 3
    inv_fr, inv_ar = INVERTER_V[vi]
    ins_fr, ins_ar = INSTALL_V[(vi + 1) % 3]
    pl = PLACE_ALT[btu]
    return {
        "slug": slug,
        "verify": [f"Only the reference ({ref}), brand, inverter and white colour are recorded; capacity comes from the name. Heating mode, noise, refrigerant and energy class unknown: add the supplier sheet."],
        "nameAr": f"مكيف Fitco إنفرتر أبيض {btu} BTU",
        "short": f"Climatiseur Fitco inverter {k} BTU, blanc, référence {ref} : un split mural pour {room_fr.split(' (')[0]}.",
        "shortAr": f"مكيف Fitco إنفرتر بقوة {btu} BTU باللون الأبيض، مرجع {ref}: سبليت حائطي لـ {room_ar.split(' (')[0]}.",
        "desc": [
            intro_fr,
            "### L'intérêt de l'inverter",
            inv_fr,
            "### Quelle surface ?",
            f"À titre indicatif, {k} BTU conviennent à {room_fr}. {SIZING_NOTE_FR}",
            "### Bien le choisir",
            "Avant de commander, vérifiez l'emplacement de l'unité extérieure (balcon, façade, toit), la distance avec l'unité intérieure et la ligne électrique disponible. Demandez-nous la fiche technique complète si vous avez besoin du niveau sonore ou de la classe énergétique.",
            "### Caractéristiques",
            "\n".join([f"- Marque et référence : Fitco {ref}", "- Type : climatiseur split mural inverter", f"- Puissance : {k} BTU", "- Couleur : blanc", "- Garantie indiquée : 12 mois"]),
            pl[0],
            pl[1],
            "### Installation",
            ins_fr,
        ],
        "descAr": [
            intro_ar,
            "### فائدة الإنفرتر",
            inv_ar,
            "### أي مساحة؟",
            f"على سبيل الإرشاد، {btu} BTU تناسب {room_ar}. {SIZING_NOTE_AR}",
            "### الاختيار الصحيح",
            "قبل الطلب، تحققوا من مكان الوحدة الخارجية والمسافة مع الوحدة الداخلية والخط الكهربائي. اطلبوا منا الخصائص الكاملة إذا احتجتم إلى مستوى الضجيج أو فئة الطاقة.",
            "### الخصائص",
            "\n".join([f"- العلامة والمرجع: Fitco {ref}", "- النوع: مكيف سبليت حائطي إنفرتر", f"- القوة: {btu} BTU", "- اللون: أبيض", "- الضمان المذكور: 12 شهراً"]),
            pl[2],
            pl[3],
            "### التركيب",
            ins_ar,
        ],
        "metaTitle": f"Climatiseur Fitco inverter {btu} BTU {ref}",
        "meta": f"Climatiseur Fitco {ref} : split mural inverter de {k} BTU, blanc, pour {room_fr.split(' (')[0]}. Garantie indiquée 12 mois.",
        "titleAr": f"مكيف Fitco إنفرتر {btu} BTU أبيض",
        "metaAr": f"مكيف Fitco {ref}: سبليت حائطي إنفرتر بقوة {btu} BTU باللون الأبيض، لـ {room_ar.split(' (')[0]}. ضمان مذكور 12 شهراً.",
        "kw": f"climatiseur Fitco {btu} BTU, Fitco {ref}, climatiseur inverter {btu} BTU, climatiseur blanc inverter, climatiseur Fitco Maroc",
        "kwAr": f"مكيف Fitco, كليماتيزور فيتكو, مكيف {btu}, مكيف إنفرتر, كليما {btu}",
        "faq": [
            (f"Pour quelle surface choisir {k} BTU ?", f"À titre indicatif pour {room_fr}.", f"لأي مساحة {btu} BTU؟", f"على سبيل الإرشاد لـ {room_ar}."),
            ("Fait-il aussi chauffage ?", "Ce n'est pas indiqué sur la fiche actuelle : demandez-nous avant de commander si vous en avez besoin.", "هل يدفئ أيضاً؟", "غير مذكور في الخصائص الحالية: اسألونا قبل الطلب إذا كنتم تحتاجون ذلك."),
        ],
        "alts": [(f"Climatiseur Fitco inverter {k} BTU blanc", f"مكيف Fitco إنفرتر {btu} BTU أبيض")],
    }


def lg_jetcool(slug, btu, code, intro_fr, intro_ar, n_imgs):
    room_fr, room_ar = ROOM[btu]
    k = f"{btu:,}".replace(",", " ")
    vi = ({9000: 0, 12000: 1, 18000: 2, 24000: 0}[btu] + 1) % 3
    inv_fr, inv_ar = INVERTER_V[vi]
    ins_fr, ins_ar = INSTALL_V[(vi + 1) % 3]
    pl = PLACE_ALT[btu]
    alts = [(f"Climatiseur LG JETCOOL inverter {k} BTU {code}", f"مكيف LG JETCOOL إنفرتر {btu} BTU {code}"), (f"Unité intérieure LG JETCOOL {k} BTU vue de côté", f"الوحدة الداخلية لمكيف LG JETCOOL من الجانب")][:n_imgs]
    return {
        "slug": slug,
        "verify": [f"LG does not list {code} publicly; facts from the database only (JETCOOL inverter, Jet mode, integrated heating, {btu} BTU from the name)."],
        "nameAr": f"مكيف LG JETCOOL إنفرتر {btu} BTU",
        "short": f"Climatiseur LG JETCOOL inverter {k} BTU ({code}) : mode Jet pour un refroidissement rapide et fonction chauffage intégrée.",
        "shortAr": f"مكيف LG JETCOOL إنفرتر بقوة {btu} BTU ({code}): وضع Jet لتبريد سريع ووظيفة تدفئة مدمجة.",
        "desc": [
            intro_fr,
            "### Le mode Jet",
            "Le mode Jet pousse le climatiseur à sa puissance de refroidissement maximale pendant un moment, pour faire baisser rapidement la température d'une pièce surchauffée, au retour du travail par exemple. Il revient ensuite à un fonctionnement normal.",
            "### Inverter",
            inv_fr,
            "### Chauffage intégré",
            "En hiver, la fonction chauffage prend le relais : le même appareil sert toute l'année.",
            "### Quelle surface ?",
            f"À titre indicatif, {k} BTU conviennent à {room_fr}. {SIZING_NOTE_FR}",
            "### Caractéristiques",
            "\n".join([f"- Marque et référence : LG {code} (gamme JETCOOL)", "- Type : split mural inverter", f"- Puissance : {k} BTU", "- Fonctions : mode Jet, chauffage intégré", "- Garantie indiquée : 12 mois"]),
            pl[0],
            pl[1],
            "### Installation",
            ins_fr,
        ],
        "descAr": [
            intro_ar,
            "### وضع Jet",
            "يدفع وضع Jet المكيف إلى أقصى قوة تبريد لفترة قصيرة، لخفض حرارة غرفة ساخنة بسرعة، ثم يعود إلى التشغيل العادي.",
            "### إنفرتر",
            inv_ar,
            "### تدفئة مدمجة",
            "في الشتاء، تأخذ وظيفة التدفئة المكان: نفس الجهاز طوال السنة.",
            "### أي مساحة؟",
            f"على سبيل الإرشاد، {btu} BTU تناسب {room_ar}. {SIZING_NOTE_AR}",
            "### الخصائص",
            "\n".join([f"- العلامة والمرجع: LG {code} (سلسلة JETCOOL)", "- النوع: سبليت حائطي إنفرتر", f"- القوة: {btu} BTU", "- الوظائف: وضع Jet، تدفئة مدمجة", "- الضمان المذكور: 12 شهراً"]),
            pl[2],
            pl[3],
            "### التركيب",
            ins_ar,
        ],
        "metaTitle": f"Climatiseur LG JETCOOL inverter {btu} BTU {code}",
        "meta": f"Climatiseur LG JETCOOL {code} : inverter {k} BTU, mode Jet pour refroidir vite, chauffage intégré. Pour {room_fr.split(' (')[0]}.",
        "titleAr": f"مكيف LG JETCOOL إنفرتر {btu} BTU",
        "metaAr": f"مكيف LG JETCOOL {code}: إنفرتر بقوة {btu} BTU، وضع Jet للتبريد السريع وتدفئة مدمجة، لـ {room_ar.split(' (')[0]}.",
        "kw": f"climatiseur LG {btu} BTU, LG JETCOOL, LG {code}, climatiseur LG inverter Maroc, climatiseur chaud froid LG",
        "kwAr": f"مكيف LG, كليماتيزور LG, مكيف {btu}, LG JETCOOL, مكيف إنفرتر تبريد وتدفئة",
        "faq": [
            ("À quoi sert le mode Jet ?", "Il refroidit au maximum pendant un temps pour faire baisser rapidement la température de la pièce.", "ما فائدة وضع Jet؟", "يبرد بأقصى قوة لفترة لخفض حرارة الغرفة بسرعة."),
            ("Chauffe-t-il en hiver ?", "Oui, la fonction chauffage est intégrée.", "هل يدفئ في الشتاء؟", "نعم، وظيفة التدفئة مدمجة."),
        ],
        "alts": alts,
    }


ITEMS = [
    daiko_qinv("climatiseur-split-mural-smart-wifi-inverter-24000-btu", 24000, "ACW24QINV410XK", 24500, 2119, 1915, 46, 54, "1025 × 319 × 223", "12,3", "gris foncé", "A", "0 à 8 heures", [], [],
               "Le Daiko ACW24QINV410XK est le plus puissant des splits Smart Wi-Fi Inverter de la marque : 24 000 BTU pour climatiser un grand salon, un séjour ouvert sur la salle à manger ou un plateau de bureau.",
               "Daiko ACW24QINV410XK أقوى سبليت سمارت واي فاي إنفرتر من العلامة: 24000 BTU لتكييف صالون كبير أو فضاء مفتوح أو مكتب."),
    daiko_qinv("climatiseur-split-mural-smart-wifi-inverter-18000-btu", 18000, "ACW18QINV410XK", 18500, 1589, 1450, 44, 54, "908 × 295 × 220", "10", "gris foncé", "A", "marche/arrêt programmable sur 8 heures", ["- Affichage LED, prévention du flux d'air froid au démarrage"], ["- شاشة LED"],
               "Avec 18 000 BTU, le Daiko ACW18QINV410XK vise le salon familial : assez puissant pour une pièce de vie, tout en restant discret avec 44 dB pour l'unité intérieure.",
               "بقوة 18000 BTU، يستهدف Daiko ACW18QINV410XK الصالون العائلي: قوي بما يكفي لغرفة المعيشة مع بقاء الوحدة الداخلية هادئة بـ 44 ديسيبل."),
    daiko_qinv("climatiseur-split-mural-smart-wifi-inverter-12000-btu", 12000, "ACW12QINV410BK", 12500, 1063, 985, 42, 50, "805 × 270 × 197", "7,47", "noir", "A+", "24 heures", ["- Nettoyage et diagnostic automatiques, mode nuit, redémarrage automatique, affichage LED"], ["- تنظيف وتشخيص تلقائي، وضع الليل، إعادة التشغيل التلقائي، شاشة LED"],
               "Le Daiko ACW12QINV410BK se distingue par sa façade noire et sa classe énergétique A+ : un split de 12 000 BTU pour une grande chambre ou un petit salon, avec un mode nuit pensé pour le sommeil.",
               "Daiko ACW12QINV410BK يتميز بواجهته السوداء وفئة الطاقة A+: سبليت بقوة 12000 BTU لغرفة كبيرة أو صالون صغير، مع وضع الليل للنوم الهادئ."),
    daiko_qinv("climatiseur-split-mural-smart-wifi-inverter-9000-btu", 9000, "ACW09LIV410DK", 9500, 797, 750, 40, 50, "700 × 198 × 270", "6,5", "gris foncé", "A", "0 à 8 heures", [], [],
               "Le plus compact des splits Smart Wi-Fi Inverter Daiko : 9 000 BTU pour une chambre ou un bureau, avec seulement 40 dB pour l'unité intérieure, un niveau adapté à une pièce où l'on dort.",
               "أصغر سبليت سمارت واي فاي إنفرتر من Daiko: 9000 BTU لغرفة نوم أو مكتب، مع 40 ديسيبل فقط للوحدة الداخلية، وهو مستوى مناسب لغرفة النوم."),
    daiko_lvi("climatiseur-split-mural-smart-inverter-24000-btu-refroidissement-et-chauffage", 24000, "ACW24LVI410DK",
              "Le Daiko Smart Inverter de 24 000 BTU est fait pour les grands volumes : salon double, espace ouvert ou local professionnel, avec le confort d'un pilotage par smartphone.",
              "مكيف Daiko سمارت إنفرتر بقوة 24000 BTU مخصص للمساحات الكبيرة: صالون مزدوج أو فضاء مفتوح أو محل مهني، مع التحكم من الهاتف."),
    daiko_lvi("climatiseur-split-mural-smart-inverter-18000-btu-refroidissement-et-chauffage", 18000, "ACW18LVI410DK",
              "Ce split Daiko Smart Inverter de 18 000 BTU est taillé pour le salon : il rafraîchit la pièce de vie l'été et la chauffe l'hiver, réglable à distance depuis votre téléphone.",
              "هذا السبليت Daiko سمارت إنفرتر بقوة 18000 BTU مناسب للصالون: يبرد غرفة المعيشة صيفاً ويدفئها شتاءً، مع التحكم عن بعد من الهاتف."),
    daiko_lvi("climatiseur-split-mural-smart-inverter-12000-btu-refroidissement-et-chauffage", 12000, None,
              "Pour une grande chambre ou un petit salon, ce Daiko Smart Inverter de 12 000 BTU réunit froid, chaud et Wi-Fi dans un split mural.",
              "لغرفة كبيرة أو صالون صغير، يجمع مكيف Daiko سمارت إنفرتر بقوة 12000 BTU بين التبريد والتدفئة والواي فاي في سبليت حائطي.",
              ["The current description quotes model ACW09LVI410DK (a 9000 BTU code) for this 12000 BTU product: the model code is left out until the right one is confirmed."]),
    daiko_lvi("climatiseur-split-mural-smart-inverter-9000-btu-refroidissement-et-chauffage", 9000, "ACW09LVI410DK",
              "Le Daiko Smart Inverter de 9 000 BTU est le format chambre de la gamme : discret, réversible et pilotable depuis un smartphone pour retrouver une pièce à la bonne température au coucher.",
              "مكيف Daiko سمارت إنفرتر بقوة 9000 BTU هو حجم غرفة النوم في السلسلة: هادئ وعكسي ويُتحكم فيه من الهاتف.",
              ["Possible duplicates: 'split-mural-smart-inverter-9000-btu' is the same model (excluded from this batch), and 'climatiseur-split-mural-smart-wifi-inverter-9000-btu' quotes ACW09LIV410DK. Merge or deactivate duplicates with a 301 redirect."]),
    daiko_portable("climatiseur-portable-smart-noir-4-en-1-12000-btu", 12000, "PACW12R290BK",
                   "Le Daiko PACW12R290BK est un climatiseur portable de 12 000 BTU : il se pose au sol et se déplace sur roulettes, sans unité extérieure à fixer en façade. Une solution pour les locataires ou les logements où un split n'est pas possible.",
                   "Daiko PACW12R290BK مكيف متنقل بقوة 12000 BTU: يوضع على الأرض وينتقل بالعجلات، بدون وحدة خارجية. حل للمكترين أو للمساكن التي لا يمكن فيها تركيب سبليت.",
                   "Avec 12 000 BTU, c'est la version la plus puissante de la gamme portable, adaptée à une grande chambre ou à un petit salon.",
                   "بقوة 12000 BTU، هو الأقوى في السلسلة المتنقلة، مناسب لغرفة كبيرة أو صالون صغير."),
    daiko_portable("climatiseur-portable-smart-9000-btu-4-en-1-froid-chauffage", 9000, "PACW09R290BK",
                   "Le Daiko PACW09R290BK apporte la climatisation là où l'on ne peut pas installer de split : 9 000 BTU dans un appareil mobile, à déplacer de la chambre au bureau selon le moment de la journée.",
                   "Daiko PACW09R290BK يوفر التكييف حيث لا يمكن تركيب سبليت: 9000 BTU في جهاز متنقل بين غرفة النوم والمكتب.",
                   "Avec 9 000 BTU, il convient surtout à une chambre ou à un bureau de taille moyenne.",
                   "بقوة 9000 BTU، يناسب أساساً غرفة نوم أو مكتباً متوسط الحجم."),
    fitco("fitco-inverter-blanc-24000-btu", 24000, "FSW24T24PW",
          "Le climatiseur Fitco FSW24T24PW de 24 000 BTU s'adresse aux grandes pièces : salon double, espace ouvert ou commerce, avec la sobriété d'une façade blanche.",
          "مكيف Fitco FSW24T24PW بقوة 24000 BTU موجه للغرف الكبيرة: صالون مزدوج أو فضاء مفتوح أو محل، بواجهة بيضاء بسيطة."),
    fitco("fitco-inverter-blanc-18000-btu", 18000, "FSW18T24PW",
          "Avec 18 000 BTU, le Fitco FSW18T24PW est dimensionné pour le salon familial, la pièce où la chaleur de l'été se fait le plus sentir.",
          "بقوة 18000 BTU، Fitco FSW18T24PW مناسب للصالون العائلي، الغرفة التي تُحس فيها حرارة الصيف أكثر."),
    fitco("fitco-inverter-blanc", 9000, "FSW09T24PW",
          "Le Fitco FSW09T24PW est le petit modèle de la gamme : 9 000 BTU pour rafraîchir une chambre ou un bureau sans surdimensionner l'installation.",
          "Fitco FSW09T24PW هو الموديل الصغير في السلسلة: 9000 BTU لتبريد غرفة نوم أو مكتب بدون مبالغة في القوة."),
    lg_jetcool("inverter-18000-btu-jetcool", 18000, "TV18SDH0",
               "Le LG JETCOOL de 18 000 BTU associe la technologie inverter de LG et un mode Jet pour rafraîchir vite un salon, le moment où l'on rentre d'une journée chaude.",
               "مكيف LG JETCOOL بقوة 18000 BTU يجمع تقنية الإنفرتر من LG مع وضع Jet لتبريد الصالون بسرعة.", 2),
    lg_jetcool("inverter-12000-btu-jetcool", 12000, "TV12SDH0",
               "En 12 000 BTU, le LG JETCOOL convient aux grandes chambres et aux petits salons, avec un mode Jet pour retrouver vite de la fraîcheur.",
               "بقوة 12000 BTU، يناسب LG JETCOOL الغرف الكبيرة والصالونات الصغيرة، مع وضع Jet لاسترجاع البرودة بسرعة.", 2),
    lg_jetcool("inverter-9k-btu-jetcool", 9000, "TV09SDH0",
               "Le LG JETCOOL de 9 000 BTU est le format chambre de la gamme : un split inverter compact, avec un mode Jet pour rafraîchir la pièce avant de dormir.",
               "LG JETCOOL بقوة 9000 BTU هو حجم غرفة النوم في السلسلة: سبليت إنفرتر صغير مع وضع Jet لتبريد الغرفة قبل النوم.", 1),
]

entries = []
for it in ITEMS:
    src = SRC[it["slug"]]
    keys = [i["key"] for i in src["images"]]
    alts = it["alts"]
    if len(keys) > len(alts):
        alts = alts + [(alts[0][0] + " (vue secondaire)", alts[0][1] + " (صورة ثانية)")] * (len(keys) - len(alts))
    alts = alts[: len(keys)]
    entries.append({
        "kind": "product",
        "slug": it["slug"],
        "source": "batch-3-climatisation",
        "sources": [],
        "verify": it["verify"],
        "specsVerified": False,
        "changes": {
            "nameAr": it["nameAr"],
            "shortDescription": it["short"],
            "description": "\n\n".join(it["desc"]),
            "metaTitle": it["metaTitle"],
            "metaDescription": it["meta"],
            "seo": {
                "titleAr": it["titleAr"],
                "metaDescriptionAr": it["metaAr"],
                "shortDescriptionAr": it["shortAr"],
                "descriptionAr": "\n\n".join(it["descAr"]),
                "keywords": it["kw"],
                "keywordsAr": it["kwAr"],
            },
            "faq": [{"question": q, "answer": a, "questionAr": qa, "answerAr": aa} for q, a, qa, aa in it["faq"]],
            "imageAlts": [{"key": k, "alt": fr, "altAr": ar} for k, (fr, ar) in zip(keys, alts)],
        },
    })

out = pathlib.Path("seo/proposals/2026-11-29-products-batch-3-climatisation.json")
out.write_text(json.dumps(entries, ensure_ascii=False, indent=2))
print(f"wrote {out} ({len(entries)} products)")
