import { ScenarioPrompt, TopicCategory } from '../types/concierge';

export const KAFFAH_EMBLEM_SRC = '/src/assets/images/kaffah_concierge_emblem_1795804027533.jpg';
export const KAFFAH_COURTYARD_SRC = '/src/assets/images/kaffah_courtyard_banner_1795804028584.jpg';

export const MASTODON_MAX_CHARS = 480;

export const TOPIC_CATEGORY_OPTIONS: Array<{
  value: TopicCategory;
  label: string;
  contextHint: string;
}> = [
  {
    value: 'umum',
    label: 'Umum',
    contextHint: 'Menyeimbangkan empat pilar Islamicity Kaffah.',
  },
  {
    value: 'muamalah',
    label: 'Muamalah',
    contextHint: 'Fokus keadilan akad, amanah, dan transparansi ekonomi.',
  },
  {
    value: 'ibadah',
    label: 'Ibadah',
    contextHint: 'Prinsip umum ibadah dengan rujukan ulama berwenang.',
  },
  {
    value: 'akhlak',
    label: 'Akhlak',
    contextHint: 'Fokus hikmah komunikasi, kelembutan, dan etika daring.',
  },
  {
    value: 'sosial',
    label: 'Sosial',
    contextHint: 'Fokus maslahat komunitas, inklusi, dan keberlanjutan.',
  },
];

export function getTopicCategoryLabel(category: TopicCategory): string {
  return TOPIC_CATEGORY_OPTIONS.find((opt) => opt.value === category)?.label ?? 'Umum';
}

export const SCENARIO_PROMPTS: ScenarioPrompt[] = [
  {
    id: 'muamalah-preorder',
    category: 'Muamalah',
    topicCategory: 'muamalah',
    title: 'Transparansi Pre-Order Komunitas',
    handle: '@nisa_umkm@fediverse.id',
    mode: 'single',
    prompt:
      'Bagaimana adab dan prinsip muamalah yang adil jika usaha kecil komunitas kami mengalami keterlambatan pengiriman barang pre-order?',
  },
  {
    id: 'fediverse-deescalation',
    category: 'Akhlak Daring',
    topicCategory: 'akhlak',
    title: 'Menjawab Komentar Bernada Keras',
    handle: '@farhan_k@mastodon.social',
    mode: 'single',
    prompt:
      'Ada anggota lain yang menanggapi utas saya dengan nada sinis dan memojokkan. Bagaimana cara membalas di Mastodon agar tetap berhikmah dan menenangkan suasana?',
  },
  {
    id: 'fiqh-zakat-referral',
    category: 'Fikih & Konsultasi',
    topicCategory: 'ibadah',
    title: 'Perhitungan Zakat Profesi & Saham',
    handle: '@ridwan_dev@komunitas.id',
    mode: 'single',
    prompt:
      'Apakah penghasilan freelance luar negeri dan portofolio saham syariah wajib digabung dalam satu nisab zakat profesi? Mohon kepastian hukumnya.',
  },
  {
    id: 'sustainability-thread',
    category: 'Maslahat Sosial',
    topicCategory: 'sosial',
    title: 'Utas Pengelolaan Limbah Acara',
    handle: '@panitia_masjid@fediverse.id',
    mode: 'thread',
    prompt:
      'Buatkan utas singkat 3 bagian untuk mengajak jemaah mengurangi sampah plastik sekali pakai saat kajian pekan depan tanpa terkesan menggurui.',
  },
];

export interface KaffahPillar {
  number: string;
  title: string;
  arabicConcept: string;
  summary: string;
  fediversePractice: string;
}

