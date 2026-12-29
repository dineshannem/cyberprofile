import React, { useState, useRef, useEffect } from 'react';
import { Mail, Linkedin, Github, Download, Check, Send, AlertCircle, Loader2 } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';
import { CyberDataStreamRibbon } from './CyberAnimations';

interface ContactSectionProps {
  onOpenResumeModal: () => void;
}

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mldwelnn';

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenResumeModal }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'VAPT Engagement',
    message: '',
    website: ''
  });

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_DATA.personal.email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setErrorMsg(`Direct email: ${PROFILE_DATA.personal.email}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.website.trim().length > 0) {
      setErrorMsg('Submission rejected by spam protection.');
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMsg('Please enter your name (2–120 characters).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 160) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (trimmedMessage.length < 10 || trimmedMessage.length > 3000) {
      setErrorMsg('Please enter message details (10–3000 characters).');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          _replyto: trimmedEmail,
          subject: formData.subject,
          _subject: `[Portfolio] ${formData.subject} — ${trimmedName}`,
          message: trimmedMessage,
          _gotcha: formData.website
        })
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Array<{ message?: string }>;
      };

      if (!res.ok || payload.ok === false) {
        const apiError =
          payload.errors?.[0]?.message ||
          payload.error ||
          'Failed to send message. Please email directly.';
        setErrorMsg(apiError);
        return;
      }

      const refCode = `MSG-${Date.now().toString(36).slice(-5).toUpperCase()}`;
      setSubmittedRef(refCode);
    } catch {
      setErrorMsg(`Network error. Please email directly at ${PROFILE_DATA.personal.email}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-14 border-t border-white/[0.08] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <div>
          <div className="font-mono text-xs text-emerald-400 mb-1">Direct Channels</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Get In Touch
          </h2>
        </div>

        <CyberDataStreamRibbon />

        {/* Single-Elevation Split Frame */}
        <div className="rounded-xl bg-[#0c1118]/95 border border-white/[0.08] overflow-hidden grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
          {/* Left Direct Channels (Hairline List) */}
          <div className="lg:col-span-5 divide-y divide-white/[0.08] font-mono text-xs flex flex-col justify-between">
            <div className="p-6 space-y-2.5">
              <div className="text-slate-400">Direct Email</div>
              <div className="text-sm font-semibold text-emerald-400 break-all">
                {PROFILE_DATA.personal.email}
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-3 py-1.5 rounded-md bg-[#070a0f] hover:bg-white/[0.05] text-slate-200 border border-white/[0.08] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Mail className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
              </button>
            </div>

            <a
              href={PROFILE_DATA.personal.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-4 hover:bg-white/[0.03] text-slate-200 hover:text-emerald-400 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Linkedin className="w-4 h-4 text-sky-400" />
                <span>LinkedIn</span>
              </span>
              <span>→</span>
            </a>

            <a
              href={PROFILE_DATA.personal.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-4 hover:bg-white/[0.03] text-slate-200 hover:text-emerald-400 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Github className="w-4 h-4 text-emerald-400" />
                <span>GitHub Security Repo</span>
              </span>
              <span>→</span>
            </a>

            <button
              type="button"
              onClick={onOpenResumeModal}
              className="w-full px-6 py-4 hover:bg-white/[0.03] text-emerald-300 flex items-center justify-between transition-colors font-semibold cursor-pointer text-left"
            >
              <span className="flex items-center gap-2.5">
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Download Resume PDF</span>
              </span>
              <span>↓</span>
            </button>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-6">
            {submittedRef ? (
              <div className="p-6 text-center font-mono space-y-3">
                <div className="text-base font-bold text-white">Message Sent</div>
                <div className="text-xs text-slate-300">
                  Your inquiry has been delivered directly to {PROFILE_DATA.personal.shortName}'s inbox. Dinesh will respond quickly ASAP!
                </div>
                <div className="text-xs text-sky-300 tabular-nums">Confirmation: {submittedRef}</div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setFormData({ name: '', email: '', subject: 'VAPT Engagement', message: '', website: '' });
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-[#070a0f] font-semibold text-xs cursor-pointer"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form
                action={FORMSPREE_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                className="space-y-4 font-mono text-xs"
              >
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-[#070a0f] border border-rose-500/40 text-rose-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="hidden" aria-hidden="true">
                  <input
                    id="contact-website-gotcha"
                    type="text"
                    name="_gotcha"
                    aria-label="Leave this field empty"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={e => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="contact-name" className="block text-slate-400 mb-1.5">Name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      disabled={submitting}
                      placeholder="Your name"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2.5 bg-[#070a0f] border border-white/[0.08] rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-slate-400 mb-1.5">Email</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      disabled={submitting}
                      placeholder="you@domain.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2.5 bg-[#070a0f] border border-white/[0.08] rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-slate-400 mb-1.5">Subject</label>
                  <select
                    id="contact-subject"
                    name="subject"
                    disabled={submitting}
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#070a0f] border border-white/[0.08] rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="VAPT Engagement">VAPT &amp; Web Application Security</option>
                    <option value="API Security">REST API Penetration Testing</option>
                    <option value="SOC Opportunity">SOC &amp; Defensive Engineering</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-slate-400 mb-1.5">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    disabled={submitting}
                    rows={4}
                    placeholder="Scope or inquiry details..."
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#070a0f] border border-white/[0.08] rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#070a0f] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
