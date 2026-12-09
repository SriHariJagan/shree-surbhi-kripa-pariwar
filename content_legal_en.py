# -*- coding: utf-8 -*-
"""Legal pages (English): terms, privacy and refund policy.

Kept in a separate module so the main content files stay readable. build.py
merges GLOBAL_EXTRA into content_en.GLOBAL and PAGES_EXTRA into
content_en.PAGES before rendering.
"""

GLOBAL_EXTRA = {
    "legal_label": "Legal",
    "footer_terms": "Terms & Conditions",
    "footer_privacy": "Privacy Policy",
    "footer_refunds": "Cancellation & Refund Policy",
    "legal_updated": "Last updated 9 December 2026",
    "legal_contact_head": "Questions about this policy",
    "legal_contact_body": "Write to {email} or call {phone}, Monday to Sunday, 9:00 AM – 7:00 PM. We usually reply within three working days.",
    "legal_note": "Donations are voluntary and generally non-refundable. Please read our",
    "legal_note_end": ".",
}

PAGES_EXTRA = {}

# ---------------------------------------------------------------------------
# TERMS & CONDITIONS
# ---------------------------------------------------------------------------
PAGES_EXTRA["terms"] = {
    "meta_title": "Terms & Conditions | Shree Surbhi Kripa Pariwar",
    "meta_desc": "Terms and conditions for using surbhikripapariwar.com and supporting the Gau Seva, satsang and community work of Shree Surbhi Kripa Pariwar, Gurugram.",
    "hero": {
        "eyebrow": "Legal",
        "title": "Terms & Conditions",
        "sub": "The rules that apply when you use this website or support our seva.",
    },
    "intro": "These terms govern your use of surbhikripapariwar.com and your interaction with Shree Surbhi Kripa Pariwar. By using this website, you accept them. Please read them together with our Privacy Policy and Cancellation & Refund Policy.",
    "sections": [
        {
            "title": "1. Who we are",
            "body": [
                "Shree Surbhi Kripa Pariwar (“the Pariwar”, “we”, “us”) is a devotee-led community based at Shree Krishna Mandir, Sector 10A, Gurugram, Haryana 122001, India. Our work includes Gau Seva, satsang, sanskriti and community care.",
                "You can reach us at {email} or on {phone}.",
            ],
        },
        {
            "title": "2. Acceptance of these terms",
            "body": [
                "By browsing this website, contacting us, submitting a form or making a donation, you agree to these terms and to our Privacy Policy. If you do not agree, please do not use the website.",
                "If you use the website on behalf of an organisation, you confirm that you are authorised to accept these terms for that organisation.",
            ],
        },
        {
            "title": "3. Use of the website",
            "body": [
                "You may use this website for lawful, personal and non-commercial purposes. In particular, you must not:",
            ],
            "items": [
                "use the website in any way that breaks applicable law or the rights of another person;",
                "scrape, harvest, copy or bulk-download content, images or contact details without our written permission;",
                "attempt to gain unauthorised access to the website, its servers or any connected system;",
                "introduce malware, spam or anything that interferes with the website or another visitor’s use;",
                "misrepresent your identity, affiliation or the source of a message; or",
                "use our name, logo or content to suggest an endorsement or partnership that does not exist.",
            ],
        },
        {
            "title": "4. Donations",
            "body": [
                "Donations to the Pariwar are voluntary contributions that support Gau Seva, satsang and community initiatives. A donation is not a payment for goods or services, and it does not create a commercial contract between you and the Pariwar.",
                "Donations are made directly through the official UPI ID or bank account published on this website. We never ask for your card number, UPI PIN, OTP or banking password. Please confirm the payee name on your screen before you pay.",
                "We do not currently issue 80G tax-exemption receipts. Donations are generally non-refundable, subject to the limited exceptions in our Cancellation & Refund Policy. Receipts are issued on request.",
                "If you believe a payment was made in error, please contact us promptly with the transaction reference so we can review it.",
            ],
        },
        {
            "title": "5. Bhagwat Katha and events",
            "body": [
                "Entry to the Bhagwat Katha and most community events is free. We do not sell tickets through this website.",
                "Dates, timings, venue arrangements and programmes may change because of weather, administration or other circumstances. We will share updates on this website and our social channels. Please check before travelling.",
                "We may photograph or film events for our seva communication. If you prefer not to appear, please tell a volunteer at the venue and we will make reasonable efforts to respect your wish.",
            ],
        },
        {
            "title": "6. Information on this website",
            "body": [
                "We take reasonable care to keep the information on this website accurate and current. However, the website is provided on an “as is” and “as available” basis, and we do not guarantee that every detail is complete, error-free or up to date at all times.",
                "External links are provided for convenience. We do not control those websites and are not responsible for their content, products or privacy practices.",
            ],
        },
        {
            "title": "7. Intellectual property",
            "body": [
                "The text, photographs, illustrations, logo, design and other content on this website belong to the Pariwar or are used with permission. They are protected by applicable copyright and trademark laws.",
                "You may share links to our pages and quote short extracts for personal, devotional or non-commercial purposes with clear attribution. You may not reproduce, republish or use our content commercially without our prior written permission.",
            ],
        },
        {
            "title": "8. Your messages and submissions",
            "body": [
                "When you send us a message, enquiry, invitation or volunteer request, you confirm that the information is accurate and lawful, and that it does not infringe another person’s rights.",
                "You give us permission to use that information to respond to you, coordinate seva or events, and keep appropriate records. We may remove or decline content that is unlawful, abusive, misleading or unrelated to our work.",
            ],
        },
        {
            "title": "9. Limitation of liability",
            "body": [
                "To the maximum extent permitted by law, the Pariwar is not liable for any indirect, incidental or consequential loss arising from your use of this website, reliance on its content, or inability to access it.",
                "Nothing in these terms excludes or limits any liability that cannot lawfully be excluded under Indian law. This website is maintained by volunteers, and we do not guarantee uninterrupted availability.",
            ],
        },
        {
            "title": "10. Privacy",
            "body": [
                "Our Privacy Policy explains what personal information we collect, why we collect it, how we use and protect it, and the choices available to you. It forms part of these terms.",
            ],
        },
        {
            "title": "11. Changes to these terms",
            "body": [
                "We may update these terms from time to time to reflect changes in our work, the website or the law. The revised version will be published on this page with a new “last updated” date. Continued use of the website after a change means you accept the updated terms.",
            ],
        },
        {
            "title": "12. Governing law and jurisdiction",
            "body": [
                "These terms are governed by the laws of India. Any dispute relating to this website or these terms is subject to the exclusive jurisdiction of the competent courts at Gurugram, Haryana.",
            ],
        },
    ],
}

