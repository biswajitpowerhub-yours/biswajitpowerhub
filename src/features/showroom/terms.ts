export const TERMS_VERSION = "T&C v17 · Aug 2026";

export type TermsClause = { en: string; bn: string };

export type TermsSection = {
  titleEn: string;
  titleBn: string;
  clauses: TermsClause[];
};

export const termsSections: TermsSection[] = [
  {
    titleEn: "Section 1 – Warranty",
    titleBn: "সেকশন ১ – ওয়ারেন্টি",
    clauses: [
      {
        en: "Warranty on the motor, controller, and battery is provided by the manufacturer and is governed by the manufacturer’s terms. Biswajit Power Hub is not the warrantor. This does not affect any rights the customer has under applicable law.",
        bn: "মোটর, কন্ট্রোলার এবং ব্যাটারির ওয়ারেন্টি প্রস্তুতকারক দেন এবং তা প্রস্তুতকারকের শর্তাবলী অনুযায়ী চলে। বিশ্বজিৎ পাওয়ার হাব ওয়ারেন্টার নয়। প্রযোজ্য আইন অনুযায়ী গ্রাহকের যে অধিকার আছে, তা এই শর্তে ক্ষুণ্ণ হয় না।",
      },
      {
        en: "The original invoice should be kept safe, as it is required for any warranty claim.",
        bn: "মূল ইনভয়েস সংরক্ষণ করা উচিত, কারণ যেকোনো ওয়ারেন্টি দাবির জন্য এটি আবশ্যক।",
      },
      {
        en: "Warranty claims are processed through the manufacturer / authorised service centre; Biswajit Power Hub is happy to assist and guide through this process.",
        bn: "ওয়ারেন্টি দাবি প্রস্তুতকারক / অনুমোদিত সার্ভিস সেন্টারের মাধ্যমে নিষ্পত্তি করা হয়; বিশ্বজিৎ পাওয়ার হাব এই প্রক্রিয়ায় সহায়তা এবং নির্দেশনা দিতে প্রস্তুত।",
      },
      {
        en: "Warranty does not extend to issues arising from misuse, improper handling, accidents, unauthorised tampering, or repairs done outside authorised service points.",
        bn: "অপব্যবহার, অসাবধান পরিচালনা, দুর্ঘটনা, অনুমোদন ছাড়া হস্তক্ষেপ, অথবা অনুমোদিত সার্ভিস সেন্টারের বাইরে করা মেরামতের ফলে সৃষ্ট সমস্যার ক্ষেত্রে ওয়ারেন্টি প্রযোজ্য নয়।",
      },
      {
        en: "Burn, fire, water or moisture damage, and battery problems caused by overcharging, are not covered under the manufacturer’s warranty.",
        bn: "পোড়া, আগুন, জল বা আর্দ্রতার ক্ষতি, এবং অতিরিক্ত চার্জের কারণে ব্যাটারির সমস্যা প্রস্তুতকারকের ওয়ারেন্টির আওতাভুক্ত নয়।",
      },
      {
        en: "Wear-and-tear parts (tyres, brakes, bulbs, fuses) are not covered, as is standard practice.",
        bn: "নিয়মিত ব্যবহারের ক্ষয়প্রবণ অংশ (টায়ার, ব্রেক, বাল্ব, ফিউজ) — যা সাধারণ নিয়ম — ওয়ারেন্টির আওতাভুক্ত নয়।",
      },
      {
        en: "A gradual reduction in battery range over time and usage is a normal characteristic of all EV batteries, not a defect.",
        bn: "সময়ের সাথে এবং ব্যবহারের ফলে ব্যাটারির রেঞ্জের ধীরে ধীরে হ্রাস সকল ইভি ব্যাটারির একটি স্বাভাবিক বৈশিষ্ট্য, এটি কোনো ত্রুটি নয়।",
      },
    ],
  },
  {
    titleEn: "Section 2 – Finance / Loan",
    titleBn: "সেকশন ২ – ফিন্যান্স / ঋণ",
    clauses: [
      {
        en: "For vehicles purchased through finance, EMI, interest, and loan terms are governed by the finance company’s agreement.",
        bn: "ফিন্যান্সের মাধ্যমে কেনা যানবাহনের ক্ষেত্রে, ইএমআই, সুদ এবং ঋণের শর্তাবলী সম্পূর্ণভাবে অর্থায়নকারী কোম্পানির চুক্তি অনুযায়ী নিয়ন্ত্রিত হয়।",
      },
      {
        en: "Biswajit Power Hub is happy to assist with loan processing, but is not a party to the loan agreement itself.",
        bn: "বিশ্বজিৎ পাওয়ার হাব ঋণ প্রক্রিয়ায় সহায়তা করতে প্রস্তুত, তবে ঋণ চুক্তির পক্ষ নয়।",
      },
      {
        en: "Any loan-related matters are best resolved directly with the finance company.",
        bn: "ঋণ-সংক্রান্ত যেকোনো বিষয় সরাসরি অর্থায়নকারী কোম্পানির সাথে নিষ্পত্তি করা উচিত।",
      },
    ],
  },
  {
    titleEn: "Section 3 – General",
    titleBn: "সেকশন ৩ – সাধারণ",
    clauses: [
      {
        en: "We kindly request customers to inspect the vehicle at delivery and notify us immediately if anything requires correction.",
        bn: "গ্রাহকদের অনুরোধ করা হলো যে, ডেলিভারির সময় যানবাহন পরীক্ষা করুন এবং কোনো সংশোধনের প্রয়োজন হলে আমাদের তাৎক্ষণিকভাবে জানান।",
      },
      {
        en: "As a shop policy, goods once sold are not exchanged or refunded, except where applicable law requires or we agree in writing.",
        bn: "দোকানের নীতি অনুযায়ী একবার বিক্রিত পণ্য বিনিময় বা মূল্য ফেরত দেওয়া হয় না, যদি না প্রযোজ্য আইনে তা আবশ্যক হয় অথবা লিখিতভাবে সম্মত হওয়া যায়।",
      },
      {
        en: "These products are sold as low-speed electric scooters / batteries. Eligible units typically do not require RTO registration; if registration is required for a particular unit, that is the customer’s responsibility.",
        bn: "এই পণ্যগুলি লো-স্পিড ইলেকট্রিক স্কুটি / ব্যাটারি হিসেবে বিক্রি করা হয়। যোগ্য ইউনিটের ক্ষেত্রে সাধারণত আরটিও নিবন্ধন লাগে না; কোনো নির্দিষ্ট ইউনিটের জন্য নিবন্ধন আবশ্যক হলে সেই দায়িত্ব গ্রাহকের।",
      },
      {
        en: "Only written Terms & Conditions are binding; verbal information is informal guidance only.",
        bn: "শুধুমাত্র লিখিত শর্তাবলী বাধ্যতামূলক; মৌখিক তথ্য আনুষ্ঠানিক নয়, কেবল নির্দেশনা।",
      },
      {
        en: "These Terms may be updated from time to time. The latest version available at Biswajit Power Hub is valid and applies, including to this sale.",
        bn: "এই শর্তাবলী সময় সময় হালনাগাদ করা হতে পারে। বিশ্বজিৎ পাওয়ার হাবে প্রাপ্ত সর্বশেষ সংস্করণ বৈধ এবং এই বিক্রয়সহ প্রযোজ্য।",
      },
      {
        en: "Any dispute will be handled through the courts of Berhampore, Murshidabad, West Bengal, without affecting the customer’s right to approach the competent consumer commission.",
        bn: "যেকোনো বিরোধ পশ্চিমবঙ্গের মুর্শিদাবাদ জেলার বহরমপুর আদালতের অধিকারে নিষ্পত্তি করা হবে; গ্রাহকের উপযুক্ত ভোক্তা কমিশনে যাওয়ার অধিকার ক্ষুণ্ণ হবে না।",
      },
    ],
  },
];

export const termsAcknowledgment: TermsClause = {
  en: "By signing below, the customer confirms having read and agreed to these Terms & Conditions for this sale.",
  bn: "নিচে স্বাক্ষর করার মাধ্যমে গ্রাহক নিশ্চিত করেন যে তিনি এই বিক্রয়ের শর্তাবলী পড়েছেন এবং মেনে নিয়েছেন।",
};
