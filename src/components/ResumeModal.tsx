import React, { useState, useEffect } from 'react';
import { X, Download, FileText, Check, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { calculateCybersecurityExperience } from '../utils/experience';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

async function generateClientResumePdfBlob(): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 46;
  const maxWidth = 503;
  let y = 54;

  const ensureSpace = (needed = 40) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 50;
    }
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('ANNEM DINESH KUMAR REDDY', margin, y);
  y += 20;

  doc.setFontSize(11);
  doc.setTextColor(5, 150, 105);
  doc.text('Cybersecurity Engineer  |  VAPT Engineer  |  Penetration Tester  |  SOC Analyst', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Email: annemdinesh4@gmail.com   |   Employee @ Rednek (https://rednek.in/)   |   GitHub: github.com/dinesh-annem',
    margin,
    y
  );
  y += 12;

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(1);
  doc.line(margin, y, 549, y);
  y += 20;

  const addSectionHeading = (title: string) => {
    ensureSpace(36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(5, 150, 105);
    doc.text(title.toUpperCase(), margin, y);
    y += 15;
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(text, maxWidth);
    ensureSpace(wrapped.length * 13 + 8);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 13 + 10;
  };

  const addBullet = (lead: string, body: string) => {
    const fullText = `• ${lead}: ${body}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(fullText, maxWidth);
    ensureSpace(wrapped.length * 13 + 6);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 13 + 6;
  };

  addSectionHeading('Professional Summary');
  addParagraph(
    'Cybersecurity Engineer working as an employee at Rednek (https://rednek.in/) since March 2, 2026, with an academic foundation in B.Tech Electronics and Communication Engineering (ECE, 2021–2025). Specializes in Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, E-Commerce web application security, edge proxy/origin verification, and Linux-based security analysis backed by hands-on labs across multiple security portals. Recognized at Rednek with Employee of the Month and Employee of the Quarter honors alongside a 5 to 8 progression within 10 months.'
  );

  addSectionHeading('Employment & Core Specializations');
  addBullet(
    'Rednek — Employee, Cybersecurity & VAPT Engineer (Since March 2, 2026 | https://rednek.in/)',
    'Conducting web & e-commerce security assessments, REST API testing, edge boundary audits, and remediation verification.'
  );
  addBullet(
    'E-Commerce & Web VAPT',
    'Checkout workflow integrity, coupon & business-logic validation, horizontal/vertical IDOR/BOLA testing, and session hardening.'
  );
  addBullet(
    'API Penetration Testing',
    'Postman collection testing, dual-token authorization checks, JWT validation, mass assignment, and rate-limit testing.'
  );
  addBullet(
    'Bypass & Origin Research',
    'HTTP header analysis, URL normalization testing, DNS/SPF/TLS intelligence, and verifying origin firewall enforcement.'
  );
  addBullet(
    'Network & Defensive Stack',
    'Burp Suite, Postman, OWASP ZAP, Nmap, Wireshark, Nuclei, Gobuster, Kali Linux CLI, Bash, OWASP/CWE/CVE/CVSS.'
  );
  y += 6;

  addSectionHeading('Hands-On Lab Training (No Formal Certifications Claimed)');
  addBullet(
    'Multi-Portal Practical Security Labs',
    'Completed hands-on lab drills across multiple security training portals covering Web Logic, API Security, WAF/Proxy Bypasses, Linux CLI, and SOC Log Triage.'
  );
  y += 6;

  addSectionHeading('Education');
  addBullet(
    'Bachelor of Technology (B.Tech), Electronics and Communication Engineering (ECE) (2021 - 2025)',
    'Foundations in Electronics, Communication Systems, Computer Networks, and Operating Systems.'
  );

  return doc.output('blob');
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const exp = calculateCybersecurityExperience(PROFILE_DATA.personal.careerStartDate);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_DATA.personal.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setDownloadError(`Email: ${PROFILE_DATA.personal.email}`);
    }
  };

  const triggerBlobDownload = (pdfBlob: Blob) => {
    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'Annem_Dinesh_Kumar_Reddy_Cybersecurity_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
  };

  const handleDownloadResume = async () => {
    setDownloadError('');
    setDownloadDone(false);
    setDownloading(true);

    try {
      let pdfBlob: Blob | null = null;
      try {
        const response = await fetch(`${PROFILE_DATA.personal.resumeUrl}?t=${Date.now()}`, {
          cache: 'no-store'
        });
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/pdf')) {
          const arrayBuffer = await response.arrayBuffer();
          pdfBlob = new Blob([arrayBuffer], { type: 'application/pdf' });
        }
      } catch {
        // Fallback to instant client-side PDF generation below
      }

      if (!pdfBlob) {
        pdfBlob = await generateClientResumePdfBlob();
      }

      triggerBlobDownload(pdfBlob);
      setDownloadDone(true);
    } catch {
      setDownloadError('Could not generate PDF download. Try clicking Open PDF instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume Overview"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-[#0f0f12] border border-[#1f1f23] rounded max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative font-mono"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#1f1f23] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-[#050505] border border-[#1f1f23] text-emerald-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {PROFILE_DATA.personal.fullName}
              </h3>
              <div className="text-xs text-emerald-400">
                {PROFILE_DATA.personal.primaryTitle} Resume Overview
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume modal"
            className="p-2 rounded bg-[#050505] text-[#94a3b8] hover:text-white border border-[#1f1f23] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resume Overview Content */}
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] flex flex-wrap items-center justify-between gap-2 text-slate-300">
            <span>
              Employee @ Rednek (
              <a
                href={PROFILE_DATA.personal.companyWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:underline"
              >
                rednek.in
              </a>
              ):
            </span>
            <strong className="text-emerald-400 font-bold tabular-nums">{exp.formatted}</strong>
          </div>

          <div className="space-y-2">
            <div className="text-[#94a3b8] font-bold uppercase text-[10px]">
              Profile Snapshot:
            </div>
            <p className="text-slate-300 font-sans leading-relaxed text-sm bg-[#050505] p-4 rounded border border-[#1f1f23]">
              {PROFILE_DATA.personal.bio}
            </p>
          </div>

          <div className="space-y-1 text-slate-300 font-sans">
            <div className="font-mono text-[10px] text-[#94a3b8] uppercase font-bold">Key Domains & Credentials:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-[#050505] rounded border border-[#1f1f23] text-emerald-300">
                ✓ E-Commerce & Web VAPT
              </div>
              <div className="p-2.5 bg-[#050505] rounded border border-[#1f1f23] text-emerald-300">
                ✓ Postman REST API Testing
              </div>
              <div className="p-2.5 bg-[#050505] rounded border border-[#1f1f23] text-emerald-300">
                ✓ Multi-Portal Hands-On Lab Training
              </div>
              <div className="p-2.5 bg-[#050505] rounded border border-[#1f1f23] text-emerald-300">
                ✓ B.Tech ECE (2021–2025)
              </div>
            </div>
          </div>

          {downloadError && (
            <div className="p-3 rounded bg-[#050505] border border-rose-500/40 text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}
        </div>

        {/* Download & Actions */}
        <div className="pt-4 border-t border-[#1f1f23] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-4 py-2 rounded bg-[#050505] hover:bg-[#1f1f23] text-slate-300 text-xs font-mono border border-[#1f1f23] flex items-center gap-1.5 uppercase cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : null}
            <span>{copied ? 'Email Copied!' : 'Copy Contact Email'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={PROFILE_DATA.personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded bg-[#050505] hover:bg-[#141418] text-slate-200 hover:text-emerald-300 border border-[#1f1f23] text-xs font-mono flex items-center gap-1.5 uppercase"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open PDF</span>
            </a>

            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadResume}
              className="px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#050505] font-bold text-xs font-mono flex items-center gap-2 uppercase cursor-pointer"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : downloadDone ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>PDF Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download Resume PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
