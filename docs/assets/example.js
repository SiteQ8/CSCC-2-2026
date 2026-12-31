// An invented organisation with two systems. Dates are counted back from the day it is opened.
const ago = (today, days) => new Date(Date.parse(today) - days * 86400000).toISOString().slice(0, 10);

const DONE = '1-3-1-1 1-3-1-2 1-3-2-1 1-3-2-2 1-3-2-4 1-5-1-1 2-1-1-1 2-1-1-2 2-2-1-1 2-2-1-2 2-2-1-3 2-2-1-4 2-2-1-5 2-2-1-6 2-2-2 2-3-1-2 2-3-1-3 2-3-1-5 2-3-1-6 2-3-1-7 2-3-1-8 2-4-1-1 2-4-1-2 2-4-1-3 2-4-1-4 2-4-1-5 2-4-1-8 2-4-1-9 2-5-1-1 2-5-1-2 2-6-1-2 2-6-1-3 2-7-1-1 2-8-1-1 2-8-1-2 2-8-1-3 2-9-1-1 2-9-1-2 2-9-1-3 2-9-2 2-10-1-1 2-10-1-2 2-11-1-1 2-11-1-2 2-11-1-4 2-11-1-5 2-11-2 2-12-1-1 2-12-1-2 2-12-2 3-1-1-1 3-1-1-2 3-1-1-3 4-1-1-1 4-1-1-2'.split(' ');
const all = (ids, v) => Object.fromEntries(ids.map((id) => [id, v]));

export function example(today, lang) {
  const ar = lang === 'ar';
  const dates = (o) => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, ago(today, d)]));
  return {
    schema: 'cscc-register/1',
    org: { status: { '1-1-1': 'done', '1-2-1-2': 'done', '1-4-1': 'done', '1-4-2': 'open' }, notes: {}, owners: {}, done: dates({ '1-2-1-2': 12, '1-4-1': 210 }) },
    systems: [
      { id: 'portal', name: ar ? 'بوابة الخدمات' : 'Services portal', exposure: 'internet',
        status: { ...all(DONE, 'done'), ...all(['1-3-2-3', '2-2-1-7', '2-2-1-8', '2-3-1-4', '2-6-1-4', '2-7-1-2', '2-11-1-3'], 'partial'), ...all(['2-3-1-1', '2-8-2', '2-10-2', '4-2-1-1'], 'open'), ...all(['2-4-1-6', '2-4-1-7'], 'na') },
        notes: { '2-8-2': ar ? 'آخر اختبار شمل قاعدة البيانات وحدها' : 'The last test covered the database only', '4-2-1-1': ar ? 'النظام في سحابة تجارية وعقدها ينتهي هذه السنة' : 'The system is in a commercial cloud, and the contract ends this year' },
        owners: { '2-8-2': ar ? 'فريق البنية التحتية' : 'Infrastructure team' },
        done: dates({ '2-3-1-3': 9, '2-9-1-2': 9, '2-9-2': 24, '2-2-2': 41, '2-8-2': 118, '2-3-1-6': 77, '2-4-1-2': 130, '2-10-2': 196, '1-2-1-1': 150, '2-1-1-1': 230, '3-1-1-3': 301 }) },
      { id: 'control', name: ar ? 'نظام التحكم بالمحطات' : 'Station control system', exposure: 'internal',
        status: { ...all(DONE.slice(0, 31), 'done'), '4-2-1-1': 'done', ...all(['2-12-1-1', '2-12-1-2', '2-12-2'], 'na') }, notes: {}, owners: {},
        done: dates({ '2-3-1-3': 50, '2-9-1-2': 50, '2-9-2': 20, '2-2-2': 70 }) },
    ],
  };
}
