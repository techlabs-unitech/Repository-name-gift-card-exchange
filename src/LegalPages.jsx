import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Info, LockKeyhole, ShieldCheck } from 'lucide-react'
import './LegalPages.css'

const legalPages = {
  terms: {
    eyebrow: 'Product information', title: 'Terms of Use', intro: 'Terms for buying gift cards from Giftly Exchange. Business details are placeholders for now and these terms should be reviewed by qualified counsel before live launch.',
    sections: [
      ['About Giftly Exchange', 'Giftly Exchange sells digital gift cards. Support: support@giftlyexchange.example (placeholder — to be updated before live launch). A 2% service fee is added at checkout and shown before payment.'],
      ['Payments', 'Checkout payments are processed by Razorpay (UPI, cards, netbanking and wallets). Giftly Exchange never sees or stores your card, UPI or bank details.'],
      ['Manual code delivery', 'After successful payment, our admin manually sends your gift-card code to the email address provided at checkout. Delivery is manual, so please allow some time and check your spam folder.'],
      ['Refunds', 'If a code is invalid or is not delivered, contact support@giftlyexchange.example for a replacement or refund to the original payment method. Once a code has been successfully delivered and/or redeemed, no refund is available.'],
      ['No retailer or identity verification', 'Gift-card balance checks, OCR, phone verification, and identity review are simulated. No retailer, KYC, AML, or compliance provider is connected.'],
      ['Order records', 'Keep your order ID and Razorpay payment ID for support. Order history is currently stored in your browser until server-side order persistence is connected.'],
      ['Production readiness', 'Before a public launch, the service would require backend infrastructure, secure authentication and storage, regulated payment integrations where required, provider agreements, monitoring, audit controls, and legal review.'],
    ],
  },
  privacy: {
    eyebrow: 'Product information', title: 'Privacy Notice', intro: 'This page explains the limits of local prototype data handling. It is not a production privacy policy.',
    sections: [
      ['Browser-local data', 'Some demo account, wallet, cart, listing, escrow, delivery, and notification metadata is stored in localStorage in this browser. It is not a production account system or secure database.'],
      ['Sensitive information', 'Do not enter passwords, bank credentials, CVV, full gift-card numbers or PINs, identity documents, or selfie images. Prototype workflows are intended to use masked values and session-only file previews.'],
      ['Payment provider', 'Payment details are handled by Razorpay under its own privacy policy. Gift-card codes are emailed manually by our admin. KYC, retailer verification, email/SMS automation are not yet connected.'],
      ['Your browser', 'Clearing browser storage removes locally held prototype state. Data may also be lost when changing browser profiles or devices.'],
      ['Production requirements', 'A production privacy program would need a documented data inventory, retention and deletion policy, appropriate consent, secure storage, access controls, vendor review, and legal review.'],
    ],
  },
  compliance: {
    eyebrow: 'Product information', title: 'Compliance Overview', intro: 'Giftly Exchange is not currently a regulated or compliance-certified service. This prototype must not be used to assess regulatory eligibility or compliance.',
    sections: [
      ['Identity checks', 'The KYC/identity flow is a UI prototype. It does not perform a real identity check, sanctions screening, AML review, or regulatory decision.'],
      ['Risk indicators', 'Fraud and risk labels are prototype rules and indicators. They are not real AI fraud detection, a financial crime control, or a decisioning system.'],
      ['Payments and custody', 'Checkout payments are collected through Razorpay. Wallet balances, payouts and escrow events remain simulated local state; no wallet/escrow assets are held.'],
      ['Retailer checks', 'Gift-card OCR, detail matching, and balance checks are simulated. Giftly is not connected to retailer systems or real-time retailer verification.'],
      ['Before production', 'A real service would require jurisdiction-specific legal and compliance review, appropriate regulated providers, documented controls, monitoring, auditability, and secure backend infrastructure.'],
    ],
  },
  security: {
    eyebrow: 'Product information', title: 'Security', intro: 'This prototype demonstrates interface concepts, not production security guarantees or certifications.',
    sections: [
      ['Prototype boundaries', 'Authentication and roles are local demo behavior. Browser localStorage is not a secure vault or trusted authorization boundary. Never use real credentials in this prototype.'],
      ['Card information', 'Delivery and listing surfaces display masked gift-card metadata only. Do not submit full card numbers, PINs, CVV, bank details, passwords, identity documents, or selfies.'],
      ['Simulated services', 'Wallet activity, escrow, identity verification, OCR, retailer balance checking, risk flags, and automated email/SMS are simulated. Checkout payment itself is processed by Razorpay with server-side signature verification.'],
      ['Production requirements', 'A production deployment would require secure backend infrastructure, server-side authorization, encrypted storage and transport, secrets management, logging, monitoring, incident response, and independent security review.'],
    ],
  },
  'how-it-works': {
    eyebrow: 'Product information', title: 'How Giftly Works', intro: 'Buy a gift card, pay with Razorpay, and our admin manually emails your code.',
    sections: [
      ['1. Discover', 'Browse the sample gift-card catalog, offers, peer-to-peer listings, and auctions. Displayed availability and pricing are prototype information.'],
      ['2. Explore verification', 'The gift-card and identity workflows demonstrate product screens only. OCR, card balance, phone, and identity checks are simulated. Do not provide real credentials or documents.'],
      ['3. Pay with Razorpay', 'Checkout supports UPI, cards, netbanking and wallets through Razorpay, with a 2% service fee shown before payment. Wallet, cash-out and escrow actions remain simulated.'],
      ['4. Manual code delivery', 'After payment your order shows “Paid — awaiting code”. Our admin manually sends the gift-card code to your checkout email, then marks the order “Code sent”. If a code is invalid or not delivered, contact support@giftlyexchange.example.'],
      ['A future production service', 'A launch would require secure backend and authentication, regulated payment infrastructure, KYC and retailer integrations, real delivery providers, monitoring, audit controls, and legal/compliance review.'],
    ],
  },
}

const pageLinks = [
  ['terms', 'Terms'], ['privacy', 'Privacy'], ['compliance', 'Compliance'],
  ['security', 'Security'], ['how-it-works', 'How it works'],
]

export function LegalPage({ page }) {
  const content = legalPages[page] || legalPages.terms
  return <main className="page legal-page"><header className="legal-hero"><span className="legal-hero-icon"><ShieldCheck size={23} /></span><p className="eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p>{content.intro}</p><span className="legal-prototype-label"><Info size={14} /> Placeholder business details · not legal advice</span></header>
    <nav className="legal-tabs" aria-label="Product information">{pageLinks.map(([slug, label]) => <Link className={slug === page ? 'active' : ''} to={`/${slug}`} key={slug}>{label}</Link>)}</nav>
    <div className="legal-content">{content.sections.map(([heading, text], index) => <section className="legal-section" key={heading}><span className="legal-section-number">{String(index + 1).padStart(2, '0')}</span><div><h2>{heading}</h2><p>{text}</p></div></section>)}</div>
    <aside className="legal-production-note"><LockKeyhole size={18} /><div><b>Please note</b><p>Payments are processed by Razorpay and codes are delivered manually by admin. Wallet, escrow, KYC and retailer verification are still simulated. Support: support@giftlyexchange.example (placeholder).</p></div><CheckCircle2 size={18} /></aside>
    <div className="legal-next-links"><Link to="/gift-cards">Explore gift cards <ArrowRight size={14} /></Link><Link to="/how-it-works">How it works <ArrowRight size={14} /></Link></div>
  </main>
}
