from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import json
from models.db import db
from models.user import User
from models.interview import Interview, Question
from models.resume import Resume
from utils.ai_helper import generate_questions, evaluate_answer

interview_bp = Blueprint("interview", __name__)

@interview_bp.route("/start", methods=["POST"])
@jwt_required()
def start_interview():
    user_id = int(get_jwt_identity())
    data = request.json
    role = data.get("role","Software Engineer")
    interview_type = data.get("interview_type","technical")
    num_questions = int(data.get("num_questions", 5))

    resume = Resume.query.filter_by(user_id=user_id).first()
    resume_text = resume.extracted_text if resume else ""

    try:
        raw_questions = generate_questions(role, interview_type, resume_text, num_questions)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    interview = Interview(user_id=user_id, role=role, interview_type=interview_type)
    db.session.add(interview)
    db.session.flush()

    for i, q in enumerate(raw_questions):
        question = Question(
            interview_id=interview.id,
            question_text=q.get("q",""),
            question_type=q.get("type","concept"),
            difficulty=q.get("difficulty","medium"),
            order_num=i
        )
        db.session.add(question)
    db.session.commit()
    return jsonify(interview.to_dict()), 201

@interview_bp.route("/<int:interview_id>/answer", methods=["POST"])
@jwt_required()
def submit_answer(interview_id):
    user_id = int(get_jwt_identity())
    data = request.json
    question_id = data.get("question_id")
    answer_text = data.get("answer","").strip()

    if not answer_text:
        return jsonify({"error": "Answer cannot be empty"}), 400

    question = Question.query.get(question_id)
    if not question or question.interview.user_id != user_id:
        return jsonify({"error": "Question not found"}), 404

    interview = question.interview
    try:
        result = evaluate_answer(
            question.question_text, answer_text,
            interview.role, question.question_type, question.difficulty
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    question.answer_text = answer_text
    question.score = float(result.get("score", 0))
    question.feedback = result.get("feedback","")
    question.strengths = json.dumps(result.get("strengths",[]))
    question.weaknesses = json.dumps(result.get("weaknesses",[]))
    question.tips = json.dumps(result.get("tips",[]))
    db.session.commit()
    return jsonify(question.to_dict())

@interview_bp.route("/<int:interview_id>/finish", methods=["POST"])
@jwt_required()
def finish_interview(interview_id):
    user_id = int(get_jwt_identity())
    interview = Interview.query.get(interview_id)
    if not interview or interview.user_id != user_id:
        return jsonify({"error": "Interview not found"}), 404

    scores = [q.score for q in interview.questions if q.score is not None]
    interview.overall_score = sum(scores)/len(scores) if scores else 0
    interview.status = "completed"
    interview.completed_at = datetime.utcnow()
    db.session.commit()
    return jsonify(interview.to_dict())

@interview_bp.route("/history", methods=["GET"])
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    interviews = Interview.query.filter_by(user_id=user_id).order_by(Interview.created_at.desc()).all()
    return jsonify([i.to_dict() for i in interviews])

@interview_bp.route("/<int:interview_id>", methods=["GET"])
@jwt_required()
def get_interview(interview_id):
    user_id = int(get_jwt_identity())
    interview = Interview.query.get(interview_id)
    if not interview or interview.user_id != user_id:
        return jsonify({"error": "Not found"}), 404
    return jsonify(interview.to_dict())
