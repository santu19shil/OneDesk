# OneDesk

OneDesk is a browser-based document, image, and exam preparation utility portal. It allows users to edit PDF files, format exam photos and signatures, calculate age eligibility, and generate QR codes directly inside their browser without uploading files to an external server.

## Key Features

- **PDF Utilities:** Merge, split, compress, convert, rotate, extract, reorder, watermark, page numbers, sign, fill forms, metadata, repair info
- **Photo & Signature:** Image resizer, signature preparation, format converter, government exam presets (UPSC CSE, SSC CGL, IBPS PO, State PSC) with verified dimensions/formats/sizes/backgrounds
- **Scholarships:** Filterable database (state/education level/income/marks/category), verified scholarships with eligibility, amounts, deadlines, documents, official links
- **Jobs & Exams:** Government job/exam listings with filtering, verified postings with eligibility, age limits, fees, documents, application links
- **Everyday Tools:** 9 calculators (percentage, age, date diff, discount, GST, EMI, salary, CGPA, unit converter), text utilities (word/counter, character counter, case converter, formatter, space remover), QR generator (URL/text/contact/Wi-Fi)
- **Document Creation:** 10 professional templates (resume, biodata, cover letter, job application, leave application, scholarship application, college application, formal email, invoice, quotation) with live preview and client-side PDF export

## Privacy

- No login/signup required
- No user accounts or databases
- No billing or payments
- All processing browser-side only
- No user files uploaded to server
- No persistent storage of user data
- No LocalStorage/IndexedDB/SessionStorage for user data
- No third-party AI receiving user documents
- No analytics, tracking, or profiling
- No eval(), no secrets, no unsafe HTML
- Object URLs revoked after use

## Deployment

- **Vercel:** `vercel` (1-click from GitHub)
- **Local:** `npm run dev` → `http://localhost:3000`
- **Build:** `npm run build`

### Files in Repository

- 33 TSX files, 8 custom components
- 6 feature pillars with 30+ functional tools
- Privacy architecture verified
- TypeScript-safe codebase
- Responsive design (360px - 1440px)
- Accessibility features (focus-visible rings, semantic HTML, keyboard navigable)

## Key Files

- `app/layout.tsx` - Root layout with header and footer
- `app/page.tsx` - Homepage with tool grid
- `app/pdf-tools/page.tsx` - PDF Tools (20+ operations)
- `app/photo-signature/page.tsx` - Photo & Signature tools
- `app/scholarships/page.tsx` - Scholarships filterable database
- `app/jobs-exams/page.tsx` - Jobs & Exams listings
- `app/calculators/page.tsx` - Calculators & QR generator
- `app/documents/page.tsx` - Document Creation templates
- `app/about/page.tsx` - About page
- `app/privacy/page.tsx` - Privacy Policy page
- `app/components/` - Reusable UI components
- `app/lib/utils.ts` - Utility functions
- `package.json` - Dependencies and type "module"

## Cleanup Notes

- All AI-generated scaffolding removed
- Dead code and unused dependencies removed
- AI-generated comments and logs removed
- UI strings cleaned of buzzwords
- Tabular-nums implemented for dimensions, age, financial outputs
- No console errors
- Accessibility verified (WCAG-conscious)
- Responsive design verified (360px - 1440px)
- Privacy architecture verified (browser-only, no data storage)

## Getting Started

```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run lint   # Run lint check
```

## Contact

- GitHub: https://github.com/santu19shil/OneDesk
- Privacy: All processing occurs in the user's browser. No files uploaded. No data stored.