# ---------------------------------------------------------------------------
# PRIVACY POLICY
# ---------------------------------------------------------------------------
PAGES_EXTRA["privacy"] = {
    "meta_title": "Privacy Policy | Shree Surbhi Kripa Pariwar",
    "meta_desc": "How Shree Surbhi Kripa Pariwar collects, uses, shares and protects personal information submitted through this website, forms, WhatsApp and email.",
    "hero": {
        "eyebrow": "Legal",
        "title": "Privacy Policy",
        "sub": "How we look after the information you share with the Pariwar.",
    },
    "intro": "This policy explains how Shree Surbhi Kripa Pariwar handles personal information collected through this website, our enquiry and volunteer forms, email, WhatsApp and donation confirmations. We keep this simple: we ask only for what we need, we use it to serve and communicate, and we do not sell it.",
    "sections": [
        {
            "title": "1. Scope",
            "body": [
                "This policy applies to surbhikripapariwar.com and to information you share with us through the channels listed above. It does not apply to third-party websites, payment apps or social platforms, which have their own privacy policies.",
            ],
        },
        {
            "title": "2. Information you give us",
            "body": [
                "Depending on how you contact us, we may receive:",
            ],
            "items": [
                "your name, email address and phone or WhatsApp number;",
                "the subject and content of your message, enquiry, invitation or volunteer request;",
                "volunteer details such as age group, interests and availability, where you choose to provide them;",
                "donation confirmations you send us — for example your name, amount, date, transaction reference (UTR) and a payment screenshot; and",
                "any other information you choose to include in a form, email or message.",
            ],
        },
        {
            "title": "3. Information collected automatically",
            "body": [
                "When you visit the website, our hosting provider and analytics tools may record limited technical information, including:",
            ],
            "items": [
                "your IP address and approximate location (usually at city level);",
                "browser, device and operating-system details;",
                "the pages you visit, the links you click and the site that referred you; and",
                "cookie identifiers used by Google Tag Manager and Google Analytics.",
            ],
        },
        {
            "title": "4. How we use information",
            "body": [
                "We use personal information to:",
            ],
            "items": [
                "respond to your enquiry and stay in touch about it;",
                "coordinate seva, gaushala visits, events and invitations;",
                "acknowledge donations, answer receipt requests and keep financial records;",
                "understand how the website is used and improve its content and performance;",
                "protect the website, prevent misuse and meet our legal obligations; and",
                "send you updates only where you have asked for them.",
            ],
        },
        {
            "title": "5. Consent and your choices",
            "body": [
                "Where we rely on consent — for example, when you submit a form or ask to be contacted — you may withdraw it at any time by writing to us. Withdrawing consent does not affect processing that already took place.",
                "You can block or delete cookies through your browser settings, and you can install Google’s Analytics opt-out browser add-on. Blocking some cookies may affect how parts of the website work.",
            ],
        },
        {
            "title": "6. Who we share information with",
            "body": [
                "We do not sell or rent personal information. We share it only where necessary, with:",
            ],
            "items": [
                "service providers who help us operate the website and communicate — including our hosting and email providers and FormSubmit.co, which delivers form submissions to our inbox;",
                "Google, for analytics, tag management, fonts and maps, under Google’s own terms;",
                "professional advisers, banks or auditors where needed to manage donations and records;",
                "courts, regulators or law-enforcement authorities where required by law; and",
                "any successor body, if the Pariwar’s work is reorganised, subject to this policy.",
            ],
        },
        {
            "title": "7. Payments",
            "body": [
                "Donations are made through your own UPI app or bank transfer to the official account published on this website. We do not receive or store your card number, UPI PIN, OTP or banking password. Your bank or payment app handles the transaction under its own privacy policy.",
                "We receive only the confirmation details you choose to send us, such as the amount, date and transaction reference, so that we can thank you and issue a receipt.",
            ],
        },
        {
            "title": "8. Cookies",
            "body": [
                "The website uses essential cookies needed for it to function, and analytics cookies set through Google Tag Manager and Google Analytics to understand aggregate usage. These tools may process data outside India.",
                "You can control cookies in your browser. If you disable them, the website will still work, but some measurement and convenience features may not.",
            ],
        },
        {
            "title": "9. How long we keep information",
            "body": [
                "We keep personal information only as long as we need it for the purpose it was collected, or as required by law:",
            ],
            "items": [
                "general enquiries and volunteer requests: normally up to 24 months after our last contact;",
                "donation and receipt records: normally up to 8 years, to meet accounting and legal requirements; and",
                "technical and security logs: normally up to 12 months.",
            ],
        },
        {
            "title": "10. How we protect information",
            "body": [
                "We use reasonable technical and organisational safeguards, limit access to those who need it for their seva, and review our practices from time to time. No method of transmission or storage is completely secure, so we cannot promise absolute security.",
                "If we become aware of a breach that affects your personal information, we will take appropriate steps and notify you and the relevant authority where required by law.",
            ],
        },
        {
            "title": "11. Your rights",
            "body": [
                "Subject to applicable law, you may ask us to:",
            ],
            "items": [
                "confirm whether we hold your personal information and give you a summary;",
                "correct information that is inaccurate or incomplete;",
                "delete information that is no longer needed, subject to record-keeping obligations;",
                "withdraw consent you have given; and",
                "raise a grievance about how we have handled your information.",
            ],
        },
        {
            "title": "12. Children",
            "body": [
                "This website is not directed at children under 18, and we do not knowingly collect their personal information. If a child has shared information with us, please contact us and we will delete it. Children may attend events with a parent or guardian.",
            ],
        },
        {
            "title": "13. Third-party links",
            "body": [
                "Our pages link to Google Maps, Instagram, Facebook, YouTube and other services. We are not responsible for their content or privacy practices. Please read their policies before sharing information with them.",
            ],
        },
        {
            "title": "14. Changes to this policy",
            "body": [
                "We may update this policy to reflect changes in our work, the tools we use or the law. The revised version will appear on this page with a new “last updated” date.",
            ],
        },
        {
            "title": "15. Contact and grievance",
            "body": [
                "For any question, request or complaint about privacy, write to {email} or call {phone}. Please include enough detail for us to identify your request. We aim to acknowledge it within three working days and to resolve it within 30 days.",
                "If you are not satisfied with our response, you may contact the Data Protection Board of India or another competent authority under applicable law.",
            ],
        },
    ],
}

