import os
import PyPDF2
import docx

def extract_text_from_pdf(filepath):
    text = ""
    with open(filepath, "rb") as f:
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            text += page.extract_text() or ""
    return text.strip()

def extract_text_from_docx(filepath):
    doc = docx.Document(filepath)
    return "\n".join([p.text for p in doc.paragraphs]).strip()

def parse_resume(filepath):
    ext = os.path.splitext(filepath)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(filepath)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(filepath)
    else:
        with open(filepath, "r", errors="ignore") as f:
            return f.read()

def extract_skills(text):
    """Very simple keyword-based skill extractor."""
    skill_keywords = [
        "python","java","javascript","typescript","react","angular","vue","node",
        "flask","django","spring","fastapi","express","mysql","postgresql","mongodb",
        "redis","docker","kubernetes","aws","azure","gcp","git","linux","html","css",
        "sql","rest","graphql","machine learning","deep learning","tensorflow","pytorch",
        "scikit-learn","pandas","numpy","data structures","algorithms","c++","c#","go",
        "rust","kotlin","swift","flutter","react native","devops","ci/cd","jenkins",
        "github actions","terraform","ansible","kafka","rabbitmq","elasticsearch"
    ]
    text_lower = text.lower()
    found = []
    for skill in skill_keywords:
        if skill in text_lower and skill not in found:
            found.append(skill)
    return found
