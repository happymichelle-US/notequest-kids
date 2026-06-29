# AccreditAI — Intelligent Accreditation Reporting Platform
### Project Plan & Investor Proposal

---

## Executive Summary

AccreditAI is a SaaS platform that automates Student Learning Outcome (SLO) assessment reporting for both **institutional accreditors** (Middle States/MSCHE, HLC, SACSCOC, ACCJC) and **programmatic accreditors** (ABET, AACSB, CAEP, CCNE, CSWE, NASM, NASAD, APA, and others). It connects directly to Canvas LMS via API, extracts assessment data, maps it against institutional rubrics and SLO-course matrices, and generates publication-ready accreditation reports — including faculty reflection narratives, continuous improvement comparisons, and statistical analyses.

**The problem it solves:** A single ABET or Middle States self-study cycle costs institutions $50,000–$250,000 in faculty labor, consultant fees, and administrative overhead. Data is collected manually from spreadsheets, exported from LMS grade books, and reformatted by hand for each report. Errors, inconsistencies, and faculty burnout are endemic.

**The opportunity:** Over 4,500 degree-granting institutions in the U.S. undergo periodic accreditation. Community colleges face both regional (ACCJC, HLC) and programmatic accreditation simultaneously. The total addressable market exceeds $2B annually in accreditation-related labor costs alone.

---

## 1. Product Overview

### What AccreditAI Does

1. Connects to Canvas (and future LMS targets) via OAuth/API token
2. Ingests assignment, rubric, and submission data for specified courses
3. Filters to only enrolled students in a declared major/program
4. Maps scores to SLO performance indicators (PIs) using the institution's rubric
5. Generates per-SLO, per-section, per-assessment-tool frequency tables (levels 1–4)
6. Produces longitudinal comparison reports (current vs. prior cycle)
7. Runs statistical analyses (two-sample T-test, chi-square, effect size)
8. Generates AI-assisted faculty reflection and improvement narrative drafts
9. Packages output as PDF, Word, or Excel reports formatted for the target accreditor

---

## 2. Key Concepts & Definitions

| Term | Definition |
|---|---|
| **SLO** | Student Learning Outcome — a measurable competency students should demonstrate upon program completion |
| **PI** | Performance Indicator — a sub-criterion of an SLO assessed on a 1–4 scale |
| **Assessment Tool** | The artifact used to assess a PI: homework, exam, lab report, project, etc. |
| **SLO-Course Matrix** | Institution-provided table mapping each SLO/PI to specific courses and assessment tools |
| **Rubric** | Analytic rubric defining what score 1 (below), 2 (nearly meets), 3 (meets), 4 (exceeds) means for each PI |
| **Cycle** | One assessment period (typically 1–3 years) used as the unit of comparison |

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        AccreditAI Platform                       │
│                                                                   │
│  ┌──────────────┐    ┌──────────────┐    ┌────────────────────┐  │
│  │  Canvas API  │───▶│  Data Layer  │───▶│  Scoring Engine    │  │
│  │  Connector   │    │  (ETL + Cache)│    │  (Rubric Mapper)   │  │
│  └──────────────┘    └──────────────┘    └────────────────────┘  │
│                                                    │               │
│  ┌──────────────┐    ┌──────────────┐    ┌────────▼───────────┐  │
│  │  Report      │◀───│  Analytics   │◀───│  Frequency Table   │  │
│  │  Generator   │    │  Engine      │    │  Builder           │  │
│  └──────────────┘    └──────────────┘    └────────────────────┘  │
│         │                                                          │
│  ┌──────▼───────┐    ┌──────────────┐                             │
│  │  AI Narrative│    │  Historical  │                             │
│  │  Assistant   │    │  Data Store  │                             │
│  └──────────────┘    └──────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Detailed Inputs

### 4.1 Institutional Configuration Inputs (one-time setup)
- **Canvas API base URL** and OAuth token or API key
- **Program/Major identifier** (Canvas enrollment term + major code)
- **SLO-Course Mapping Matrix** (uploaded as CSV or Excel):
  - Columns: SLO ID, SLO Description, PI ID, PI Description, Course ID, Course Name, Assessment Tool Type, Assignment Name/ID in Canvas, Weight (optional)
