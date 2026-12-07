/** All editorial copy lives here (Tunisian Arabic), separate from layout. */

/**
 * Text alternative for the hero artwork. Update it to describe the final image.
 */
export const artwork = {
  label:
    'صورة بالأبيض والأسود لمجموعة من الصغار والشباب التونسيين، أغلبهم يطلّوا للفوق بنظرة فيها حيرة، وطفلة مغطّسة في تليفونها؛ وأطراف الصورة تتفتّت لنقاط وبيكسلات',
};

export const project = {
  name: 'التطبيقة السوداء',
  titleLines: ['التطبيقة', 'السوداء'] as const,
  headline: 'مصير جيل كامل... مجهول.',
  support: 'كشف واقع التيك توك التونسي',
  /** Editorial narrative: the three quoted expressions are set apart typographically. */
  narrative: [
    { text: 'من ', quote: false },
    { text: 'كبس كبس', quote: true },
    { text: ' إلى ', quote: false },
    { text: 'بوكس بوكس', quote: true },
    { text: ' إلى ', quote: false },
    { text: 'مع حمادي في البوكس', quote: true },
    { text: '.', quote: false },
  ] as const,
};

/**
 * Shadow Echoes: cultural references supplied by the project owner. Visual
 * texture only: never profiles, accusations, categories or navigation.
 */
export const expressions = [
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
] as const;
