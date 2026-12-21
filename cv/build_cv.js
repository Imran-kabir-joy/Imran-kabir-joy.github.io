const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, LevelFormat, AlignmentType, BorderStyle, TabStopType, ExternalHyperlink } = require('docx');

const FONT = 'Calibri';
const SZ = 21; // 10.5pt
function runs(text, base = {}) {
  const out = []; const re = /(\[\[.+?\]\]|\*\*.+?\*\*|__.+?__)/g; let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith('[[')) out.push(new TextRun({ text: t.slice(2, -2), highlight: 'yellow', ...base }));
    else if (t.startsWith('**')) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(2, -2), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o.run), spacing: { after: o.after ?? 60 }, alignment: o.align, ...(o.p || {}) });
const Sec = t => new Paragraph({ children: [new TextRun({ text: t, bold: true, size: 23, color: '1F3864' })],
  spacing: { before: 120, after: 60 }, keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '1F3864', space: 2 } } });
const B = t => new Paragraph({ numbering: { reference: 'b', level: 0 }, children: runs(t), spacing: { after: 30 } });
const BK = t => new Paragraph({ numbering: { reference: 'b', level: 0 }, children: runs(t), spacing: { after: 30 }, keepNext: true, keepLines: true });
const N = t => new Paragraph({ numbering: { reference: 'n', level: 0 }, children: runs(t), spacing: { after: 50 } });
// heading line with right-aligned date
const Row = (left, right, o = {}) => new Paragraph({ keepNext: true, spacing: { before: o.before ?? 80, after: 0 },
  tabStops: [{ type: TabStopType.RIGHT, position: 10080 }],
  children: [...runs(left, { bold: true }), new TextRun({ text: '\t' }), ...runs(right, { bold: true })] });
const Sub = t => new Paragraph({ keepNext: true, children: runs(t, { italics: true }), spacing: { after: 40 } });