- **Analytic Rubric** (uploaded as CSV, Excel, or JSON):
  - Columns: SLO ID, PI ID, Score 1 descriptor, Score 2 descriptor, Score 3 descriptor, Score 4 descriptor
- **Target accreditor** (ABET, Middle States, HLC, SACSCOC, ACCJC, etc.) — controls report template and terminology

### 4.2 Per-Assessment-Cycle Inputs
- **Assessment cycle label** (e.g., "AY 2024–2025")
- **Course sections to include** (Canvas section IDs, or auto-discovered from matrix)
- **Prior cycle data reference** (optional — for continuous improvement comparison)
- **Faculty reflection prompts** (optional customization of AI narrative questions)
- **Statistical comparison settings** (significance threshold α, one-tailed vs. two-tailed T-test)

### 4.3 Canvas Data Pulled Automatically
- Enrolled students per section, filtered by declared major
- Rubric-based submission scores per assignment per student
- Assignment metadata (type: exam, HW, lab, project)
- Course enrollment dates and term

---

## 5. Detailed Outputs

### 5.1 Per-SLO Frequency Table (core output)

For each SLO, for each assessment tool used across mapped courses:

```
SLO 1: Ability to apply mathematics, science, and engineering principles
  PI 1.1: Apply calculus to engineering problems

  Assessment Tool: ENGR 201 — Exam 2 (Spring 2025)
  ┌─────────────────────┬──────┬──────┬──────┬──────┬───────┐
  │ Performance Level   │  1   │  2   │  3   │  4   │ Total │
  ├─────────────────────┼──────┼──────┼──────┼──────┼───────┤
  │ # Students          │  3   │  8   │ 14   │  5   │  30   │
  │ % Students          │ 10%  │ 27%  │ 47%  │ 17%  │ 100%  │
  └─────────────────────┴──────┴──────┴──────┴──────┴───────┘
  Note: No averages computed. Distribution only per accreditor requirement.

  Assessment Tool: ENGR 305 — Lab Report 3 (Spring 2025)
  ┌─────────────────────┬──────┬──────┬──────┬──────┬───────┐
  │ ...                 │      │      │      │      │       │
```

### 5.2 Program-Level SLO Summary Table

Aggregated view across all courses and tools for each SLO, showing combined distribution.

### 5.3 Continuous Improvement Comparison Report

Side-by-side comparison of current vs. prior cycle for each SLO/PI:

```
SLO 1 / PI 1.1 — Comparison: AY 2023–24 vs. AY 2024–25
  Prior cycle % at Level 3+4: 58%
  Current cycle % at Level 3+4: 64%
  Change: +6 percentage points
  Two-sample T-test: t = 1.84, p = 0.041 (significant at α=0.05)
  Effect size (Cohen's d): 0.32 (small-medium)
  Interpretation: Statistically significant improvement. New active-learning
  module introduced in ENGR 201 Spring 2025 likely contributed.
```

### 5.4 Statistical Analysis Report

- Two-sample T-test (current vs. prior cycle, per PI)
- Chi-square goodness-of-fit (distribution shift across 4 levels)
- Cohen's d effect size
- Confidence intervals on proportions at each level
- Visualization: bar charts comparing level distributions across cycles

### 5.5 Faculty Reflection & Improvement Narrative (AI-assisted draft)

Structured report section addressing:
1. **What the data shows** — plain-language interpretation of results
2. **What worked** — pedagogical changes associated with improvement
3. **What needs attention** — PIs where Level 1+2 proportion exceeds threshold
4. **Planned actions** — suggested or free-text faculty-entered improvements
5. **Timeline and responsibility** — who owns each action item

### 5.6 Export Formats
- **PDF** — formatted for submission to accreditor
- **Word (.docx)** — editable for faculty additions
- **Excel (.xlsx)** — raw frequency tables for institution records
- **JSON** — for integration with institutional research databases

