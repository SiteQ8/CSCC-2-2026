// The skeleton of the document: domains, subdomains, printed page numbers and the link to the ECC.
// Titles are the NCA's own in both languages. Pages are those printed in the Arabic document.
export const domains = [
  { id: '1', en: 'Cybersecurity Governance', ar: 'حوكمة الأمن السيبراني' },
  { id: '2', en: 'Cybersecurity Defense', ar: 'تعزيز الأمن السيبراني' },
  { id: '3', en: 'Cybersecurity Resilience', ar: 'صمود الأمن السيبراني' },
  { id: '4', en: 'Third-Party and Cloud Computing Cybersecurity', ar: 'الأمن السيبراني المتعلق بالأطراف الخارجية والحوسبة السحابية' },
];

// ecc is the ECC-2:2024 subdomain that this one builds on. 2-13 has none, because it exists for critical systems only.
export const subdomains = [
  { id: '1-1', page: 12, ecc: '1-1', en: 'Cybersecurity Strategy', ar: 'استراتيجية الأمن السيبراني' },
  { id: '1-2', page: 12, ecc: '1-5', en: 'Cybersecurity Risk Management', ar: 'إدارة مخاطر الأمن السيبراني' },
  { id: '1-3', page: 12, ecc: '1-6', en: 'Cybersecurity in Information Technology Projects', ar: 'الأمن السيبراني ضمن إدارة المشاريع المعلوماتية والتقنية' },
  { id: '1-4', page: 13, ecc: '1-8', en: 'Cybersecurity Periodical Assessment and Audit', ar: 'المراجعة والتدقيق الدوري للأمن السيبراني' },
  { id: '1-5', page: 13, ecc: '1-9', en: 'Cybersecurity in Human Resources', ar: 'الأمن السيبراني المتعلق بالموارد البشرية' },
  { id: '2-1', page: 14, ecc: '2-1', en: 'Asset Management', ar: 'إدارة الأصول' },
  { id: '2-2', page: 14, ecc: '2-2', en: 'Identity and Access Management', ar: 'إدارة هويات الدخول والصلاحيات' },
  { id: '2-3', page: 14, ecc: '2-3', en: 'Information System and Processing Facilities Protection', ar: 'حماية الأنظمة وأجهزة معالجة المعلومات' },
  { id: '2-4', page: 15, ecc: '2-5', en: 'Networks Security Management', ar: 'إدارة أمن الشبكات' },
  { id: '2-5', page: 15, ecc: '2-6', en: 'Mobile Devices Security', ar: 'أمن الأجهزة المحمولة' },
  { id: '2-6', page: 16, ecc: '2-7', en: 'Data and Information Protection', ar: 'حماية البيانات والمعلومات' },
  { id: '2-7', page: 16, ecc: '2-8', en: 'Cryptography', ar: 'التشفير' },
  { id: '2-8', page: 16, ecc: '2-9', en: 'Backup and Recovery Management', ar: 'إدارة النسخ الاحتياطية' },
  { id: '2-9', page: 17, ecc: '2-10', en: 'Vulnerabilities Management', ar: 'إدارة الثغرات' },
  { id: '2-10', page: 17, ecc: '2-11', en: 'Penetration Testing', ar: 'اختبار الاختراق' },
  { id: '2-11', page: 17, ecc: '2-12', en: 'Cybersecurity Event Logs and Monitoring Management', ar: 'إدارة سجلات الأحداث ومراقبة الأمن السيبراني' },
  { id: '2-12', page: 18, ecc: '2-15', en: 'Web Application Security', ar: 'حماية تطبيقات الويب' },
  { id: '2-13', page: 18, ecc: null, en: 'Application Security', ar: 'حماية التطبيقات' },
  { id: '3-1', page: 19, ecc: '3-1', en: 'Cybersecurity Resilience aspects of Business Continuity Management (BCM)', ar: 'جوانب صمود الأمن السيبراني في إدارة استمرارية الأعمال' },
  { id: '4-1', page: 20, ecc: '4-1', en: 'Third-Party Cybersecurity', ar: 'الأمن السيبراني المتعلق بالأطراف الخارجية' },
  { id: '4-2', page: 20, ecc: '4-2', en: 'Cloud Computing and Hosting Cybersecurity', ar: 'الأمن السيبراني المتعلق بالحوسبة السحابية والاستضافة' },
];

// Requirements printed on the page after the one their subdomain starts on.
export const laterPage = {
  15: ['2-3-1-2', '2-3-1-3', '2-3-1-4', '2-3-1-5', '2-3-1-6', '2-3-1-7', '2-3-1-8', '2-3-4'],
  16: ['2-5-1-1', '2-5-1-2'],
};

// Main controls that only introduce a list of subcontrols, so they are not answered on their own.
// The value is what they add to in the ECC. 2-13-3 stands on its own.
export const parents = {
  '1-2-1': '1-5', '1-3-1': '1-6-2', '1-3-2': '1-6-3', '1-5-1': '1-9-3',
  '2-1-1': '2-1', '2-2-1': '2-2-3', '2-3-1': '2-3-3', '2-4-1': '2-5-3', '2-5-1': '2-6-3', '2-6-1': '2-7',
  '2-7-1': '2-8-3', '2-8-1': '2-9-3', '2-9-1': '2-10-3', '2-10-1': '2-11-3', '2-11-1': '2-12-3', '2-12-1': '2-15-3', '2-13-3': null,
  '3-1-1': '3-1-3', '4-1-1': '4-1', '4-2-1': '4-2-3',
};

// Main controls that stand alone and name the ECC control they tighten.
export const tightens = {
  '1-1-1': '1-1', '1-4-1': '1-8-1', '1-4-2': '1-8-2', '2-2-2': '2-2-3-5', '2-3-4': '2-3-4', '2-8-2': '2-9-3-3',
  '2-9-2': '2-10-3-1', '2-10-2': '2-11-3-2', '2-11-2': '2-12-3-5', '2-12-2': '2-15-3-2',
};

// Answered once for the organisation and shared by all its systems. This split is ours, the document does not make it.
export const shared = ['1-1-1', '1-2-1-2', '1-4-1', '1-4-2'];
