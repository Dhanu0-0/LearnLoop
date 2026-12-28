// Original LearnLoop lesson text. Guidance follows MDN Web Docs and NIST SP 800-63B.
export default {
  id: 'internet-security',
  title: 'Internet & Cybersecurity Essentials',
  category: 'Security',
  level: 'Beginner',
  version: 1,
  thumbnail: '/thumbnails/security.svg',
  summary: 'See how a web page reaches your browser, what HTTPS protects and how to defend your accounts.',
  description:
    'You will follow a web request from the address bar to the server and back, learn what HTTPS does and does not guarantee, and practise recognising phishing. By the end you can judge whether a link or login page deserves your trust and set up safer accounts.',
  audience: 'Anyone who uses the web daily and wants to use it more safely.',
  prerequisites: 'None.',
  outcomes: [
    'Describe what happens when you open a web address',
    'State what HTTPS protects and what it does not',
    'Create strong account protection with passphrases and MFA',
    'Identify common signs of phishing',
  ],
  source: { name: 'LearnLoop original content', reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP', licence: 'Original content' },
  lessons: [
    {
      id: 'net-01',
      title: 'How the internet works',
      minutes: 12,
      objective: 'Trace a web request through DNS, IP and HTTP.',
      sections: [
        {
          heading: 'Networks joined together',
          blocks: [
            { type: 'p', text: 'The internet is a worldwide network of networks. Data travels across it in small pieces called packets. Routers pass each packet one step closer to its destination, identified by an IP address.' },
            { type: 'p', text: 'The web is one service that runs on top of the internet. Email and online games use the same network but are not the web.' },
          ],
        },
        {
          heading: 'From address to page',
          blocks: [
            { type: 'p', text: 'People remember names, but networks route by numbers. The Domain Name System (DNS) translates a name such as example.org into an IP address.' },
            { type: 'flow', label: 'Opening a web page', steps: ['Type the address', 'DNS lookup', 'Connect to server', 'Send request', 'Receive response', 'Render page'] },
          ],
        },
        {
          heading: 'Requests and responses',
          blocks: [
            { type: 'p', text: 'Browsers and servers speak HTTP. The browser sends a request with a method, such as GET to fetch or POST to submit. The server answers with a status code and, usually, some content.' },
            { type: 'code', language: 'http', code: 'GET /lessons HTTP/1.1\nHost: example.org\n\nHTTP/1.1 200 OK\nContent-Type: text/html' },
            { type: 'table', head: ['Status', 'Meaning'], rows: [['200', 'The request succeeded'], ['301', 'The resource has moved permanently'], ['404', 'Nothing was found at that address'], ['500', 'The server failed']] },
          ],
        },
      ],
      takeaways: [
        'Packets are routed across networks using IP addresses.',
        'DNS turns domain names into IP addresses.',
        'HTTP is a conversation of requests and responses.',
      ],
      terms: ['packet', 'IP address', 'DNS', 'HTTP'],
      quiz: [
        { q: 'What does DNS do?', options: ['Encrypts passwords', 'Translates domain names to IP addresses', 'Draws web pages', 'Blocks viruses'], answer: 1, why: 'DNS is the lookup service from human-readable names to network addresses.' },
        { q: 'A server replies with status 404. This means:', options: ['Success', 'The resource was not found', 'You are offline', 'The password was wrong'], answer: 1, why: '404 means the server could not find what was requested. It did answer, so you were connected.' },
        { q: 'Which is true?', options: ['The web and the internet are identical', 'The web is a service that runs on the internet', 'Email is the internet', 'Routers store every website'], answer: 1, why: 'The internet is the network; the web is one of the services using it.' },
      ],
    },
    {
      id: 'net-02',
      title: 'HTTP and HTTPS',
      minutes: 10,
      objective: 'Explain what encryption in transit protects and where its limits are.',
      sections: [
        {
          heading: 'The problem with plain HTTP',
          blocks: [
            { type: 'p', text: 'Plain HTTP sends text that anyone on the path can read or change. On a shared Wi-Fi network this could expose what you type into a form.' },
          ],
        },
        {
          heading: 'What HTTPS adds',
          blocks: [
            { type: 'p', text: 'HTTPS is HTTP sent over TLS (Transport Layer Security). It gives you three things.' },
            { type: 'list', items: ['Confidentiality: others on the network cannot read the content.', 'Integrity: changes made on the way are detected.', 'Authentication: a certificate shows the server controls the domain name you asked for.'] },
          ],
        },
        {
          heading: 'What HTTPS does not promise',
          blocks: [
            { type: 'p', text: 'A padlock means the connection to that domain is protected. It does not mean the owner is honest. A phishing site can use HTTPS too, so always read the domain name itself.' },
            { type: 'code', language: 'text', code: 'https://bank.example.com/login            domain: example.com\nhttps://bank.example.com.verify-id.net/   domain: verify-id.net' },
            { type: 'note', text: 'Read a domain from right to left: the last two parts usually identify who owns the site. Some country domains, such as .co.in, use three.' },
          ],
        },
      ],
      takeaways: [
        'HTTPS encrypts data in transit and detects tampering.',
        'A certificate verifies the domain, not the honesty of its owner.',
        'Check the real domain before signing in.',
      ],
      terms: ['TLS', 'encryption', 'certificate', 'domain'],
      quiz: [
        { q: 'A padlock in the address bar proves that:', options: ['The site is trustworthy', 'The connection to that domain is encrypted', 'The site has no malware', 'Your password is strong'], answer: 1, why: 'HTTPS protects the connection. Scam sites can also obtain certificates.' },
        { q: 'Who owns https://paypal.com.account-check.info/ ?', options: ['paypal.com', 'account-check.info', 'com.account', 'Nobody'], answer: 1, why: 'The registered domain is at the right-hand end. Everything before it is a subdomain chosen by that owner.' },
        { q: 'HTTPS integrity means:', options: ['Data cannot be altered unnoticed', 'The page loads faster', 'The site is government approved', 'Cookies are removed'], answer: 0, why: 'TLS detects modification of data while it travels.' },
      ],
    },
    {
      id: 'net-03',
      title: 'Password safety and phishing',
      minutes: 13,
      objective: 'Protect accounts with unique passphrases and MFA, and recognise phishing.',
      sections: [
        {
          heading: 'Length and uniqueness',
          blocks: [
            { type: 'p', text: 'Attackers try passwords leaked from one site on many others. This is called credential stuffing. A different password for every account stops one leak from opening them all.' },
            { type: 'p', text: 'Longer is stronger. A passphrase of several unrelated words is easier to remember and harder to guess than a short string with symbol swaps such as P@ssw0rd. A password manager can create and remember unique passwords for you.' },
          ],
        },
        {
          heading: 'A second factor',
          blocks: [
            { type: 'p', text: 'Multi-factor authentication (MFA) asks for something besides your password, such as a code from an authenticator app or a security key. Passkeys and security keys also resist phishing because they only work on the genuine domain.' },
            { type: 'note', text: 'Never read out or forward a one-time code. A genuine support agent does not need it.' },
          ],
        },
        {
          heading: 'Spotting phishing',
          blocks: [
            { type: 'p', text: 'Phishing is a message that pretends to be someone you trust to make you reveal information or run something harmful.' },
            { type: 'list', items: ['Urgency or threats: "Your account closes in one hour."', 'A link whose real domain does not match the organisation.', 'Unexpected attachments or payment requests.', 'Requests for passwords or one-time codes.'] },
            { type: 'p', text: 'When in doubt, do not use the link. Open the site from your own bookmark or contact the organisation through a number you already know.' },
          ],
        },
      ],
      takeaways: [
        'Use a unique, long password for each account.',
        'Turn on MFA, preferring passkeys or an authenticator app.',
        'Verify unexpected requests through a channel you already trust.',
      ],
      terms: ['credential stuffing', 'passphrase', 'multi-factor authentication', 'phishing'],
      quiz: [
        { q: 'Why use a different password on each site?', options: ['It makes typing faster', 'One leak cannot unlock your other accounts', 'Sites require it by law', 'It encrypts your Wi-Fi'], answer: 1, why: 'Leaked passwords are routinely tried on other services.' },
        { q: 'A message says "Send us the code we just texted you to keep your account". You should:', options: ['Send it quickly', 'Send half of it', 'Not share it and check through the official site', 'Reply asking for their password'], answer: 2, why: 'One-time codes let someone else sign in as you. Legitimate support does not ask for them.' },
        { q: 'Which password is strongest?', options: ['P@ssw0rd', 'qwerty123', 'copper-lantern-orbit-thirsty-mango', 'Your birth date'], answer: 2, why: 'Length and unrelated words give far more possibilities. Do not reuse this published example.' },
      ],
    },
  ],
};
