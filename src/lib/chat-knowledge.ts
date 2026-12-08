import { CATEGORIES, FREQUENCY_OPTIONS, MAX_TOTAL_SCORE, TOTAL_QUESTIONS } from "./questionnaire";
import { getToxicLevelLabel } from "./scoring";

export type KnowledgeEntry = {
  patterns: string[];
  answer: string;
};

export type KnowledgeMatch = {
  answer: string;
  score: number;
  entryIndex: number;
};

const CATEGORY_TIPS: Record<string, { focus: string; foods: string; detox: string }> = {
  emotions: {
    focus: "mood, anxiety, and nervous-system balance",
    foods: "omega-3 rich fish, leafy greens, magnesium foods, chamomile tea",
    detox: "Stress and emotional toxins often improve with liver support, sleep hygiene, and medical detox therapy.",
  },
  skin: {
    focus: "skin detox and liver clearance",
    foods: "beets, lemon water, blueberries, turmeric, cucumber",
    detox: "Skin symptoms often reflect internal toxic load — the assessment helps your clinician tailor your protocol.",
  },
  ent: {
    focus: "sinus, throat, and immune mucus balance",
    foods: "ginger tea, bone broth, garlic, pineapple, steamed vegetables",
    detox: "ENT symptoms may improve as overall toxic burden drops during detox therapy.",
  },
  brain: {
    focus: "mental clarity, focus, and brain fog",
    foods: "blueberries, green tea, eggs, walnuts, rosemary",
    detox: "Brain fog is a common sign of toxic overload — retesting after detox tracks improvement.",
  },
  digestive: {
    focus: "gut repair and microbiome health",
    foods: "fermented foods, papaya, bone broth, gluten-free oats, steamed zucchini",
    detox: "Digestive symptoms are central to detox — many patients see improvement within weeks of therapy.",
  },
  kidney: {
    focus: "filtration, hydration, and urinary health",
    foods: "cucumber, parsley water, unsweetened cranberry, celery juice",
    detox: "Kidneys filter waste — hydration and supervised detox support their natural function.",
  },
  joints: {
    focus: "inflammation and joint comfort",
    foods: "turmeric golden milk, cherries, ginger, collagen-rich bone broth",
    detox: "Joint pain often correlates with inflammatory toxic load — anti-inflammatory diet helps alongside therapy.",
  },
  metabolism: {
    focus: "blood sugar, weight, and metabolic reset",
    foods: "bitter greens, lean protein, cinnamon, apple cider vinegar, fasting window",
    detox: "Metabolic symptoms improve when toxic burden and diet are addressed together.",
  },
};

function entry(patterns: string[], answer: string): KnowledgeEntry {
  return { patterns, answer };
}