# ---------------------------------------------------------------------------
# CANCELLATION & REFUND POLICY
# ---------------------------------------------------------------------------
PAGES_EXTRA["refunds"] = {
    "meta_title": "Cancellation & Refund Policy | Shree Surbhi Kripa Pariwar",
    "meta_desc": "Cancellation and refund policy for donations to Shree Surbhi Kripa Pariwar, including duplicate payments, failed transactions, timelines and how to raise a request.",
    "hero": {
        "eyebrow": "Legal",
        "title": "Cancellation & Refund Policy",
        "sub": "What to do if a donation is duplicated, fails or is made in error.",
    },
    "intro": "We are grateful for every contribution to Gau Seva. This policy explains how donations and payment issues are handled. Event entry is free, so there are no tickets to cancel.",
    "sections": [
        {
            "title": "1. Scope",
            "body": [
                "This policy applies to donations made to Shree Surbhi Kripa Pariwar through the official UPI ID or bank account published on this website. It does not cover purchases from third-party websites or services linked from our pages.",
            ],
        },
        {
            "title": "2. Voluntary donations",
            "body": [
                "Donations are voluntary contributions to our Gau Seva, satsang and community work. They are not payments for goods or services, and they are generally non-refundable. A change of mind after donating is not, by itself, a ground for a refund.",
            ],
        },
        {
            "title": "3. When we may refund",
            "body": [
                "We will review a refund request in good faith where:",
            ],
            "items": [
                "the same donation was charged more than once by mistake;",
                "a payment failed or was interrupted but the amount was still debited;",
                "you can show that the payment was unauthorised; or",
                "an incorrect amount was transferred because of a technical error.",
            ],
        },
        {
            "title": "4. How to request a refund",
            "body": [
                "Please write to {email} within seven days of the transaction, with:",
            ],
            "items": [
                "your full name and phone number;",
                "the date and amount of the donation;",
                "the UPI or bank transaction reference (UTR);",
                "a screenshot of the payment confirmation; and",
                "a short explanation of what went wrong.",
            ],
        },
        {
            "title": "5. What happens next",
            "body": [
                "We aim to acknowledge your request within three working days. We may ask for additional information to verify the payment, such as a bank statement extract showing the debit. We will tell you our decision within seven working days of receiving the information we need.",
                "If we decline a request, we will explain why. If we approve it, we will confirm the amount and the method of refund.",
            ],
        },
        {
            "title": "6. Approved refunds",
            "body": [
                "Approved refunds are made to the original payment method wherever possible, normally within 7–10 working days after approval. Your bank or payment app may take additional time to credit the amount.",
                "We do not make cash refunds. Any bank charges or payment-app fees actually incurred may be deducted, and we will tell you before processing if that applies.",
            ],
        },
        {
            "title": "7. Failed or pending payments",
            "body": [
                "If a payment fails, your bank or UPI app usually reverses the amount automatically within 5–7 working days. If it does not appear, please contact your bank first with the transaction reference. If they cannot help, write to us and we will assist where we can.",
            ],
        },
        {
            "title": "8. Chargebacks and disputes",
            "body": [
                "If you are unhappy with a payment, please contact us before raising a chargeback with your bank so that we can try to resolve it quickly. We may contest a chargeback that we believe is fraudulent or made after a donation was properly received and acknowledged.",
            ],
        },
        {
            "title": "9. Event entry",
            "body": [
                "Entry to the Bhagwat Katha and other community events is free, and we do not sell tickets through this website. If an event is rescheduled or its arrangements change, we will announce it on the website and our social channels. No ticket refund is involved.",
            ],
        },
        {
            "title": "10. Tax receipts",
            "body": [
                "We do not currently issue 80G tax-exemption receipts. A refund, where approved, does not create any tax liability or benefit for you or the Pariwar.",
            ],
        },
        {
            "title": "11. Changes to this policy",
            "body": [
                "We may update this policy from time to time. The revised version will be published on this page with a new “last updated” date and will apply to requests made after that date.",
            ],
        },
        {
            "title": "12. Contact",
            "body": [
                "For any question about a donation, a refund or this policy, write to {email} or call {phone}. Please keep your transaction reference handy so we can help quickly.",
            ],
        },
    ],
}
