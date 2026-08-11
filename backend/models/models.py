from database import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    college = db.Column(db.String(150))
    target_role = db.Column(db.String(100))
    graduation_year = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    interviews = db.relationship('Interview', backref='user', lazy=True)
    resume = db.relationship('Resume', backref='user', uselist=False)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'college': self.college,
            'target_role': self.target_role,
            'graduation_year': self.graduation_year,
            'created_at': self.created_at.isoformat()
        }


class Interview(db.Model):
    __tablename__ = 'interviews'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    interview_type = db.Column(db.String(50), nullable=False)  # technical / hr
    overall_score = db.Column(db.Float, default=0)
    status = db.Column(db.String(20), default='in_progress')  # in_progress / completed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)

    questions = db.relationship('Question', backref='interview', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'role': self.role,
            'interview_type': self.interview_type,
            'overall_score': self.overall_score,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'questions': [q.to_dict() for q in self.questions]
        }


class Question(db.Model):
    __tablename__ = 'questions'
    id = db.Column(db.Integer, primary_key=True)
    interview_id = db.Column(db.Integer, db.ForeignKey('interviews.id'), nullable=False)
    question_text = db.Column(db.Text, nullable=False)
    question_type = db.Column(db.String(50))   # concept / coding / behavioral
    difficulty = db.Column(db.String(20))       # easy / medium / hard
    answer_text = db.Column(db.Text)
    score = db.Column(db.Float)
    feedback = db.Column(db.Text)
    strengths = db.Column(db.Text)   # JSON string
    weaknesses = db.Column(db.Text)  # JSON string
    tips = db.Column(db.Text)        # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'question_text': self.question_text,
            'question_type': self.question_type,
            'difficulty': self.difficulty,
            'answer_text': self.answer_text,
            'score': self.score,
            'feedback': self.feedback,
            'strengths': json.loads(self.strengths) if self.strengths else [],
            'weaknesses': json.loads(self.weaknesses) if self.weaknesses else [],
            'tips': json.loads(self.tips) if self.tips else [],
        }


class Resume(db.Model):
    __tablename__ = 'resumes'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    filename = db.Column(db.String(255))
    raw_text = db.Column(db.Text)
    skills = db.Column(db.Text)   # JSON string
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'filename': self.filename,
            'raw_text': self.raw_text,
            'skills': json.loads(self.skills) if self.skills else [],
            'uploaded_at': self.uploaded_at.isoformat()
        }
