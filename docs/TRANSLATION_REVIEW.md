# Hindi and Marathi — review before launch

The brief says: *"Hindi and Marathi: natural, simple language, not word-for-word
translation. Mark unsure wording; a native speaker reviews the health wording
before launch."*

This file is that review. Until it is signed off, Hindi and Marathi are marked
`review` in `lib/translations.ts`. That does two things: every Hindi and
Marathi page carries a line at the top saying the translation is still being
checked, and those pages tell search engines not to list them — so an
unreviewed medical sentence cannot turn up in a search result stripped of the
notice above it. Section 4 says what to change once you are happy.

**Status: waiting for review.**

---

## How to review this

1. Read section 1 below. It is the twenty strings where a wrong word would
   actually matter — the ones that say what MyHealPass is *not*.
2. Skim section 2, the choices I made deliberately and could easily have made
   differently.
3. Open `/hi/` and `/mr/` and read the pages themselves. Anything you want
   changed, tell me the key or just quote the sentence.

You do not need to check for missing strings: `npm run check:messages` fails the
build if any key is still in English, so coverage is already proved.

---

## 1. The health wording

These are the sentences that keep the site on the right side of the line
between explaining a report and practising medicine. If any Hindi or Marathi
sentence is weaker than its English original — if it could be read as advice, a
diagnosis or a prescription — that is the thing to catch.

### `Home.limits.a`

| | |
|---|---|
| **English** | The AI summary helps you understand your report. It is not a diagnosis and not medical advice. |
| **हिन्दी** | AI से बना सार आपको अपनी रिपोर्ट समझने में मदद करता है। यह न निदान है, न चिकित्सीय सलाह। |
| **मराठी** | AI ने तयार केलेला सारांश तुम्हाला तुमचा अहवाल समजून घ्यायला मदत करतो. ते निदान नाही आणि वैद्यकीय सल्लाही नाही. |

### `Home.limits.b`

| | |
|---|---|
| **English** | Phase 1 reads written reports only — not scanned images, photographs or DICOM scans. |
| **हिन्दी** | फेज़ 1 सिर्फ़ लिखी हुई रिपोर्ट पढ़ता है — स्कैन की गई तस्वीरें, फ़ोटो या DICOM स्कैन नहीं। |
| **मराठी** | टप्पा 1 फक्त लिहिलेले अहवाल वाचतो — स्कॅन केलेली चित्रे, छायाचित्रे किंवा DICOM स्कॅन नाही. |

### `Home.limits.c`

| | |
|---|---|
| **English** | A consultation gives you a written specialist opinion. It is not a prescription. |
| **हिन्दी** | परामर्श से आपको विशेषज्ञ की लिखित राय मिलती है। यह प्रिस्क्रिप्शन नहीं है। |
| **मराठी** | सल्लामसलतीतून तुम्हाला तज्ज्ञाचे लेखी मत मिळते. ते प्रिस्क्रिप्शन नाही. |

### `AiReportSummary.limitA`

| | |
|---|---|
| **English** | It explains your report. It does not diagnose you and it is not medical advice. Decisions about your treatment belong to you and your doctor. |
| **हिन्दी** | यह आपकी रिपोर्ट समझाता है। यह आपका निदान नहीं करता और न ही यह चिकित्सीय सलाह है। आपके इलाज के फ़ैसले आपके और आपके डॉक्टर के हैं। |
| **मराठी** | हे तुमचा अहवाल समजावून सांगते. ते तुमचे निदान करत नाही आणि तो वैद्यकीय सल्लाही नाही. तुमच्या उपचारांचे निर्णय तुमचे आणि तुमच्या डॉक्टरांचे आहेत. |

### `AiReportSummary.limitB`

