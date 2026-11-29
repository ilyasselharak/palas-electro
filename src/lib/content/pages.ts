/**
 * `title` is the H1 and breadcrumb; `metaTitle` (optional) is the <title>. Body text may use
 * {shippingFee} and {freeShippingThreshold}, filled from Paramètres → Boutique so amounts never go stale.
 */
export type StaticPage = { title: string; metaTitle?: string; description: string; sections: { heading?: string; body: string[] }[] };

/**
 * Editorial pages for Palas Electro.
 *
 * Every business commitment (delivery times, return window, refund delay, opening hours, warranty)
 * is a placeholder marked [À COMPLÉTER] until the owner confirms it: never publish promises the
 * business has not approved. Search the codebase for "À COMPLÉTER" / "يُستكمل" before launch.
 */
export const STATIC_PAGES: Record<string, StaticPage> = {
  "a-propos": {
    title: "À propos de Palas Electro",
    description: "Palas Electro, boutique marocaine d'électroménager et de high-tech : notre mission, nos engagements et notre service.",
    sections: [
      {
        body: [
          "Palas Electro est une enseigne marocaine spécialisée dans l'électroménager, l'électronique et l'équipement de la maison. Notre mission : proposer un large choix d'appareils de grandes marques aux familles marocaines, avec des prix clairs et un service proche de vous.",
        ],
      },
      {
        heading: "Nos engagements",
        body: [
          "Des produits neufs, avec la durée de garantie indiquée sur la fiche lorsqu'elle est connue.",
          "Des prix transparents, affichés TTC en dirhams.",
          "Des frais de livraison affichés avant la validation de votre commande.",
          "Un service client joignable par téléphone et WhatsApp, avant et après l'achat.",
        ],
      },
    ],
  },
  "livraison-retours": {
    title: "Livraison & retours",
    metaTitle: "Livraison au Maroc, paiement et retours",
    description: "Livraison au Maroc, modes de paiement, retours et garantie : les conditions de Palas Electro.",
    sections: [
      {
        heading: "Livraison",
        body: [
          "[À COMPLÉTER : villes desservies et délais de livraison confirmés par Palas Electro.]",
          "Les frais de livraison sont de {shippingFee}, et la livraison est offerte dès {freeShippingThreshold} d'achat. Le montant exact est affiché dans le panier avant la validation de votre commande.",
          "Après votre commande, un conseiller vous appelle pour confirmer l'adresse et le créneau de livraison.",
        ],
      },
      {
        heading: "Paiement",
        body: ["[À COMPLÉTER : modes de paiement acceptés (paiement à la livraison, virement, carte…).]"],
      },
      {
        heading: "Retours et échanges",
        body: [
          "[À COMPLÉTER : délai de retour, conditions (produit non utilisé, emballage d'origine…), frais de retour, échange ou remboursement et délai de remboursement.]",
          "Pour faire un retour, contactez notre service client par téléphone ou WhatsApp en indiquant votre numéro de commande.",
        ],
      },
      {
        heading: "Garantie",
        body: ["La durée de garantie est indiquée sur la fiche de chaque produit lorsqu'elle est connue. Si elle n'y figure pas, demandez-la à notre équipe avant de commander."],
      },
      {
        heading: "Service client",
        body: ["[À COMPLÉTER : jours et horaires du service client.] Notre équipe vous répond par téléphone et WhatsApp pour suivre une livraison, organiser un retour ou poser une question sur un produit."],
      },
    ],
  },

  contact: {
    title: "Contactez-nous",
    description: "Contactez le service client Palas Electro par téléphone, WhatsApp ou email.",
    sections: [
      {
        body: [
          "Notre équipe vous conseille et suit vos commandes. [À COMPLÉTER : jours et horaires d'ouverture.]",
          "Les coordonnées (téléphone, WhatsApp, email et adresse) sont indiquées ci-dessous et en bas de chaque page.",
        ],
      },
    ],
  },
  "conditions-generales": {
    title: "Conditions générales de vente",
    description: "Conditions générales de vente de la boutique en ligne Palas Electro.",
    sections: [
      { heading: "1. Objet", body: ["Les présentes conditions régissent les ventes conclues sur le site Palas Electro entre la société [À COMPLÉTER : raison sociale, RC, ICE, adresse] et toute personne effectuant un achat."] },
      { heading: "2. Prix", body: ["Les prix sont indiqués en dirhams marocains toutes taxes comprises. Les frais de livraison sont précisés avant la validation de la commande."] },
      { heading: "3. Commande", body: ["La commande est confirmée par téléphone par notre service client. Palas Electro se réserve le droit d'annuler toute commande en cas d'indisponibilité ou d'informations erronées."] },
      { heading: "4. Paiement", body: ["[À COMPLÉTER : modes de paiement acceptés.]"] },
      { heading: "5. Livraison et retours", body: ["Voir la page Livraison & retours."] },
      { heading: "6. Droit applicable", body: ["Les présentes conditions sont soumises au droit marocain, notamment la loi n° 31-08 édictant des mesures de protection du consommateur."] },
    ],
  },
  confidentialite: {
    title: "Politique de confidentialité",
    description: "Comment Palas Electro collecte et protège vos données personnelles.",
    sections: [
      {
        body: [
          "Les données collectées lors de votre commande (nom, téléphone, adresse, email) sont utilisées uniquement pour traiter et livrer votre commande et assurer le service après-vente.",
          "Conformément à la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, vous disposez d'un droit d'accès, de rectification et d'opposition. [À COMPLÉTER : n° de déclaration CNDP].",
          "Vos données ne sont jamais vendues à des tiers.",
        ],
      },
    ],
  },
};

