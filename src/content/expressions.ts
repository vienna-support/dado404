/**
 * Digital Echoes: the phrase collection.
 *
 * Tunisian cultural references supplied by the project owner. They are
 * ambient visual texture: never profiles, accusations, categories, navigation,
 * or quotations attributed to anyone (including the people in the artwork or
 * in the stickers). Nothing on the page links a phrase to a person.
 *
 * Editing: add, remove or reorder lines freely; the system is built for 100–150
 * entries. Each entry is a plain string, or an object for fine control:
 *   { text: 'كبس كبس', ember: false }   never shown in orange
 *   { text: '…', weight: 2 }            comes up about twice as often
 * Keep phrases short (1–4 words): longer ones only wrap onto two lines in
 * narrow zones, and two-word phrases never wrap.
 */
export type Expression = string | { text: string; weight?: number; ember?: boolean };

export const expressionCollection: readonly Expression[] = [
  'كبس كبس',
  'بوكس بوكس',
  'مع حمادي في البوكس',
  'تونس ما تخسرش',
  'قطعتلي رزقي',
  'داعمين يفرحوا بيا',
  'يشطب',
  'لا يجوز',
  'لا للرذيلة',
  'بيسو وقلوب',
  'بص طراشق',
  'للمصداقية',
  'كبارة',
  'ولد الدرباكة',
  'بعرورة',
  'صاحب الدراجة',
  'ولد سيدي بوسعيد',
  'فجعة',
  'دبابة ماقون',
  'زبط',
  'عم رزوقة',
  'سمير الحاج',
  'لوكا الحاجة',
  'باباكرارزي',
  'بوكش بوكش',
];

const norm = (e: Expression) => (typeof e === 'string' ? { text: e, weight: 1, ember: true } : { weight: 1, ember: true, ...e });

/** Normalised, de-duplicated entries. */
export const expressionEntries = Array.from(new Map(expressionCollection.map((e) => [norm(e).text.trim(), norm(e)])).values());

/** Plain texts (every entry once). */
export const expressions: readonly string[] = expressionEntries.map((e) => e.text);
