// Everything in the document that has to be repeated within a stated number of months.
// months is one figure, or one for systems that face the internet and one for internal systems.
export const duties = [
  { id: '1-2-1-2', months: 1, en: 'Follow up the risk register', ar: 'متابعة سجل المخاطر' },
  { id: '2-3-1-3', months: { internet: 1, internal: 3 }, en: 'Apply security updates', ar: 'تطبيق التحديثات الأمنية' },
  { id: '2-9-1-2', months: { internet: 1, internal: 3 }, en: 'Assess and fix vulnerabilities', ar: 'تقييم الثغرات ومعالجتها' },
  { id: '2-9-2', months: 1, en: 'Scan for vulnerabilities', ar: 'فحص الثغرات' },
  { id: '2-2-2', months: 3, en: 'Review access rights', ar: 'مراجعة هويات الدخول وصلاحياتها' },
  { id: '2-8-2', months: 3, en: 'Test restoring backups', ar: 'اختبار استعادة النسخ الاحتياطية' },
  { id: '2-3-1-6', months: 6, en: 'Review configuration and hardening', ar: 'مراجعة الإعدادات والتحصين' },
  { id: '2-4-1-2', months: 6, en: 'Review firewall rules', ar: 'مراجعة قواعد جدار الحماية' },
  { id: '2-10-2', months: 6, en: 'Run a penetration test', ar: 'اختبار الاختراق' },
  { id: '1-2-1-1', months: 12, en: 'Assess the risks', ar: 'تقييم المخاطر' },
  { id: '1-4-1', months: 12, en: 'Review these controls internally', ar: 'المراجعة السنوية لتطبيق الضوابط' },
  { id: '2-1-1-1', months: 12, en: 'Update the asset list', ar: 'تحديث قائمة الأصول' },
  { id: '3-1-1-3', months: 12, en: 'Test disaster recovery', ar: 'اختبار خطط التعافي من الكوارث' },
  { id: '1-4-2', months: 36, en: 'Review these controls independently', ar: 'المراجعة المستقلة لتطبيق الضوابط' },
];
