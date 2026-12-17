// Mushaf (Madinah 604-page) data + helpers.
// Page images: Quran.com CDN Hafs Madani set (verified live 2026-12-17:
// pages 1, 2, 300, 604 fetched OK), jsDelivr Madani mirror as fallback.
export const TOTAL_PAGES = 604;
export const pageImageUrls = p => [
  `https://android.quran.com/data/width_1260/page${String(p).padStart(3, '0')}.png`,
  `https://cdn.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/light/p${p}.png`,
];
export const clampPage = p => Math.min(TOTAL_PAGES, Math.max(1, Math.round(+p) || 1));

// Standard Madinah mushaf juz start pages (fallback before meta loads).
export const JUZ_START_PAGES = [1,22,42,62,82,102,122,142,162,182,202,222,242,262,282,
  302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
export const juzOfPage = p => {
  let j = 1;
  JUZ_START_PAGES.forEach((s, i) => { if (p >= s) j = i + 1; });
  return j;
};

export const SURAH_NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

export const normalizeAr = s => (s || '')
  .replace(/[ً-ٰٟ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه')
  .replace(/ى/g, 'ي').replace(/^ال/, '').trim();

// Build surah/juz/hizb index from api.alquran.cloud/v1/meta payload (data field).
export function buildIndex(meta) {
  const pages = meta?.pages?.references || [];
  const pageOf = (surah, ayah) => {
    let p = 1;
    pages.forEach((r, i) => {
      if (r.surah < surah || (r.surah === surah && r.ayah <= ayah)) p = i + 1;
    });
    return p;
  };
  const surahs = (meta?.surahs?.references || []).map(s => ({
    number: s.number, name: SURAH_NAMES[s.number - 1] || s.name,
    ayahs: s.numberOfAyahs, revelation: s.revelationType === 'Meccan' ? 'مكية' : 'مدنية',
    page: pageOf(s.number, 1),
  }));
  const juzs = (meta?.juzs?.references || []).map((r, i) => ({
    number: i + 1, page: pageOf(r.surah, r.ayah),
    surah: SURAH_NAMES[r.surah - 1], ayah: r.ayah,
  }));
  const quarters = (meta?.hizbQuarters?.references || []).map(r => pageOf(r.surah, r.ayah));
  const pageInfo = p => {
    const juz = juzs.length
      ? juzs.filter(j => j.page <= p).length || 1
      : juzOfPage(p);
    const quarter = quarters.length ? (quarters.filter(q => q <= p).length || 1) : null;
    const hizb = quarter ? Math.ceil(quarter / 4) : null;
    const onPage = surahs.filter(s => s.page === p).map(s => s.name);
    const current = [...surahs].reverse().find(s => s.page <= p);
    return { juz, hizb, surahs: onPage.length ? onPage : (current ? [current.name] : []) };
  };
  return { surahs, juzs, pageInfo };
}
