"""Analysis service: orchestrates skill extraction and the TF-IDF engine."""

from ..shared.skill_taxonomy import identify_skills
from ..shared.validators import check_document_pair
from ..traditional_nlp.tfidf_model import analyze_traditional


def run_analysis(resume_text: str, job_description: str) -> dict:
    """Run the TF-IDF engine over the resume and the job description."""
    resume, jd = check_document_pair(resume_text, job_description)

    resume_skills = identify_skills(resume)["skills"]
    jd_skills = identify_skills(jd)["skills"]

    traditional = analyze_traditional(resume, jd, resume_skills, jd_skills)
    return {"traditional": traditional}