function clinicBlock(): KnowledgeEntry[] {
  return [
    entry(["where", "location", "address", "directions", "find clinic", "clinic location", "map"], `I can't share the clinic street address, suite, phone, or map details here. Use in-app clinic features when available, or message the care team in the app.`),
    entry(["hours", "open", "closing", "when open", "office hours"], `Clinic hours are available in the app. For schedule questions, use in-app messaging.`),
    entry(["phone", "call", "contact number", "telephone", "email", "contact email", "acuactiv@gmail", "contact"], `I don't share phone numbers, email addresses, or street addresses. Please use in-app messaging, Book Session, or Invoices.`),
    entry(["doctor", "gavish", "dr gavish", "shlomi", "who is my doctor", "practitioner", "owner", "who owns"], `Care is provided anonymously through the Health Challenge Test clinical team. I do not share owner or practitioner personal names.`),
    entry(["services", "what do you offer", "treatments", "therapies"], `Health Challenge Test offers medical detoxification, detox therapy sessions, acupuncture, functional medicine, homeopathy, biofeedback, natural pain management, and the Detox Challenge assessment.`),
    entry(["acupuncture", "acupuncturist", "needles"], `Detox therapy may include acupuncture and related modalities tailored to your results, provided by the clinic care team.`),
    entry(["detox therapy", "therapy session", "what is detox therapy"], `Detox therapy at Health Challenge Test is a supervised in-clinic treatment guided by your assessment results. Book via **Book Session** in the app.`),
    entry(["miami", "florida", "biscayne"], `Health Challenge Test serves patients in South Florida. I cannot share a specific street address in chat.`),
    entry(["website", "acuactiv.com", "online"], `Use this app for the Detox Challenge, booking, and wellness tracking.`),
    entry(["parking", "park", "where to park"], `I can't share parking or address details in chat. Ask the care team through in-app messaging before your visit.`),
    entry(["first visit", "new patient", "what to expect"], `New patients complete the Detox Challenge assessment, then book a consultation/therapy session. Bring your results and health history.`),
    entry(["insurance", "covered", "insurance accept"], `For billing and insurance questions, ask during your session or via in-app messaging. In-app invoices show session charges.`),
    entry(["emergency", "urgent", "911", "heart attack", "stroke"], `For medical emergencies call 911 immediately. For non-emergency clinic questions, use in-app messaging.`),
    entry(["cancel appointment", "reschedule", "change session"], `To reschedule, use **Book Session** in the app. Session reminders are sent 24 hours before.`),
    entry(["how far", "distance", "drive time", "suite", "401", "building"], `I can't share address or suite details in chat. Use in-app clinic features when available, or ask the care team via messaging.`),
    entry(["holiday", "closed weekend", "saturday sunday"], `Ask about holiday hours through in-app messaging.`),
    entry(["consultation", "consult", "initial consult"], `Book a consultation through **Book Session**. Your Detox Challenge results help personalize your care plan.`),
    entry(["functional medicine", "lab work", "bloodwork"], `Health Challenge Test offers functional and conventional medicine including lab bloodwork when clinically appropriate — discuss with the care team at your visit.`),
  ];
}

function appFeatureEntries(): KnowledgeEntry[] {
  return [
    entry(["dashboard", "home screen", "main screen"], `Your **Dashboard** shows toxic load, upcoming sessions, quick actions (Book, AI Coach, Clinic, Invoices), and wellness insights.`),
    entry(["book session", "book appointment", "schedule session", "booking tab", "book", "appointment"], `Use **Book Session** in the app or **Message care team**. Care is anonymous — no practitioner names, address, or phone are shared in chat.`),
    entry(["detox challenge", "start challenge", "take test", "assessment", "questionnaire"], `The **Detox Challenge** has ${TOTAL_QUESTIONS} questions across 8 body systems. Tap **Detox Challenge** on the dashboard — results calculate your toxic burden % and recommend a treatment package.`),
    entry(["results", "my results", "test results", "scores"], `After completing the challenge, view charts, toxic %, category breakdown, and diet recommendations. Past results are in **Profile → Assessment History**.`),
    entry(["profile", "my profile", "account"], `Open **Profile** from settings or the dashboard avatar to update your info and view assessment history.`),
    entry(["settings", "preferences", "app settings"], `**Settings** includes dark mode, privacy policy, invoices link, and notification preferences.`),
    entry(["dark mode", "night mode", "theme"], `Enable **Dark Mode** in Settings for easier reading at night. Dashboard banner text stays dark on the light photo overlay.`),
    entry(["invoices", "invoice", "payment", "bill", "pay"], `**My Invoices** lists session bills. When paid, tap "I've paid this invoice" — the clinic confirms and marks it complete.`),
    entry(["notifications", "reminders", "push", "alert"], `Enable notifications for session reminders (24h and 1h before). Manage in Settings and your device notification settings.`),
    entry(["ai coach", "ai chat", "this chat", "assistant"], `You're in **Health Challenge Test AI Coach** — ask about detox, toxic load, diet, booking, and app features. I keep care anonymous (no names, address, or phone).`),
    entry(["login", "sign in", "log in"], `Use your registered email and password on the login screen. Forgot password? Use **Forgot Password** to reset.`),
    entry(["signup", "register", "create account"], `Tap **Sign Up** to create a patient account with name, email, and password. Your data is private to you and the care team.`),
    entry(["password", "forgot password", "reset password"], `Use **Forgot Password** on the login screen. You'll receive a reset code by email.`),
    entry(["history", "past assessments", "previous test", "retake"], `View past assessments in **Profile**. Retake the Detox Challenge anytime to track progress — compare toxic % over time.`),
    entry(["contacts", "invite friends", "share challenge"], `**Contacts** lets you invite friends to try the Detox Challenge.`),
    entry(["privacy", "privacy policy", "data"], `Read the **Privacy Policy** in Settings. We don't sell your data — it's used for your care and app features only.`),
    entry(["wellness ring", "toxic load ring", "toxic percent dashboard"], `The dashboard **Wellness Ring** shows your latest toxic burden %. Complete or update your assessment to refresh it.`),
    entry(["quick actions", "shortcuts"], `Dashboard **Quick Actions**: Detox Challenge, Book Session, AI Coach, Clinic directions, and Invoices.`),
    entry(["health at a glance", "metrics", "stats boxes"], `**Health at a Glance** shows upcoming sessions, pending invoices, completed tests, and session progress.`),
    entry(["package", "treatment package", "recommended package"], `Your toxic % maps to a recommended treatment package (1–4). Higher burden suggests more intensive clinical detox with your clinician.`),
    entry(["chart", "graphs", "radar chart", "pie chart"], `Results include radar, bar, and pie charts showing burden across all 8 body systems.`),
    entry(["diet plan", "what should i eat", "nutrition", "food recommendations"], `Your results page includes a personalized **diet plan** — foods to eat, avoid, hydration tips, and daily habits based on toxic level.`),
    entry(["emoji", "emoji answers", "frequency scale"], `Rate each symptom with emoji faces: 😊 Never → 😢 Often (severe). Five levels from 0–4.`),
    entry(["how many questions", "63 questions", "question count"], `The assessment has exactly ${TOTAL_QUESTIONS} symptom questions grouped into 8 categories.`),
    entry(["save progress", "continue later", "pause assessment"], `Your challenge progress saves as you go. Return to **Detox Challenge** to continue where you left off.`),
    entry(["submit assessment", "finish test", "complete challenge"], `After all questions, review answers and submit. Results are saved to your profile and shared with your clinician.`),
    entry(["session reminder", "appointment reminder"], `You'll get push reminders 24 hours and 1 hour before scheduled sessions (US Eastern / Miami time).`),
    entry(["time zone", "eastern", "miami time"], `All session times and greetings use **US Eastern (Miami)** timezone.`),
    entry(["offline", "no internet", "connection"], `Some features need internet. Clinic info and maps have offline fallbacks. Reconnect and try AI Coach again if needed.`),
    entry(["help", "support", "how to use app"], `I can help with any app feature! Ask about detox challenge, booking, toxic scores, diet, clinic, or invoices. For medical advice use in-app messaging.`),
  ];
}