export const KAFFAH_PILLARS: KaffahPillar[] = [
  {
    number: '01',
    title: 'Akhlak & Hikmah Komunikasi',
    arabicConcept: 'Al-Hikmah wal Maw’izhah Hasanah',
    summary:
      'Mengutamakan kelembutan, empati, dan pilihan kata yang memuliakan lawan bicara di tengah perbedaan pandangan.',
    fediversePractice:
      'Menghindari nada menghakimi, menjaga privasi saat koreksi, dan meredakan ketegangan pada balasan publik.',
  },
  {
    number: '02',
    title: 'Keadilan & Transparansi Muamalah',
    arabicConcept: 'Al-‘Adl wal Amanah',
    summary:
      'Mendorong kejelasan akad, keterbukaan informasi harga atau risiko, serta pencegahan gharar dalam interaksi ekonomi warga.',
    fediversePractice:
      'Menjelaskan syarat transaksi secara ringkas dan mengarahkan sengketa niaga ke mediasi yang berwenang.',
  },
  {
    number: '03',
    title: 'Maslahat Sosial & Keberlanjutan',
    arabicConcept: 'Al-Maslahah al-‘Ammah',
    summary:
      'Menimbang dampak nyata bagi kemaslahatan bersama, kelestarian lingkungan, dan ketahanan ekosistem komunitas.',
    fediversePractice:
      'Mendorong solusi praktis, aksesibel, dan ramah bagi anggota baru maupun lintas latar belakang.',
  },
  {
    number: '04',
    title: 'Sikap Ilmiah yang Rendah Hati',
    arabicConcept: 'Tawadhu’ ‘Ilmi',
    summary:
      'Membedakan prinsip umum dari fatwa mengikat, mengakui keterbatasan data, dan merujuk kepada ulama atau pakar berwenang.',
    fediversePractice:
      'Menyertakan pertanyaan klarifikasi singkat bila konteks belum utuh dan tidak mengklaim otoritas fatwa.',
  },
];

export const CONCIERGE_STANDARDS = [
  {
    index: '01',
    rule: 'Ringkas & Siap Terbit (< 480 Karakter)',
    detail:
      'Setiap balasan disusun dalam poin pendek yang mudah dibaca di linimasa Mastodon tanpa tabel lebar atau blok kode panjang.',
  },
  {
    index: '02',
    rule: 'Bahasa Santun Sesuai Bahasa Pengguna',
    detail:
      'Menyesuaikan bahasa pengguna secara otomatis dengan tutur kata yang tenang, inklusif, dan bebas diksi provokatif.',
  },
  {
    index: '03',
    rule: 'Rujukan Ulama & Pakar untuk Fikih Kritikal',
    detail:
      'Pada isu fikih spesifik, sengketa, atau keputusan krusial, concierge memaparkan prinsip umum berimbang lalu menyarankan rujukan ahli.',
  },
  {
    index: '04',
    rule: 'Klarifikasi Aman Saat Konteks Terbatas',
    detail:
      'Bila pertanyaan masih samar, concierge mengajukan maksimal satu pertanyaan klarifikasi atau memberi langkah awal paling aman.',
  },
];

export interface AkhlakTip {
  id: string;
  pillarKey: 'akhlak' | 'muamalah' | 'maslahat' | 'ilmiah';
  topicLabel: string;
  quoteId: string;
  quoteEn: string;
  source: string;
}

