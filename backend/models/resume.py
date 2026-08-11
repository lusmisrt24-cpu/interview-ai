from models.db import db
from datetime import datetime

class Resume(db.Model):
    __tablename__ = "resumes"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, unique=True)
    filename = db.Column(db.String(255))
    extracted_text = db.Column(db.Text)
    skills = db.Column(db.Text)   # comma-separated
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "filename": self.filename,
            "skills": self.skills.split(",") if self.skills else [],
            "uploaded_at": self.uploaded_at.isoformat()
        }
