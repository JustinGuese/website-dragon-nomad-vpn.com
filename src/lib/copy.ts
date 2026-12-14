import { BILLING_PORTAL_URL, PRICE, PRODUCT_SLUG, TRIAL_DAYS, store } from '../config/site';

export const navLinks = [
  { label: 'Route Lab', href: '/#route-lab' },
  { label: 'How', href: '/#how' },
  { label: 'Pricing', href: '/#start' },
  { label: 'Contact', href: '/#contact' },
] as const;

export const heroCopy = {
  eyebrow: 'Da Nang · Southeast Asia → Europe & US',
  headline: 'Experiencing slow Teams connection or breaking connections?',
  headlineEngineered: 'Engineered for digital nomads in Southeast Asia working with Europe & the US.',
  sub: `Free ${TRIAL_DAYS}-day trial, exit nodes in all European and American countries, ${PRICE.display}/${PRICE.period} after the trial.`,
  ctaLabel: `Start free for ${TRIAL_DAYS} days`,
  ctaHref: '#start',
  ctaTrack: 'hero',
  note: `${TRIAL_DAYS} days free · cancel anytime`,
  secondaryLabel: 'See the difference live ↓',
  secondaryHref: '#route-lab',
  aside: {
    title: 'Da Nang → Europe packet path',
    directLabel: 'Direct ISP route · 15–27% loss',
    relayLabel: 'Via Singapore relay · 0% loss',
    nodes: ['Da Nang', 'Singapore relay', 'Frankfurt exit'] as const,
  },
};

export const routeLabCopy = {
  id: 'route-lab',
  eyebrow: 'Route Lab',
  title: 'Same laptop. Same Wi-Fi. Three ways out.',
  lead: 'Switch connection modes and send 60 simulated packets modeled on our evening measurements from Viettel in Da Nang.',
  runLabel: 'Send 60 packets',
  runningLabel: 'Sending 60 packets…',
  metricLabels: {
    loss: 'Packet loss',
    rtt: 'Round trip',
    down: 'Download',
  },
  callLabels: {
    freezes: 'Calls freeze',
    choppy: 'Calls choppy',
    clean: 'Clean connection',
  },
  footnote:
    'Measured 30 Nov – 9 Dec 2026, Viettel, Da Nang, evenings. We did not benchmark any specific provider; the loss sits on your ISP’s route, before any VPN. BBR accelerates TCP downloads only — uploads and UDP/QUIC (some video calls) are not accelerated, and weak Wi-Fi can add 15–40% loss.',
};

export const problemCopy = {
  eyebrow: 'The bottleneck',
  title: "Your VPN isn't slow. Your ISP's route to Europe is.",
  subhead:
    'We found the congested hop and go around it. You keep a European or American IP and get your bandwidth back.',
  scope: 'Measured 30 Nov – 9 Dec 2026, Viettel, Da Nang, evenings.',
  paragraphs: [
    'Some consumer ISPs in Southeast Asia lose more than 1 in 5 packets on routes to Europe during evening peak hours. At that rate, TCP slows to a crawl and downloads stall no matter how fast your plan is.',
    'A normal VPN does not fix this, because it rides the same bad route. In our tests, raw and tunnel loss were identical, and changing packet size did not change it.',
    'The route to one provider’s European network was the problem, not the whole internet — other European hosts tested from the same line varied sharply.',
  ],
  stats: [
    { value: '15–27%', label: 'Packet loss to Nuremberg', detail: 'Up to 40% in some runs' },
    { value: '190–200 ms', label: 'Evening round trip', detail: 'Viettel → Nuremberg' },
    { value: '0.02 MB/s', label: 'Plain download speed', detail: 'About 20–45 KB/s' },
  ],
  hostBreakdownTitle: 'Same Da Nang line, same evening window — by host',
  hosts: [
    { host: 'OVH', speed: '6.6 MB/s' },
    { host: 'Vultr London', speed: '6.5 MB/s' },
    { host: 'Vultr Amsterdam', speed: '5.8 MB/s' },
    { host: 'Hetzner Singapore', speed: '4.7 MB/s' },
    { host: 'Vultr Frankfurt', speed: '3.4 MB/s' },
    { host: 'Scaleway Paris', speed: '0.36 MB/s' },
    { host: 'Hetzner Nuremberg & Helsinki', speed: '0.02 MB/s' },
    { host: 'AWS Frankfurt', speed: '0 of 80 connection attempts lost' },
  ],
};