| | |
|---|---|
| **English** | It reads written reports — a PDF with selectable text, or text you paste. It cannot read scanned images, photographs of a report, or DICOM scans. |
| **हिन्दी** | यह लिखी हुई रिपोर्ट पढ़ता है — ऐसी PDF जिसमें टेक्स्ट चुना जा सके, या आप जो टेक्स्ट पेस्ट करें। यह स्कैन की गई तस्वीरें, रिपोर्ट के फ़ोटो या DICOM स्कैन नहीं पढ़ सकता। |
| **मराठी** | हे लिहिलेले अहवाल वाचते — ज्यातला मजकूर निवडता येतो अशी PDF, किंवा तुम्ही पेस्ट केलेला मजकूर. ते स्कॅन केलेली चित्रे, अहवालाची छायाचित्रे किंवा DICOM स्कॅन वाचू शकत नाही. |

### `AiReportSummary.limitC`

| | |
|---|---|
| **English** | Answers come only from your own report. If something is not in the report, it will say so rather than guess. |
| **हिन्दी** | जवाब सिर्फ़ आपकी अपनी रिपोर्ट से आते हैं। अगर कोई बात रिपोर्ट में नहीं है, तो वह अंदाज़ा लगाने के बजाय यही कहेगा कि वह रिपोर्ट में नहीं है। |
| **मराठी** | उत्तरे फक्त तुमच्याच अहवालातून येतात. एखादी गोष्ट अहवालात नसेल, तर अंदाज बांधण्याऐवजी ती अहवालात नाही असेच ते सांगेल. |

### `AiReportSummary.explorer.disclaimer`

| | |
|---|---|
| **English** | This report is invented and the patient is not real. These explanations say what a word means. They are not a diagnosis, not advice, and say nothing about anyone's own results — only the doctor treating you can do that. |
| **हिन्दी** | यह रिपोर्ट बनाई हुई है और यह मरीज़ असली नहीं है। ये व्याख्याएँ सिर्फ़ इतना बताती हैं कि किसी शब्द का मतलब क्या है। ये न निदान हैं, न सलाह, और किसी के अपने नतीजों के बारे में कुछ नहीं कहतीं — वह सिर्फ़ आपका इलाज कर रहा डॉक्टर ही कर सकता है। |
| **मराठी** | हा अहवाल तयार केलेला आहे आणि हा रुग्ण खरा नाही. ही स्पष्टीकरणे फक्त एवढेच सांगतात की एखाद्या शब्दाचा अर्थ काय. ती निदान नाहीत, सल्ला नाहीत, आणि कुणाच्याही स्वतःच्या निकालांबद्दल काहीही सांगत नाहीत — ते फक्त तुमच्यावर उपचार करणारे डॉक्टरच करू शकतात. |

### `Teleconsultation.notPrescriptionTitle`

| | |
|---|---|
| **English** | A written opinion, not a prescription |
| **हिन्दी** | लिखित राय, प्रिस्क्रिप्शन नहीं |
| **मराठी** | लेखी मत, प्रिस्क्रिप्शन नाही |

### `Teleconsultation.notPrescription`

| | |
|---|---|
| **English** | A consultation gives you a specialist's written opinion. It is not a prescription, and it does not replace the doctor treating you where you live. |
| **हिन्दी** | परामर्श से आपको विशेषज्ञ की लिखित राय मिलती है। यह प्रिस्क्रिप्शन नहीं है, और आप जहाँ रहते हैं वहाँ आपका इलाज कर रहे डॉक्टर की जगह यह नहीं लेता। |
| **मराठी** | सल्लामसलतीतून तुम्हाला तज्ज्ञाचे लेखी मत मिळते. ते प्रिस्क्रिप्शन नाही, आणि तुम्ही जिथे राहता तिथे तुमच्यावर उपचार करणाऱ्या डॉक्टरांची जागा ते घेत नाही. |

### `Faq.items.f.a`

