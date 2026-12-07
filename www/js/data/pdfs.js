// ===== محاضرات الـ PDF =====
// كل محاضرة ليها ملف PDF اسمه = id المحاضرة (نفس اسم ملف الأسئلة) + .pdf
// يعني الملف بيتحط في:  pdfs/<id-المادة>/<id-المحاضرة>.pdf
// مثال: pdfs/nursing-theory/antenatal-care.pdf
// القايمة بتتبني أوتوماتيك من SUBJECTS، والمحاضرة اللي ملفها لسه مترفعش بتظهر "قريباً".
const PDF_FILES = {};
Object.keys(SUBJECTS).forEach((sid) => {
  PDF_FILES[sid] = SUBJECTS[sid].lectures.map((l) => ({ title: l.title, file: l.id + ".pdf" }));
});