export const howCopy = {
  id: 'how',
  eyebrow: 'How it works',
  title: 'Built around a custom relay',
  lead: 'We send your traffic through a clean regional relay first, then on to your exit country, and accelerate TCP downloads on the final stretch.',
  steps: [
    {
      num: '01',
      title: 'Singapore relay',
      metric: '0% loss · 36–49 ms',
      body: 'Your traffic goes first to a nearby Singapore server over a clean path from Vietnam. It forwards the encrypted packets onward without holding keys and never sees your data.',
    },
    {
      num: '02',
      title: 'European or American exit',
      metric: '0% loss · 162–182 ms',
      body: 'The relay passes encrypted traffic onward over a clean path (measured 0% loss, 162–182 ms Singapore → Nuremberg). Exit nodes are available in all European and American countries, so websites see your chosen exit IP.',
    },
    {
      num: '03',
      title: 'Server-side TCP acceleration (BBR)',
      metric: '2.5–2.8 MB/s on a clean link',
      body: 'The exit server ends your TCP connections itself and carries them back using BBR, taking a congested route from unusably slow to about 20 Mbit/s on a clean local link (versus 0.02 MB/s before). In one test on one line, a connection moved from 31–46 KB/s to 1.5–1.9 MB/s.',
    },
  ],
  privacyTitle: 'Privacy checks we ran',
  privacyChecks: [
    'Your IP address is hidden: websites see the exit server’s IP, and your real IP does not appear.',
    'No IPv6 leak observed; DNS resolves through Cloudflare via a resolver in France, not your ISP’s.',
    'WebRTC cannot expose your local address when the laptop only sees your router’s private IP.',
    'Remaining leaks sit on your device: browser timezone and language, geolocation permissions, and logged-in accounts. A VPN cannot hide those.',
  ],
};

export const pricingCopy = {
  id: 'start',
  eyebrow: 'Pricing',
  title: 'One plan. Test it on your own evening connection.',
  planName: 'Dragon Nomad VPN',
  price: PRICE.display,
  period: `/ ${PRICE.period}`,
  trialBadge: `${TRIAL_DAYS} days free`,
  slug: PRODUCT_SLUG,
  ctaLabel: `Start free for ${TRIAL_DAYS} days`,
  ctaTrack: 'pricing',
  features: [
    'Exit nodes in all European and American countries',
    'Vietnam → Singapore → exit relay built around a custom relay',
    'Server-side BBR acceleration for TCP downloads',
    'Singapore relay never holds keys and never sees your data',
  ],
  billingNote: `After the trial ${PRICE.display}/${PRICE.period}, cancel anytime.`,
  processorNote: 'Checkout by Stripe',
  termsPrefix: 'By starting a trial you agree to our',
  termsLabel: 'Terms',
  termsHref: '/terms',
};

export const limitsCopy = {
  eyebrow: 'Limits & honesty',
  title: 'What it covers — and what it does not',
  lead: 'Our measurements come from a real setup in Da Nang. Know the boundaries before you start.',
  items: [
    {
      title: 'TCP downloads only',
      body: 'Server-side BBR covers TCP downloads only. Uploads and UDP/QUIC traffic (including some video calls) are not accelerated by BBR.',
    },
    {
      title: 'Local Wi-Fi matters',
      body: 'A weak Wi-Fi link between the router and the laptop cost us 15–40% packet loss even with healthy servers. Use a cable or a strong 5 GHz link.',
    },
    {
      title: 'One ISP and city measured so far',
      body: 'Figures were measured 30 Nov – 9 Dec 2026, Viettel, Da Nang, evenings. Other ISPs and cities have not been benchmarked yet.',
    },
    {
      title: 'Your IP address is hidden — not on-device traits',
      body: 'Browser timezone, language, geolocation permission, and logged-in accounts remain on your device and cannot be hidden by a VPN.',
    },
  ],
};

export const nomadsCopy = {
  id: 'contact',
  eyebrow: 'About us',
  title: "We're digital nomads ourselves",
  paragraphs: [
    'We ran into frozen calls and stalled downloads while working from Da Nang, measured where the packets were actually dropping, and built this relay around that bottleneck.',
    'Questions about your router setup, exit countries, or a specific ISP route? Send us an email.',
  ],
  email: store.supportEmail,
  contactTrack: 'nomads',
};