/**
 * Arabic versions (faithful translations of the French pages above). Placeholders are kept as
 * "[يُستكمل]" and must be completed with the French ones. Legal pages should be reviewed by a lawyer.
 */
export const STATIC_PAGES_AR: Record<keyof typeof STATIC_PAGES, StaticPage> = {
  "a-propos": {
    title: "من نحن — بالاس إلكترو",
    description: "بالاس إلكترو، متجر مغربي للأجهزة المنزلية والإلكترونيات: مهمتنا والتزاماتنا وخدمتنا.",
    sections: [
      {
        body: [
          "بالاس إلكترو علامة مغربية متخصصة في الأجهزة المنزلية والإلكترونيات وتجهيز البيت. مهمتنا: أن نقدم للأسر المغربية تشكيلة واسعة من أجهزة الماركات الكبرى، بأسعار واضحة وخدمة قريبة منكم.",
        ],
      },
      {
        heading: "التزاماتنا",
        body: [
          "منتجات جديدة، مع ذكر مدة الضمان في صفحة المنتج عندما تكون معروفة.",
          "أسعار واضحة، معروضة بالدرهم وشاملة للضرائب.",
          "مصاريف التوصيل معروضة قبل تأكيد طلبكم.",
          "خدمة عملاء متاحة عبر الهاتف وواتساب، قبل الشراء وبعده.",
        ],
      },
    ],
  },
  "livraison-retours": {
    title: "التوصيل والإرجاع",
    metaTitle: "التوصيل في المغرب، الدفع والإرجاع",
    description: "التوصيل في المغرب، طرق الدفع، الإرجاع والضمان: شروط بالاس إلكترو.",
    sections: [
      {
        heading: "التوصيل",
        body: [
          "[يُستكمل: المدن المشمولة بالتوصيل ومدد التوصيل المؤكدة من طرف بالاس إلكترو.]",
          "مصاريف التوصيل {shippingFee}، والتوصيل مجاني ابتداءً من {freeShippingThreshold} من المشتريات. يظهر المبلغ الدقيق في السلة قبل تأكيد طلبكم.",
          "بعد طلبكم، يتصل بكم أحد مستشارينا لتأكيد العنوان وموعد التوصيل.",
        ],
      },
      {
        heading: "الدفع",
        body: ["[يُستكمل: طرق الدفع المقبولة (الدفع عند الاستلام، التحويل البنكي، البطاقة…).]"],
      },
      {
        heading: "الإرجاع والاستبدال",
        body: [
          "[يُستكمل: أجل الإرجاع، الشروط (منتج غير مستعمل، العلبة الأصلية…)، مصاريف الإرجاع، الاستبدال أو الاسترداد وأجله.]",
          "للقيام بالإرجاع، اتصلوا بخدمة العملاء عبر الهاتف أو واتساب مع ذكر رقم الطلب.",
        ],
      },
      {
        heading: "الضمان",
        body: ["تُذكر مدة الضمان في صفحة كل منتج عندما تكون معروفة. إذا لم تكن مذكورة، اسألوا فريقنا عنها قبل الطلب."],
      },
      {
        heading: "خدمة العملاء",
        body: ["[يُستكمل: أيام وساعات عمل خدمة العملاء.] يجيبكم فريقنا عبر الهاتف وواتساب لتتبع التوصيل أو ترتيب إرجاع أو الاستفسار عن منتج."],
      },
    ],
  },

  contact: {
    title: "اتصلوا بنا",
    description: "تواصلوا مع خدمة عملاء بالاس إلكترو عبر الهاتف أو واتساب أو البريد الإلكتروني.",
    sections: [
      {
        body: [
          "فريقنا يقدم لكم النصيحة ويتابع طلباتكم. [يُستكمل: أيام وساعات العمل.]",
          "معلومات الاتصال (الهاتف، واتساب، البريد الإلكتروني والعنوان) مذكورة أدناه وفي أسفل كل صفحة.",
        ],
      },
    ],
  },
  "conditions-generales": {
    title: "الشروط العامة للبيع",
    description: "الشروط العامة للبيع في متجر بالاس إلكترو الإلكتروني.",
    sections: [
      { heading: "1. الموضوع", body: ["تنظم هذه الشروط عمليات البيع المبرمة على موقع بالاس إلكترو بين شركة [يُستكمل: الاسم التجاري، رقم السجل التجاري، المعرف الموحد للمقاولة، العنوان] وكل شخص يقوم بعملية شراء."] },
      { heading: "2. الأسعار", body: ["الأسعار معروضة بالدرهم المغربي شاملة لجميع الضرائب. تُحدَّد مصاريف التوصيل قبل تأكيد الطلب."] },
      { heading: "3. الطلب", body: ["تؤكد خدمة العملاء الطلب عبر الهاتف. تحتفظ بالاس إلكترو بحق إلغاء أي طلب في حالة عدم توفر المنتج أو عدم صحة المعلومات."] },
      { heading: "4. الدفع", body: ["[يُستكمل: طرق الدفع المقبولة.]"] },
      { heading: "5. التوصيل والإرجاع", body: ["انظروا صفحة التوصيل والإرجاع."] },
      { heading: "6. القانون المطبق", body: ["تخضع هذه الشروط للقانون المغربي، ولا سيما القانون رقم 31.08 القاضي بتحديد تدابير لحماية المستهلك."] },
    ],
  },
  confidentialite: {
    title: "سياسة الخصوصية",
    description: "كيف تجمع بالاس إلكترو بياناتكم الشخصية وتحميها.",
    sections: [
      {
        body: [
          "تُستعمل البيانات المجمّعة أثناء طلبكم (الاسم، الهاتف، العنوان، البريد الإلكتروني) فقط لمعالجة طلبكم وتوصيله وضمان خدمة ما بعد البيع.",
          "طبقاً للقانون رقم 09.08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي، لكم حق الولوج والتصحيح والتعرض. [يُستكمل: رقم التصريح لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي].",
          "لا تُباع بياناتكم أبداً لأي طرف ثالث.",
        ],
      },
    ],
  },
};
