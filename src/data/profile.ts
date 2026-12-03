export interface SkillItem {
  name: string;
  level?: 'Advanced' | 'Proficient' | 'Intermediate';
  tag?: string;
  description?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  iconName: string;
  description: string;
  skills: SkillItem[];
}

export type ToolCategory =
  | 'API & Web Security'
  | 'Bypass & Origin Research'
  | 'Network & Recon'
  | 'Linux'
  | 'Vulnerability Assessment'
  | 'Security Intelligence';

export interface ToolItem {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  iconName: string;
  useCases: string[];
}

export interface AssessmentExp {
  id: string;
  title: string;
  category: string;
  scope: string;
  confidentialityNote: string;
  description: string;
  keyActivities: string[];
  findingsSanitized: string;
  toolsUsed: string[];
}

export interface VulnerabilityFinding {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIVE';
  affectedComponent: string;
  cwe: string;
  owasp: string;
  category: string;
  explanation: string;
  impact: string;
  remediation: string;
  cvssScore?: string;
  codeSnippet?: string;
  githubUrl?: string;
  reportFile?: string;
}

export interface MethodologyStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  activities: string[];
  deliverables: string;
  defensiveRecommendations: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  securityDomain: string;
  description: string;
  keyFeatures: string[];
  securityOutcome: string;
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  status: 'Completed' | 'In Progress' | 'Active Lab';
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: string;
  status: 'Coursework' | 'Completed' | 'In Progress';
  topics: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  timeline: string;
  score?: string;
  highlights: string[];
}

export interface ReportTierStat {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIVE';
  description: string;
  focusExamples: string;
}

