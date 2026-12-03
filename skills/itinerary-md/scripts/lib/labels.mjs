// Interface words in each supported language. User text is never translated;
// only these labels are. Unknown languages fall back to English.

const EN = {
  days: 'days', bookings: 'Bookings', day: 'Day', glance: 'Trip at a glance', travellers: 'Travellers', packing: 'Packing list', documents: 'Documents',
  contacts: 'Emergency contacts', notes: 'Notes', ref: 'Ref', contact: 'Contact', map: 'Map', price: 'Price',
  local: 'All times are local to each place.', night: 'night', nights: 'nights', now: 'Now', next: 'Next', in: 'in',
  ended: 'This trip has ended.', before: 'Trip starts', today: 'Today', allday: 'All day', check: 'Checklist',
  flight: 'Flight', train: 'Train', hotel: 'Stay', activity: 'Activity', meal: 'Meal', transfer: 'Transfer', note: 'Note',
  sos: 'SOS', pack: 'Pack', docs: 'Docs', page: 'Page', summary: 'Summary', until: 'until',
};

export const LABELS = {
  en: EN,
  pt: {
    days: 'dias', bookings: 'Reservas', day: 'Dia', glance: 'A viagem num relance', travellers: 'Viajantes', packing: 'Lista de bagagem', documents: 'Documentos',
    contacts: 'Contactos de emergência', notes: 'Notas', ref: 'Ref.', contact: 'Contacto', map: 'Mapa', price: 'Preço',
    local: 'Todas as horas são locais.', night: 'noite', nights: 'noites', now: 'Agora', next: 'A seguir', in: 'daqui a',
    ended: 'Esta viagem terminou.', before: 'A viagem começa', today: 'Hoje', allday: 'Todo o dia', check: 'Lista',
    flight: 'Voo', train: 'Comboio', hotel: 'Alojamento', activity: 'Atividade', meal: 'Refeição', transfer: 'Transfer', note: 'Nota',
    sos: 'SOS', pack: 'Mala', docs: 'Docs', page: 'Página', summary: 'Resumo', until: 'até',
  },
  es: {
    days: 'días', bookings: 'Reservas', day: 'Día', glance: 'El viaje de un vistazo', travellers: 'Viajeros', packing: 'Equipaje', documents: 'Documentos',
    contacts: 'Contactos de emergencia', notes: 'Notas', ref: 'Ref.', contact: 'Contacto', map: 'Mapa', price: 'Precio',
    local: 'Todas las horas son locales.', night: 'noche', nights: 'noches', now: 'Ahora', next: 'Después', in: 'en',
    ended: 'Este viaje ha terminado.', before: 'El viaje empieza', today: 'Hoy', allday: 'Todo el día', check: 'Lista',
    flight: 'Vuelo', train: 'Tren', hotel: 'Alojamiento', activity: 'Actividad', meal: 'Comida', transfer: 'Traslado', note: 'Nota',
    sos: 'SOS', pack: 'Maleta', docs: 'Docs', page: 'Página', summary: 'Resumen', until: 'hasta',
  },
  fr: {
    days: 'jours', bookings: 'Réservations', day: 'Jour', glance: 'Le voyage en bref', travellers: 'Voyageurs', packing: 'Bagages', documents: 'Documents',
    contacts: 'Contacts d’urgence', notes: 'Notes', ref: 'Réf.', contact: 'Contact', map: 'Carte', price: 'Prix',
    local: 'Toutes les heures sont locales.', night: 'nuit', nights: 'nuits', now: 'Maintenant', next: 'Ensuite', in: 'dans',
    ended: 'Ce voyage est terminé.', before: 'Départ', today: 'Aujourd’hui', allday: 'Toute la journée', check: 'Liste',
    flight: 'Vol', train: 'Train', hotel: 'Séjour', activity: 'Activité', meal: 'Repas', transfer: 'Transfert', note: 'Note',
    sos: 'SOS', pack: 'Valise', docs: 'Docs', page: 'Page', summary: 'Résumé', until: 'jusqu’à',
  },
  de: {
    days: 'Tage', bookings: 'Buchungen', day: 'Tag', glance: 'Die Reise im Überblick', travellers: 'Reisende', packing: 'Packliste', documents: 'Dokumente',
    contacts: 'Notfallkontakte', notes: 'Notizen', ref: 'Ref.', contact: 'Kontakt', map: 'Karte', price: 'Preis',
    local: 'Alle Zeiten sind Ortszeiten.', night: 'Nacht', nights: 'Nächte', now: 'Jetzt', next: 'Danach', in: 'in',
    ended: 'Diese Reise ist vorbei.', before: 'Die Reise beginnt', today: 'Heute', allday: 'Ganztägig', check: 'Liste',
    flight: 'Flug', train: 'Zug', hotel: 'Unterkunft', activity: 'Aktivität', meal: 'Essen', transfer: 'Transfer', note: 'Notiz',
    sos: 'SOS', pack: 'Packen', docs: 'Doks', page: 'Seite', summary: 'Übersicht', until: 'bis',
  },
  ar: {
    days: 'أيام', bookings: 'الحجوزات', day: 'اليوم', glance: 'الرحلة باختصار', travellers: 'المسافرون', packing: 'قائمة الأمتعة', documents: 'الوثائق',
    contacts: 'جهات اتصال الطوارئ', notes: 'ملاحظات', ref: 'المرجع', contact: 'التواصل', map: 'الخريطة', price: 'السعر',
    local: 'كل الأوقات بالتوقيت المحلي.', night: 'ليلة', nights: 'ليال', now: 'الآن', next: 'التالي', in: 'بعد',
    ended: 'انتهت هذه الرحلة.', before: 'تبدأ الرحلة', today: 'اليوم', allday: 'طوال اليوم', check: 'قائمة',
    flight: 'رحلة جوية', train: 'قطار', hotel: 'إقامة', activity: 'نشاط', meal: 'وجبة', transfer: 'تنقل', note: 'ملاحظة',
    sos: 'طوارئ', pack: 'الأمتعة', docs: 'الوثائق', page: 'صفحة', summary: 'ملخص', until: 'حتى',
  },
  ja: {
    days: '日間', bookings: '予約', day: '日目', glance: '旅程の概要', travellers: '旅行者', packing: '持ち物', documents: '書類',
    contacts: '緊急連絡先', notes: 'メモ', ref: '予約番号', contact: '連絡先', map: '地図', price: '料金',
    local: '時刻はすべて現地時間です。', night: '泊', nights: '泊', now: '今', next: '次', in: 'あと',
    ended: 'この旅は終わりました。', before: '出発まで', today: '今日', allday: '終日', check: 'リスト',
    flight: 'フライト', train: '列車', hotel: '宿泊', activity: 'アクティビティ', meal: '食事', transfer: '移動', note: 'メモ',
    sos: '緊急', pack: '持ち物', docs: '書類', page: 'ページ', summary: '概要', until: 'まで',
  },
};

/** Labels for a BCP 47 tag: "pt-BR" uses "pt". Missing words fall back to English. */
export function labelsFor(lang) {
  const base = String(lang ?? 'en').toLowerCase().split('-')[0];
  return { ...EN, ...(LABELS[base] || {}) };
}

/** A safe Intl locale: the tag when Intl accepts it, else "en". */
export function safeLocale(lang) {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([String(lang ?? 'en')]).length ? String(lang) : 'en';
  } catch {
    return 'en';
  }
}
