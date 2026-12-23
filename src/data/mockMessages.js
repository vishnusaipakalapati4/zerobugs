export const SAMPLE_MESSAGES = [
  {
    id: 'sample-te',
    label: 'Telugu High Risk',
    languageTag: 'Telugu',
    channel: 'WhatsApp',
    text: 'మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.',
  },
  {
    id: 'sample-rom-te',
    label: 'Roman Telugu KYC+OTP',
    languageTag: 'Roman Telugu',
    channel: 'SMS',
    text: 'Mee bank account block avuthundi. KYC update cheyyandi. OTP share cheyyandi.',
  },
  {
    id: 'sample-mixed',
    label: 'Code-Mixed Gift',
    languageTag: 'Telugu-English Code-Mixed',
    channel: 'Telegram',
    text: 'Congratulations! మీకు free gift వచ్చింది. Claim cheyyadaniki link click cheyyandi.',
  },
  {
    id: 'sample-en-susp',
    label: 'English Prize Lure',
    languageTag: 'English',
    channel: 'SMS',
    text: 'Congratulations! You won a free gift. Claim now.',
  },
  {
    id: 'sample-en-safe',
    label: 'English (Low Risk)',
    languageTag: 'English',
    channel: 'SMS',
    text: 'Tomorrow college starts at 9 AM.',
  },
  {
    id: 'sample-te-safe',
    label: 'Telugu (Low Risk)',
    languageTag: 'Telugu',
    channel: 'SMS',
    text: 'నమస్కారం, మీ ఈ నెల విద్యుత్ బిల్లు ₹1,240 విజయవంతంగా చెల్లించబడింది. ధన్యవాదాలు.',
  },
];

