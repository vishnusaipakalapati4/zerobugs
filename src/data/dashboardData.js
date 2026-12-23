// Illustrative prototype analytics data for Dashboard & Threat Intelligence.
// All figures represent simulated demonstration metrics, not live telemetry.

export const ACTIVITY_SERIES = {
  '7d': [
    { date: 'Dec 17', total: 142, safe: 78, suspicious: 31, scam: 33 },
    { date: 'Dec 18', total: 168, safe: 89, suspicious: 37, scam: 42 },
    { date: 'Dec 19', total: 155, safe: 82, suspicious: 35, scam: 38 },
    { date: 'Dec 20', total: 204, safe: 101, suspicious: 44, scam: 59 },
    { date: 'Dec 21', total: 189, safe: 98, suspicious: 41, scam: 50 },
    { date: 'Dec 22', total: 236, safe: 112, suspicious: 53, scam: 71 },
    { date: 'Dec 23', total: 218, safe: 108, suspicious: 46, scam: 64 },
  ],
  '14d': [
    { date: 'Dec 10', total: 118, safe: 64, suspicious: 26, scam: 28 },
    { date: 'Dec 11', total: 130, safe: 72, suspicious: 29, scam: 29 },
    { date: 'Dec 12', total: 124, safe: 69, suspicious: 25, scam: 30 },
    { date: 'Dec 13', total: 149, safe: 79, suspicious: 34, scam: 36 },
    { date: 'Dec 14', total: 161, safe: 85, suspicious: 36, scam: 40 },
    { date: 'Dec 15', total: 139, safe: 76, suspicious: 28, scam: 35 },
    { date: 'Dec 16', total: 152, safe: 81, suspicious: 32, scam: 39 },
    { date: 'Dec 17', total: 142, safe: 78, suspicious: 31, scam: 33 },
    { date: 'Dec 18', total: 168, safe: 89, suspicious: 37, scam: 42 },
    { date: 'Dec 19', total: 155, safe: 82, suspicious: 35, scam: 38 },
    { date: 'Dec 20', total: 204, safe: 101, suspicious: 44, scam: 59 },
    { date: 'Dec 21', total: 189, safe: 98, suspicious: 41, scam: 50 },
    { date: 'Dec 22', total: 236, safe: 112, suspicious: 53, scam: 71 },
    { date: 'Dec 23', total: 218, safe: 108, suspicious: 46, scam: 64 },
  ],
};

export const DEMO_BASELINE_STATS = {
  total: 1312,
  safe: 668,
  suspicious: 287,
  scam: 357,
};

export const THREAT_CATEGORIES = [
  {
    id: 'banking-fraud',
    name: 'Banking Fraud',
    count: 118,
    share: 33,
    trend: '+14%',
    severity: 'high',
    description: 'Fake KYC expiry alerts and account-freeze threats impersonating major banks.',
    samplePhrase: 'Mee bank account block avuthundi',
  },
  {
    id: 'otp-fraud',
    name: 'OTP Fraud',
    count: 74,
    share: 21,
    trend: '+9%',
    severity: 'high',
    description: 'Social engineering prompts convincing victims to read back verification OTPs.',
    samplePhrase: 'వెంటనే OTP చెప్పండి',
  },
  {
    id: 'phishing-links',
    name: 'Phishing Links',
    count: 61,
    share: 17,
    trend: '+18%',
    severity: 'high',
    description: 'Shortened or lookalike URLs mimicking utility, courier, or banking portals.',
    samplePhrase: 'Claim cheyyadaniki link click cheyyandi',
  },
  {
    id: 'fake-payments',
    name: 'Fake Payment Messages',
    count: 46,
    share: 13,
    trend: '+11%',
    severity: 'high',
    description: 'Spoofed UPI cashback notifications tricking users into entering their UPI PIN.',
    samplePhrase: 'Cashback కోసం UPI PIN ఎంటర్ చేయండి',
  },
  {
    id: 'lottery-scams',
    name: 'Lottery Scams',
    count: 34,
    share: 9,
    trend: '+4%',
    severity: 'medium',
    description: 'Unsolicited prize and gift claims demanding processing fees or link clicks.',
    samplePhrase: 'మీకు ₹50,000 బహుమతి వచ్చింది',
  },
  {
    id: 'fake-jobs',
    name: 'Fake Job Offers',
    count: 24,
    share: 7,
    trend: '+22%',
    severity: 'medium',
    description: 'High-payout part-time task scams distributed via WhatsApp and Telegram.',
    samplePhrase: 'Daily ₹3,000 earn cheyyachu',
  },
];

export const LANGUAGE_DISTRIBUTION = [
  { language: 'Telugu-English Code-Mixed', count: 498, percentage: 38, color: '#6366F1' },
  { language: 'Roman Telugu', count: 380, percentage: 29, color: '#22D3EE' },
  { language: 'Telugu Script', count: 276, percentage: 21, color: '#F59E0B' },
  { language: 'English', count: 158, percentage: 12, color: '#22C55E' },
];

export const FREQUENT_KEYWORDS = [
  { phrase: 'వెంటనే క్లిక్ చేయండి', script: 'Telugu', category: 'Urgency + Link', hits: 194, riskWeight: 'High' },
  { phrase: 'account block avuthundi', script: 'Roman Telugu', category: 'Banking Fear', hits: 176, riskWeight: 'High' },
  { phrase: 'KYC update cheyyandi', script: 'Roman Telugu', category: 'KYC Phishing', hits: 162, riskWeight: 'High' },
  { phrase: 'OTP చెప్పండి', script: 'Telugu + EN', category: 'OTP Theft', hits: 149, riskWeight: 'High' },
  { phrase: 'బహుమతి గెలుచుకున్నారు', script: 'Telugu', category: 'Lottery Bait', hits: 128, riskWeight: 'High' },
  { phrase: 'link click cheyyandi', script: 'Roman Telugu', category: 'Phishing CTA', hits: 121, riskWeight: 'High' },
  { phrase: 'free gift వచ్చింది', script: 'Code-Mixed', category: 'Reward Lure', hits: 109, riskWeight: 'Medium' },
  { phrase: 'daily earn cheyyachu', script: 'Roman Telugu', category: 'Job Scam', hits: 87, riskWeight: 'Medium' },
];

export const SUSPICIOUS_URL_PATTERNS = [
  {
    pattern: '*-kyc-update.xyz / .top',
    examples: 'sbi-kyc-update.xyz, hdfc-verify.top',
    target: 'Banking & Wallet Users',
    riskLevel: 'Critical',
    occurrences: 84,
  },
  {
    pattern: 'bit.ly / tinyurl / rb.gy shorteners',
    examples: 'bit.ly/claim-50k-gift',
    target: 'WhatsApp / SMS Broadcasts',
    riskLevel: 'High',
    occurrences: 112,
  },
  {
    pattern: 'upi-cashback-* / reward-claim-*',
    examples: 'upi-cashback-claim.click',
    target: 'UPI & Payment Apps',
    riskLevel: 'Critical',
    occurrences: 63,
  },
  {
    pattern: 't.me/+... / wa.me/ invite redirects',
    examples: 't.me/daily_task_earn_vip',
    target: 'Part-Time Job Seekers',
    riskLevel: 'Elevated',
    occurrences: 49,
  },
];
