export interface FunnyQuest {
  cmd: string;
  badgeTitle: string;
  badgeCode: string;
  subtitle: string;
  rewardNote: string;
  outputLines: Array<{ text: string; tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'white' | 'muted' }>;
}

export const FUNNY_QUESTS: FunnyQuest[] = [
  {
    cmd: 'coffee',
    badgeTitle: 'Caffeine Rootkit',
    badgeCode: 'LVL-01 · ESPRESSO',
    subtitle: 'Survived 403 testing without decaf',
    rewardNote: 'Unlocked infinite virtual espresso refills on localhost.',
    outputLines: [
      { text: '[!] BUFFER_OVERFLOW in /dev/stomach/caffeine (CVSS 9.8 Delicious)', tone: 'amber' },
      { text: '[+] Injecting 2x Double-Shot Filter Coffee into SOC Analyst...', tone: 'emerald' },
      { text: '[OK] Alert fatigue temporarily patched until 04:00 AM.', tone: 'cyan' },
      { text: '>>> REWARD UNLOCKED: "Caffeine Rootkit" Badge!', tone: 'emerald' }
    ]
  },
  {
    cmd: 'hackerman',
    badgeTitle: 'F12 Inspector General',
    badgeCode: 'LVL-02 · DEVTOOLS',
    subtitle: 'Master of inspecting HTML & feeling elite',
    rewardNote: 'Granted honorary neon sunglasses & mechanical keyboard click multiplier.',
    outputLines: [
      { text: '[*] Opening Browser DevTools (F12)... Matrix sunglasses EQUIPPED.', tone: 'cyan' },
      { text: '[*] Changing button text in DOM from "Pay $999" to "Free Samosa"...', tone: 'white' },
      { text: '[BLOCKED] Server-side validation laughed and recomputed total from DB.', tone: 'rose' },
      { text: '>>> REWARD UNLOCKED: "F12 Inspector General" Badge!', tone: 'emerald' }
    ]
  },
  {
    cmd: 'ece',
    badgeTitle: 'Solder & Packets Alchemist',
    badgeCode: 'LVL-03 · ECE 21-25',
    subtitle: 'Traded breadboards for Burp Suite Repeater',
    rewardNote: 'Certified capable of blaming both loose jumper wires AND DNS caching.',
    outputLines: [
      { text: '[BOOT] B.Tech ECE (2021–2025) Hardware-to-Packets Bridge Online', tone: 'cyan' },
      { text: '[+] Oscilloscope swapped for Wireshark · Multimeter swapped for Nmap', tone: 'emerald' },
      { text: '[NOTE] Still checks if a bug is a syntax error or a flipped logic gate.', tone: 'amber' },
      { text: '>>> REWARD UNLOCKED: "Solder & Packets Alchemist" Badge!', tone: 'emerald' }
    ]
  },
  {
    cmd: 'employee',
    badgeTitle: 'Rednek Staging Breaker',
    badgeCode: 'LVL-04 · REDNEK.IN',
    subtitle: 'Authorized Rednek employee since Mar 2, 2026',
    rewardNote: 'Awarded Golden "Works on My Machine (And Staging)" Employee Lanyard.',
    outputLines: [
      { text: '[AUTH] Verifying Rednek Employee Badge -> Annem Dinesh Kumar Reddy', tone: 'cyan' },
      { text: '[ORG] Employer: Rednek (https://rednek.in/) · Active Since: March 2, 2026', tone: 'emerald' },
      { text: '[STATUS] Legally breaking staging APIs before hackers find them!', tone: 'white' },
      { text: '>>> REWARD UNLOCKED: "Rednek Staging Breaker" Badge!', tone: 'emerald' }
    ]
  },
  {
    cmd: 'pizza',
    badgeTitle: 'Port 443 Snack Hunter',
    badgeCode: 'LVL-05 · SNACKSCAN',
    subtitle: 'Discovered open Chai & Samosa ports',
    rewardNote: 'Unlocked encrypted Masala Chai & Crispy Samosa delivery route.',
    outputLines: [
      { text: 'Starting SnackMap 7.94 against kitchen-router.local...', tone: 'muted' },
      { text: 'PORT     STATE   SERVICE', tone: 'white' },
      { text: '80/tcp   open    hot-masala-chai (HTTP/2 Keep-Alive)', tone: 'emerald' },
      { text: '443/tcp  open    crispy-samosa-over-tls (Encrypted Crunch)', tone: 'cyan' },
      { text: '>>> REWARD UNLOCKED: "Port 443 Snack Hunter" Badge!', tone: 'emerald' }
    ]
  }
];

export const BONUS_FUNNY_COMMANDS: Record<
  string,
  Array<{ text: string; tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'white' | 'muted' }>
> = {
  bug: [
    { text: '[TRIAGE] Ticket #404: Checked suspicious endpoint behavior...', tone: 'cyan' },
    { text: '[VERDICT] Developers claim: "Not a bug, it is an undocumented CVSS 10.0 feature!"', tone: 'amber' },
    { text: '[FIX] Patched anyway with strict server-side validation.', tone: 'emerald' }
  ],
  firewall: [
    { text: '[WAF] Inbound packet inspects X-Original-URL: /free-biryani', tone: 'amber' },
    { text: '[DROP] Firewall policy: Nice try, biryani requires authenticated mTLS!', tone: 'rose' }
  ],
  ping: [
    { text: 'PING 127.0.0.1 (localhost): 56 data bytes', tone: 'white' },
    { text: '64 bytes from home-sweet-home: icmp_seq=1 ttl=64 time=0.042 ms (There is no place like 127.0.0.1)', tone: 'emerald' }
  ],
  'rm': [
    { text: '[HOLD UP] Nice try! SOC Mom intercepted `rm -rf /` before it left keyboard.', tone: 'rose' },
    { text: '[SAFE] Frontend portfolio integrity 100% preserved.', tone: 'emerald' }
  ]
};

export const GRAND_REWARD = {
  title: 'Supreme Commander of Localhost (127.0.0.1)',
  subtitle: 'All 5 Funny Cybersecurity Terminal Quests Completed!',
  voucherCode: 'ROOT-CHAI-127',
  perks: [
    'Infinite 200 OK Responses on Friday Deployments (Emotionally Only)',
    'VIP Zero-Trust Pass to the Imaginary Rednek Chai Machine',
    '100% Certified Uncertified Meme Security Trophy'
  ]
};