---

## 6. Data Flow (Step by Step)

```
Step 1: CONFIGURE
  Upload SLO-Course Matrix + Rubric → system validates all Canvas IDs exist

Step 2: PULL
  For each course in matrix:
    → Authenticate to Canvas API
    → Retrieve enrolled students
    → Filter: keep only students with major = target program
    → Retrieve rubric scores for each mapped assignment

Step 3: MAP
  For each student × assignment:
    → Look up rubric criterion → PI mapping
    → Record score (1–4) per PI

Step 4: TABULATE
  For each SLO → PI → Assessment Tool:
    → Count students at each level (1, 2, 3, 4)
    → Compute percentages

Step 5: COMPARE (if prior cycle data exists)
    → Load prior cycle tables from Historical Data Store
    → Run T-test and chi-square per PI
    → Compute effect sizes

Step 6: GENERATE REPORTS
    → Fill accreditor-specific report template
    → Call AI narrative assistant with data context
    → Render PDF/Word/Excel outputs

Step 7: STORE
    → Save current cycle to Historical Data Store
    → Tag with cycle label, program, accreditor
```

---

## 7. Claude Code Skill Specification

Below is the skill.md definition for packaging AccreditAI as a Claude Code skill.

---

```markdown
# Skill: accreditai

## Trigger Conditions
Use this skill when the user wants to:
- Generate SLO assessment reports for institutional accreditation (MSCHE/Middle States, HLC, SACSCOC, ACCJC) or programmatic accreditation (ABET, AACSB, CAEP, CCNE, CSWE, NASM, NASAD, APA, ACEJMC, ACS, ACEND, CAATE)
- Handle dual-layer accreditation (e.g., a university accredited by MSCHE that also has ABET-accredited engineering programs and CAEP-accredited teacher education programs)
- Connect to Canvas LMS to pull student rubric data
- Build frequency tables of student performance levels (1–4) for learning outcomes
- Compare current vs. prior assessment cycle results
- Run T-tests or statistical analysis on SLO performance data
- Draft faculty reflection and continuous improvement narratives
- Set up the AccreditAI reporting pipeline

## Inputs Required
1. Canvas API URL and token (or OAuth flow)
2. SLO-Course Mapping Matrix (CSV/Excel)
3. Analytic Rubric (CSV/Excel/JSON)
4. Target accreditor name
5. Assessment cycle label
6. Program/major identifier

## Outputs Produced
- Per-SLO frequency tables (counts and percentages at levels 1–4, per assessment tool)
- Program-level summary table
- Continuous improvement comparison (if prior cycle provided)
- Statistical analysis (T-test, chi-square, effect size)
- AI-drafted faculty reflection report
- Export in PDF, Word, or Excel format

## Steps
1. Validate Canvas API connectivity and credentials
2. Parse and validate the SLO-Course Matrix and Rubric files
3. Pull Canvas enrollment and rubric score data; filter by declared major
4. Map scores to PIs using the rubric; build frequency tables
5. If prior cycle data exists, run statistical comparison
6. Generate AI narrative draft using Claude API with structured data context
7. Render accreditor-specific report in requested export format
8. Store cycle data for future comparisons
```

---

## 8. Accreditor-Specific Modules (Planned)

### 8.1 The Two-Layer Accreditation Structure

Most U.S. universities carry **two distinct layers of accreditation simultaneously**, each with its own reporting cycle, evidence requirements, and terminology. AccreditAI is designed to handle both layers and their interaction.

**Layer 1 — Institutional (Regional) Accreditation**
Granted to the institution as a whole by one of seven regional bodies. Institutional accreditation validates overall educational quality, governance, student support, and general education outcomes. It is required for Title IV federal financial aid eligibility.

**Layer 2 — Programmatic (Professional) Accreditation**
Granted to individual degree programs by discipline-specific professional associations. These are separate, independent review processes with their own SLO frameworks, rubrics, and cycle schedules — even when the institution already holds regional accreditation.

