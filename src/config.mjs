// ============================================================
// إعدادات الموقع — كل معلومة ناقصة (null) ما بتنعرض بالموقع أبداً.
// لما تعطيني المعلومة، منحطها هون ومنعيد البناء وبتظهر لحالها.
// ============================================================

// رابط الموقع الأساسي. هلأ GitHub Pages، وبعد ربط الدومين غيّره بس (أو عبر متغير SITE_URL).
export const SITE_URL = (process.env.SITE_URL || 'https://merzona.ae').replace(/\/+$/, '');

// عنوان سيرفر الصور (الـ API العام للكتالوج)
export const API_BASE = process.env.API_BASE || 'https://merzona-server-production.up.railway.app';

export const company = {
  nameAr: 'ميرزونا',
  nameEn: 'Merzona',
  fullAr: 'ميرزونا للألمنيوم والزجاج',
  fullEn: 'Merzona for Aluminum & Glass Works',
  // البريد الرسمي للشركة
  email: 'info@merzona.ae',
  // ===== معلومات ناقصة (null = ما بتنعرض) =====
  foundingYear: 2023,     // سنة التأسيس
  sameAs: ['https://www.instagram.com/merzona.sy', 'https://www.instagram.com/merzona.ae', 'https://maps.google.com/?cid=9752689933972558979'],
};

export const branches = {
  sy: {
    key: 'sy',
    wa: '963939919670',
    tel: '+963939919670',
    phoneDisplay: '+963 939 919 670',
    country: 'SY',
    // معلومات ناقصة:
    district: null,
    streetAddress: { ar: 'عقربا', en: 'Aqraba' },
    addressFull: { ar: 'الجمهورية العربية السورية - ريف دمشق، عقربا (ورشة ميرزونا)', en: 'Syrian Arab Republic - Rif Dimashq, Aqraba (Merzona workshop)' },
    instagram: 'https://www.instagram.com/merzona.sy',
    // مكتب الزيارة (بموعد مسبق، نفس دوام الورشة)
    office: { ar: 'ساحة المواساة، دمشق: مكتب للزيارة بموعد مسبق، من السبت إلى الخميس من 10 صباحاً حتى 4 عصراً', en: 'Al Mawasat Square, Damascus: office open for visits by appointment, Saturday to Thursday, 10 am to 4 pm' },
    hours: ['Sa-Th 10:00-16:00'],
    hoursText: { ar: 'من السبت إلى الخميس، من الساعة 10 صباحاً حتى 4 عصراً (الجمعة عطلة)', en: 'Saturday to Thursday, 10:00 am to 4:00 pm (closed Friday)' },
    geo: null, // موقع عقربا الدقيق غير مؤكد بعد (الإحداثيات القديمة كانت للكسوة)
    // يرجع 'https://maps.google.com/?cid=13898892530922296975' بعد ما ينقل غوغل النقطة من الكسوة لعقربا
    gbpUrl: null,
    mapEmbedUrl: null,
    areasAr: ['كامل الأراضي السورية'],
    areasEn: ['All Syrian territory'],
  },
  ae: {
    key: 'ae',
    wa: '971508471158',
    tel: '+971508471158',
    phoneDisplay: '+971 50 847 1158',
    country: 'AE',
    district: null,
    streetAddress: { ar: 'SRTIP Block B', en: 'SRTIP Block B' },
    addressFull: { ar: 'الإمارات العربية المتحدة - الشارقة، SRTIP Block B', en: 'United Arab Emirates - Sharjah, SRTIP Block B' },
    instagram: 'https://www.instagram.com/merzona.ae',
    hours: ['Mo-Fr 09:00-17:00'],
    hoursText: { ar: 'من الإثنين إلى الجمعة، من الساعة 9 صباحاً حتى 5 مساءً (السبت والأحد عطلة)', en: 'Monday to Friday, 9:00 am to 5:00 pm (closed Saturday and Sunday)' },
    geo: { lat: 25.3218094, lng: 55.4887743 },
    gbpUrl: 'https://maps.google.com/?cid=9752689933972558979',
    mapEmbedUrl: null,
    areasAr: ['كامل الإمارات العربية المتحدة'],
    areasEn: ['All of the United Arab Emirates'],
  },
};
