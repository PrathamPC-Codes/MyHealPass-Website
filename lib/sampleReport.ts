/**
 * The example report and its explanations.
 *
 * Rules this content is written under, from docs/PROJECT_BRIEF.md section 2:
 *
 *  - It is an EXAMPLE. The patient is invented, the laboratory is invented,
 *    and the page says so where nobody can miss it.
 *  - Every explanation defines a word. None of them interprets this report,
 *    suggests a cause, or recommends anything. "What does ferritin mean" is a
 *    dictionary question; "what does your ferritin mean" is a doctor's.
 *  - Nothing here is produced by an AI call from the website. It is written
 *    text, shipped with the page, and must be approved by the pharmacist who
 *    owns this project before it goes live.
 *
 * All three languages live here rather than in the message catalogues because
 * the explorer's own language switch is independent of the page's language:
 * an English-speaking visitor can press हिन्दी to see what the app would show
 * a Hindi-speaking relative.
 */

export type ReportLang = 'en' | 'hi' | 'mr';

export const REPORT_LANGS: ReportLang[] = ['en', 'hi', 'mr'];

/** The language's own name, in that language. Never translated. */
export const REPORT_LANG_NAMES: Record<ReportLang, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी'
};

type Localised = Record<ReportLang, string>;

export type ReportRow = {
  id: string;
  /** The analyte name as a laboratory would print it. Not translated: a real
   *  report in India is printed in English, which is the whole problem. */
  label: string;
  value: string;
  range: string;
  /** Present when this row's name is explained; absent when it is not. */
  term?: string;
};

export type ReportTerm = {
  id: string;
  /** The word as it appears in the report. */
  word: Localised;
  explanation: Localised;
};

export const SAMPLE_PATIENT = {
  name: 'Example Patient',
  detail: 'Age 41 · Female · Sample: blood'
};

export const SAMPLE_ROWS: ReportRow[] = [
  {
    id: 'hb',
    label: 'Haemoglobin',
    value: '11.2 g/dL',
    range: '12.0 – 15.0',
    term: 'haemoglobin'
  },
  {
    id: 'tlc',
    label: 'Total leucocyte count',
    value: '7,400 /µL',
    range: '4,000 – 11,000',
    term: 'leucocyte'
  },
  {id: 'plt', label: 'Platelet count', value: '2.4 lakh/µL', range: '1.5 – 4.1 lakh/µL'},
  {id: 'mcv', label: 'MCV', value: '74 fL', range: '80 – 100', term: 'mcv'},
  {
    id: 'ferritin',
    label: 'Serum ferritin',
    value: '9 ng/mL',
    range: '15 – 150',
    term: 'ferritin'
  },
  {id: 'esr', label: 'ESR', value: '28 mm/hr', range: '0 – 20', term: 'esr'}
];

export const SAMPLE_TERMS: ReportTerm[] = [
  {
    id: 'haemoglobin',
    word: {en: 'Haemoglobin', hi: 'हीमोग्लोबिन', mr: 'हिमोग्लोबिन'},
    explanation: {
      en: 'The protein inside red blood cells that carries oxygen around the body. When it sits below the usual range, doctors call that anaemia.',
      hi: 'लाल रक्त कोशिकाओं में मौजूद वह प्रोटीन जो पूरे शरीर में ऑक्सीजन पहुँचाता है। जब यह सामान्य सीमा से नीचे रहता है, तो डॉक्टर उसे एनीमिया कहते हैं।',
      mr: 'लाल रक्तपेशींमधील ते प्रथिन, जे शरीरभर ऑक्सिजन पोहोचवते. ते नेहमीच्या मर्यादेपेक्षा कमी असेल, तेव्हा डॉक्टर त्याला ॲनिमिया म्हणतात.'
    }
  },
  {
    id: 'range',
    word: {en: 'Reference range', hi: 'सामान्य सीमा', mr: 'सामान्य मर्यादा'},
    explanation: {
      en: 'The band of values usual for healthy people of a similar age and sex. A result outside it is a reason to ask a question, not automatically a problem.',
      hi: 'समान उम्र और लिंग के स्वस्थ लोगों में आमतौर पर पाए जाने वाले मानों की सीमा। इससे बाहर का परिणाम सवाल पूछने की वजह है, अपने आप में बीमारी नहीं।',
      mr: 'सारख्या वयाच्या आणि लिंगाच्या निरोगी व्यक्तींमध्ये सहसा आढळणाऱ्या मूल्यांची मर्यादा. त्याबाहेरचा निकाल म्हणजे प्रश्न विचारण्याचे कारण, आपोआप आजार नव्हे.'
    }
  },
  {
    id: 'leucocyte',
    word: {
      en: 'Total leucocyte count',
      hi: 'कुल श्वेत रक्त कोशिका गणना',
      mr: 'एकूण श्वेतपेशी संख्या'
    },
    explanation: {
      en: 'The number of white blood cells. White cells are the part of blood that deals with infection.',
      hi: 'रक्त में श्वेत कोशिकाओं की संख्या। श्वेत कोशिकाएँ संक्रमण से निपटने का काम करती हैं।',
      mr: 'रक्तातील श्वेतपेशींची संख्या. श्वेतपेशी संसर्गाशी लढण्याचे काम करतात.'
    }
  },
  {
    id: 'mcv',
    word: {en: 'MCV', hi: 'MCV', mr: 'MCV'},
    explanation: {
      en: 'Mean corpuscular volume: the average size of a red blood cell. It helps a doctor work out what lies behind a low haemoglobin.',
      hi: 'मीन कॉर्पसकुलर वॉल्यूम: लाल रक्त कोशिका का औसत आकार। हीमोग्लोबिन कम होने के पीछे क्या है, यह समझने में यह डॉक्टर की मदद करता है।',
      mr: 'मीन कॉर्पस्क्युलर व्हॉल्यूम: लाल रक्तपेशीचा सरासरी आकार. हिमोग्लोबिन कमी असण्यामागे काय आहे हे शोधण्यात याची डॉक्टरांना मदत होते.'
    }
  },
  {
    id: 'ferritin',
    word: {en: 'Serum ferritin', hi: 'सीरम फेरिटिन', mr: 'सीरम फेरिटिन'},
    explanation: {
      en: 'The protein that stores iron. It shows how much iron the body is holding in reserve.',
      hi: 'वह प्रोटीन जो लोहा (आयरन) संचित रखता है। इससे पता चलता है कि शरीर में आयरन का भंडार कितना है।',
      mr: 'लोह साठवून ठेवणारे प्रथिन. शरीरात लोहाचा साठा किती आहे हे यावरून कळते.'
    }
  },
  {
    id: 'esr',
    word: {en: 'ESR', hi: 'ESR', mr: 'ESR'},
    explanation: {
      en: 'Erythrocyte sedimentation rate: how quickly red cells settle in a tube. It is a general sign of inflammation somewhere in the body, and does not say where.',
      hi: 'इरिथ्रोसाइट सेडिमेंटेशन रेट: नली में लाल कोशिकाएँ कितनी तेज़ी से नीचे बैठती हैं। यह शरीर में कहीं सूजन का एक सामान्य संकेत है, पर यह नहीं बताता कि कहाँ।',
      mr: 'एरिथ्रोसाइट सेडिमेंटेशन रेट: नळीत लाल पेशी किती वेगाने खाली बसतात. शरीरात कुठेतरी दाह असल्याचे हे सर्वसाधारण लक्षण आहे, पण कुठे हे सांगत नाही.'
    }
  }
];
