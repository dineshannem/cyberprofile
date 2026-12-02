import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Linkedin, Github, FileText, Check, Send, Shield, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { PROFILE_DATA } from '../data/profile';

interface ContactSectionProps {
  onOpenResumeModal: () => void;
}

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
  const [submittedEmail, setSubmittedEmail] = useState<string>('');
  const [submittedName, setSubmittedName] = useState<string>('');
  const [submittedSubject, setSubmittedSubject] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_DATA.personal.email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setErrorMsg(`Copy failed. Direct email: ${PROFILE_DATA.personal.email}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        setErrorMsg(payload.error || 'Failed to transmit inquiry. Please try again.');
        return;
      }

      setSubmittedName(formData.name.trim());
      setSubmittedEmail(formData.email.trim());
      setSubmittedSubject(formData.subject);
      setSubmittedRef(payload.referenceId || 'INQ-CONFIRMED');
    } catch {
      setErrorMsg('Network error while transmitting message. Please retry or email directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-[#050505]/30 border-t border-[#1f1f23] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs mb-3 uppercase tracking-widest">
            <Mail className="w-3.5 h-3.5" />
            <span>Initiate Engagement</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Let's Secure Something
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Open for VAPT engagements, penetration testing roles, SOC analyst opportunities, and security assessments.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start max-w-6xl mx-auto">
          {/* Direct Contact Methods */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 space-y-6">
              <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Direct Contact Channels</span>
              </h3>

              {/* Email Card */}
              <div className="p-4 rounded bg-[#050505] border border-[#1f1f23] space-y-2">
                <div className="text-xs font-mono text-[#94a3b8] uppercase font-bold">Email Address:</div>
                <div className="text-sm font-mono text-emerald-400 font-bold break-all">
                  {PROFILE_DATA.personal.email}
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handleCopyEmail}
                  className="mt-2 text-xs font-mono px-3 py-1.5 rounded bg-[#0f0f12] hover:bg-[#141418] text-slate-300 border border-[#1f1f23] flex items-center gap-1.5 transition-colors uppercase cursor-pointer"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Mail className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Email Address'}</span>
                </motion.button>
              </div>

              {/* Social links */}
              <div className="space-y-3 font-mono text-xs">
                <div className="text-[#94a3b8] uppercase font-bold text-[10px]">Professional Links:</div>

                <motion.a
                  whileHover={{ x: 4 }}
                  href={PROFILE_DATA.personal.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-200 hover:text-emerald-400 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Linkedin className="w-4 h-4 text-cyan-400" />
                    <span>LinkedIn Profile</span>
                  </div>
                  <span className="text-slate-500 group-hover:text-emerald-400">→</span>
                </motion.a>

                <motion.a
                  whileHover={{ x: 4 }}
                  href={PROFILE_DATA.personal.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-slate-200 hover:text-emerald-400 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Github className="w-4 h-4 text-emerald-400" />
                    <span>GitHub Reports & Security Repo</span>
                  </div>
                  <span className="text-slate-500 group-hover:text-emerald-400">→</span>
                </motion.a>

                <motion.button
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onOpenResumeModal}
                  className="w-full p-3 rounded bg-[#050505] border border-[#1f1f23] hover:border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/50 flex items-center justify-between transition-colors font-bold uppercase cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>Download Official Resume</span>
                  </div>
                  <span>↓</span>
                </motion.button>
              </div>

              <div className="p-3 rounded bg-[#050505] border border-[#1f1f23] text-[11px] font-mono text-[#94a3b8] flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>All communication is handled securely over HTTPS.</span>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="lg:col-span-7"
          >
            <div className="bg-[#0f0f12] border border-[#1f1f23] rounded p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white font-mono">
                Send a Message
              </h3>

              <AnimatePresence mode="wait">
                {submittedRef ? (
                  <motion.div
                    key="submitted"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="p-6 rounded bg-[#050505] border border-emerald-500/30 text-center font-mono space-y-4 relative overflow-hidden"
                  >
                    <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                      <motion.span
                        initial={{ scale: 0.8, opacity: 0.7 }}
                        animate={{ scale: 2.1, opacity: 0 }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full border border-emerald-400"
                      />
                      <motion.span
                        initial={{ scale: 0.8, opacity: 0.6 }}
                        animate={{ scale: 1.7, opacity: 0 }}
                        transition={{ duration: 1.6, delay: 0.5, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full border border-cyan-400"
                      />
                      <div className="relative w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center">
                        <Check className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-white">Message Transmitted</h4>
                      <div className="text-xs text-cyan-300 tabular-nums">
                        Reference ID: {submittedRef}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 font-sans max-w-md mx-auto">
                      Thank you, <strong className="text-emerald-400">{submittedName}</strong>. Your inquiry regarding <strong className="text-emerald-400">{submittedSubject}</strong> has been logged. A response will be sent to <strong className="text-slate-200">{submittedEmail}</strong> shortly.
                    </p>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        setFormData({ name: '', email: '', subject: 'VAPT Engagement', message: '', website: '' });
                      }}
                      className="mt-2 px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-[#050505] font-bold text-xs uppercase cursor-pointer"
                    >
                      Send Another Message
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-4 font-mono text-xs"
                  >
                    {errorMsg && (
                      <div className="p-3 rounded bg-[#050505] border border-rose-500/40 text-rose-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {/* Anti-spam honeypot field (hidden from users and assistive tech) */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Leave empty</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.website}
                        onChange={e => setFormData({ ...formData, website: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-[#94a3b8] mb-1">Your Name *</label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          disabled={submitting}
                          placeholder="e.g. Alex Morgan"
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3 py-2.5 bg-[#050505] border border-[#1f1f23] rounded text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="block text-[#94a3b8] mb-1">Email Address *</label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          disabled={submitting}
                          placeholder="e.g. alex@company.com"
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2.5 bg-[#050505] border border-[#1f1f23] rounded text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-[#94a3b8] mb-1">Engagement Subject</label>
                      <select
                        id="contact-subject"
                        disabled={submitting}
                        value={formData.subject}
                        onChange={e => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-3 py-2.5 bg-[#050505] border border-[#1f1f23] rounded text-slate-200 focus:outline-none focus:border-emerald-500/60 disabled:opacity-60"
                      >
                        <option value="VAPT Engagement">VAPT & Web Application Security Assessment</option>
                        <option value="SOC Opportunity">SOC Analyst / Blue Team Role</option>
                        <option value="Penetration Testing">Penetration Testing Engagement</option>
                        <option value="General Inquiry">General Security Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-[#94a3b8] mb-1">Message Details *</label>
                      <textarea
                        id="contact-message"
                        required
                        disabled={submitting}
                        rows={5}
                        placeholder="Describe the assessment scope, application type, or role details..."
                        value={formData.message}
                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-3 py-2.5 bg-[#050505] border border-[#1f1f23] rounded text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 disabled:opacity-60"
                      />
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#050505] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors uppercase cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Transmitting Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