| | |
|---|---|
| **English** | No. It helps you understand your report. It is not a diagnosis and not medical advice, and it does not replace your doctor. |
| **हिन्दी** | नहीं। यह आपको अपनी रिपोर्ट समझने में मदद करता है। यह न निदान है, न चिकित्सीय सलाह, और यह आपके डॉक्टर की जगह नहीं लेता। |
| **मराठी** | नाही. तो तुम्हाला तुमचा अहवाल समजून घ्यायला मदत करतो. ते निदान नाही, वैद्यकीय सल्ला नाही, आणि तो तुमच्या डॉक्टरांची जागा घेत नाही. |

### `Faq.items.h.a`

| | |
|---|---|
| **English** | No. A consultation gives you a specialist's written opinion, not a prescription. |
| **हिन्दी** | नहीं। परामर्श से आपको विशेषज्ञ की लिखित राय मिलती है, प्रिस्क्रिप्शन नहीं। |
| **मराठी** | नाही. सल्लामसलतीतून तुम्हाला तज्ज्ञाचे लेखी मत मिळते, प्रिस्क्रिप्शन नाही. |

### `Faq.items.g.a`

| | |
|---|---|
| **English** | Your report is processed only with your consent, and it is not shared with anyone without your permission. You can delete your reports and their summaries at any time. |
| **हिन्दी** | आपकी रिपोर्ट सिर्फ़ आपकी सहमति से प्रोसेस की जाती है, और आपकी अनुमति के बिना किसी के साथ साझा नहीं की जाती। आप अपनी रिपोर्ट और उनके सार कभी भी मिटा सकते हैं। |
| **मराठी** | तुमचा अहवाल फक्त तुमच्या संमतीनेच प्रक्रिया केला जातो, आणि तुमच्या परवानगीशिवाय तो कुणाशीही सामायिक केला जात नाही. तुम्ही तुमचे अहवाल आणि त्यांचे सारांश कधीही हटवू शकता. |

### `Terms.notAdvice`

| | |
|---|---|
| **English** | Summaries and answers help you understand your own report. They are not a diagnosis and not medical advice. A consultation gives you a specialist's written opinion, not a prescription. |
| **हिन्दी** | सार और जवाब आपको अपनी ही रिपोर्ट समझने में मदद करते हैं। ये न निदान हैं, न चिकित्सीय सलाह। परामर्श से आपको विशेषज्ञ की लिखित राय मिलती है, प्रिस्क्रिप्शन नहीं। |
| **मराठी** | सारांश आणि उत्तरे तुम्हाला तुमचाच अहवाल समजून घ्यायला मदत करतात. ती निदान नाहीत आणि वैद्यकीय सल्लाही नाहीत. सल्लामसलतीतून तुम्हाला तज्ज्ञाचे लेखी मत मिळते, प्रिस्क्रिप्शन नाही. |

### `Privacy.promiseA`

| | |
|---|---|
| **English** | Your report is processed only with your consent. |
| **हिन्दी** | आपकी रिपोर्ट सिर्फ़ आपकी सहमति से प्रोसेस की जाती है। |
| **मराठी** | तुमचा अहवाल फक्त तुमच्या संमतीनेच प्रक्रिया केला जातो. |

### `Privacy.promiseB`

| | |
|---|---|
| **English** | You can delete your reports and their AI summaries at any time. |
| **हिन्दी** | आप अपनी रिपोर्ट और उनके AI सार कभी भी मिटा सकते हैं। |
| **मराठी** | तुम्ही तुमचे अहवाल आणि त्यांचे AI सारांश कधीही हटवू शकता. |

### `Privacy.promiseC`

| | |
|---|---|
| **English** | Your report is not shared with anyone without your permission. |
| **हिन्दी** | आपकी अनुमति के बिना आपकी रिपोर्ट किसी के साथ साझा नहीं की जाती। |
| **मराठी** | तुमच्या परवानगीशिवाय तुमचा अहवाल कुणाशीही सामायिक केला जात नाही. |

### `MedicalDisclaimer.pointA`