**Reference institution — Montclair State University (MSU):**
MSU illustrates the dual-layer structure that AccreditAI is built to serve:

- **Institutional accreditor:** Middle States Commission on Higher Education (MSCHE) — regional accreditor for Mid-Atlantic states; full institutional self-study every 8 years with interim reports
- **Programmatic accreditors (active across MSU colleges):**

| Program Area | Accreditor | College at MSU |
|---|---|---|
| Engineering & Computer Science | **ABET** | College of Science and Mathematics |
| Business (undergraduate & graduate) | **AACSB** | Feliciano School of Business |
| Teacher preparation programs | **CAEP** | College of Education and Human Services |
| Nursing programs | **CCNE** | College of Science and Mathematics |
| Social Work (BSW, MSW) | **CSWE** | College of Humanities and Social Sciences |
| Music programs | **NASM** | College of the Arts |
| Art and Design programs | **NASAD** | College of the Arts |
| Communication & Media programs | **ACEJMC** | School of Communication and Media |
| Nutrition and Dietetics | **ACEND** | College of Science and Mathematics |
| Chemistry programs | **ACS** | College of Science and Mathematics |
| Clinical Psychology (doctoral) | **APA** | College of Humanities and Social Sciences |
| Athletic Training | **CAATE** | College of Education and Human Services |

This means a single institution like MSU must maintain 10+ concurrent accreditation relationships, each generating its own assessment reporting cycle. Faculty involved in ABET-accredited engineering programs report under ABET's CAC/EAC criteria while also contributing to MSCHE's institutional assessment evidence — two separate systems, two separate report formats, with overlapping data needs that AccreditAI can serve from a single data pull.

### 8.2 Accreditor Module Table

| Accreditor | Type | Primary Users | Key Report Requirements | Module Status |
|---|---|---|---|---|
| **ABET (EAC/CAC/ANSAC)** | Programmatic | Engineering, CS, tech programs | PI-level distribution tables, 3–6 year cycle, direct vs. indirect measures, continuous improvement documentation | Phase 1 |
| **Middle States (MSCHE)** | Institutional | Mid-Atlantic colleges & universities (incl. Montclair State, Rutgers, Drexel, Temple, NYU) | SLO alignment to institutional mission; General Education outcomes; 5-year periodic review + 8-year comprehensive evaluation; Standard III/IV evidence | Phase 1 |
| **HLC** | Institutional | North Central institutions | Assurance Argument evidence appendices, Criteria for Accreditation mapping, Open Pathway vs. Pathway with Monitoring | Phase 2 |
| **SACSCOC** | Institutional | Southeast colleges & universities | QEP integration, Core Requirements vs. Comprehensive Standards, 5-year and 10-year review | Phase 2 |
| **ACCJC** | Institutional | California community colleges | ISLO/PSLO/CSLO three-tier hierarchy, Program Review integration, Accreditation Standards I–IV | Phase 2 |
| **CAEP** | Programmatic | Teacher education programs | Clinical experience data, edTPA integration, R1–R5 evidence, candidate impact on P-12 learning | Phase 3 |
| **CCNE** | Programmatic | Nursing (BSN, MSN, DNP) | NCLEX outcome correlation, clinical competency, End-of-Program SLOs | Phase 3 |
| **AACSB** | Programmatic | Business programs | Assurance of Learning (AoL) cycle, direct assessment of BSLO/GSLO, closing-the-loop documentation | Phase 3 |
| **CSWE** | Programmatic | Social Work (BSW, MSW) | Competency-based education model, Field Education outcomes, EPAS 2022 alignment | Phase 3 |
| **NASM / NASAD** | Programmatic | Music, Art & Design programs | Portfolio-based assessment, studio outcome measures, exhibition/performance data | Phase 3 |
| **APA** | Programmatic | Psychology doctoral programs | Benchmarks II, clinical competency evaluations, internship outcome data | Phase 3 |

---

## 9. Technical Stack (Recommended)

