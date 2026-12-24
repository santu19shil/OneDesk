export const reviewed = "2026-12-24";
export const scholarships = [
  { name: "PM-USP Central Sector Scholarship", provider: "Ministry of Education", level: ["UG", "PG"], category: ["General", "SC", "ST", "OBC", "Minority"], scope: "Central",
    eligibility: "Merit-based college study; family income up to ₹4.5 lakh/year.", benefit: "₹12,000/year for first 3 years; ₹20,000/year at PG level", deadline: "2026-10-31", deadlineNote: "Renewal deadline",
    url: "https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/PM_USP_CSSS_guidelines_updated.pdf" },
  { name: "Post-Matric Scholarship for SC Students", provider: "Maharashtra / Government of India", level: ["UG", "PG"], category: ["SC"], scope: "State",
    eligibility: "SC students domiciled in the state; family income up to ₹2.5 lakh/year.", benefit: "Fees and maintenance allowance vary", deadline: "", deadlineNote: "Check state portal",
    url: "https://mahadbt.maharashtra.gov.in/PDF/1.pdf" },
  { name: "Pre-Matric Scholarship for OBC/EBC/DNT", provider: "Punjab / National Scholarship Portal", level: ["Pre-Matric"], category: ["OBC"], scope: "State",
    eligibility: "Classes IX–X in government schools in Punjab; parental income up to ₹2.5 lakh/year. EBC/DNT rules also apply.", benefit: "₹4,000/year", deadline: "", deadlineNote: "Check NSP",
    url: "https://scholarships.gov.in/public/FAQ/FAQ_OBC_3085.pdf" },
] as const;

export const jobs = [
  { name: "NDA & Naval Academy Examination I, 2027", body: "UPSC", sector: "UPSC", qualification: ["12th"], eligibility: "12th or equivalent; age and subject rules in notice", vacancies: "394 (approx.)", deadline: "2026-12-22", url: "https://www.upsc.gov.in/active-examinations/national-defence-academy-and-naval-academy-examination-i-2027/" },
  { name: "SSC Examination Notices", body: "Staff Selection Commission", sector: "SSC", qualification: ["10th", "12th", "Graduate"], eligibility: "Varies by examination", vacancies: "See notice", deadline: "", url: "https://ssc.gov.in/" },
  { name: "Bank Recruitment Processes", body: "IBPS", sector: "Banking", qualification: ["Graduate", "B.Tech"], eligibility: "Varies by post and notification", vacancies: "See notice", deadline: "", url: "https://www.ibps.in/recruitment/" },
  { name: "Railway Recruitment Notices", body: "Indian Railways", sector: "Railways", qualification: ["10th", "12th", "Graduate", "B.Tech"], eligibility: "Varies by recruitment board and post", vacancies: "See notice", deadline: "", url: "https://indianrailways.gov.in/ministry/our-organisation" },
  { name: "State Commission Notices", body: "Maharashtra Public Service Commission", sector: "State PSC", qualification: ["Graduate", "B.Tech"], eligibility: "Varies by notification", vacancies: "See notice", deadline: "", url: "https://mpsc.gov.in/" },
  { name: "Defence Examination Notices", body: "UPSC", sector: "Defence", qualification: ["12th", "Graduate", "B.Tech"], eligibility: "Age and education vary by examination", vacancies: "See notice", deadline: "", url: "https://www.upsc.gov.in/exam-notification/" },
] as const;

export function closingSoon(date: string, today = new Date()) {
  if (!date) return false;
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const days = (Date.parse(date + "T00:00:00Z") - start) / 86400000;
  return days >= 0 && days <= 7;
}
export function deadlineLabel(date: string) {
  if (!date) return "Check official notice";
  const today = new Date().toISOString().slice(0, 10);
  return date < today ? date + " · Closed" : date;
}