export const INITIAL_DEMO_HISTORY = [
  {
    id: 'hist-201',
    message: 'మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.',
    detectedLanguage: 'Telugu',
    classification: 'SCAM',
    riskScore: 90,
    category: 'Lottery & Gift Scams',
    timestamp: '2026-12-23T09:45:00.000Z',
    indicators: [
      { label: 'Unexpected lottery, cash reward, or free-gift prize claim', severity: 'medium', category: 'Lottery / Prize Claim' },
      { label: 'High-pressure urgency or immediate click/claim instruction', severity: 'medium', category: 'Urgency / Action Pressure' },
    ],
    matchedSpans: [
      { text: '₹50,000 బహుమతి', category: 'Lottery / Prize Claim', severity: 'medium' },
      { text: 'వెంటనే', category: 'Urgency / Action Pressure', severity: 'medium' },
      { text: 'లింక్ క్లిక్ చేయండి', category: 'Urgency / Action Pressure', severity: 'medium' },
    ],
    explanation:
      'Flagged as High Risk because combined reward lure, urgency, and link-click directives were detected in Telugu text.',
    recommendation:
      'Do not click links or share OTPs/PINs. Verify prize announcements only on official organization websites.',
    isSimulated: true,
  },
  {
    id: 'hist-202',
    message: 'Mee bank account block avuthundi. KYC update cheyyandi. OTP share cheyyandi.',
    detectedLanguage: 'Roman Telugu',
    classification: 'SCAM',
    riskScore: 98,
    category: 'OTP & Credential Fraud',
    timestamp: '2026-12-23T08:15:00.000Z',
    indicators: [
      { label: 'Requests one-time password (OTP) or verification code', severity: 'high', category: 'OTP Request' },
      { label: 'Threatens bank account, SIM, or service suspension/blocking', severity: 'high', category: 'Account Blocking Threat' },
      { label: 'Unsolicited KYC, PAN, or Aadhaar update prompt', severity: 'high', category: 'KYC Update Lure' },
    ],
    matchedSpans: [
      { text: 'bank account block avuthundi', category: 'Account Blocking Threat', severity: 'high' },
      { text: 'KYC update cheyyandi', category: 'KYC Update Lure', severity: 'high' },
      { text: 'OTP share cheyyandi', category: 'OTP Request', severity: 'high' },
    ],
    explanation:
      'Flagged as High Risk because multiple combined indicators (account-blocking threat, unsolicited KYC update, and OTP sharing request) appear in Roman Telugu.',
    recommendation:
      'Never share OTPs or update KYC through SMS/WhatsApp prompts. Contact your bank through its official app.',
    isSimulated: true,
  },
  {
    id: 'hist-203',
    message: 'Congratulations! You won a free gift. Claim now.',
    detectedLanguage: 'English',
    classification: 'SUSPICIOUS',
    riskScore: 58,
    category: 'Lottery & Gift Scams',
    timestamp: '2026-12-22T18:30:00.000Z',
    indicators: [
      { label: 'Unexpected lottery, cash reward, or free-gift prize claim', severity: 'medium', category: 'Lottery / Prize Claim' },
      { label: 'High-pressure urgency or immediate click/claim instruction', severity: 'medium', category: 'Urgency / Action Pressure' },
    ],
    matchedSpans: [
      { text: 'Congratulations', category: 'Lottery / Prize Claim', severity: 'medium' },
      { text: 'free gift', category: 'Lottery / Prize Claim', severity: 'medium' },
      { text: 'Claim now', category: 'Urgency / Action Pressure', severity: 'medium' },
    ],
    explanation:
      'Flagged as Medium Risk / Suspicious due to an unsolicited prize lure paired with an immediate claim prompt.',
    recommendation:
      'Do not reply or pay processing fees to claim unexpected prizes.',
    isSimulated: true,
  },
  {
    id: 'hist-204',
    message: 'Congratulations! మీకు free gift వచ్చింది. Claim cheyyadaniki link click cheyyandi.',
    detectedLanguage: 'Telugu-English Code-Mixed',
    classification: 'SCAM',
    riskScore: 62,
    category: 'Lottery & Gift Scams',
    timestamp: '2026-12-22T14:20:00.000Z',
    indicators: [
      { label: 'Unexpected lottery, cash reward, or free-gift prize claim', severity: 'medium', category: 'Lottery / Prize Claim' },
      { label: 'High-pressure urgency or immediate click/claim instruction', severity: 'medium', category: 'Urgency / Action Pressure' },
    ],
    matchedSpans: [
      { text: 'free gift వచ్చింది', category: 'Lottery / Prize Claim', severity: 'medium' },
      { text: 'Claim cheyyadaniki', category: 'Urgency / Action Pressure', severity: 'medium' },
      { text: 'link click cheyyandi', category: 'Urgency / Action Pressure', severity: 'medium' },
    ],
    explanation:
      'Blends English, Telugu script, and Roman Telugu to advertise an unsolicited free gift and push the recipient to click a claim link.',
    recommendation:
      'Ignore unexpected gift claims sent over personal messaging channels.',
    isSimulated: true,
  },
  {
    id: 'hist-205',
    message: 'Good morning! Have a nice day.',
    detectedLanguage: 'English',
    classification: 'SAFE',
    riskScore: 4,
    category: 'General Message',
    timestamp: '2026-12-21T11:10:00.000Z',
    indicators: [
      { label: 'Everyday greeting or polite conversational phrasing', severity: 'safe', category: 'Benign Context' },
    ],
    matchedSpans: [
      { text: 'Good morning', category: 'Benign Context', severity: 'safe' },
      { text: 'Have a nice day', category: 'Benign Context', severity: 'safe' },
    ],
    explanation:
      'Classified as Low Risk in English text. Clear benign conversational greeting with zero risk signals.',
    recommendation:
      'Appears routine based on heuristic checks.',
    isSimulated: true,
  },
  {
    id: 'hist-206',
    message: 'Tomorrow college starts at 9 AM.',
    detectedLanguage: 'English',
    classification: 'SAFE',
    riskScore: 4,
    category: 'General Message',
    timestamp: '2026-12-20T16:05:00.000Z',
    indicators: [
      { label: 'Routine schedule or informational announcement without action demands', severity: 'safe', category: 'Benign Context' },
    ],
    matchedSpans: [
      { text: 'Tomorrow college starts at 9 AM', category: 'Benign Context', severity: 'safe' },
    ],
    explanation:
      'Classified as Low Risk. Clear everyday schedule message without links, urgency threats, or credential prompts.',
    recommendation:
      'Appears routine based on heuristic checks.',
    isSimulated: true,
  },
];