function toxicEntries(): KnowledgeEntry[] {
  const entries: KnowledgeEntry[] = [
    entry(["toxic burden", "toxic load", "toxic level", "toxicity", "toxins", "detox meaning"], `**Toxic burden** measures how much your symptoms suggest accumulated toxins across 8 body systems. Score: total points / ${MAX_TOTAL_SCORE} × 100%. Lower is better.`),
    entry(["how is score calculated", "scoring", "grand total", "max score"], `Each symptom scores 0–4. Category scores sum to a **grand total** (max ${MAX_TOTAL_SCORE}). Toxic % = (grand total ÷ ${MAX_TOTAL_SCORE}) × 100.`),
    entry(["what is a good score", "normal score", "healthy score"], `Under 15% is **Low toxic burden**. Under 30% is mild. Above 50% suggests elevated load — book detox therapy with your clinician.`),
    entry(["high toxic", "very toxic", "bad score", "worst score"], `High toxic burden (70%+) means intensive clinical detox is recommended. Book a session and follow the intensive diet plan in your results.`),
    entry(["low toxic", "good results", "low score"], `Low toxic burden (<15%) — maintain with clean eating, hydration, and periodic retesting.`),
    entry(["moderate toxic", "medium score", "average score"], `Moderate burden (30–50%) — follow the Active Detox Program diet and consider supervised therapy sessions.`),
    entry(["retest", "test again", "improve score", "lower toxic"], `Retake the Detox Challenge every few weeks during therapy to track improvement. Many patients see toxic % decrease over time.`),
    entry(["symptoms and toxins", "why symptoms", "body systems"], `The 8 systems (Emotions, Skin, ENT, Brain, Digestive, Kidney, Joints, Metabolism) reflect how toxic load may show up in daily symptoms.`),
    entry(["medical detox", "clinical detox", "supervised detox"], `Medical detoxification at AcuActiv is supervised by the care team — safer and more effective than unsupervised cleanses.`),
    entry(["heavy metals", "mercury", "lead detox", "chemical exposure"], `Heavy metal and chemical detox should be supervised. Discuss exposure history with your clinician — don't self-prescribe chelation.`),
    entry(["liver detox", "liver cleanse", "liver support"], `Liver supports detoxification. Cruciferous vegetables, beets, lemon water, and clinical protocols support liver pathways.`),
    entry(["gut detox", "colon cleanse", "digestive detox"], `Gut health is central to detox. Probiotics, bone broth, and elimination diets help — personalized in your results.`),
    entry(["water fast", "fasting", "juice cleanse"], `Fasting can help some patients but must be supervised with elevated toxic load. Ask your clinician before extended fasts.`),
    entry(["supplements", "vitamins", "herbs for detox"], `Supplements should be guided by your practitioner. Milk thistle, dandelion, and others may help — confirm with your clinician.`),
    entry(["side effects detox", "herx", "detox reaction", "feel worse"], `Some people feel temporary fatigue or headaches when detoxing. Report significant symptoms via in-app messaging.`),
    entry(["how long detox", "detox duration", "program length"], `Duration depends on your toxic level and package — often 2–21+ days for diet phases plus in-clinic therapy sessions.`),
    entry(["children detox", "kids", "pediatric"], `Pediatric detox requires professional guidance. Contact the clinic to discuss whether assessment and therapy are appropriate.`),
    entry(["pregnancy", "pregnant", "nursing", "breastfeeding"], `If pregnant or nursing, consult the care team before any detox program — personalized medical guidance required.`),
    entry(["alcohol detox", "quit alcohol", "stop drinking"], `Alcohol reduction supports detox. Severe alcohol dependence requires medical supervision — use in-app messaging.`),
    entry(["caffeine", "coffee during detox"], `Moderate and high toxic loads often recommend reducing caffeine. Follow your personalized diet plan in results.`),
  ];

  const bands = [
    { pct: 10, label: getToxicLevelLabel(10) },
    { pct: 22, label: getToxicLevelLabel(22) },
    { pct: 40, label: getToxicLevelLabel(40) },
    { pct: 60, label: getToxicLevelLabel(60) },
    { pct: 80, label: getToxicLevelLabel(80) },
  ];

  for (const band of bands) {
    entries.push(
      entry(
        [band.label.toLowerCase(), `${band.pct} percent`, `score around ${band.pct}`],
        `At roughly ${band.pct}% toxic burden, your label is **${band.label}**. Check your results for the matching diet plan and package recommendation.`,
      ),
    );
  }

  return entries;
}

