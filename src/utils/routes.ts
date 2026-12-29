export const SECTION_IDS = [
  'hero',
  'experience',
  'about',
  'gallery',
  'findings',
  'tools',
  'assessments',
  'skills',
  'methodology',
  'linux',
  'game',
  'topology',
  'projects',
  'certifications',
  'education',
  'contact'
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_PATHS: Record<SectionId, string> = {
  hero: '/',
  experience: '/experience',
  about: '/about',
  gallery: '/gallery',
  findings: '/findings',
  tools: '/tools',
  assessments: '/assessments',
  skills: '/skills',
  methodology: '/methodology',
  linux: '/terminal',
  game: '/game',
  topology: '/topology',
  projects: '/projects',
  certifications: '/certifications',
  education: '/education',
  contact: '/contact'
};

export const SECTION_TITLES: Record<SectionId, string> = {
  hero: 'Annem Dinesh Kumar Reddy | Cybersecurity Engineer @ Rednek — VAPT & API Pentesting',
  experience: 'Experience — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  about: 'About — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  gallery: 'Lab Gallery — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  findings: 'Findings — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  tools: 'Tools — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  assessments: 'Assessments — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  skills: 'Skills — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  methodology: 'Methodology — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  linux: 'Terminal — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  game: 'SOC Panic Game — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  topology: 'Topology — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  projects: 'Projects — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  certifications: 'Labs & Training — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  education: 'Education — Annem Dinesh Kumar Reddy | Cybersecurity Engineer',
  contact: 'Contact — Annem Dinesh Kumar Reddy | Cybersecurity Engineer'
};

const PATH_TO_SECTION: Record<string, SectionId> = {
  '/': 'hero',
  '/home': 'hero',
  '/hero': 'hero',
  '/experience': 'experience',
  '/about': 'about',
  '/gallery': 'gallery',
  '/lab-gallery': 'gallery',
  '/findings': 'findings',
  '/vulnerabilities': 'findings',
  '/tools': 'tools',
  '/assessments': 'assessments',
  '/skills': 'skills',
  '/expertise': 'skills',
  '/methodology': 'methodology',
  '/terminal': 'linux',
  '/linux': 'linux',
  '/game': 'game',
  '/arcade': 'game',
  '/soc-panic': 'game',
  '/topology': 'topology',
  '/projects': 'projects',
  '/certifications': 'certifications',
  '/labs': 'certifications',
  '/education': 'education',
  '/contact': 'contact'
};

export function normalizePathname(pathname: string): string {
  const cleaned = pathname.toLowerCase().replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function getSectionPath(sectionId: SectionId): string {
  return SECTION_PATHS[sectionId] || '/';
}

export function resolveSectionFromLocation(
  pathname: string,
  hash: string
): { sectionId: SectionId; fromHash: boolean; isKnownPath: boolean } {
  const normalizedHash = hash.replace(/^#/, '').trim().toLowerCase();
  if (normalizedHash) {
    const hashAsPath = `/${normalizedHash}`;
    if (hashAsPath in PATH_TO_SECTION) {
      return { sectionId: PATH_TO_SECTION[hashAsPath], fromHash: true, isKnownPath: true };
    }
  }

  const normalizedPath = normalizePathname(pathname);
  if (normalizedPath in PATH_TO_SECTION) {
    return { sectionId: PATH_TO_SECTION[normalizedPath], fromHash: false, isKnownPath: true };
  }

  return { sectionId: 'hero', fromHash: false, isKnownPath: false };
}

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}