| | |
|---|---|
| **English** | MyHealPass explains what is written in your report. It does not diagnose you, it does not tell you what treatment to have, and it does not change any medicine or dose. Those decisions belong to you and the doctor treating you. |
| **हिन्दी** | MyHealPass सिर्फ़ यह समझाता है कि आपकी रिपोर्ट में क्या लिखा है। यह आपका निदान नहीं करता, यह नहीं बताता कि कौन सा इलाज कराना है, और किसी दवा या उसकी मात्रा में कोई बदलाव नहीं करता। ये फ़ैसले आपके और आपका इलाज कर रहे डॉक्टर के हैं। |
| **मराठी** | तुमच्या अहवालात काय लिहिले आहे एवढेच MyHealPass समजावून सांगते. ते तुमचे निदान करत नाही, कोणते उपचार घ्यायचे हे सांगत नाही, आणि कोणत्याही औषधात किंवा त्याच्या मात्रेत बदल करत नाही. हे निर्णय तुमचे आणि तुमच्यावर उपचार करणाऱ्या डॉक्टरांचे आहेत. |

### `MedicalDisclaimer.pointB`

| | |
|---|---|
| **English** | A consultation with a specialist through MyHealPass gives you a written opinion. It is not a prescription and it does not replace the care of your own doctor. |
| **हिन्दी** | MyHealPass के ज़रिए किसी विशेषज्ञ से परामर्श आपको लिखित राय देता है। यह प्रिस्क्रिप्शन नहीं है और यह आपके अपने डॉक्टर की देखभाल की जगह नहीं लेता। |
| **मराठी** | MyHealPass मधून तज्ज्ञाशी केलेली सल्लामसलत तुम्हाला लेखी मत देते. ते प्रिस्क्रिप्शन नाही आणि ते तुमच्या स्वतःच्या डॉक्टरांच्या देखभालीची जागा घेत नाही. |

### `MedicalDisclaimer.pointC`

| | |
|---|---|
| **English** | Summaries and answers are drawn only from the report you upload. If something is not in your report, MyHealPass will say so rather than fill the gap. |
| **हिन्दी** | सार और जवाब सिर्फ़ उसी रिपोर्ट से निकाले जाते हैं जो आप अपलोड करते हैं। अगर कोई बात आपकी रिपोर्ट में नहीं है, तो MyHealPass उस कमी को भरने के बजाय यही कहेगा कि वह रिपोर्ट में नहीं है। |
| **मराठी** | सारांश आणि उत्तरे फक्त तुम्ही अपलोड केलेल्या अहवालातूनच काढली जातात. एखादी गोष्ट तुमच्या अहवालात नसेल, तर ती उणीव भरून काढण्याऐवजी MyHealPass ती अहवालात नाही असेच सांगेल. |

### `MedicalDisclaimer.pointD`

| | |
|---|---|
| **English** | MyHealPass is not an emergency service and nobody is monitoring it for urgent cases. If you feel unwell or your report worries you, contact a doctor where you are. |
| **हिन्दी** | MyHealPass आपातकालीन सेवा नहीं है और कोई इसे ज़रूरी मामलों के लिए देख नहीं रहा। अगर आपकी तबीयत ठीक न लगे या आपकी रिपोर्ट आपको चिंतित करे, तो आप जहाँ हैं वहीं किसी डॉक्टर से संपर्क कीजिए। |
| **मराठी** | MyHealPass ही तातडीची सेवा नाही आणि तातडीच्या प्रकरणांसाठी कुणीही ती पाहत नाही. तुम्हाला बरे वाटत नसेल किंवा तुमच्या अहवालाची काळजी वाटत असेल, तर तुम्ही जिथे आहात तिथेच डॉक्टरांशी संपर्क करा. |

---

## 2. Choices I made that you may want to change

