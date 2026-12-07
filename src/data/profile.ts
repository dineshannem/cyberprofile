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
  trackCategory: 'Web & Logic' | 'API Security' | 'Edge & Origin' | 'Linux & SOC';
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: string;
  status: 'Hands-On Labs' | 'Ongoing Labs';
  topics: string[];
  labDrills: string[];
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
    primaryTitle: "Cybersecurity Engineer (Employee @ Rednek) | VAPT & API Pentester",
    secondaryTitles: "Rednek Employee · B.Tech ECE (2021–2025) · SOC Analyst · Linux & Security Enthusiast",
    company: "Rednek",
    companyWebsite: "https://rednek.in/",
    employmentType: "Employee (Since March 2, 2026)",
    tagline: "SECURING THE DIGITAL FRONTIER.",
    supportingCopy:
      "Cybersecurity & VAPT Engineer (Employee at Rednek since March 2, 2026) and B.Tech ECE (2021–2025) graduate. I investigate attack surfaces, validate application & API security, and help teams harden digital environments.",
    alternativeTagline: "Rednek Employee Since March 2, 2026 · B.Tech ECE (2021–2025)",
    careerStartDate: "2026-03-02",
    focusTrack: "Multi-Portal Hands-On Labs",
    primaryDomain: "E-Commerce Web Applications",
    location: "India / Remote",
    email: "annemdinesh4@gmail.com",
    githubUrl: "https://github.com/dinesh-annem",
    linkedinUrl: "https://linkedin.com/in/dinesh-annem",
    resumeUrl: "/resume.pdf",
    bio: "Cybersecurity Engineer working as an employee at Rednek (https://rednek.in/) since March 2, 2026, and B.Tech Electronics and Communication Engineering (ECE, 2021–2025) student/graduate. Focused on Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, e-commerce application workflows, and edge/origin defense verification — trained through hands-on labs across multiple security portals, with Employee of the Month and Employee of the Quarter recognition and a 5 to 8 progression within 10 months at Rednek."
  },

  reportOverview: {
    totalLabel: "Sanitized Security Research & VAPT Coverage",
    periodLabel: "Employee at Rednek since March 2, 2026",
    domainFocus: "E-Commerce Web Applications & REST APIs",
    severities: [
      {
        severity: "CRITICAL",
        description: "Authentication bypasses, checkout price integrity flaws, unprotected origin server exposure, and cross-account object access (BOLA).",
        focusExamples: "Checkout Logic · BOLA · Origin Exposure"
      },
      {
        severity: "HIGH",
        description: "Stored XSS in customer/merchant portals, reverse-proxy access control bypasses, broken session invalidation, and PII leaks.",
        focusExamples: "Access Bypass · Auth Flaws · PII Leaks"
      },
      {
        severity: "MEDIUM",
        description: "Missing anti-CSRF protections, weak API rate limiting, promo-code enumeration vectors, and permissive CORS policies.",
        focusExamples: "Rate Limiting · CSRF · CORS"
      },
      {
        severity: "LOW",
        description: "Missing defensive security headers (CSP, HSTS, X-Frame-Options), verbose server banners, and cookie flag hardening.",
        focusExamples: "Security Headers · Cookie Flags"
      },
      {
        severity: "INFORMATIVE",
        description: "Attack surface hygiene observations, passive technology banner disclosures, SPF/DMARC advisories, and hardening notes.",
        focusExamples: "Surface Hygiene · DNS Policy · Advisories"
      }
    ] as ReportTierStat[]
  },

  about: {
    summary: "Working as a full-time employee at Rednek (https://rednek.in/) since March 2, 2026 while carrying forward my B.Tech Electronics and Communication Engineering (ECE, 2021–2025) foundation, I specialize in offensive web application and REST API security testing across modern e-commerce platforms — trained across multiple hands-on lab portals.",
    pillars: [
      {
        title: "E-Commerce Web VAPT",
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
      title: "E-Commerce Web Application Assessments",
      category: "Primary Domain · Critical to Informative",
      scope: "Storefronts, Carts, Coupons, Checkout & Order Workflows",
      confidentialityNote: "All merchant identifiers and production payloads are strictly redacted under responsible disclosure.",
      description: "Conducted structured manual security evaluations across e-commerce applications since March 2, 2026, covering Critical, High, Medium, Low, and Informative vulnerability classifications.",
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
      id: "ecom-price-idor",
      title: "E-Commerce Checkout Price Tampering & Order BOLA",
      severity: "CRITICAL",
      affectedComponent: "POST /api/v2/checkout/confirm · Order Receipt Endpoint",
      cwe: "CWE-639 · CWE-840",
      owasp: "OWASP API1:2023 · API3:2023",
      category: "E-Commerce Business Logic",
      explanation: "Illustrative sanitized example: trusting client-supplied unit prices or unverified order identifiers in checkout API requests allowed order confirmation with modified totals and cross-account order retrieval.",
      impact: "Potential financial integrity loss on transactions and unauthorized disclosure of customer order details.",
      remediation: "Recompute all cart totals strictly server-side from authoritative catalog records and enforce authenticated ownership checks on every order lookup.",
      cvssScore: "9.1 (Critical)",
      codeSnippet: "POST /api/v2/checkout/confirm HTTP/1.1\nAuthorization: Bearer <sanitized_token>\n\n{\"cartId\": 8821, \"overrideAmount\": 1.00, \"currency\": \"INR\"}\n// Sanitized PoC trace: server accepted client-supplied total without catalog recalculation."
    },
    {
      id: "cf-origin-ip-bypass",
      title: "WAF Bypass via Unfirewalled Origin Server Exposure",
      severity: "CRITICAL",
      affectedComponent: "Edge CDN / Origin Firewall Boundary (Port 443)",
      cwe: "CWE-284 · CWE-668",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "Origin Boundary Research",
      explanation: "Illustrative sanitized example: DNS/SPF/TLS records revealed an unprotected origin address that accepted direct Host-header HTTP requests, bypassing edge WAF inspection and rate controls.",
      impact: "Direct-to-origin traffic circumvents cloud WAF rulesets, bot filtering, and edge rate limits.",
      remediation: "Restrict origin ingress exclusively to verified edge proxy IP ranges, enable Authenticated Origin Pulls (mTLS), and rotate exposed origin addresses.",
      cvssScore: "8.8 (High / Critical)",
      codeSnippet: "# Sanitized verification concept (authorized target):\ncurl -I https://shop-target.example --resolve shop-target.example:443:<REDACTED_ORIGIN>\n# Direct origin response lacked edge proxy headers; fixed via strict firewall allowlist."
    },
    {
      id: "403-admin-bypass",
      title: "Proxy-Level 403 Bypass via Header & Path Normalization",
      severity: "HIGH",
      affectedComponent: "Reverse Proxy ACL / Backend Router",
      cwe: "CWE-285 · CWE-436",
      owasp: "OWASP A01:2021 · Broken Access Control",
      category: "Access Control · Proxy Routing",
      explanation: "Illustrative sanitized example: direct requests to an administrative route returned HTTP 403 at the proxy, while rewrite override headers (`X-Original-URL`) or non-canonical path segments reached the backend controller.",
      impact: "Unauthorized access to internal administrative status or export endpoints guarded solely by proxy path matching.",
      remediation: "Strip untrusted proxy rewrite headers at the edge and enforce role-based authorization directly inside backend route middleware.",
      cvssScore: "7.8 (High)",
      codeSnippet: "GET /public-ping HTTP/1.1\nHost: target-ecommerce.example\nX-Original-URL: /admin/export\n\n# Sanitized PoC trace: backend honored rewrite header before proxy ACL normalization."
    },
    {
      id: "postman-mass-assign",
      title: "API Mass Assignment on User Profile Update",
      severity: "HIGH",
      affectedComponent: "PATCH /api/v1/account/profile",
      cwe: "CWE-915",
      owasp: "OWASP API3:2023 · Broken Object Property Level Auth",
      category: "API Security · Schema Validation",
      explanation: "Illustrative sanitized example: submitting undocumented JSON attributes (`isVerified: true`, `loyaltyTier: \"VIP\"`) in Postman caused the backend ORM to persist privileged account properties.",
      impact: "Unauthorized privilege or discount-tier elevation across user accounts.",
      remediation: "Bind request payloads to explicit DTO allowlists (e.g., strict Zod/Joi schemas) and strip unexpected properties server-side.",
      cvssScore: "7.5 (High)"
    },
    {
      id: "coupon-rate-limit",
      title: "Missing Rate Limit on OTP & Promo Validation API",
      severity: "MEDIUM",
      affectedComponent: "POST /api/v1/promo/validate · /api/auth/otp-verify",
      cwe: "CWE-307 · CWE-770",
      owasp: "OWASP A07:2021 · API4:2023",
      category: "Rate Limiting & Anti-Automation",
      explanation: "Illustrative sanitized example: testing promo and OTP verification endpoints revealed missing per-account and per-IP sliding-window rate throttling across repeated requests.",
      impact: "Enables automated coupon enumeration and brute-force verification attempts.",
      remediation: "Enforce per-user and per-IP sliding-window rate limits, short-lived single-use OTPs, and exponential lockout thresholds.",
      cvssScore: "5.9 (Medium)"
    },
    {
      id: "headers-csp-ecom",
      title: "Missing Clickjacking & CSP Defensive Headers",
      severity: "LOW",
      affectedComponent: "Account Settings Web Pages",
      cwe: "CWE-1021",
      owasp: "OWASP A05:2021 · Security Misconfiguration",
      category: "Defensive HTTP Headers",
      explanation: "Illustrative sanitized example: authenticated storefront account views omitted `Content-Security-Policy` frame-ancestors and `X-Frame-Options` directives.",
      impact: "Increases exposure to UI redressing / clickjacking framing on legacy browsers.",
      remediation: "Set `X-Frame-Options: DENY` and a restrictive `Content-Security-Policy` including `frame-ancestors 'none'`.",
      cvssScore: "3.7 (Low)"
    },
    {
      id: "informative-recon-intel",
      title: "Verbose Technology Banners & SPF Policy Advisory",
      severity: "INFORMATIVE",
      affectedComponent: "Secondary Marketing Subdomain & DNS TXT",
      cwe: "CWE-200",
      owasp: "OWASP A05:2021 · Info Exposure",
      category: "Surface Hygiene & Hardening",
      explanation: "Illustrative sanitized example: non-production host headers disclosed framework versions (`X-Powered-By`) alongside a soft-fail `~all` SPF record.",
      impact: "Minimal standalone impact, but assists attackers with technology fingerprinting and spoofing pretexts.",
      remediation: "Suppress `Server` and `X-Powered-By` headers at the gateway and enforce strict `-all` SPF with DMARC `p=reject`.",
      cvssScore: "0.0 (Informative)"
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
      githubUrl: "https://github.com/dinesh-annem",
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
      githubUrl: "https://github.com/dinesh-annem",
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
      githubUrl: "https://github.com/dinesh-annem",
      status: "Completed"
    }
  ] as ProjectItem[],

  certifications: [
    {
      id: "lab-web-ecommerce",
      title: "Web & E-Commerce Business Logic Labs",
      issuer: "Multiple Online Security Lab Portals · Practical Training",
      date: "2024 – Present",
      trackCategory: "Web & Logic",
      status: "Hands-On Labs",
      topics: ["OWASP Top 10", "Checkout & Cart Tampering", "Stored XSS & CSRF", "Auth & Session Flaws"],
      labDrills: [
        "Audited client-side price, quantity, and discount state manipulation scenarios",
        "Practiced horizontal and vertical IDOR / BOLA exploitation in multi-role store labs",
        "Tested coupon concurrency, race conditions, and anti-CSRF token validation bypasses"
      ]
    },
    {
      id: "lab-api-postman",
      title: "REST API & Postman Penetration Testing Labs",
      issuer: "Interactive API Security Portals · Self-Directed Labs",
      date: "2025 – Present",
      trackCategory: "API Security",
      status: "Hands-On Labs",
      topics: ["Postman Collections", "Dual-Token BOLA", "Mass Assignment", "JWT & Rate Limiting"],
      labDrills: [
        "Built dual-token Postman runners to isolate cross-account object access flaws",
        "Validated JSON DTO binding vulnerabilities and unexpected privilege field mutations",
        "Tested sliding-window rate-limit gaps across OTP verification and promo APIs"
      ]
    },
    {
      id: "lab-waf-origin",
      title: "WAF Bypass, Header & Origin Boundary Labs",
      issuer: "Proxy & Infrastructure Security Lab Portals",
      date: "2025 – Present",
      trackCategory: "Edge & Origin",
      status: "Hands-On Labs",
      topics: ["403 Access-Control Testing", "URL Normalization", "DNS / SPF Hygiene", "TLS & Origin Isolation"],
      labDrills: [
        "Tested X-Original-URL, X-Rewrite-URL, and path canonicalization parser discrepancies",
        "Correlated public DNS/SPF/TLS SAN records to identify unfirewalled origin exposures",
        "Verified strict edge proxy allowlists and Authenticated Origin Pull configurations"
      ]
    },
    {
      id: "lab-linux-soc",
      title: "Linux CLI, Networking & SOC Defense Labs",
      issuer: "Blue Team & Linux Practice Portals",
      date: "2024 – Present",
      trackCategory: "Linux & SOC",
      status: "Ongoing Labs",
      topics: ["Kali Linux & Bash", "TCP/IP & Packet Triage", "Nginx / WAF Access Logs", "CWE & Remediation"],
      labDrills: [
        "Built Bash & curl pipelines for transparent HTTP diagnostics and socket checks",
        "Analyzed reverse-proxy access logs to spot spoofed override headers and 401/403 spikes",
        "Mapped lab findings to CWE IDs and verified defensive server-side patches"
      ]
    }
  ] as CertificationItem[],

  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Technology (B.Tech), Electronics and Communication Engineering (ECE)",
      institution: "Undergraduate Engineering Program (2021–2025 Batch)",
      timeline: "2021 - 2025",
      highlights: [
        "B.Tech ECE (2021–2025) student & graduate with analytical grounding in Digital Electronics, Signal Systems, Computer Networks, and Communication Protocols",
        "Transitioned engineering problem-solving into cybersecurity through extensive hands-on lab training across multiple online portals",
        "Currently employed at Rednek (https://rednek.in/) since March 2, 2026 performing VAPT, REST API security testing, and defensive engineering"
      ]
    }
  ] as EducationItem[]
};