export const faqCopy = {
  id: 'faq',
  eyebrow: 'FAQ',
  title: 'Questions & clear answers',
  items: [
    {
      q: 'Does this work on ISPs other than Viettel or outside Da Nang?',
      a: 'Our measurements were recorded 30 Nov – 9 Dec 2026 on Viettel in Da Nang during evening peak hours — one ISP and one city so far. The Singapore relay is built for Southeast Asian routes with congested international hops, and you have a 7-day free trial to test it on your own line.',
    },
    {
      q: 'Are uploads and video calls accelerated too?',
      a: 'BBR server-side acceleration applies to TCP downloads only. Uploads and UDP/QUIC traffic (including some video calls) are not accelerated by BBR. Routing around congested ISP loss still gives the tunnel a clean path, provided your local cable or 5 GHz Wi-Fi link is healthy.',
    },
    {
      q: 'What privacy checks did you run, and what remains visible?',
      a: 'Your IP address is hidden behind the exit server, we saw no IPv6 leak, DNS goes through Cloudflare in France rather than your ISP, and WebRTC only sees your router’s private IP. Remaining leaks sit on your device — browser timezone and language, geolocation permission, and logged-in accounts.',
    },
    {
      q: 'Which exit countries are included?',
      a: 'Exit nodes are available in all European and American countries, so websites see an IP address from the country you select.',
    },
    {
      q: 'How do the 7-day free trial and cancellation work?',
      a: `You sign up via Stripe Checkout with ${TRIAL_DAYS} days free, then ${PRICE.display}/${PRICE.period}. You can cancel anytime before the trial ends or between billing cycles.`,
    },
    {
      q: 'Why do Teams or Zoom calls break even with a regular VPN?',
      a: 'On a congested route (15–27% loss, up to 40% in some runs), raw and tunnel loss were identical in our tests because a regular VPN rides the same ISP path. Also check your local link: weak Wi-Fi between router and laptop caused 15–40% loss on its own, so use Ethernet or strong 5 GHz.',
    },
  ],
};

export const ctaBandCopy = {
  eyebrow: `${TRIAL_DAYS}-day free trial`,
  title: 'Test the Singapore relay on your evening route.',
  body: `Exit nodes in all European and American countries. ${TRIAL_DAYS} days free, then ${PRICE.display}/${PRICE.period}, cancel anytime.`,
  cta: { label: `Start free for ${TRIAL_DAYS} days`, href: '#start', track: 'band' },
  secondary: { label: 'Open Route Lab', href: '#route-lab', track: 'band-secondary' },
};

export const cancelNoticeCopy = {
  message: 'Checkout was cancelled — your 7-day trial has not started and you have not been charged.',
  dismissLabel: 'Dismiss',
};

export const buyCopy = {
  emailLabel: 'Your email',
  emailPlaceholder: 'you@example.com',
  note: 'Next: card details on Stripe, €0 today. We use your email for your trial, including if you do not finish signing up.',
};

export const thanksCopy = {
  title: 'Trial started — Dragon Nomad VPN',
  description: 'Your 7-day free trial for Dragon Nomad VPN is active.',
  badge: 'Subscription confirmed',
  heading: 'Your 7-day free trial is active.',
  lede: 'We have emailed you a few setup questions: reply so we can set up your access. Check spam if you do not see it. Stripe sends your receipt separately.',
  rows: [
    { label: 'Plan', value: `Dragon Nomad VPN — ${TRIAL_DAYS}-day free trial, then ${PRICE.display}/${PRICE.period}` },
    { label: 'Receipt & billing', value: 'Sent directly by Stripe. Cancel anytime in the customer portal (link in the footer).' },
    { label: 'Support', value: store.supportEmail },
  ],
  homeLabel: 'Back to home',
};

export const footerCopy = {
  tagline: 'Custom Singapore relay + exit nodes across Europe and the Americas.',
  measuredNote: 'Measured 30 Nov – 9 Dec 2026, Viettel, Da Nang, evenings.',
  cookieSettingsLabel: 'Cookie settings',
  legalLinks: [
    { label: 'Imprint', href: '/imprint' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'Cookies', href: '/cookies' },
    { label: 'Manage subscription', href: BILLING_PORTAL_URL },
  ],
};

export const speedBarsCopy = {
  id: 'speed-heading',
  eyebrow: 'Download speed from Da Nang',
  title: 'Same line. Same evening. Very different speed.',
  caption:
    'Measured 30 Nov – 9 Dec 2026 on Viettel in Da Nang, evenings, TCP downloads on a clean local link.',
  rows: [
    { mode: 'dragon', label: 'Dragon Nomad', sub: 'Singapore relay + BBR', extra: '≈ 20 Mbit/s or more' },
    { mode: 'commercial', label: 'Other VPN providers', sub: 'Same congested ISP route', extra: '15–27% packet loss' },
    { mode: 'selfhosted', label: 'Self-hosted OpenVPN', sub: 'Nuremberg server', extra: '15–27% packet loss' },
  ],
  footnote:
    'We did not benchmark a specific provider: the loss sits on your ISP’s route, before any VPN. One ISP, one city; uploads and UDP/QUIC are not accelerated.',
} as const;

export const videoCopy = {
  id: 'video-heading',
  eyebrow: '20 seconds, from Da Nang',
  title: 'Watch the evening call freeze, and what changes.',
  src: '/media/ugc-vpn.mp4',
  poster: '/media/ugc-vpn-poster.jpg',
  ariaLabel:
    'Short video: a nomad in Da Nang at 9pm, 15–27% packet loss to Europe, then the same Wi-Fi through the Singapore relay.',
  caption:
    'Measured on Viettel in Da Nang, evenings. We did not benchmark a specific VPN provider; your results will vary.',
} as const;