export const AKHLAK_TIPS: AkhlakTip[] = [
  {
    id: 'good-speech-or-silence',
    pillarKey: 'akhlak',
    topicLabel: 'Menjaga Lisan & Tulisan',
    quoteId:
      'Barangsiapa beriman kepada Allah dan hari akhir, hendaklah ia berkata yang baik atau diam.',
    quoteEn:
      'Whoever believes in Allah and the Last Day should speak what is good or remain silent.',
    source: 'HR. Bukhari no. 6018 & Muslim no. 47',
  },
  {
    id: 'gentleness-adorns',
    pillarKey: 'akhlak',
    topicLabel: 'Kelembutan dalam Berdialog',
    quoteId:
      'Sesungguhnya kelembutan tidaklah berada pada sesuatu melainkan ia akan menghiasinya, dan tidaklah dicabut dari sesuatu melainkan akan memperburuknya.',
    quoteEn:
      'Gentleness is not placed in anything except that it adorns it, and it is not removed from anything except that it mars it.',
    source: 'HR. Muslim no. 2594',
  },
  {
    id: 'best-words',
    pillarKey: 'akhlak',
    topicLabel: 'Memilih Kata Terbaik',
    quoteId:
      'Katakanlah kepada hamba-hamba-Ku, hendaklah mereka mengucapkan perkataan yang lebih baik dan benar.',
    quoteEn:
      'Tell My servants to say that which is best and most upright.',
    source: 'QS. Al-Isra: 53',
  },
  {
    id: 'honest-muamalah',
    pillarKey: 'muamalah',
    topicLabel: 'Kejujuran & Kejelasan Akad',
    quoteId:
      'Jika kedua belah pihak jujur dan menjelaskan keadaan sebenarnya, maka diberkahi jual beli keduanya.',
    quoteEn:
      'If both parties are honest and disclose the true condition, their transaction will be blessed.',
    source: 'HR. Bukhari no. 2079 & Muslim no. 1532',
  },
  {
    id: 'ease-in-transactions',
    pillarKey: 'muamalah',
    topicLabel: 'Kelapangan dalam Muamalah',
    quoteId:
      'Allah merahmati seseorang yang bersikap mudah ketika menjual, ketika membeli, dan ketika menagih haknya.',
    quoteEn:
      'May Allah have mercy on one who is gracious when selling, buying, and seeking what is due.',
    source: 'HR. Bukhari no. 2076',
  },
  {
    id: 'benefit-others',
    pillarKey: 'maslahat',
    topicLabel: 'Kemaslahatan Bersama',
    quoteId:
      'Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.',
    quoteEn:
      'The best of people are those who bring the greatest benefit to others.',
    source: 'HR. Ahmad & Thabrani',
  },
  {
    id: 'compassion-community',
    pillarKey: 'maslahat',
    topicLabel: 'Kepedulian Komunitas',
    quoteId:
      'Perumpamaan kaum mukminin dalam saling mencintai, mengasihi, dan menyayangi bagaikan satu tubuh.',
    quoteEn:
      'The believers in their mutual affection, mercy, and compassion are like a single body.',
    source: 'HR. Bukhari no. 6011 & Muslim no. 2586',
  },
  {
    id: 'tabayyun-verification',
    pillarKey: 'ilmiah',
    topicLabel: 'Ketelitian & Tabayyun',
    quoteId:
      'Jika datang kepadamu seseorang membawa berita, telitilah kebenarannya agar tidak menimpakan mudarat karena ketidaktahuan.',
    quoteEn:
      'When someone brings you news, verify it carefully lest you harm people out of ignorance.',
    source: 'QS. Al-Hujurat: 6',
  },
  {
    id: 'humble-knowledge',
    pillarKey: 'ilmiah',
    topicLabel: 'Kerendahan Hati Ilmiah',
    quoteId:
      'Di atas setiap orang yang berpengetahuan itu ada lagi Yang Maha Mengetahui.',
    quoteEn:
      'Above every possessor of knowledge there is One more knowing.',
    source: 'QS. Yusuf: 76',
  },
];

export function getMatchingAkhlakTips(pillarsApplied: string[]): AkhlakTip[] {
  const joined = pillarsApplied.join(' ').toLowerCase();
  const preferredKeys: Array<AkhlakTip['pillarKey']> = [];

  if (joined.includes('muamalah') || joined.includes('keadilan')) {
    preferredKeys.push('muamalah');
  }
  if (joined.includes('ilmiah') || joined.includes('tawadhu')) {
    preferredKeys.push('ilmiah');
  }
  if (joined.includes('maslahat') || joined.includes('sosial')) {
    preferredKeys.push('maslahat');
  }
  if (joined.includes('akhlak') || joined.includes('hikmah') || preferredKeys.length === 0) {
    preferredKeys.push('akhlak');
  }

  const primary = AKHLAK_TIPS.filter((tip) => preferredKeys.includes(tip.pillarKey));
  const secondary = AKHLAK_TIPS.filter((tip) => !preferredKeys.includes(tip.pillarKey));
  return [...primary, ...secondary];
}

export function getInitialTipIndex(seedText: string, count: number): number {
  if (count <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return hash % count;
}
