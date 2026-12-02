# Bangladesh Education, Teachers & SSC/JSC Exam Results Research Database

- **Google Drive Mirror (`education/research_database/`):** [Open `research_database` in Google Drive](https://drive.google.com/drive/folders/1ZXBJ2oeXTRXYVhkMU5EU9zl5-L3m7geO)
- **Note on Large Files (>100 MB):** The full SQLite database (`bangladesh_education_research.db`, ~1.91 GB) and >100 MB CSV/JSONL files (`exam_results.*`, `teachers_unique.*`, `ml_exam_panel_features_targets.*`) are hosted in the **Google Drive Mirror** above due to GitHub's 100 MB file limit. All **Parquet**, **Excel**, **scripts**, and **<100 MB CSV/JSON** files are included directly in this GitHub directory.

A unified, research-ready relational database (SQLite) and tabular export suite (Parquet, Excel, JSON & CSV) combining:
1. **Institutions & Teachers** from [`salman-anik/Bangladesh-Biggest-Public-Database`](https://github.com/salman-anik/Bangladesh-Biggest-Public-Database) (`education/`).
2. **Nationwide Public Exam Results (2009–2026)** collected from [`sohopathi.com`](https://www.sohopathi.com/) covering **SSC, JSC, Dakhil, JDC, HSC, and Alim** across all Bangladesh education boards.
3. **ML Feature & Target Panel Dataset** engineered for predictive modeling and educational research.

---

## Files & Directory Structure

- `bangladesh_education_research.db` — Main SQLite database:
  - `institutions` (`40,673` rows): School/madrasah/college metadata (EIIN, name, Bangla name, type, level, division, district, upazila, address, post office, mobiles, email, management, MPO status, co-education/boys/girls, geographical position, area status, board, established year).
  - `teachers` (`3,989,045` rows across survey years; `990,972` unique teacher-school records): Teacher name, designation, EIIN, institution name, division/district/upazila, `first_joining_date`, `date_of_birth`, survey `year`.
  - `exam_results` (`852,757` rows): Institution-level annual results:
    - `SSC`: `309,261` rows (`2009–2026`)
    - `JSC`: `187,923` rows (`2010–2019`)
    - `Dakhil`: `162,472` rows (`2009–2026`)
    - `JDC`: `90,281` rows (`2010–2019`)
    - `HSC`: `54,905` rows (`2009–2026`)
    - `Alim`: `47,915` rows (`2009–2026`)
  - `ml_exam_panel` (`852,347` rows, `55` columns): Ready-to-train feature & target table.
  - **SQL Views**:
    - `v_school_full_profile`: One row per institution joining metadata, teacher counts, SSC summary, and JSC summary.
    - `v_district_summary`: Division/district-level aggregates (institutions, teachers, average SSC/JSC pass rates, total GPA-5).
- `exports/`:
  - `ml_exam_panel_features_targets.parquet` & `.csv` — ML Features + Targets dataset (`852,347` rows × `55` columns)
  - `school_full_profile.parquet` & `.csv` — School-level summary (`40,673` rows)
  - `exam_results.parquet` & `.csv` — All exam results (`852,757` rows)
  - `institutions.parquet` & `.csv` — All institutions (`40,673` rows)
  - `district_summary.parquet` & `.csv` — 64-district summary (`68` rows)
  - `teachers.parquet` — All `3,989,045` teacher records
- `scripts/`:
  - `01_build_repo_db.py` — Loads institutions & teachers from `_repo_edu/education/`
  - `02_collect_sohopathi_urls.py` — Collects all SSC/JSC institution URLs via WP REST API
  - `03_fetch_ssc_jsc_results.py` — Resumable async scraper for nationwide exam result tables
  - `05_merge_and_export.py` — Merges exam results, creates views/indexes, exports Parquet & CSV
  - `06_build_ml_dataset.py` — Engineers teacher age/tenure, subject-teacher counts, student-teacher ratios, lag features, and targets

---

## ML Dataset (`ml_exam_panel_features_targets`)

Each row represents one `(institution_uid, exam_type, year)` observation (`852,347` rows, `55` columns):

- **Identifiers**: `institution_uid`, `eiin`, `name`, `exam_type`, `year`, `board`
- **School & Location Features**: `division`, `district`, `upazila`, `institute_type`, `education_level`, `management`, `is_mpo`, `institute_for_whom`, `geographical_position`, `area_status`, `established_year`, `school_age_at_exam`
- **Student & Historical Lag Features**: `student_appeared_count`, `prev_year_appeared`, `prev_year_pass_rate`, `prev_year_gpa5_rate`, `school_jsc_avg_appeared`, `school_jsc_avg_pass_rate`, `school_jsc_avg_gpa5_rate`
- **Teacher & Staffing Features**: `total_staff_count`, `teaching_staff_count`, `non_teaching_staff_count`, `student_to_teaching_staff_ratio`, `student_to_total_staff_ratio`, `teacher_avg_age_at_exam`, `teacher_min_age_at_exam`, `teacher_max_age_at_exam`, `teacher_std_age`, `teacher_avg_tenure_at_exam`, `teacher_max_tenure_at_exam`, `has_headmaster`, `headmaster_age_at_exam`, `headmaster_tenure_at_exam`, `math_teacher_count`, `english_teacher_count`, `science_teacher_count`, `bangla_teacher_count`, `ict_teacher_count`, `religion_teacher_count`, `commerce_teacher_count`, `physical_edu_teacher_count`
- **Targets**: `target_pass_rate`, `target_gpa5_rate`, `target_passed_count`, `target_failed_count`, `target_gpa5_count`, `target_national_rank`, `target_board_rank`, `target_district_rank`
