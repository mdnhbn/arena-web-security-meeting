export const DEFAULT_COPY = Object.freeze({
  brand: 'Arena Web Security Student Private Meeting',
  page_subtitle: 'শিক্ষার্থীদের আলোচনা সভা',
  eyebrow: 'Cyber Security · Ethical Hacking',
  greeting: 'আসসালামু আলাইকুম সবাইকে।',
  introduction: 'আমাদের যারা Cyber Security ও Ethical Hacking নিয়ে শিখছি এবং কাজ করছি, তাদের পারস্পরিক জ্ঞান, অভিজ্ঞতা ও দক্ষতা বিনিময়ের লক্ষ্যে আলোচনা সভার আয়োজন করা হয়েছে।',
  date_label: '📅 তারিখ:',
  time_label: '🕤 শুরুর সময়:',
  event_label: 'আলোচনা সভার সময়',
  invitation: 'মিটিংয়ে সবাইকে আন্তরিকভাবে অংশগ্রহণের আমন্ত্রণ জানানো হচ্ছে। তবে মিটিংয়ে উপস্থিতি সম্পূর্ণ ঐচ্ছিক। ব্যক্তিগত বা অন্য কোনো কারণে কেউ অংশগ্রহণ করতে না পারলেও কোনো সমস্যা নেই।',
  discussion: 'এই আলোচনায় আমরা নিজেদের শেখার অভিজ্ঞতা, অর্জিত দক্ষতা, কাজের অগ্রগতি এবং Cyber Security ও Ethical Hacking-সংক্রান্ত বিভিন্ন গুরুত্বপূর্ণ বিষয় নিয়ে মতবিনিময় করব।',
  closing_note: 'আশা করছি, যারা সময় ও সুযোগ পাবেন, তারা স্বতঃস্ফূর্তভাবে অংশগ্রহণ করবেন এবং নিজেদের মূল্যবান অভিজ্ঞতা ও মতামত সবার সঙ্গে শেয়ার করবেন।',
  closing: 'সবার জন্য শুভকামনা।\nধন্যবাদ।',
  signup_notice: 'অংশগ্রহণের ইচ্ছা থাকলে ফর্মটি পূরণ করুন। Submit করার পর discussion-এর join link দেখানো হবে। উপস্থিতি ঐচ্ছিক।',
  registration_heading: 'Join link পেতে register করুন',
  form_description: 'নাম, Gmail, phone number, country ও আগ্রহের বিষয় private registration database-এ সংরক্ষিত হবে। একই Gmail বা phone দিয়ে একবারই registration করা যাবে।',
  name_label: 'আপনার নাম',
  email_label: 'Gmail address',
  phone_label: 'Phone number (country code সহ)',
  country_label: 'আপনি কোন দেশ থেকে join করবেন?',
  country_placeholder: 'দেশ বেছে নিন',
  interest_placeholder: 'আগ্রহের বিষয় বেছে নিন',
  interest_label: 'Cyber Security ও Ethical Hacking-এ আপনার আগ্রহ',
  interest_options: 'Web Security\nEthical Hacking / Penetration Testing\nBug Bounty\nNetwork Security\nBlue Team / SOC\nDigital Forensics\nশেখার অভিজ্ঞতা ও সাধারণ আলোচনা\nঅন্যান্য',
  consent_text: 'আমি সম্মতি দিচ্ছি যে registration পরিচালনার জন্য আমার নাম, Gmail, phone number, country ও আগ্রহের বিষয় private database-এ সংরক্ষণ করা হবে।',
  submit_label: 'Register and get join link',
  success_title: '✓ Registration সম্পন্ন হয়েছে',
  success_note: 'আপনার পূরণ করা তথ্য উপরে রাখা হয়েছে। আবার জমা না দিয়ে নিচের link থেকে আলোচনা সভায় যোগ দিন।',
  join_prompt: 'আলোচনা সভায় যোগ দিতে:',
  join_button: 'Join discussion ↗',
  another_registration: 'অন্য কারও registration করুন',
  privacy_note: 'আপনার registration তথ্য private database-এ সংরক্ষিত থাকবে।',
  footer: 'Arena Web Security Student Private Meeting',
});

const MAX_LENGTH = 3000;

export function normalizeCopy(value) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return Object.fromEntries(Object.entries(DEFAULT_COPY).map(([key, fallback]) => {
    const candidate = input[key];
    return [key, typeof candidate === 'string' ? candidate.trim().slice(0, MAX_LENGTH) : fallback];
  }));
}