| Layer | Technology | Rationale |
|---|---|---|
| Backend API | Python (FastAPI) | Canvas API SDK available; strong data science libraries |
| Canvas integration | `canvasapi` Python library | Maintained, well-documented |
| Data processing | pandas, scipy, numpy | T-tests, chi-square, effect size all built-in |
| AI narrative | Anthropic Claude API (Sonnet) | Structured output, long context for rubric + data |
| Report generation | python-docx, reportlab, openpyxl | Word, PDF, Excel exports |
| Database | PostgreSQL + S3 (historical cycles) | Structured query + file archive |
| Frontend | React + TypeScript | Dashboard, matrix upload UI |
| Auth | OAuth 2.0 (Canvas) + JWT (platform) | Standard LMS integration pattern |
| Hosting | AWS / Azure EDU tier | FERPA-compliant hosting options |

---

## 10. FERPA & Data Privacy

Student-level data is accessed under the institution's existing Canvas data agreement. AccreditAI operates as a "school official" data processor:

- All student PII is stored encrypted at rest (AES-256)
- Reports aggregate to section level by default; individual student data never leaves the institution's tenant
- Data residency options: institution-hosted (on-premise Docker) or cloud with BAA
- SOC 2 Type II audit planned for Year 2
- FERPA compliance documentation provided to each institution on onboarding

---

## 11. Business Model & Market Opportunity

### Why Current Accreditation Reporting Is Broken

| Pain Point | Current Reality | Cost to Institution |
|---|---|---|
| Data collection | Faculty manually export Canvas gradebooks, reformat in Excel | 40–80 hrs/faculty/cycle |
| Rubric mapping | Done by hand or not done — inconsistent across courses | Consultant: $5,000–$20,000 |
| Report writing | Committees of 5–10 faculty spend months on narrative | $30,000–$150,000 in labor |
| Historical comparison | Prior reports are PDFs; no queryable database | Data re-entered every cycle |
| Error rate | High — manual processes produce inconsistent tables | Re-submissions, accreditor findings |
| **Total per cycle** | | **$50,000–$250,000** |

### AccreditAI Pricing

| Tier | Target | Price | What's Included |
|---|---|---|---|
| **Starter** | Community colleges, small programs | $4,800/yr | 1 program, 1 accreditor, up to 500 students |
| **Professional** | Mid-size colleges | $14,400/yr | Up to 5 programs, 3 accreditors, 5,000 students |
| **Enterprise** | Universities, multi-campus | $36,000–$96,000/yr | Unlimited programs, all accreditors, custom templates |
| **Consulting Add-on** | Any tier | $150/hr | Rubric design, matrix setup, faculty training |

### ROI for a Typical Institution

```
Annual cost of manual ABET reporting (engineering program, 200 students):
  Faculty time: 8 faculty × 60 hrs × $80/hr blended rate = $38,400
  Consultant fees: $12,000
  Administrative overhead: $8,000
  Total: ~$58,400/cycle ÷ 2 years = $29,200/yr

AccreditAI Professional tier: $14,400/yr
Net savings: $14,800/yr  (51% cost reduction)
Payback period: < 6 months
```

### Market Size

- ~4,500 degree-granting U.S. institutions
- ~2,000 undergo ABET or discipline-specific accreditation
- ~1,400 community colleges (ACCJC, HLC)
- Avg contract value (blended): $18,000/yr
- Addressable U.S. market: **~$81M ARR** at 50% penetration
- International market (UK QAA, ABET international, WASC): additional 2–3× multiplier

### Competitive Landscape

| Competitor | Approach | Weakness vs. AccreditAI |
|---|---|---|
| Taskstream / Watermark | General assessment management platform | Expensive ($30K–$100K+), not LMS-native, no AI narrative |
| Tk20 | Teacher education focus | Single-accreditor scope, legacy UI |
| EzPortfolio / Chalk & Wire | Portfolio-based | No direct Canvas data pull, faculty-entry dependent |
| Manual + Excel | Status quo | All of the above |
| **AccreditAI** | LMS-native, AI-assisted, accreditor-specific | — |

