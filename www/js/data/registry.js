// قائمة المواد اللي ليها محاضرات مرفوعة فعلاً
const AVAILABLE_SUBJECTS = [
  "nursing-theory",
  "nursing-practical",
  "medicine",
  "teaching",
  "informatics",
  "research",
  "psychology",
  "medicine-bank",
  "english"
];

const SUBJECTS = {
  "nursing-theory": {
    titleAr: "تمريض نسا نظري",
    titleEn: "Maternal Nursing — Theory",
    lectures: [
      { id: "anatomy-female-repro", title: "Anatomy of Female Reproductive System" },
      { id: "female-bony-pelvis", title: "The Female Bony Pelvis" },
      { id: "menstrual-cycle", title: "Physiology of the Menstrual Cycle" },
      { id: "fertilization-implantation", title: "Fertilization and Implantation" },
      { id: "feto-pelvic", title: "Feto Pelvic Relationship" },
      { id: "diagnosis-pregnancy", title: "Diagnosis of Pregnancy & Physiological Changes" },
      { id: "antenatal-care", title: "Antenatal Care" },
      { id: "normal-labor", title: "Physiology of Normal Labor" },
      { id: "postpartum-changes", title: "Physiological & Psychological Changes during Postpartum" },
      { id: "bleeding-early", title: "Bleeding in Early Pregnancy" },
      { id: "bleeding-late", title: "Bleeding in Late Pregnancy" },
      { id: "pih", title: "Pregnancy Induced Hypertension" },
      { id: "breech", title: "Breech Presentation" },
      { id: "postpartum-bleeding", title: "Postpartum Bleeding" },
      { id: "infertility", title: "Infertility" },
      { id: "std", title: "Sexually Transmitted Diseases" },
      { id: "genital-prolapse", title: "Genital Prolapse" },
      { id: "menstrual-disorder", title: "Menstrual Disorder" }
    ]
  },
  "nursing-practical": {
    titleAr: "تمريض نسا عملي",
    titleEn: "Maternal Nursing — Practical",
    lectures: [
      { id: "antenatal-assessment", title: "Antenatal Assessment" },
      { id: "abdominal-examination", title: "Abdominal Examination" },
      { id: "fetal-heart-rate", title: "Fetal Heart Rate Assessment" },
      { id: "breast-care", title: "Breast Care" },
      { id: "breast-examination", title: "Breast Examination" },
      { id: "pitting-edema", title: "Pitting Edema During Pregnancy" },
      { id: "perineal-care", title: "Perineal Care" },
      { id: "uterine-contractions", title: "Palpation of Uterine Contractions" },
      { id: "oxytocin", title: "Administration of Oxytocin" },
      { id: "vaginal-examination", title: "Vaginal Examination" },
      { id: "partograph", title: "Partograph" },
      { id: "second-stage", title: "Handling the Second Stage of Labor" },
      { id: "episiotomy", title: "Episiotomy" },
      { id: "newborn-care", title: "Immediate Care of the Newborn" },
      { id: "placental-examination", title: "Placental Examination" },
      { id: "cesarean", title: "Cesarean Section (C/S)" },
      { id: "postpartum-assessment", title: "Postpartum Assessment" }
    ]
  },
  "medicine": {
    titleAr: "طب نسا",
    titleEn: "Gynecology Medicine",
    lectures: [
      { id: "pregnancy-changes", title: "Pregnancy Changes" },
      { id: "bleeding-pregnancy", title: "Bleeding in Pregnancy" },
      { id: "medical-disorders", title: "Medical Disorders" },
      { id: "contraception", title: "Contraception" },
      { id: "genital-tract-infection", title: "Genital Tract Infection" }
    ]
  },
  "medicine-bank": {
    titleAr: "بنك طب النسا",
    titleEn: "Gynecology Bank",
    lectures: [
      { id: "physiology-pregnancy", title: "Physiology of Pregnancy" },
      { id: "bleeding-early-pregnancy", title: "Bleeding in Early Pregnancy" },
      { id: "antepartum-hemorrhage", title: "Antepartum Hemorrhage" },
      { id: "diabetes-pregnancy", title: "Diabetes in Pregnancy" },
      { id: "hypertensive-disorders", title: "Hypertensive Disorders in Pregnancy" },
      { id: "normal-vaginal-delivery", title: "Normal Vaginal Delivery (Labour)" },
      { id: "puerperium", title: "The Puerperium (Postpartum)" },
      { id: "pph", title: "Postpartum Hemorrhage (PPH)" },
      { id: "contraception-bank", title: "Contraception" },
      { id: "gyn-presentations", title: "Common Gynecological Presentations" },
      { id: "infertility-bank", title: "Infertility" },
      { id: "gyn-infections", title: "Gynecological Infections" }
    ]
  },
  "teaching": {
    titleAr: "استراتيجيات",
    titleEn: "Teaching Strategies",
    lectures: [
      { id: "intro-teaching", title: "Introduction to Teaching & Learning Process" },
      { id: "learners-characteristics", title: "Learners Characteristics" },
      { id: "teaching-principles", title: "Teaching and Learning Principles" },
      { id: "learning-domains", title: "Learning Domains" },
      { id: "goals-objectives", title: "Educational Goals and Objectives" },
      { id: "traditional-methods", title: "Traditional Teaching Methods" },
      { id: "creative-methods", title: "Creative Teaching Methods" },
      { id: "assessment", title: "Assessment for Teaching" },
      { id: "evaluation", title: "Evaluation" },
      { id: "micro-teaching", title: "Micro-Teaching" }
    ]
  },
  "informatics": {
    titleAr: "معلوماتية",
    titleEn: "Nursing Informatics",
    lectures: [
      { id: "overview-informatics", title: "Overview of Informatics and Educational Technology" },
      { id: "role-informatics", title: "Role of Nursing Informatics in Nursing Education" },
      { id: "educational-technology", title: "Educational Technology in Nursing" },
      { id: "ai-technologies", title: "Artificial Intelligence and Technologies in Nursing" },
      { id: "e-learning", title: "E-learning, Blended Learning and Mobile Learning" },
      { id: "needed-resources", title: "Needed Resources for Nursing Informatics" },
      { id: "privacy-security", title: "Privacy, Security, and Ethics in Nursing Informatics" },
      { id: "health-domains", title: "Domains of Health Informatics" },
      { id: "ehr", title: "Electronic Health Records" },
      { id: "clinical-decision", title: "Clinical Decision-Making in Nursing Informatics" },
      { id: "competencies", title: "Nursing Informatics Competencies" },
      { id: "oer-moocs", title: "OER and MOOCs" }
    ]
  },
  "research": {
    titleAr: "بحث علمي",
    titleEn: "Scientific Research",
    lectures: [
      { id: "intro-research", title: "Introduction to the Research Process" },
      { id: "research-problem", title: "Research Problem" },
      { id: "literature-review", title: "Literature Review" },
      { id: "ebp", title: "Evidence-Based Practice" },
      { id: "research-design", title: "Research Design" },
      { id: "population-sampling", title: "Population & Sampling" },
      { id: "ethics", title: "Ethical Considerations in Research" },
      { id: "data-collection", title: "Data Collection and Analysis" },
      { id: "reliability-validity", title: "Reliability & Validity" }
    ]
  },
  "psychology": {
    titleAr: "علم نفس المرأة",
    titleEn: "Women's Psychology",
    lectures: [
      { id: "adolescents-psychology", title: "Adolescents Woman Psychology" },
      { id: "teenage-pregnancy", title: "Teenage Pregnancy" },
      { id: "pregnancy-labour-psychology", title: "Psychological Aspects of Pregnancy and Labour" },
      { id: "postnatal-psychology", title: "Psychological Aspects of Postnatal" },
      { id: "mother-infant-relationship", title: "Mother and Infant Relationship" },
      { id: "menopause-psychology", title: "Psychological Aspects of Menopause" },
      { id: "defence-mechanism", title: "Defence Mechanism" },
      { id: "anxiety-stress", title: "Anxiety and Stress" },
      { id: "psychogenic-infertility", title: "Psychogenic Infertility" },
      { id: "violence-maternity", title: "Violence during Maternity Cycle" },
      { id: "harassment", title: "Harassment" }
    ]
  },
  "english": {
    titleAr: "اللغة الانجليزية",
    titleEn: "English Language",
    lectures: [
      { id: "unit-1", title: "Unit 1" },
      { id: "unit-2", title: "Unit 2" },
      { id: "unit-3", title: "Unit 3" },
      { id: "unit-4", title: "Unit 4" },
      { id: "unit-5", title: "Unit 5" },
      { id: "unit-6", title: "Unit 6" }
    ]
  }
};