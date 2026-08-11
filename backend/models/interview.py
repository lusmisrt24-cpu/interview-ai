from models.db import db
from datetime import datetime
import json

class Interview(db.Model):
    __tablename__ = "interviews"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    interview_type = db.Column(db.String(50), nullable=False)  # technical / hr
    overall_score = db.Column(db.Float, default=0)
    status = db.Column(db.String(30), default="in_progress")  # in_progress / completed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)

    questions = db.relationship("Question", backref="interview", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "role": self.role,
            "interview_type": self.interview_type,
            "overall_score": round(self.overall_score, 1),
            "status": self.status,
            "created_at": self.created_at.isoformat(),
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "questions": [q.to_dict() for q in self.questions]
        }


class Question(db.Model):
    __tablename__ = "questions"

    id = db.Column(db.Integer, primary_key=True)
    interview_id = db.Column(db.Integer, db.ForeignKey("interviews.id"), nullable=False)
    question_text = db.Column(db.Text, nullable=False)
    question_type = db.Column(db.String(50))   # coding / concept / behavioral
    difficulty = db.Column(db.String(20))       # easy / medium / hard
    answer_text = db.Column(db.Text)
    score = db.Column(db.Float)
    feedback = db.Column(db.Text)
    strengths = db.Column(db.Text)   # JSON list
    weaknesses = db.Column(db.Text)  # JSON list
    tips = db.Column(db.Text)        # JSON list
    order_num = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            "id": self.id,
            "question_text": self.question_text,
            "question_type": self.question_type,
            "difficulty": self.difficulty,
            "answer_text": self.answer_text,
            "score": self.score,
            "feedback": self.feedback,
            "strengths": json.loads(self.strengths) if self.strengths else [],
            "weaknesses": json.loads(self.weaknesses) if self.weaknesses else [],
            "tips": json.loads(self.tips) if self.tips else [],
            "order_num": self.order_num
        }
