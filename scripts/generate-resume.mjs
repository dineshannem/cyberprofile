import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const outPath = path.resolve(process.cwd(), 'public', 'resume.pdf');

function buildResumePdfBuffer() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 46,
      info: {
        Title: 'Annem Dinesh Kumar Reddy - Cybersecurity Engineer Resume',
        Author: 'Annem Dinesh Kumar Reddy',
        Subject: 'VAPT, Penetration Testing, E-Commerce Security & SOC Operations'
      }
    });

    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const accent = '#059669';
    const dark = '#0f172a';
    const muted = '#475569';

    // Header
    doc.font('Helvetica-Bold').fontSize(20).fillColor(dark).text('ANNEM DINESH KUMAR REDDY');
    doc.moveDown(0.2);
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor(accent)
      .text('Cybersecurity Engineer  |  VAPT Engineer  |  Penetration Tester  |  SOC Analyst');
    doc.moveDown(0.25);
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor(muted)
      .text('Email: annemdinesh4@gmail.com   |   Employee @ Rednek (https://rednek.in/)   |   GitHub: github.com/dinesh-annem');

    doc.moveDown(0.5);
    doc
      .moveTo(46, doc.y)
      .lineTo(549, doc.y)
      .lineWidth(1)
      .strokeColor('#cbd5e1')
      .stroke();
    doc.moveDown(0.6);

    const sectionHeading = title => {
      doc.font('Helvetica-Bold').fontSize(11).fillColor(accent).text(title.toUpperCase());
      doc.moveDown(0.25);
    };

    const bullet = (lead, body) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(dark)
        .text(`• ${lead}: `, { continued: true })
        .font('Helvetica')
        .fillColor('#1e293b')
        .text(body, { lineGap: 2 });
      doc.moveDown(0.25);
    };

    sectionHeading('Professional Summary');
    doc
      .font('Helvetica')
      .fontSize(9.8)
      .fillColor('#1e293b')
      .text(
        'Cybersecurity Engineer working as an employee at Rednek (https://rednek.in/) since March 2, 2026, with an academic foundation in B.Tech Electronics and Communication Engineering (ECE, 2021–2025). Specializes in Vulnerability Assessment & Penetration Testing (VAPT), REST API security testing with Postman, E-Commerce web application security, edge proxy/origin verification, and Linux-based security analysis backed by hands-on labs across multiple security portals. Recognized at Rednek with Employee of the Month and Employee of the Quarter honors alongside a 5 to 8 progression within 10 months.',
        { lineGap: 2.5 }
      );
    doc.moveDown(0.7);

    sectionHeading('Employment & Core Specializations');
    bullet('Rednek — Employee, Cybersecurity & VAPT Engineer (Since March 2, 2026 | https://rednek.in/)', 'Conducting web & e-commerce security assessments, REST API testing, edge boundary audits, and remediation verification.');
    bullet('E-Commerce & Web VAPT', 'Checkout workflow integrity, coupon & business-logic validation, horizontal/vertical IDOR/BOLA testing, and session hardening.');
    bullet('API Penetration Testing', 'Postman collection testing, dual-token authorization checks, JWT validation, mass assignment, and rate-limit testing.');
    bullet('Bypass & Origin Research', 'HTTP header analysis, URL normalization testing, DNS/SPF/TLS intelligence, and verifying origin firewall enforcement.');
    bullet('Network & Defensive Stack', 'Burp Suite, Postman, OWASP ZAP, Nmap, Wireshark, Nuclei, Gobuster, Kali Linux CLI, Bash, OWASP/CWE/CVE/CVSS.');
    doc.moveDown(0.45);

    sectionHeading('Hands-On Lab Training (No Formal Certifications Claimed)');
    bullet('Multi-Portal Practical Security Labs', 'Completed hands-on lab drills across multiple security training portals covering Web Logic, API Security, WAF/Proxy Bypasses, Linux CLI, and SOC Log Triage.');
    doc.moveDown(0.45);

    sectionHeading('Education');
    bullet('Bachelor of Technology (B.Tech), Electronics and Communication Engineering (ECE) (2021 - 2025)', 'Foundations in Electronics, Communication Systems, Computer Networks, and Operating Systems.');

    doc.end();
  });
}

async function main() {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const buffer = await buildResumePdfBuffer();
  fs.writeFileSync(outPath, buffer);
  console.log(`Generated static resume PDF (${buffer.length} bytes) at ${outPath}`);
}

main().catch(err => {
  console.error('Failed to generate static resume PDF:', err);
  process.exit(1);
});