export const PROFILE_DATA = {
  personal: {
    fullName: "Annem Dinesh Kumar Reddy",
    shortName: "Dinesh Annem",
    primaryTitle: "Cybersecurity Engineer | VAPT Engineer | Penetration Tester",
    secondaryTitles: "SOC Analyst · Linux & Security Enthusiast · E-Commerce & REST API Security",
    tagline: "SECURING THE DIGITAL FRONTIER.",
    supportingCopy:
      "I investigate attack surfaces, identify security weaknesses, assess application security, and help organizations strengthen their digital environments through responsible security research.",
    alternativeTagline: "150+ Self-Reported Security Write-Ups Since March 2, 2026",
    careerStartDate: "2026-03-02",
    reportsCount: "150+",
    primaryDomain: "E-Commerce Web Applications",
    location: "India / Remote",
    email: "annemdinesh4@gmail.com",
    githubUrl: "https://github.com/dineshannem/cybersecurity",
    reportsRepoUrl: "https://github.com/dineshannem/cybersecurity",
    linkedinUrl: "https://linkedin.com/in/dinesh-annem",
    resumeUrl: "/resume.pdf",
    bio: "Cybersecurity Engineer focusing on Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, e-commerce application workflows, and edge/origin defense verification. Since March 2, 2026, documented 150+ self-reported security write-ups spanning Critical, High, Medium, Low, and Informative severities."
  },

  reportOverview: {
    totalLabel: "150+ Self-Reported Findings",
    periodLabel: "Documented since March 2, 2026",
    domainFocus: "E-Commerce Web Applications & REST APIs",
    severities: [
      {
        severity: "CRITICAL",
        description: "000 → 200 WAF bypasses, Time/Union-based SQL injection, unauthenticated checkout BOLA, chained account takeovers, and live API/Shopify/Razorpay credential exposure.",
        focusExamples: "WAF Bypass · SQLi · BOLA · 298+ API Keys"
      },
      {
        severity: "HIGH",
        description: "UCP/MCP SSRF in agent profile discovery, unbounded cart quantity integer overflow, OTP/auth bypasses, Mailgun subdomain takeover, and stored XSS.",
        focusExamples: "SSRF · Cart Integer Overflow · OTP Bypass"
      },
      {
        severity: "MEDIUM",
        description: "Wildcard CORS misconfigurations, missing CSRF tokens, predictable session IDs, CRLF/Host Header injection, and unthrottled account/OTP endpoints.",
        focusExamples: "CORS · CSRF · Rate Limiting · CRLF"
      },
      {
        severity: "LOW",
        description: "Missing Secure/HttpOnly cookie flags, clickjacking / missing CSP headers, and outdated client libraries (UA-Parser-JS 0.7.30, Swiper prototype pollution).",
        focusExamples: "Cookie Flags · Clickjacking · Outdated JS"
      },
      {
        severity: "INFORMATIVE",
        description: "Cloudflare NEL (Network Error Logging), DMARC/SPF email authentication advisories, Vercel ID disclosures, and passive subdomain/attack-surface reconnaissance.",
        focusExamples: "Cloudflare NEL · DMARC · Surface Recon"
      }
    ] as ReportTierStat[]
  },

  about: {
    summary: "I specialize in offensive web application and REST API security research across modern e-commerce platforms. Since March 2, 2026, I have documented 150+ self-reported vulnerability write-ups across Critical, High, Medium, Low, and Informative severity tiers.",
    pillars: [
      {
        title: "E-Commerce VAPT (150+ Reports)",
        desc: "Auditing cart integrity, payment callbacks, coupon redemption flows, order BOLA/IDOR risks, and multi-role merchant portals."
      },
      {
        title: "Postman API Penetration Testing",
        desc: "Inspecting and replaying REST/GraphQL collections in Postman to uncover BOLA/IDOR, mass assignment, JWT flaws, and missing rate limits."
      },
      {
        title: "Bypass & Origin Research",
        desc: "Evaluating DNS/SPF/TLS records, HTTP header normalization, and proxy routing boundaries to verify strict edge firewall enforcement."
      },
      {
        title: "SOC Detection & Defense Alignment",
        desc: "Pairing offensive findings with web access log correlation, WAF rule verification, and concrete server-side remediation guidance."
      }
    ],
    targetApplications: [
      "E-Commerce Storefronts & Checkout Flows",
      "Payment Gateway & Order REST APIs",
      "Edge Proxy & Origin Server Boundaries",
      "REST & GraphQL API Gateways",
      "Access-Controlled Admin Endpoints"
    ]
  },

  skillsCategories: [
    {
      id: "ecommerce-web",
      title: "E-Commerce & Web Security",
      iconName: "ShieldAlert",
      description: "Self-assessed capabilities in e-commerce business logic, payment validation, and OWASP Top 10 attack surfaces.",
      skills: [
        { name: "E-Commerce Business Logic", level: "Advanced", tag: "Checkout" },
        { name: "Price & Quantity Validation", level: "Advanced", tag: "Logic" },
        { name: "Promo & Coupon Abuse Checks", level: "Advanced", tag: "Abuse" },
        { name: "IDOR / BOLA on Order Flows", level: "Advanced", tag: "Access" },
        { name: "OWASP Top 10 Assessment", level: "Advanced", tag: "Core" },
        { name: "Cross-Site Scripting (XSS)", level: "Advanced", tag: "Injection" },
        { name: "SQL Injection (SQLi)", level: "Proficient", tag: "DB" },
        { name: "Cross-Site Request Forgery (CSRF)", level: "Proficient", tag: "Web" }
      ]
    },
    {
      id: "api-bypass",
      title: "API Pentesting & Bypass Research",
      iconName: "Target",
      description: "Self-assessed workflows across Postman API testing, HTTP header analysis, URL normalization, and access-control auditing.",
      skills: [
        { name: "Postman API Pentesting", level: "Advanced", tag: "API" },
        { name: "DNS & TLS Origin Verification", level: "Advanced", tag: "Infra Recon" },
        { name: "403 Access-Control Testing", level: "Advanced", tag: "Bypass" },
        { name: "HTTP Header & Verb Analysis", level: "Advanced", tag: "Headers" },
        { name: "URL Normalization Testing", level: "Advanced", tag: "Routing" },
        { name: "JWT & OAuth Token Auditing", level: "Advanced", tag: "Auth" },
        { name: "Mass Assignment & Schema Abuse", level: "Proficient", tag: "JSON" },
        { name: "Severity Triage (Critical–Info)", level: "Advanced", tag: "Reporting" }
      ]
    },
    {
      id: "soc",
      title: "SOC / Blue Team Operations",
      iconName: "Activity",
      description: "Self-assessed defensive monitoring, WAF/proxy log triage, and incident investigation workflows.",
      skills: [
        { name: "Web & WAF Access Log Analysis", level: "Advanced", tag: "Logs" },
        { name: "Bypass Pattern Detection", level: "Proficient", tag: "Rules" },
        { name: "Alert Analysis & Triaging", level: "Proficient", tag: "Triage" },
        { name: "Threat Detection & IOCs", level: "Proficient", tag: "Threats" },
        { name: "Event Correlation", level: "Proficient", tag: "SIEM" },
        { name: "Network Traffic Inspection", level: "Proficient", tag: "PCAP" }
      ]
    },
    {
      id: "linux-networking",
      title: "Linux & Network Security",
      iconName: "Terminal",
      description: "Self-assessed Linux CLI automation, DNS/TLS inspection, and network reconnaissance skills.",
      skills: [
        { name: "Kali Linux & Bash Scripting", level: "Advanced", tag: "OS" },
        { name: "DNS / SPF / MX Inspection", level: "Advanced", tag: "DNS" },
        { name: "SSL/TLS Certificate Inspection", level: "Advanced", tag: "TLS" },
        { name: "TCP/IP & HTTP/2 Internals", level: "Advanced", tag: "Network" },
        { name: "cURL & Linux CLI Pipelines", level: "Advanced", tag: "CLI" },
        { name: "File Permissions & ACLs", level: "Advanced", tag: "Hardening" }
      ]
    }
  ] as SkillCategory[],

  tools: [
    // API & Web Security
    {
      id: "burp-suite",
      name: "Burp Suite",
      category: "API & Web Security",
      description: "HTTP/S intercepting proxy used for request inspection, Repeater PoC validation, parameter fuzzing, and e-commerce session state analysis.",
      iconName: "Shield",
      useCases: ["HTTP Interception", "Repeater Validation", "Parameter Fuzzing", "Session Analysis"]
    },
    {
      id: "postman",
      name: "Postman",
      category: "API & Web Security",
      description: "Primary REST API workbench for importing OpenAPI specs, verifying dual-token BOLA/IDOR matrix controls, mass assignment, and rate-limit tests.",
      iconName: "Zap",
      useCases: ["Collection Testing", "BOLA / IDOR Replay", "JWT & Bearer Checks", "Checkout API Audits"]
    },
    {
      id: "owasp-zap",
      name: "OWASP ZAP",
      category: "API & Web Security",
      description: "Open-source web scanner utilized for baseline crawling, passive security header inspection, and authorized staging environment checks.",
      iconName: "Search",
      useCases: ["Baseline Crawling", "Passive Audit", "Endpoint Mapping"]
    },
    // Bypass & Origin Research
    {
      id: "http-header-analysis",
      name: "HTTP Header Analysis",
      category: "Bypass & Origin Research",
      description: "Evaluating reverse-proxy override headers (X-Original-URL, X-Rewrite-URL, X-Forwarded-For) to ensure edge proxies strip untrusted client headers.",
      iconName: "Radar",
      useCases: ["Proxy Header Audits", "Spoof Resistance", "Edge Trust Boundaries"]
    },
    {
      id: "url-normalization",
      name: "URL Normalization Testing",
      category: "Bypass & Origin Research",
      description: "Testing path parser consistency between edge WAFs, reverse proxies, and backend routers to identify route-matching discrepancies.",
      iconName: "Shield",
      useCases: ["Path Canonicalization", "Route Parity Checks", "403 Policy Audits"]
    },
    {
      id: "dns-intelligence",
      name: "DNS Intelligence",
      category: "Bypass & Origin Research",
      description: "Analyzing public A/AAAA/MX/TXT/SPF records to verify whether origin infrastructure leaks behind edge CDN configurations.",
      iconName: "Network",
      useCases: ["DNS Record Hygiene", "SPF / MX Auditing", "Origin Boundary Checks"]
    },
    {
      id: "tls-inspection",
      name: "TLS Certificate Inspection",
      category: "Bypass & Origin Research",
      description: "Inspecting X.509 SANs, certificate chains, and cipher configurations to validate transport security and origin-pull enforcement.",
      iconName: "Server",
      useCases: ["SAN Enumeration", "mTLS Origin Pulls", "Cipher Auditing"]
    },
    // Network & Recon
    {
      id: "nmap",
      name: "Nmap",
      category: "Network & Recon",
      description: "Network mapper for authorized port verification, service fingerprinting, and firewall rule validation across scoped hosts.",
      iconName: "Network",
      useCases: ["Port Verification", "Service Versioning", "NSE Scripting"]
    },
    {
      id: "wireshark",
      name: "Wireshark",
      category: "Network & Recon",
      description: "Packet-level capture analysis for inspecting TLS handshakes, protocol behavior, and anomalous network flows.",
      iconName: "Network",
      useCases: ["Packet Inspection", "TLS Handshake Audit", "PCAP Triage"]
    },
    {
      id: "nuclei",
      name: "Nuclei",
      category: "Network & Recon",
      description: "Template-based check engine used for validating known misconfigurations and exposed administrative surfaces within authorized scope.",
      iconName: "Zap",
      useCases: ["Config Checks", "Exposed Panel Audit", "Template Validation"]
    },
    {
      id: "gobuster",
      name: "Gobuster",
      category: "Network & Recon",
      description: "Directory, vhost, and DNS discovery utility used in scoped lab and authorized web assessments.",
      iconName: "Search",
      useCases: ["Route Discovery", "DNS Subdomain Checks", "Virtual Host Audit"]
    },
    // Linux
    {
      id: "kali-linux",
      name: "Kali Linux",
      category: "Linux",
      description: "Primary security workstation OS configured for reproducible testing workflows, isolated toolchains, and secure reporting.",
      iconName: "Terminal",
      useCases: ["Testing Workstation", "Isolated Lab Env", "Toolchain Management"]
    },
    {
      id: "bash",
      name: "Bash",
      category: "Linux",
      description: "Shell scripting for repeatable log parsing, JSON output filtering, and automating structured verification checks.",
      iconName: "Command",
      useCases: ["Pipeline Scripting", "Log Extraction", "Report Formatting"]
    },
    {
      id: "linux-cli",
      name: "Linux CLI",
      category: "Linux",
      description: "Core Unix utilities (curl, dig, grep, awk, jq, openssl) for transparent low-level HTTP, DNS, and socket diagnostics.",
      iconName: "Terminal",
      useCases: ["HTTP Diagnostics", "Socket Checks", "JSON & Log Triage"]
    },
    // Vulnerability Assessment
    {
      id: "owasp",
      name: "OWASP",
      category: "Vulnerability Assessment",
      description: "Applying OWASP Top 10, API Security Top 10, and WSTG testing checklists to ensure systematic coverage across web & API assessments.",
      iconName: "Shield",
      useCases: ["WSTG Checklists", "API Security Top 10", "Control Verification"]
    },
    {
      id: "cwe",
      name: "CWE",
      category: "Vulnerability Assessment",
      description: "Mapping root causes accurately to Common Weakness Enumeration IDs so engineering teams fix underlying flaw classes.",
      iconName: "FileText",
      useCases: ["Root-Cause Tagging", "Pattern Classification", "Fix Verification"]
    },
    {
      id: "cve",
      name: "CVE",
      category: "Vulnerability Assessment",
      description: "Tracking Common Vulnerabilities and Exposures advisories to verify third-party component patch levels.",
      iconName: "FileText",
      useCases: ["Advisory Matching", "Dependency Review", "Patch Verification"]
    },
    {
      id: "cvss",
      name: "CVSS",
      category: "Vulnerability Assessment",
      description: "Calculating transparent CVSS v3.1 severity vectors aligned with exploitability and real business impact.",
      iconName: "Cpu",
      useCases: ["Vector Scoring", "Risk Prioritization", "Triage Calibration"]
    },
    // Security Intelligence
    {
      id: "threat-intelligence",
      name: "Threat Intelligence",
      category: "Security Intelligence",
      description: "Correlating emerging attack vectors, indicator feeds, and WAF bypass trends against observed application logs.",
      iconName: "Radar",
      useCases: ["IOC Correlation", "TTP Awareness", "SOC Alignment"]
    },
    {
      id: "security-advisories",
      name: "Security Advisories",
      category: "Security Intelligence",
      description: "Monitoring vendor security bulletins for web frameworks, reverse proxies, and API gateway software.",
      iconName: "FileText",
      useCases: ["Vendor Bulletins", "Zero-Day Triage", "Mitigation Tracking"]
    },
    {
      id: "vulnerability-research",
      name: "Vulnerability Research",
      category: "Security Intelligence",
      description: "Analyzing edge-to-origin trust assumptions, business logic anti-patterns, and defensive mitigation effectiveness.",
      iconName: "Search",
      useCases: ["Root-Cause Research", "Sanitized Write-Ups", "Defense Hardening"]
    }
  ] as ToolItem[],

  assessmentExperiences: [
    {
      id: "ecommerce-testing",
      title: "E-Commerce Web Application Assessments (150+ Reports)",
      category: "Primary Domain · Critical to Informative",
      scope: "Storefronts, Carts, Coupons, Checkout & Order Workflows",
      confidentialityNote: "All merchant identifiers and production payloads are strictly redacted under responsible disclosure.",
      description: "Conducted structured manual security evaluations across e-commerce applications since March 2, 2026, documenting 150+ self-reported findings across Critical, High, Medium, Low, and Informative severities.",
      keyActivities: [
        "Audited checkout state transitions for price, currency, shipping, and discount integrity",
        "Tested order history, invoice endpoints, and address books for horizontal BOLA/IDOR",
        "Verified coupon redemption concurrency and duplicate-submission protections",
        "Authored clean reproduction steps, sanitized HTTP traces, and server-side fixes"
      ],
      findingsSanitized: "Sanitized findings include server-side price validation gaps, cross-account order references, and defensive header hardening notes.",
      toolsUsed: ["Postman", "Burp Suite", "Browser DevTools", "Linux CLI"]
    },
    {
      id: "postman-api-pentesting",
      title: "Postman API Penetration Testing",
      category: "REST & GraphQL APIs",
      scope: "Auth Tokens, Object-Level Authorization, Rate Limits & Mass Assignment",
      confidentialityNote: "API schemas and endpoints sanitized for responsible disclosure.",
      description: "Built structured Postman testing collections to verify authorization boundaries across user privilege levels, schema binding, and rate throttling on REST APIs.",
      keyActivities: [
        "Tested BOLA/IDOR across customer, cart, and vendor resources via dual-token replay",
        "Evaluated JSON body parsing for mass assignment of privileged attributes",
        "Checked OTP, login, and password-reset endpoints for rate-limiting gaps",
        "Verified JWT signature enforcement, expiration handling, and claim integrity"
      ],
      findingsSanitized: "Identified Broken Object Level Authorization risks and undocumented mutable fields in JSON update payloads.",
      toolsUsed: ["Postman", "Burp Suite", "OWASP ZAP", "cURL"]
    },
    {
      id: "bypass-origin-research",
      title: "Bypass & Origin Boundary Verification",
      category: "Infrastructure & WAF Defense",
      scope: "DNS Hygiene, TLS Inspection, Proxy Routing & Origin Allowlisting",
      confidentialityNote: "Infrastructure IPs redacted; findings communicated exclusively to authorized owners.",
      description: "Reviewed edge CDN/WAF configurations and backend reverse-proxy routing rules to verify that origin servers cannot be reached or bypassed directly.",
      keyActivities: [
        "Inspected public DNS, MX/SPF records, and TLS SANs for accidental origin exposure",
        "Evaluated whether origin firewalls strictly allowlist CDN/edge proxy IP ranges",
        "Tested reverse-proxy path normalization and rewrite-header stripping rules",
        "Documented Authenticated Origin Pulls (mTLS) and Nginx hardening recommendations"
      ],
      findingsSanitized: "Highlighted proxy header trust flaws and unfirewalled origin access paths with step-by-step hardening configurations.",
      toolsUsed: ["DNS Intelligence", "TLS Inspection", "HTTP Header Analysis", "cURL"]
    },
    {
      id: "soc-defense-correlation",
      title: "SOC Log Correlation & Remediation Verification",
      category: "Blue Team & Defensive Operations",
      scope: "Access Logs, Anomaly Detection & Patch Re-Testing",
      confidentialityNote: "Log samples sanitized to remove sensitive identifiers.",
      description: "Paired offensive testing workflows with defensive log triage to confirm that probing activity and access-control anomalies generate actionable SOC visibility.",
      keyActivities: [
        "Analyzed Nginx/Apache access logs for anomalous override headers and path traversal strings",
        "Correlated HTTP 401/403/429 bursts to tune rate-limiting and alerting thresholds",
        "Verified deployment of server-side patches during regression retesting",
        "Mapped findings to OWASP Top 10 and CWE identifiers for engineering backlogs"
      ],
      findingsSanitized: "Delivered combined detection rules and code fixes enabling faster triage and durable patch verification.",
      toolsUsed: ["Bash", "Linux CLI", "Wireshark", "OWASP / CWE"]
    }
  ] as AssessmentExp[],

  sanitizedFindings: [
    {
      id: "sva-waf-bypass-000-200",
      title: "000 → 200 WAF Bypass (Server Response Manipulation)",
      severity: "CRITICAL",
      affectedComponent: "sva · Edge WAF / Server Response Boundary",
      cwe: "CWE-284 · CWE-436",
      owasp: "OWASP A01:2021 · Broken Access Control",
      category: "WAF & Response Bypass",
      explanation: "Documented server response manipulation and edge-to-origin handling discrepancy where blocked/status-000 requests resolved to HTTP 200 OK, circumventing web application firewall enforcement.",
      impact: "Allows protected endpoints and restricted backend operations to be reached despite edge WAF blocking policies.",
      remediation: "Enforce strict backend authorization independent of edge WAF rules, strip untrusted proxy/response manipulation headers, and normalize response handling.",
      cvssScore: "9.1 (Critical)",
      reportFile: "sva/000 → 200 WAF BYPASS (Server Response Manipulation).pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/sva/000%20%E2%86%92%20200%20WAF%20BYPASS%20(Server%20Response%20Manipulation).pdf",
      codeSnippet: "# Real Report: sva/000 → 200 WAF BYPASS (Server Response Manipulation).pdf\n# Sanitized verification trace:\nBlocked edge state (000) -> manipulated request/response flow -> HTTP/1.1 200 OK from backend."
    },
    {
      id: "sva-298-api-keys",
      title: "Exposure of 298+ API Keys & Secret Credentials",
      severity: "CRITICAL",
      affectedComponent: "sva · Client-Side Bundles / Public Config",
      cwe: "CWE-798 · CWE-200",
      owasp: "OWASP A02:2021 · API2:2023",
      category: "Secret & Token Exposure",
      explanation: "Identified over 298 exposed API keys and integration credentials accessible across public-facing assets, alongside live Razorpay OAuth/secret keys and `.env` disclosures in separate assessments.",
      impact: "Exposes third-party integrations, payment gateways, and backend service accounts to unauthorized API consumption or quota/data abuse.",
      remediation: "Revoke and rotate all exposed keys immediately, move sensitive secrets strictly server-side, and enforce automated secret scanning in CI/CD.",
      cvssScore: "9.3 (Critical)",
      reportFile: "sva/EXPOSURE OF 298+ API KEYS.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/sva/EXPOSURE%20OF%20298%2B%20API%20KEYS.pdf",
      codeSnippet: "# Real Report: sva/EXPOSURE OF 298+ API KEYS.pdf\n# Sanitized artifact structure:\nKEY_001=<REDACTED_API_KEY>\nRAZORPAY_SECRET=<REDACTED_OAUTH_SECRET>\n# All live secrets redacted for responsible disclosure."
    },
    {
      id: "sva-sqli-time-union",
      title: "SQL Injection (Time & Union Based)",
      severity: "CRITICAL",
      affectedComponent: "sva · wingreensworld · Backend SQL Query Parameters",
      cwe: "CWE-89",
      owasp: "OWASP A03:2021 · Injection",
      category: "SQL Injection",
      explanation: "Discovered unsanitized user-controlled query parameters vulnerable to both Time-Based Blind and Union-Based SQL Injection across assessed web applications.",
      impact: "Permits arbitrary database query execution, schema enumeration, and potential extraction of sensitive application tables.",
      remediation: "Replace dynamic string-concatenated SQL with parameterized prepared statements and enforce strict input type validation.",
      cvssScore: "9.8 (Critical)",
      reportFile: "sva/SQL INJECTION (Time & Union Based).pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/sva/SQL%20INJECTION%20(Time%20%26%20Union%20Based).pdf",
      codeSnippet: "# Real Report: sva/SQL INJECTION (Time & Union Based).pdf\n# Sanitized parameter verification:\nGET /endpoint?id=1'<REDACTED_TIME_DELAY_TEST> HTTP/1.1\n# Observable deterministic response delay + UNION column reflection confirmed."
    },
    {
      id: "ikkatdoor-bola-checkout",
      title: "BOLA Leading to Unauthenticated Checkout/Payment Authorization Bypass",
      severity: "CRITICAL",
      affectedComponent: "ikkatdoor.com · katansi.com · Checkout & Payment API",
      cwe: "CWE-639 · CWE-840",
      owasp: "OWASP API1:2023 · Broken Object Level Auth",
      category: "BOLA / Payment Bypass",
      explanation: "Broken Object Level Authorization on cart/checkout APIs allowed referencing and manipulating arbitrary cart/order objects without valid session ownership, bypassing checkout payment authorization.",
      impact: "Unauthorized checkout state manipulation, payment bypass, and cross-customer order exposure.",
      remediation: "Validate authenticated user/session ownership on every cart, checkout, and payment object ID strictly server-side.",
      cvssScore: "9.4 (Critical)",
      reportFile: "ikkatdoor.com/BOLA leading to an unauthenticated checkout_payment authorization bypass.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/ikkatdoor.com/BOLA%20leading%20to%20an%20unauthenticated%20checkout_payment%20authorization%20bypass.pdf",
      codeSnippet: "# Real Report: ikkatdoor.com/BOLA leading to an unauthenticated checkout_payment authorization bypass.pdf\nPOST /api/checkout/authorize HTTP/1.1\n{\"cart_id\": \"<OTHER_USER_OR_PREDICTABLE_ID>\", \"payment_status\": \"<REDACTED>\"}"
    },
    {
      id: "muhurth-chained-ato",
      title: "Chained Attack: Information Disclosure Leading to Session Hijacking, Store ID & CSRF Token Account Takeover",
      severity: "CRITICAL",
      affectedComponent: "muhurth · Session, Store ID & CSRF Workflow",
      cwe: "CWE-287 · CWE-384 · CWE-352",
      owasp: "OWASP A01:2021 · A07:2021",
      category: "Account Takeover Chain",
      explanation: "Chained sensitive information disclosure exposing store identifiers, session context, and CSRF tokens into a complete account takeover vector.",
      impact: "Full unauthorized access to victim accounts and storefront state-changing actions.",
      remediation: "Eliminate sensitive session/CSRF token leakage in public responses, bind CSRF tokens strictly per session, and rotate session identifiers on state transitions.",
      cvssScore: "9.0 (Critical)",
      reportFile: "muhurth/Chained Attack_ Information Disclosure leading to Session Hijacking, store id & CSRF Token Account Takeover.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/muhurth/Chained%20Attack_%20Information%20Disclosure%20leading%20to%20Session%20Hijacking%2C%20store%20id%20%26%20CSRF%20Token%20Account%20Takeover.pdf"
    },
    {
      id: "shopdrawn-shopify-token",
      title: "Shopify Access Token Exposure Leading to Unauthenticated Cart Manipulation & Checkout URL Generation",
      severity: "CRITICAL",
      affectedComponent: "shopdrawn · Storefront & Checkout Token Surface",
      cwe: "CWE-798 · CWE-284",
      owasp: "OWASP API2:2023 · API1:2023",
      category: "Secret & Token Exposure",
      explanation: "Exposed storefront/access tokens allowed unauthenticated API callers to create arbitrary carts, tamper with items, and generate valid checkout URLs externally.",
      impact: "Unauthorized storefront API usage, automated cart abuse, and checkout flow manipulation.",
      remediation: "Scope storefront tokens minimally, proxy privileged checkout generation through authenticated backend routes, and revoke over-privileged credentials.",
      cvssScore: "8.8 (High / Critical)",
      reportFile: "shopdrawn/Shopify Access Token Exposure Leading to Unauthenticated Cart Manipulation and Checkout URL Generation.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/shopdrawn/Shopify%20Access%20Token%20Exposure%20Leading%20to%20Unauthenticated%20Cart%20Manipulation%20and%20Checkout%20URL%20Generation.pdf"
    },
    {
      id: "ourdve-ucp-mcp-ssrf",
      title: "Server-Side Request Forgery (SSRF) in UCP/MCP Agent Profile Discovery Mechanism",
      severity: "HIGH",
      affectedComponent: "ourdve.com · UCP/MCP Agent Profile Discovery Endpoint",
      cwe: "CWE-918",
      owasp: "OWASP A10:2021 · Server-Side Request Forgery",
      category: "Server-Side Request Forgery",
      explanation: "The Universal Commerce Protocol (UCP) / Model Context Protocol (MCP) agent profile discovery handler accepted external profile URLs without strict host allowlisting, triggering server-side outbound requests.",
      impact: "Enables internal service probing, metadata inspection risk, and outbound network pivoting from the commerce backend.",
      remediation: "Enforce strict domain allowlists, resolve and block RFC1918/link-local/loopback IP ranges before fetching, and disable HTTP redirects on server-side fetchers.",
      cvssScore: "8.2 (High)",
      reportFile: "ourdve.com/Server-Side Request Forgery (SSRF) in UCP_MCP Agent Profile Discovery Mechanism.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/ourdve.com/Server-Side%20Request%20Forgery%20(SSRF)%20in%20UCP_MCP%20Agent%20Profile%20Discovery%20Mechanism.pdf",
      codeSnippet: "# Real Report: ourdve.com/Server-Side Request Forgery (SSRF) in UCP_MCP Agent Profile Discovery Mechanism.pdf\n# Sanitized concept:\nAgent discovery parameter supplied -> backend issued outbound HTTP request to controlled listener."
    },
    {
      id: "mytabi-cart-integer-overflow",
      title: "Unbounded Cart Quantity Enables Integer Overflow in Cart Total Coupon Calculations",
      severity: "HIGH",
      affectedComponent: "mytabi.in · Cart Quantity & Coupon Calculation Engine",
      cwe: "CWE-190 · CWE-840",
      owasp: "OWASP API6:2023 · Unrestricted Access to Sensitive Business Flows",
      category: "Business Logic & Arithmetic",
      explanation: "Missing upper-bound quantity validation on cart update endpoints allowed extreme item quantities that triggered arithmetic overflow / unexpected total reductions when paired with coupon logic.",
      impact: "Severe pricing calculation distortion, invalid negative or near-zero totals, and checkout financial integrity risk.",
      remediation: "Enforce strict positive integer bounds (e.g., max 1–99 units per SKU), use arbitrary-precision or 64-bit checked arithmetic, and reject overflowing totals server-side.",
      cvssScore: "8.1 (High)",
      reportFile: "mytabi.in/Unbounded Cart Quantity Enables Integer Overflow in Cart Total Coupon Calculations.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/mytabi.in/Unbounded%20Cart%20Quantity%20Enables%20Integer%20Overflow%20in%20Cart%20Total%20Coupon%20Calculations.pdf"
    },
    {
      id: "isharya-subdomain-takeover",
      title: "Subdomain Takeover (Mailgun) & Unclaimed DNS CNAME Records",
      severity: "HIGH",
      affectedComponent: "isharya.com · perona.com (dev) · markety.ai",
      cwe: "CWE-350 · CWE-284",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "Subdomain Takeover",
      explanation: "Dangling DNS CNAME records pointed to unclaimed external Mailgun / cloud hosting endpoints, allowing third parties to claim the subdomain under the primary brand namespace.",
      impact: "Enables trusted-domain phishing, cookie/session interference across parent scopes, and brand impersonation.",
      remediation: "Remove dangling CNAME/A DNS records immediately when deprovisioning SaaS integrations and audit subdomain records continuously.",
      cvssScore: "7.8 (High)",
      reportFile: "isharya.com/Subdomain Takeover (Mailgun).pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/isharya.com/Subdomain%20Takeover%20(Mailgun).pdf"
    },
    {
      id: "shopdrawn-auth-otp-bypass",
      title: "Authentication Bypass via Response Manipulation & OTP Verification Flaws",
      severity: "HIGH",
      affectedComponent: "shopdrawn · muhurth · crafttatva.com · sanhi · thebetterhome",
      cwe: "CWE-287 · CWE-305",
      owasp: "OWASP A07:2021 · Identification & Authentication Failures",
      category: "Authentication Bypass",
      explanation: "Client-trusted authentication and OTP verification responses allowed intercepting failed verification payloads and rewriting response flags or bypassing OTP state checks to gain session access.",
      impact: "Unauthorized account access without possessing a valid one-time passcode or password.",
      remediation: "Issue authenticated session tokens strictly on verified server-side OTP checks rather than relying on client-parsed boolean response flags.",
      cvssScore: "8.0 (High)",
      reportFile: "shopdrawn/Authentication Bypass via Response Manipulation.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/shopdrawn/Authentication%20Bypass%20via%20Response%20Manipulation.pdf"
    },
    {
      id: "shopdrawn-stored-xss",
      title: "Stored Cross-Site Scripting (XSS) & Missing Cookie Flags",
      severity: "HIGH",
      affectedComponent: "shopdrawn · ourdve.com · mytabi.in · Storefront Inputs",
      cwe: "CWE-79",
      owasp: "OWASP A03:2021 · Injection",
      category: "Stored Cross-Site Scripting",
      explanation: "Unsanitized user input persisted across storefront/profile fields executed arbitrary JavaScript in victim browsers, compounded by missing HttpOnly cookie attributes.",
      impact: "Session cookie theft, unauthorized DOM actions on behalf of authenticated shoppers/admins, and client-side script execution.",
      remediation: "Apply context-aware output encoding, sanitize rich input via allowlist parsers, enforce strict CSP, and mark sensitive cookies HttpOnly.",
      cvssScore: "7.6 (High)",
      reportFile: "ourdve.com/Stored XSS and the missing cookie flags.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/ourdve.com/Stored%20XSS%20and%20the%20missing%20cookie%20flags.pdf"
    },
    {
      id: "ikkatdoor-predictable-session-waf",
      title: "Predictable Session ID Generation Leading to Session Hijacking & WAF Security Bypass",
      severity: "MEDIUM",
      affectedComponent: "ikkatdoor.com · shopdrawn · Session Token Generator",
      cwe: "CWE-330 · CWE-384",
      owasp: "OWASP A07:2021 · Identification & Auth Failures",
      category: "Auth, IDOR & Data Exposure",
      explanation: "Sequential or low-entropy session/cart token patterns enabled predicting valid active identifiers and bypassing rate/WAF checks via forged session state.",
      impact: "Potential unauthorized cart/session access and predictability across concurrent storefront sessions.",
      remediation: "Generate session and cart identifiers using a cryptographically secure PRNG (CSPRNG) with at least 128 bits of entropy.",
      cvssScore: "6.8 (Medium)",
      reportFile: "ikkatdoor.com/Predictable Session ID Generation and Manipulation Leading to Valid Session Hijacking and WAF Security Bypass.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/ikkatdoor.com/Predictable%20Session%20ID%20Generation%20and%20Manipulation%20Leading%20to%20Valid%20Session%20Hijacking%20and%20WAF%20Security%20Bypass.pdf"
    },
    {
      id: "ampm-cors-wildcard",
      title: "CORS Misconfiguration (Access-Control-Allow-Origin: *) & Missing CSRF",
      severity: "MEDIUM",
      affectedComponent: "ampm · katansi.com · muhurth · uddstudio.com · miduty.in",
      cwe: "CWE-942 · CWE-352",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "CORS Misconfiguration",
      explanation: "Overly permissive `Access-Control-Allow-Origin` reflection or wildcard policies on sensitive API endpoints combined with missing anti-CSRF protections on state-changing requests.",
      impact: "Allows untrusted external origins to issue cross-origin API reads or trigger unauthorized state modifications in authenticated browser contexts.",
      remediation: "Restrict `Access-Control-Allow-Origin` to an explicit static allowlist of trusted origins and enforce SameSite + anti-CSRF token validation.",
      cvssScore: "6.1 (Medium)",
      reportFile: "ampm/CORS Misconfiguration (Access-Control-Allow-Origin_ _).pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/ampm/CORS%20Misconfiguration%20(Access-Control-Allow-Origin_%20_).pdf"
    },
    {
      id: "gioia-rate-limiting",
      title: "Missing Rate Limiting on Account, OTP & Promo Endpoints",
      severity: "MEDIUM",
      affectedComponent: "gioia.in · twsearbuds.com · ikkatdoor.com",
      cwe: "CWE-307 · CWE-770",
      owasp: "OWASP API4:2023 · Unrestricted Resource Consumption",
      category: "Rate Limiting & Anti-Bot",
      explanation: "Unthrottled authentication, OTP verification, and discount endpoints permitted high-frequency automated requests without lockout or sliding-window throttling.",
      impact: "Enables automated brute-force, OTP/coupon enumeration, and SMS/email flooding abuse.",
      remediation: "Enforce per-IP and per-account rate limits, progressive delays, and short-lived single-use verification tokens.",
      cvssScore: "5.8 (Medium)",
      reportFile: "gioia.in/rate limiting.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/gioia.in/rate%20limiting.pdf"
    },
    {
      id: "shopdrawn-cookie-flags-headers",
      title: "Missing Secure & HttpOnly Cookie Flags, Clickjacking & CSP Hardening",
      severity: "LOW",
      affectedComponent: "shopdrawn · ltfoods · markety.ai · ayurblends",
      cwe: "CWE-614 · CWE-1004 · CWE-1021",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "Headers, Cookies & Dependencies",
      explanation: "Session cookies lacked `Secure`, `HttpOnly`, and `SameSite` flags while storefront views omitted `Content-Security-Policy` (`frame-ancestors`) and `X-Frame-Options` headers.",
      impact: "Increases exposure to client-side script cookie access, unencrypted cookie transmission, and clickjacking UI redress attacks.",
      remediation: "Set `Secure; HttpOnly; SameSite=Lax` on session cookies and deploy `X-Frame-Options: DENY` with a strict CSP.",
      cvssScore: "3.7 (Low)",
      reportFile: "shopdrawn/MISSING SECURE & HTTPONLY FLAGS.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/shopdrawn/MISSING%20SECURE%20%26%20HTTPONLY%20FLAGS.pdf"
    },
    {
      id: "isharya-outdated-js-swiper",
      title: "Outdated Third-Party JS Libraries (UA-Parser-JS 0.7.30 & Swiper Prototype Pollution)",
      severity: "LOW",
      affectedComponent: "isharya.com · sva · mytabi.in · kinkolabs.co",
      cwe: "CWE-1104 · CWE-1321",
      owasp: "OWASP A06:2021 · Vulnerable and Outdated Components",
      category: "Headers, Cookies & Dependencies",
      explanation: "Storefront frontend bundles shipped outdated versions of `ua-parser-js` (0.7.30) and `Swiper` exhibiting known prototype pollution / client-side dependency advisories.",
      impact: "Exposes storefront pages to client-side prototype pollution gadgets and known dependency vulnerabilities.",
      remediation: "Upgrade `ua-parser-js` and `Swiper` to patched releases and integrate automated npm/CDN dependency auditing.",
      cvssScore: "3.9 (Low)",
      reportFile: "isharya.com/Outdated Third-Party JavaScript Libraries UA-Parser-JS version 0.7.30,Swiper older version.pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/isharya.com/Outdated%20Third-Party%20JavaScript%20Libraries%20UA-Parser-JS%20version%200.7.30%2CSwiper%20older%20version.pdf"
    },
    {
      id: "papadontpreach-nel-email-recon",
      title: "Cloudflare NEL (Network Error Logging), DMARC Policy & Attack Surface Recon",
      severity: "INFORMATIVE",
      affectedComponent: "papadontpreach · crafttatva.com · ourdve.com · wingreensworld",
      cwe: "CWE-200",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "Recon & Surface Intelligence",
      explanation: "Surface reconnaissance and infrastructure configuration reviews identifying Cloudflare Network Error Logging (NEL) headers, weak DMARC/email spoofing controls, and autoconfig/Exim version disclosures.",
      impact: "Assists attackers with domain reconnaissance, email spoofing pretexts, and infrastructure fingerprinting.",
      remediation: "Enforce strict DMARC (`p=reject`), sanitize verbose service banners/autoconfig endpoints, and review NEL telemetry policies.",
      cvssScore: "0.0 (Informative)",
      reportFile: "papadontpreach/cloudflare nel( network error logging).pdf",
      githubUrl: "https://github.com/dineshannem/cybersecurity/blob/main/papadontpreach/cloudflare%20nel(%20network%20error%20logging).pdf"
    }
  ] as VulnerabilityFinding[],

  methodology: [
    {
      number: "01",
      title: "Scope Definition",
      subtitle: "Rules of Engagement & Boundaries",
      description: "Confirming authorized in-scope domains, API hosts, testing windows, and out-of-bounds systems before initiating any security activity.",
      activities: ["In-scope asset verification", "Rules of engagement review", "Rate & safety guardrails", "Test account provisioning"],
      deliverables: "Signed Scope Matrix & Safety Boundaries",
      defensiveRecommendations: "Maintain an authoritative external asset inventory with clear bug-bounty or engagement scope policies."
    },
    {
      number: "02",
      title: "Reconnaissance",
      subtitle: "Passive Surface & DNS Intelligence",
      description: "Gathering passive DNS records, SPF/MX policies, TLS certificate SANs, and public technology indicators without intrusive scanning.",
      activities: ["Passive DNS & CT logs", "SPF/MX hygiene checks", "TLS SAN inspection", "Edge CDN/WAF identification"],
      deliverables: "Attack Surface & Asset Map",
      defensiveRecommendations: "Audit DNS records and certificate transparency logs regularly to avoid leaking staging or origin endpoints."
    },
    {
      number: "03",
      title: "Enumeration",
      subtitle: "Endpoints, Roles & Route Discovery",
      description: "Cataloging web routes, administrative interfaces, reverse-proxy behaviors, and authentication entry points within authorized scope.",
      activities: ["Directory & route discovery", "OpenAPI/Swagger review", "HTTP method & header audit", "Path normalization checks"],
      deliverables: "Endpoint & Role Inventory",
      defensiveRecommendations: "Disable directory indexing, remove unused debug endpoints, and normalize URLs before access-control checks."
    },
    {
      number: "04",
      title: "API & Application Mapping",
      subtitle: "Postman Flows & State Modeling",
      description: "Organizing web and mobile REST/GraphQL requests in Postman collections to map user roles, tokens, and multi-step business workflows.",
      activities: ["Postman collection modeling", "JWT/session token tagging", "Checkout & order state mapping", "Sensitive parameter tagging"],
      deliverables: "Structured API Security Collection",
      defensiveRecommendations: "Enforce central schema validation and document every authenticated API endpoint with explicit role requirements."
    },
    {
      number: "05",
      title: "Vulnerability Discovery",
      subtitle: "Business Logic & OWASP Probing",
      description: "Systematically evaluating BOLA/IDOR, mass assignment, business logic flaws, injection points, and rate-limiting gaps.",
      activities: ["Price & quantity tampering tests", "Dual-token BOLA/IDOR matrix", "Mass assignment checks", "Input sanitization testing"],
      deliverables: "Candidate Security Weaknesses",
      defensiveRecommendations: "Validate all pricing, state transitions, and object ownership exclusively server-side."
    },
    {
      number: "06",
      title: "Manual Validation",
      subtitle: "Zero False Positives",
      description: "Reproducing every candidate finding manually in Burp Repeater or Postman to confirm exploitability boundaries without automated noise.",
      activities: ["Manual payload verification", "Cross-account impact check", "False-positive elimination", "Boundary constraint testing"],
      deliverables: "Validated Finding Set",
      defensiveRecommendations: "Adopt defense-in-depth checks inside backend controllers rather than relying solely on client or proxy filtering."
    },
    {
      number: "07",
      title: "Risk Assessment",
      subtitle: "CVSS v3.1 & Business Context",
      description: "Evaluating true financial, privacy, and operational risk across Critical, High, Medium, Low, and Informative severity tiers.",
      activities: ["CVSS v3.1 vector scoring", "CWE & OWASP classification", "PII / financial impact grading", "Remediation priority ranking"],
      deliverables: "Risk-Ranked Triage Summary",
      defensiveRecommendations: "Prioritize Critical/High authorization and payment integrity fixes ahead of low-impact hardening items."
    },
    {
      number: "08",
      title: "Proof of Concept Documentation",
      subtitle: "Safe, Reproducible Evidence",
      description: "Recording clean, non-destructive HTTP request/response traces and sanitized reproduction steps that avoid customer data exposure.",
      activities: ["Sanitized curl/Postman PoCs", "Minimal-impact evidence", "State restoration verification", "Visual/trace annotation"],
      deliverables: "Sanitized PoC Evidence Package",
      defensiveRecommendations: "Include automated regression tests derived from PoCs in CI/CD pipelines to prevent reintroduction."
    },
    {
      number: "09",
      title: "Defensive Recommendations",
      subtitle: "Code & Infrastructure Hardening",
      description: "Crafting actionable code-level validation rules, edge IP allowlisting policies, security headers, and SOC alerting detections.",
      activities: ["DTO allowlist code fixes", "WAF & origin IP allowlists", "CSP/HSTS header policies", "SOC log detection rules"],
      deliverables: "Developer & Ops Hardening Guide",
      defensiveRecommendations: "Apply principle of least privilege, strip untrusted forwarding headers, and enforce mTLS between edge and origin."
    },
    {
      number: "10",
      title: "Reporting and Remediation",
      subtitle: "Disclosure & Fix Verification",
      description: "Delivering clear executive and technical reports followed by regression verification after engineering teams deploy patches.",
      activities: ["Submission-ready report", "Engineering triage walkthrough", "Patch regression replay", "Closure confirmation"],
      deliverables: "Final Report & Verified Closure",
      defensiveRecommendations: "Schedule periodic re-assessments whenever checkout flows, API schemas, or edge proxy configurations change."
    }
  ] as MethodologyStep[],

  projects: [
    {
      id: "cf-origin-403-suite",
      title: "Edge Origin & Access-Control Verification Toolkit",
      securityDomain: "Header Analysis & Origin Hygiene",
      description: "Linux/Bash diagnostic toolkit built for authorized labs to inspect DNS/SPF/MX records, verify TLS SAN alignment, and check whether reverse-proxy paths consistently enforce 403 policies.",
      keyFeatures: [
        "Automated passive DNS (A/MX/TXT/SPF) parser for origin boundary review",
        "Safe Host-header curl verification helper for authorized test targets",
        "Structured HTTP header & URL canonicalization parity checker",
        "Clean JSON/CLI comparison of response codes and header behavior"
      ],
      securityOutcome: "Standardized reproducible verification workflows supporting structured security reporting.",
      technologies: ["Bash", "cURL", "Dig / DNS", "jq", "Kali Linux"],
      githubUrl: "https://github.com/dineshannem/cybersecurity",
      status: "Active Lab"
    },
    {
      id: "postman-ecom-audit",
      title: "E-Commerce API Security Postman Suite",
      securityDomain: "Postman API Security",
      description: "Reusable Postman collections and test scripts created for auditing staging e-commerce checkout integrity, coupon logic, rate limits, and BOLA/IDOR authorization boundaries.",
      keyFeatures: [
        "Dual-token environment runner for horizontal BOLA/IDOR verification",
        "Pre-request scripts for JWT structure and expiration checks",
        "Schema validation test cases for mass assignment detection",
        "Automated burst testing templates for auth and promo rate limits"
      ],
      securityOutcome: "Accelerated repeatable REST API security testing across complex multi-step checkout pipelines.",
      technologies: ["Postman", "JavaScript", "REST APIs", "Burp Suite", "OWASP API Top 10"],
      githubUrl: "https://github.com/dineshannem/cybersecurity",
      status: "Completed"
    },
    {
      id: "soc-log-analyzer",
      title: "SOC Access-Log & Anomaly Triage Utility",
      securityDomain: "SOC Operations & Blue Team",
      description: "Command-line utility for parsing Nginx/Apache and reverse-proxy logs to surface spoofed override headers, path normalization probes, and HTTP 401/403/429 bursts.",
      keyFeatures: [
        "Detects unexpected X-Original-URL / X-Rewrite-URL override headers",
        "Aggregates high-frequency 401/403/429 status bursts by source IP",
        "Flags encoded path-traversal and injection patterns in query logs",
        "Outputs timestamped triage summaries for SOC analysts"
      ],
      securityOutcome: "Connects offensive web testing insights directly to actionable SOC detection rules.",
      technologies: ["Linux CLI", "Bash", "Grep / Awk", "Regex", "Nginx Logs"],
      githubUrl: "https://github.com/dineshannem/cybersecurity",
      status: "Completed"
    }
  ] as ProjectItem[],

  certifications: [
    {
      id: "cert-vapt-foundations",
      title: "Web Application Security & API VAPT Track",
      issuer: "Practical Labs & Independent Study",
      date: "2026",
      status: "Completed",
      topics: ["OWASP Top 10", "E-Commerce Logic Testing", "Postman API Auditing", "CWE & CVSS Reporting"]
    },
    {
      id: "cert-linux-networking",
      title: "Linux System Administration & Network Defense",
      issuer: "Technical Coursework & Labs",
      date: "2026",
      status: "Coursework",
      topics: ["Kali Linux & Bash", "TCP/IP & HTTP/2", "DNS & TLS Inspection", "SOC Log Analysis"]
    }
  ] as CertificationItem[],

  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Technology (B.Tech), Computer Science & Engineering",
      institution: "Undergraduate Engineering Program",
      timeline: "2022 - 2026",
      highlights: [
        "Core academic coursework in Computer Networks, Operating Systems, Information Security, and Cryptography",
        "Independent practical focus on E-Commerce VAPT, REST API penetration testing with Postman, and defense-in-depth",
        "Built reproducible Linux security tooling and structured OWASP/CWE vulnerability write-ups"
      ]
    }
  ] as EducationItem[]
};