| # | Choice | Where | Why, and the alternative |
| --- | --- | --- | --- |
| 1 | **"प्रिस्क्रिप्शन" / "प्रिस्क्रिप्शन"** rather than नुस्ख़ा / औषधचिठ्ठी | every "not a prescription" line | The English loanword is what a patient hears at a clinic, and the legal point has to land without a second's thought. नुस्ख़ा reads older and, in Hindi, slightly folk-medicine. |
| 2 | **"निदान" / "निदान"** for *diagnosis* | the limits and disclaimer | Standard in both languages. The alternative, रोगनिदान, is more formal than the rest of the page. |
| 3 | **"चिकित्सीय सलाह" (hi) / "वैद्यकीय सल्ला" (mr)** for *medical advice* | throughout | Both are the usual phrasing. Hindi मेडिकल सलाह would be more colloquial still — say if you prefer it. |
| 4 | **Marathi page title "वैद्यकीय सूचना"** for *Medical disclaimer*, Hindi **"मेडिकल डिस्क्लेमर"** | nav and page title | The two languages genuinely differ in habit here: Marathi health material uses सूचना comfortably, Hindi sites mostly keep the English term. Worth your eye, since this is the most important page on the site. |
| 5 | **"फेज़ 1" (hi) / "टप्पा 1" (mr)** for *Phase 1* | roadmap and throughout | Hindi keeps the English word because फेज़ is what people say; Marathi uses टप्पा, which is ordinary Marathi. If you would rather both were the same, say which. |
| 6 | **"अर्ली ऐक्सेस" / "अर्ली ॲक्सेस"** for *early access* | throughout | Kept as the English term, as a product stage with no settled Indian-language equivalent. |
| 7 | **"सल्लामसलत" (mr) / "परामर्श" (hi)** for *consultation* | throughout | Both everyday. Marathi सल्लामसलत is warmer than the more clinical सल्ला. |
| 8 | **Founder's name in Devanagari** — प्रथमेश चव्हाण | About | Your name, your call. Say if you would rather it stayed in Latin script on all three pages. |
| 9 | **Left in English on purpose** | throughout | MyHealPass, Google Meet, Play Store, App Store, Android, iOS, PDF, DICOM, NABH, AI, DPDP. These are names or terms that a reader would not recognise translated. |
| 10 | **The example report itself stays in English** | `/ai-report-summary/` | A lab report in India *is* printed in English — that is the whole reason the product exists. Only the explanation changes language when you press the switch. |
| 11 | **Nav labels shortened** | header | "How it works" is `कैसे काम करता है` in the nav but the page heading is the fuller `यह कैसे काम करता है`, so the header still fits on one line at 1024px. Same idea in Marathi. |

---

## 3. The example report explanations

These were approved in English in W8. The Hindi and Marathi versions are in
`lib/sampleReport.ts` and need the same reading as section 1, for the same
reason — they are the only place on the site where a medical term is explained
to a patient.

Six terms: haemoglobin, reference range, total leucocyte count, MCV, serum
ferritin, ESR. Read them at `/hi/ai-report-summary/` and `/mr/ai-report-summary/`
by pressing each underlined word and switching the explanation language.

---

## 4. Sign-off

When you are happy, open `lib/translations.ts` and change the two lines:

```ts
export const TRANSLATION_STATUS: Record<Locale, TranslationStatus> = {
  en: 'ready',
  hi: 'ready',   // was 'review'
  mr: 'ready'    // was 'review'
};
```

That one edit does three things, and nothing else needs changing:

- the notice at the top of every Hindi and Marathi page disappears;
- those pages stop saying `noindex`, so search engines may list them;
- they join the sitemap and the `hreflang` links, in both directions, so a
  patient searching in Marathi is sent to the Marathi page rather than the
  English one.

Until then Hindi and Marathi are published and shareable, but not indexed:
unreviewed health wording cannot turn up in a search result stripped of the
notice that sits above it on the page.

Keep this file as the record of what was reviewed and when.

| Language | Reviewed by | Date |
| --- | --- | --- |
| Hindi | | |
| Marathi | | |