const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: 'MD IMRAN KABIR JOY', bold: true, size: 34, color: '1F3864' })] }),
  P('2283 Edwin Street, Hamtramck, MI 48212, USA  |  (989) 572-3367  |  ORCID: 0009-0000-0121-800X', { align: AlignmentType.CENTER, after: 0, run: { size: 19 } }),
  P('imran.kabir.usa@gmail.com  |  MD_Imran_kabir_joy@ieee.org  |  joy1m@cmich.edu  |  linkedin.com/in/md-imran-kabir-joy', { align: AlignmentType.CENTER, after: 0, run: { size: 19 } }),
  P('github.com/Imran-kabir-joy  |  imran-kabir-joy.github.io  |  scholar.google.com/citations?user=XY_yRYkAAAAJ', { align: AlignmentType.CENTER, after: 60, run: { size: 19 } }),

  Sec('PROFESSIONAL SUMMARY'),
  P('Industrial Project Manager and software developer with over five years of experience delivering web, mobile, and data-driven applications from concept to deployment. Leads research and development at UpSkill Consultancy Inc., managing a behavioral-data recommendation platform and directing project scope, timelines, quality assurance, and cross-functional teams. Published researcher in machine learning and explainable AI, with peer-reviewed work in IEEE proceedings and international journals. Holds a B.Sc. in Computer Science and Engineering and an M.S. in Administration (Engineering Management) from Central Michigan University, and is certified in Machine Learning.', { p: { alignment: AlignmentType.JUSTIFIED } }),

  Sec('RESEARCH INTERESTS'),
  P('Explainable artificial intelligence (XAI)  •  Medical image analysis  •  Transformer-based deep learning  •  Clinical risk prediction and decision support  •  Trustworthy machine learning for healthcare'),

  Sec('EDUCATION'),
  Row('M.S. in Administration, Concentration: Engineering Management', 'December 2024', { before: 40 }),
  Sub('Central Michigan University, Mount Pleasant, Michigan, USA  |  GPA: 3.60 / 4.00'),
  Row('B.Sc. in Computer Science and Engineering', '2020'),
  Sub('Daffodil International University, Dhaka, Bangladesh  |  CGPA: 3.08 / 4.00'),

  Sec('PROFESSIONAL EXPERIENCE'),
  new Paragraph({ keepNext: true, spacing: { before: 40, after: 0 }, tabStops: [{ type: TabStopType.RIGHT, position: 10080 }],
    children: [new TextRun({ text: 'UpSkill Consultancy Inc.', bold: true }), new TextRun({ text: '\tFebruary 2025 – Present', bold: true })] }),
  Sub('Jackson Heights, New York, USA'),
  Row('Industrial Project Manager', 'February 2026 – Present', { before: 20 }),
  B('Oversee the company\'s research and development (R&D) activities, directing the planning, execution, and delivery of its technology projects.'),
  B('Manage the development of a data-driven application that generates personalized activity and food recommendations from users\' behavioral data.'),
  B('Define project scope, timelines, and deliverables, and coordinate cross-functional development teams throughout the development cycle.'),
  B('Monitor risk and quality to ensure deliverables meet technical standards and stakeholder expectations.'),
  Row('Project Manager', 'February 2025 – February 2026', { before: 60 }),
  B('Oversaw project planning and execution to ensure alignment with organizational goals and deadlines.'),
  B('Managed project timelines, budgets, and deliverables through successful completion.'),
  B('Coordinated cross-functional teams in an agile environment, monitoring progress and resolving risks and issues promptly.'),
  B('Upheld quality standards and consistently met stakeholder expectations.'),
  Row('Systems Engineer (Project-Based)', '2018 – December 2023'),
  Sub('Government and Disputed Land Database Software Project, Dhaka, Bangladesh'),
  P('Progressed from Junior Systems Engineer (Part-Time, 2018–2020) to Systems Engineer (2020–2023) and Senior Systems Engineer (2023).', { after: 30 }),
  B('Designed, developed, and enhanced a large-scale government information system for land-records management, dispute tracking, and digital data governance.'),
  B('Designed and optimized enterprise database architectures and implemented secure data storage, access control, and information-governance frameworks.'),
  B('Coordinated technical teams, mentored junior engineers, and prepared technical specifications, documentation, and implementation strategies.'),
  Row('Software Engineer', 'October 2021 – July 2022'),
  Sub('DevNet Limited, Dhaka, Bangladesh'),
  B('Developed and maintained software applications to meet business and client requirements.'),
  B('Collaborated with cross-functional teams to design, code, test, and deploy new features.'),
  B('Diagnosed and resolved software defects, improving system performance and reliability.'),
  B('Contributed to code reviews, development best practices, and technical documentation.'),

  Row('CSE Class Prefect (Teaching Assistant)', 'May 2017 – January 2019'),
  Sub('Department of Computer Science and Engineering, Daffodil International University, Dhaka, Bangladesh'),
  B('Served as teaching assistant for the Department of Computer Science and Engineering, Faculty of Science and Information Technology (FSIT).'),

  Sec('INTELLECTUAL PROPERTY'),
  B('UK Registered Design No. 6495229 (registered design, not a patent), "Computer for AI-Based Predictive Risk & Decision Support," UK Intellectual Property Office; registered December 26, 2025; certificate issued January 27, 2026; Locarno Class 14-02. Co-proprietor with Md Nagib Mahfuz Sunny and Md Ruhul Amin.'),
  B('Copyright Registration No. 1249097, "AI-Driven Healthcare Operations Intelligence & Resource Optimization Platform," Canadian Intellectual Property Office, August 30, 2026 (co-author).'),
  B('Copyright Registration No. 1249093, "AI-Enabled Enterprise Operations Intelligence and Management Platform," Canadian Intellectual Property Office, August 29, 2026 (co-author).'),
  Sec('RESEARCH & PUBLICATIONS'),
  P('Status: all works listed below are published; no granted patents.', { after: 40 }),
  P('**Journal Articles**', { after: 40 }),
  N('Ishrak, M. F., Rahman, M. M., **Joy, M. I. K.**, Tamuly, A., Akter, S., Tanim, D. M., Jawar, S., Ahmed, N., & Rahman, M. S. (2025). Vision transformer embedded feature fusion model with pre-trained transformers for keratoconus disease classification. __Emerging Science Journal__, 9(2), 1037–1075. https://doi.org/10.28991/ESJ-2025-09-02-027 **[Cited by 23]**'),
  N('Hossain, K. M. S., Kabir, J. U. Z., Shakil, F. I., **Joy, M. I. K.**, & Nabil, A. R. (2025). Implementing explainable AI for early detection of chronic kidney disease: Strategic insights for health information systems management. __Journal of Computer Science and Technology Studies__, 7(5), 140–153. https://doi.org/10.32996/jcsts.2025.7.5.19 **[Cited by 7]**'),
  N('**Joy, M. I. K.**, Alam, K. R., Amin, M. R., Hasan, J., & Rahaman, M. S. (2024). Integrating engineering processes with market insights: Catalyzing healthcare innovation through strategic management approaches. __Innovatech Engineering Journal__, 1(1), 185–203. https://doi.org/10.70937/faet.v1i01.34'),
  P('**Conference Papers and Book Chapters**', { after: 40, p: { spacing: { before: 80, after: 40 } } }),
  N('Hoque, M. M., Murtuza, M. G., Hamim, M. A., **Joy, M. I. K.**, Hasnat, M. A., & Ibrahim, W. M. (2026). Deep learning-driven skin cancer diagnosis: Advanced neural network architectures for automated detection and classification in dermatology. __2026 International Conference on Intelligent and Sustainable AI Systems (ICOSAAS)__. IEEE. https://doi.org/10.1109/ICOSAAS68663.2026.11649299'),
  N('Ahmed, N., Rahman, M. M., Ishrak, M. F., **Joy, M. I. K.**, Sabuj, M. S. H., & Rahman, M. S. (2026). Performance benchmarking of transformer-based pretrained deep learning models for keratoconus disease identification. __2026 6th International Conference on Image Processing and Capsule Networks (ICIPCN)__, 602–608. IEEE. https://doi.org/10.1109/ICIPCN67432.2026.11438629. Preprint version: arXiv:2408.09005 (2024). **[Cited by 33, including the preprint]**'),
  N('Tamuly, A., Rahman, M. M., Hasan, J., **Joy, M. I. K.**, Amin, M. R., & Hoque, M. M. (2025). Kidney disease classification using deep learning and model interpretability. __2025 International Conference on Circuit, Systems and Communication (ICCSC)__, 1–6. IEEE. https://doi.org/10.1109/ICCSC66714.2025.11135276 **[Cited by 20]**'),
  N('Mazumder, M. S. A., Hoque, M. M., Rahman, M. M., Tamuly, A., **Joy, M. I. K.**, & Amin, M. R. (2025). Interpretable deep learning for pneumonia detection in chest X-rays using explainable AI. __2025 International Conference on Circuit, Systems and Communication (ICCSC)__, 1–6. IEEE. https://doi.org/10.1109/ICCSC66714.2025.11135164 **[Cited by 1]**'),
  N('Rahman, M. M., Mazumder, M. S. A., Amin, M. R., Hoque, M. M., Tamuly, A., & **Joy, M. I. K.** (2025). Enhancing medical image diagnosis with interpretability: An ensembled deep learning model for chest cancer classification. __2025 International Conference on Circuit, Systems and Communication (ICCSC)__, 1–7. IEEE. https://doi.org/10.1109/ICCSC66714.2025.11135082'),
  N('Alo, A. P., Amin, M. R., **Joy, M. I. K.**, Alam, K. R., Ramit, S. S., & Rahman, M. S. (2025). Enhancing cervical cancer diagnosis through explainable AI and deep learning techniques. In J. Choudrie, E. Tuba, T. Perumal, & A. Joshi (Eds.), __ICT for Intelligent Systems: Proceedings of ICTIS 2025, Volume 1__ (Smart Innovation, Systems and Technologies, Vol. 325, pp. 391–401). Springer. https://doi.org/10.1007/978-981-95-1365-9_32 **[Cited by 14]**'),
  N('Mustahid, A. A. M., Rahman, M. S., **Joy, M. I. K.**, Ishrak, M. F., Ahmed, N., & Muzahid, A. A. M. (2025). DenseNet-driven multi-class classification of skin lesions with data augmentation for improved balance. __2025 17th International Conference on Computer and Automation Engineering (ICCAE)__, 38–43. IEEE. https://doi.org/10.1109/ICCAE64891.2025.10980560 **[Cited by 6]**'),
  N('Akter, T., Samman, A. S. A., Lily, A. H., Rahman, M. S., Prova, N. N. I., & **Joy, M. I. K.** (2024). Deep learning approaches for multi-class leather texture defect classification. __2024 15th International Conference on Computing Communication and Networking Technologies (ICCCNT)__, 1–6. IEEE. https://doi.org/10.1109/ICCCNT61001.2024.10725952 **[Cited by 35]**'),
  P('**Books**', { after: 40, p: { spacing: { before: 80, after: 40 } } }),
  N('Hoque, M. M., Tanim, D. M., Islam, M. A., **Joy, M. I. K.**, Jahan, A., Alif, T. F., & Ahmed, N. (2026). __AI-driven healthcare operations intelligence & resource optimization platform: A scalable framework for predictive analytics, intelligent resource allocation, interoperability, and operational resilience in modern healthcare__ (62 pp.). Canadian copyright registration No. 1249097.'),

  Sec('CITATIONS'),
  B('Google Scholar (as of December 16, 2026): **139 citations**, **h-index 6**, **i10-index 5**; citations by year: 18 (2024), 70 (2025), 47 (2026).'),
  B('Research cited by independent researchers in __Scientific Reports__ (2026), __Frontiers in Medicine__ (2026), and __Ingénierie des Systèmes d\'Information__ (2025, 2026).'),

  Sec('EDITORIAL, PEER REVIEW & PROFESSIONAL MEMBERSHIP'),
  B('Editorial Board Member, __The Science Post__ (Department of Engineering Management, Central Michigan University affiliation).'),
  B('Peer reviewer for four international journals, each awarding a Certificate of Excellence in Reviewing: __Current Journal of Applied Science and Technology__ (March 2026), __Journal of Engineering Research and Reports__ (June 2026), __Asian Journal of Research in Computer Science__ (July 2026), and __South Asian Journal of Social Studies and Economics__ (August 2026).'),
  B('IEEE Member, Southeastern Michigan Section (Member No. 102079063; valid through December 2027).'),

  Sec('MEDIA COVERAGE'),
  B('__TechBullion__ (USA), March 25, 2026: featured for contributions to explainable AI in healthcare and transparent AI-driven medical diagnosis.'),
  B('__Digital Journal__ (USA): coverage of research on transformer-based pre-trained models for keratoconus detection.'),
  B('__Kaler Kantho__ (Bangladesh), May 11, 2026: IEEE-published research on AI-driven kidney disease classification and medical image analysis.'),
  B('__Daily Ei Amar Desh__ (Bangladesh), May 17, 2026: collaborative IEEE-published research on deep learning-based kidney disease detection.'),
  B('__Daily Mukhapatra__ (Bangladesh), May 20, 2026, p. 7: AI and deep learning-based medical imaging for rapid kidney disease detection.'),
  B('__Daily Ei Amar Desh__ (Bangladesh), June 15, 2026: profile of the research team\'s work in explainable AI, deep learning, and medical imaging.'),
  B('__Mukta Khabar__ (Bangladesh), June 17, 2026, p. 3: featured as a technology expert on AI, data analytics, and global digital commerce opportunities.'),
  B('__Desh Journal__, September 8, 2026: coverage of the research team\'s work in artificial intelligence, healthcare technology, and digital governance.'),

  Sec('TECHNICAL PROJECTS'),
  B('**AI-Driven Healthcare Operations Intelligence & Resource Optimization Platform** (Somikoron IT, 2026): Contributed to a modular healthcare operations platform and its interactive UI demonstration, covering patient and clinical workflows, EMR and telehealth, laboratory and diagnostics, pharmacy POS and inventory, warehouse and procurement, billing and insurance claims, workforce scheduling, and compliance, with AI decision support for forecasting, replenishment, and resource optimization under human review. Live demo: somikoronit.com/healthcare-platform'),
  B('**Travelly** (Final-Year Project): Android app for public transport routes, fares, and arrival times, with driver verification and emergency calling. Java, Firebase, JavaScript.'),
  B('**Mosaic**: Video-sharing platform with uploading, organizing, favorites, and personalized suggestions. HTML, CSS, JavaScript, Django, SQLite.'),
  B('**Creative Agency**: Web application for selling digital services, with user ordering and admin dashboards. React, Node.js, Express.js, MongoDB Atlas, Firebase.'),
  B('**Travel Guru**: Travel booking website with hotel and trip reservations and Google Maps integration. React, Material-UI, Node.js, Express.js, MongoDB Atlas.'),
  B('**Volunteer Network**: Event registration and management platform with a responsive interface. React, Node.js, Express.js, MongoDB Atlas, Netlify.'),

  Sec('CERTIFICATIONS & TRAINING'),
  B('IBM Data Science Professional Certificate, IBM (Coursera), April 4, 2026.'),
  B('Machine Learning Specialization, University of Washington (Coursera), October 2025: Foundations; Regression; Classification; Clustering & Retrieval.'),
  B('ServSafe Food Protection Manager Certification (ANSI-ANAB accredited), October 2025 – October 2030.'),
  B('Front-End Developer Course, Programming Hero, 2020 (six months).'),

  Sec('SKILLS'),
  P('**Machine Learning & AI:** Deep learning, explainable AI, transformer models, computer vision, image classification, model interpretability, data augmentation'),
  P('**Programming & Tools:** Python, Java, C, JavaScript (ES6), Git, debugging and testing, system design, technical documentation'),
  P('**Web & Backend:** HTML, CSS, Bootstrap, React, Redux, Node.js, Express.js, Django, REST API design, Stripe and PayPal integration'),
  P('**Data & Cloud:** MongoDB, MySQL, Firebase, Netlify, Heroku'),
  P('**Project Management:** Agile delivery, scope and schedule management, risk management, quality assurance, stakeholder communication'),

  Sec('VOLUNTEER EXPERIENCE'),
  B('Volunteer, Gleaners Community Food Bank of Southeast Michigan, Taylor, Michigan, USA.'),

  Sec('EXTRACURRICULAR ACTIVITIES'),
  B('Participant, hackathons and programming contests (2016–2020), and Organizer, Web Design & Development Seminar (2020), Daffodil International University.'),

  Sec('REFERENCES'),
  Row('Dr. Michael Dillon', 'Parveeza Gala', { before: 40 }),
  new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 10080 }], spacing: { after: 0 }, children: [new TextRun('Associate Professor, Master of Science in Administration'), new TextRun('\tAssistant Director, Master of Science in Administration')] }),
  new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 10080 }], spacing: { after: 0 }, children: [new TextRun('Central Michigan University'), new TextRun('\tCentral Michigan University')] }),
  new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 10080 }], children: [new TextRun('dillo1md@cmich.edu'), new TextRun('\tgala1pk@cmich.edu')] }),
];

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  numbering: { config: [
    { reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 220 } } } }] },
    { reference: 'n', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
  ] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1008, bottom: 1008, left: 1080, right: 1080 } } }, children }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync('MD_Imran_Kabir_Joy_CV.docx', b); console.log('ok'); });
