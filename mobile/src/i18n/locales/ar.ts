import type { Translations } from './fr';

const ar: Translations = {
  app: {
    name: 'داره سرين مور جوب',
    tagline: 'التعليم • التبليغ • البناء',
  },
  tabs: {
    home: 'الرئيسية',
    library: 'المكتبة',
    activities: 'الأنشطة',
    profile: 'الملف الشخصي',
  },
  common: {
    comingSoon: 'قريبًا',
    retry: 'إعادة المحاولة',
    back: 'رجوع',
    cancel: 'إلغاء',
    seeAll: 'عرض الكل',
    loading: 'جارٍ التحميل…',
  },
  errors: {
    generic: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    network: 'تعذّر الاتصال. تحقق من اتصالك بالإنترنت.',
    server: 'الخادم يواجه مشكلة. أعد المحاولة بعد قليل.',
    tooManyRequests: 'محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.',
  },
  welcome: {
    subtitle: 'مرحبًا بكم في تطبيقكم',
    signIn: 'تسجيل الدخول',
    createAccount: 'إنشاء حساب',
    continueAsGuest: 'المتابعة بدون حساب',
  },
  auth: {
    login: {
      title: 'تسجيل الدخول',
      subtitle: 'يسعدنا عودتك',
      submit: 'تسجيل الدخول',
      noAccount: 'ليس لديك حساب؟',
      createLink: 'إنشاء حساب',
    },
    register: {
      title: 'إنشاء حساب',
      subtitle: 'انضم إلى مجتمعنا',
      submit: 'إنشاء الحساب',
      haveAccount: 'لديك حساب بالفعل؟',
      loginLink: 'تسجيل الدخول',
    },
    fields: {
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      confirmPassword: 'تأكيد كلمة المرور',
    },
    terms: 'أوافق على شروط الاستخدام وسياسة الخصوصية',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    passwordHint: '8 أحرف على الأقل، مع حرف لاتيني ورقم',
    errors: {
      nameRequired: 'أدخل اسمك الكامل',
      nameTooShort: 'يجب أن يحتوي الاسم على حرفين على الأقل',
      emailRequired: 'أدخل بريدك الإلكتروني',
      emailInvalid: 'البريد الإلكتروني غير صالح',
      passwordRequired: 'أدخل كلمة المرور',
      passwordTooShort: 'يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل',
      passwordWeak: 'يجب أن تحتوي كلمة المرور على حرف لاتيني ورقم',
      passwordMismatch: 'كلمتا المرور غير متطابقتين',
      termsRequired: 'يجب قبول شروط الاستخدام',
      invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      suspended: 'هذا الحساب موقوف',
      emailTaken: 'يوجد حساب بهذا البريد الإلكتروني',
    },
  },
  home: {
    greeting: 'السلام عليكم',
    welcome: 'مرحبًا بكم في فضاء العلم والروحانية',
    api: {
      title: 'الاتصال بالخادم',
      checking: 'جارٍ التحقق…',
      online: 'متصل',
      offline: 'الخادم غير متاح',
    },
  },
  profile: {
    language: 'اللغة',
    visitorTitle: 'وضع الزائر',
    visitorText: 'سجّل الدخول لحفظ مفضلاتك وإدارة تفضيلاتك.',
    logout: 'تسجيل الخروج',
    logoutTitle: 'تسجيل الخروج؟',
    logoutMessage: 'يمكنك متابعة تصفح المحتوى العام بوضع الزائر.',
    devGallery: 'معرض المكوّنات',
  },
  roles: {
    member: 'عضو الداهرة',
    editor: 'محرّر',
    admin: 'مدير',
  },
  prayers: {
    fajar: 'الفجر',
    sobha: 'الصبح',
    tisbar: 'الظهر',
    takoussane: 'العصر',
    timis: 'المغرب',
    gue: 'العشاء',
    next: 'الصلاة القادمة',
  },
  events: {
    status: {
      upcoming: 'قريبًا',
      ongoing: 'جارٍ الآن',
      finished: 'انتهى',
      cancelled: 'ملغى',
    },
  },
  library: {
    pages: '{{count}} ص',
  },
  search: {
    placeholder: 'بحث…',
    clear: 'مسح',
  },
  empty: {
    title: 'لا شيء لعرضه حاليًا',
    description: 'سيظهر المحتوى هنا فور توفره.',
  },
};

export default ar;