**Key differentiators:**
1. Direct Canvas API integration — no manual data entry
2. Rubric-to-PI mapping engine — not just gradebook export
3. AI-drafted narrative — hours of faculty writing reduced to review + edit
4. Accreditor-specific templates — not generic assessment management
5. Statistical comparison built-in — continuous improvement evidence out of the box
6. Skill-based extensibility via Claude Code — new accreditor modules deployable without platform update

---

## 12. Development Roadmap

### Phase 1 — MVP (Months 1–6)
- [ ] Canvas API connector (read rubric scores, enrollment, assignments)
- [ ] SLO-Course Matrix + Rubric upload and validation UI
- [ ] Scoring engine (rubric → PI level mapping)
- [ ] Frequency table builder (counts + percentages, no averages)
- [ ] ABET report template (PDF + Word export)
- [ ] Middle States report template
- [ ] Historical data store (PostgreSQL)
- [ ] Basic web dashboard

**MVP Success Metric:** 3 pilot institutions generating reports in < 2 hours vs. prior 2-month manual process

### Phase 2 — Growth (Months 7–12)
- [ ] AI narrative assistant (Claude API integration)
- [ ] Statistical analysis module (T-test, chi-square, effect size, charts)
- [ ] Continuous improvement comparison report
- [ ] HLC and SACSCOC templates
- [ ] ACCJC community college module
- [ ] Multi-tenant SaaS with institution isolation
- [ ] Moodle and Blackboard LMS connectors

### Phase 3 — Scale (Months 13–24)
- [ ] CAEP and ACEN/CCNE discipline modules
- [ ] International accreditor support
- [ ] Institutional Research API (export to Tableau, Power BI)
- [ ] Mobile-friendly faculty reflection input
- [ ] Automated scheduling (pull + report at cycle end)
- [ ] Claude Code skill package (public registry)

---

## 13. Team Requirements

| Role | Responsibility | Hire Timing |
|---|---|---|
| Full-stack Engineer (Python/React) | Canvas API, backend, ETL | Month 1 |
| Data Engineer | PostgreSQL schema, historical store, analytics | Month 1 |
| Accreditation Consultant | Rubric design, accreditor template accuracy, pilot liaison | Month 1 (part-time) |
| AI/ML Engineer | Claude API integration, narrative quality, prompt engineering | Month 3 |
| Sales/Customer Success | Pilot institution onboarding, contract negotiation | Month 4 |

---

## 14. Funding Ask (Seed Round)

| Use of Funds | Amount | Purpose |
|---|---|---|
| Engineering (Year 1) | $480,000 | 3 engineers × $160K fully-loaded |
| Accreditation SME | $60,000 | Part-time consultant, template accuracy |
| Infrastructure | $36,000 | AWS/Azure, security audit, CI/CD |
| Sales & Marketing | $120,000 | Conference presence (ABET symposium, AIR Forum), pilot subsidies |
| Legal & Compliance | $30,000 | FERPA BAA, SOC 2 readiness, IP filing |
| **Total Seed Ask** | **$726,000** | 18-month runway to Series A trigger |

**Series A Trigger:** $1.5M ARR with 15+ paying institutions and proven 51%+ cost reduction metric validated across 3 accreditor types.

---

## 15. Risk Factors & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Canvas API changes | Low | High | Version-pinned API calls; 30-day change monitoring |
| Institution IT approval delays | Medium | Medium | Offer on-premise Docker deployment; API token (no SSO required for MVP) |
| Accreditor template changes | Medium | Medium | Modular template system; accreditor advisory board |
| Faculty adoption resistance | Medium | Medium | One-click report generation; minimize faculty workflow change |
| Data privacy / FERPA concern | Low | High | BAA, on-premise option, no individual student data in reports |
| Watermark/Taskstream price war | Low | Medium | LMS-native differentiation; faster time-to-report |

---

*AccreditAI — Turning accreditation compliance from a biennial crisis into a continuous, data-driven process.*

*Document version: 1.0 — June 2026*
*Contact: happymichelle@gmail.com*