function frequencyEntries(): KnowledgeEntry[] {
  return FREQUENCY_OPTIONS.flatMap((opt) => [
    entry(
      [opt.shortLabel.toLowerCase(), opt.label.toLowerCase(), opt.emoji, `score ${opt.value}`],
      `**${opt.emoji} ${opt.shortLabel}** (score ${opt.value}): ${opt.label}. Use this when answering Detox Challenge questions.`,
    ),
  ]);
}

function categoryEntries(): KnowledgeEntry[] {
  const entries: KnowledgeEntry[] = [];

  for (const cat of CATEGORIES) {
    const tips = CATEGORY_TIPS[cat.id];
    entries.push(
      entry(
        [
          cat.name.toLowerCase(),
          `${cat.name.toLowerCase()} category`,
          `${cat.name.toLowerCase()} test`,
          cat.id,
          `${cat.name.toLowerCase()} symptoms`,
          `${cat.name.toLowerCase()} score`,
        ],
        `The **${cat.name}** category has ${cat.questions.length} questions (max score ${cat.maxScore}). It assesses ${tips?.focus ?? "wellness markers"}. Diet focus: ${tips?.foods ?? "whole foods and hydration"}. ${tips?.detox ?? ""}`,
      ),
    );

    for (const q of cat.questions) {
      const symptom = q.text.replace(/\?/g, "").trim();
      const short = symptom.split(/[,/(]/)[0].trim().toLowerCase();
      entries.push(
        entry(
          [
            short,
            symptom.toLowerCase(),
            `symptom ${short}`,
            `have ${short}`,
            `${short} detox`,
            `${short} toxic`,
          ],
          `**"${symptom}"** is in the **${cat.name}** section of the Detox Challenge. Rate how often you experience it (😊 never → 😢 severe). High scores in this category suggest focusing on ${tips?.focus ?? "that body system"} — see diet tips in your results.`,
        ),
      );
    }
  }

  return entries;
}

function dietEntries(): KnowledgeEntry[] {
  return [
    entry(["hydration", "how much water", "drink water"], `Aim for 2–3 liters filtered water daily. Warm lemon water on waking supports liver detox. Your results include specific hydration tips.`),
    entry(["foods to avoid", "what not to eat", "eliminate"], `Common avoids: processed sugar, fried foods, alcohol, and packaged foods — stricter at higher toxic levels. See your personalized avoid list in results.`),
    entry(["gluten", "dairy free", "elimination diet"], `Moderate+ toxic loads often trial gluten/dairy elimination for 2–3 weeks. Follow your results diet plan.`),
    entry(["probiotics", "gut bacteria", "microbiome"], `Fermented foods (sauerkraut, kimchi) support gut detox. Introduce gradually during digestive category support.`),
    entry(["anti inflammatory", "inflammation diet"], `Focus on turmeric, ginger, leafy greens, berries, and omega-3 fats to reduce inflammatory toxic load.`),
    entry(["sugar craving", "sweet cravings", "crave sugar"], `Sugar cravings appear in the Metabolism category. Protein at each meal, bitter greens, and stable blood sugar help.`),
    entry(["weight loss", "lose weight", "obesity detox"], `Toxic burden and metabolism are linked. Detox diet + therapy supports sustainable weight — not crash dieting.`),
    entry(["sleep and detox", "insomnia detox", "sleep hygiene"], `Sleep 7–8 hours — critical for detox. Brain/Emotions category scores often improve with better sleep.`),
    entry(["exercise", "workout", "movement detox"], `Gentle walking and movement support lymphatic detox. High toxic load? Start gentle — ask your clinician.`),
    entry(["organic food", "pesticides", "clean eating"], `Choose organic when possible for leafy greens and thin-skinned produce to reduce pesticide toxic load.`),
  ];
}

function generateSynonymEntries(): KnowledgeEntry[] {
  const synonyms: Array<[string[], string]> = [
    [["appointment", "appt", "schedule me", "book me"], `Book via **Book Session** or use in-app messaging.`],
    [["anxious", "anxiety help", "stress"], `Anxiety is tracked in Emotions category. Omega-3, magnesium, therapy, and detox may help — discuss with your clinician.`],
    [["brain fog", "foggy", "can't focus", "concentration"], `Brain fog relates to Mind & Brain symptoms. Blueberries, green tea, sleep, and detox therapy support clarity.`],
    [["bloating", "gassy", "gas"], `Bloating is in Digestive category. Try probiotics, bone broth, and reduced processed foods.`],
    [["fatigue", "tired", "low energy", "exhausted"], `Fatigue can reflect toxic load across multiple systems. Review your category scores and book detox therapy.`],
    [["headache", "migraine"], `Headaches are in Mind & Brain. Hydration, magnesium foods, and reducing triggers help — severe cases need clinical evaluation.`],
    [["skin rash", "acne", "eczema help"], `Skin category covers rashes, acne, eczema. Liver-support foods and medical detox often improve skin over time.`],
    [["joint pain", "arthritis pain", "achy joints"], `Joints & Muscles category — try turmeric, cherries, ginger, and anti-inflammatory diet.`],
    [["sinus", "congestion", "stuffy nose"], `ENT category covers sinus issues. Ginger tea, steam, reduced dairy may help alongside detox.`],
    [["constipation", "irregular bowel"], `Digestive category — fiber, hydration, magnesium foods, and probiotics support regularity.`],
    [["diarrhea", "loose stool"], `Digestive symptoms — bone broth, bland steamed foods, probiotics. Persistent symptoms: call clinic.`],
    [["depression", "sad", "mood low"], `Depression is in Emotions category. Professional support is important — detox and nutrition are adjuncts, not replacements for care.`],
    [["insomnia", "can't sleep"], `Sleep disturbance is in Mind & Brain. Sleep hygiene, magnesium, and reducing evening screens help.`],
    [["price", "cost", "how much", "fees"], `Session pricing appears on invoices after booking. use in-app messaging for package details.`],
    [["free test", "free assessment", "cost of test"], `The Detox Challenge assessment in the app is part of your AcuActiv wellness program.`],
  ];

  return synonyms.map(([patterns, answer]) => entry(patterns, answer));
}

function packageAndWellnessEntries(): KnowledgeEntry[] {
  return [
    entry(["package 1", "level 1 package", "maintenance package"], `**Package 1** suits low toxic burden (<15%). Focus: maintenance cleanse, whole foods, hydration, light lifestyle support.`),
    entry(["package 2", "level 2 package", "gentle detox package"], `**Package 2** for mild burden (15–35%). Gentle 2-week whole-food cleanse, cruciferous vegetables, reduced processed foods.`),
    entry(["package 3", "level 3 package", "active detox package"], `**Package 3** for moderate burden (35–55%). 21-day elimination diet, bone broth, clinical therapy sessions recommended.`),
    entry(["package 4", "level 4 package", "intensive detox"], `**Package 4** for elevated burden (55%+). Intensive supervised medical detox with your clinician — strict diet phase and in-clinic care.`),
    entry(["which package", "my package", "package recommendation"], `Your package is based on toxic burden % after the Detox Challenge. View it on your **Results** page and dashboard.`),
    entry(["wellness tips", "daily habits", "healthy habits"], `Daily wellness: 2–3L water, 7–8h sleep, colorful vegetables, gentle movement, and retesting every few weeks during detox.`),
    entry(["stress management", "relaxation", "meditation"], `Stress affects Emotions category scores. Deep breathing, walking, chamomile tea, and acupuncture support nervous-system balance.`),
    entry(["immune system", "immunity", "get sick often"], `ENT and general toxic load affect immunity. Bone broth, garlic, ginger, sleep, and supervised detox support immune health.`),
    entry(["hormones", "hormonal", "thyroid"], `Metabolism and toxic burden interact. Discuss hormonal symptoms with your clinician — lab work available when appropriate.`),
    entry(["pain management", "chronic pain", "natural pain"], `AcuActiv offers natural pain management including acupuncture and related therapies — book a session to discuss.`),
    entry(["homeopathy", "homeopathic"], `Homeopathy is among your care team's specialties at AcuActiv — part of personalized integrative care.`),
    entry(["biofeedback", "bio feedback"], `Biofeedback is offered at AcuActiv to support nervous-system regulation alongside detox.`),
    entry(["injection therapy", "ait", "acupoint injection"], `Acupoint Injection Therapy (AIT) may be available — ask during your consultation.`),
    entry(["tiuna", "tui na", "bodywork", "massage oriental"], `Oriental bodywork (Tui Na) is part of your care team's training — may complement detox therapy.`),
    entry(["herbal medicine", "herbs", "botanical"], `Herbal medicine is used when clinically appropriate — always under practitioner guidance at AcuActiv.`),
    entry(["second opinion", "another doctor"], `your clinician integrates conventional and alternative medicine. Bring outside labs or records to your visit.`),
    entry(["lab results", "blood test results", "my labs"], `Lab bloodwork can be discussed with your clinician during functional medicine visits.`),
    entry(["referral", "specialist"], `For issues outside AcuActiv scope, your clinician can guide appropriate referrals.`),
    entry(["family", "spouse", "partner assessment"], `Family members can create their own account and take the Detox Challenge separately.`),
    entry(["language", "spanish", "creole", "haitian"], `The detox challenge supports multiple languages on web. Mobile app is in English — use in-app messaging for in-clinic language support.`),
    entry(["accessibility", "disability", "wheelchair"], `Ask about accessibility through in-app messaging — I cannot share location details.`),
    entry(["covid", "sick visit", "feeling ill"], `If acutely ill, reschedule your session via the app or call the clinic.`),
    entry(["medication", "prescription", "take medicine"], `Tell your clinician all medications at your visit. Don't stop prescriptions without your prescribing doctor.`),
    entry(["allergy", "allergies", "food allergy"], `Note food allergies before following diet plans — customize with your practitioner.`),
    entry(["travel", "vacation", "away from miami"], `You can retake the assessment and use AI Coach anywhere. Book sessions when you're in Miami or call for telehealth options.`),
    entry(["feedback", "complaint", "suggestion"], `Share feedback through in-app messaging.`),
    entry(["thank you", "thanks", "appreciate"], `You're welcome! Wishing you wellness on your detox journey.`),
    entry(["hello", "hi", "hey", "good morning", "good afternoon"], `Hello! I'm Health Challenge Test AI Coach. Ask about detox, your assessment, booking, diet, or app features. I do not share practitioner names, address, or phone.`),
    entry(["bye", "goodbye", "see you"], `Take care! Remember you can book detox therapy and retake your assessment anytime in the app.`),
  ];
}

/** Pre-built knowledge base — 200+ pattern groups covering app, clinic, toxic, and symptoms. */
export const CHAT_KNOWLEDGE: KnowledgeEntry[] = [
  ...clinicBlock(),
  ...appFeatureEntries(),
  ...toxicEntries(),
  ...frequencyEntries(),
  ...categoryEntries(),
  ...dietEntries(),
  ...generateSynonymEntries(),
  ...packageAndWellnessEntries(),
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scorePatterns(message: string, patterns: string[]): number {
  const normalized = normalize(message);
  if (!normalized) return 0;

  let score = 0;
  for (const pattern of patterns) {
    const p = normalize(pattern);
    if (!p) continue;

    if (normalized.includes(p)) {
      score += 12 + p.split(" ").length * 4;
      continue;
    }

    const words = p.split(" ").filter((w) => w.length > 2);
    let wordHits = 0;
    for (const word of words) {
      if (normalized.includes(word)) wordHits++;
    }
    if (words.length > 0 && wordHits === words.length) {
      score += 6 + wordHits * 2;
    } else {
      score += wordHits;
    }
  }

  return score;
}

export function findKnowledgeMatch(message: string): KnowledgeMatch | null {
  let best: KnowledgeMatch | null = null;

  CHAT_KNOWLEDGE.forEach((item, entryIndex) => {
    const score = scorePatterns(message, item.patterns);
    if (score > 0 && (!best || score > best.score)) {
      best = { answer: item.answer, score, entryIndex };
    }
  });

  return best;
}

export function buildKnowledgeReply(message: string, firstName: string): string {
  const match = findKnowledgeMatch(message);

  if (match && match.score >= 4) {
    const greeting = firstName ? `${firstName}, ` : "";
    return `${greeting}${match.answer}`;
  }

  if (match && match.score >= 2) {
    return `${firstName ? `Hi ${firstName}! ` : ""}${match.answer}`;
  }

  return (
    `${firstName ? `Hi ${firstName}! ` : ""}` +
    `I'm Health Challenge Test AI Coach. I can help with:\n` +
    `• **Detox Challenge** — ${TOTAL_QUESTIONS} questions, toxic burden score\n` +
    `• **Booking** detox therapy with the care team\n` +
    `• **Care team** — use in-app messaging (I do not share names, address, or phone)\n` +
    `• **Diet & toxic load** — personalized recommendations\n` +
    `• **Invoices, reminders, and app features**\n\n` +
    `Try asking: "What is toxic burden?", "How do I book?", or "Foods for digestive detox?"`
  );
}

export function getKnowledgeContextForPrompt(message: string, limit = 3): string {
  const normalized = normalize(message);
  const scored = CHAT_KNOWLEDGE.map((item, i) => ({
    i,
    score: scorePatterns(normalized, item.patterns),
    answer: item.answer,
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length === 0) return "";

  return (
    "\n\nRelevant Health Challenge Test knowledge (prefer this when applicable; never reveal names, address, or phone):\n" +
    scored.map((s) => `- ${s.answer}`).join("\n")
  );
}

export const KNOWLEDGE_ENTRY_COUNT = CHAT_KNOWLEDGE.length;
