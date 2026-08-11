from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from models.db import db
from models.resume import Resume
from utils.resume_parser import parse_resume, extract_skills

resume_bp = Blueprint("resume", __name__)

ALLOWED_EXTENSIONS = {"pdf","docx","doc","txt"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".",1)[1].lower() in ALLOWED_EXTENSIONS

@resume_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    file = request.files["file"]
    if not allowed_file(file.filename):
        return jsonify({"error": "Only PDF, DOCX, DOC, TXT allowed"}), 400

    upload_folder = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)
    filepath = os.path.join(upload_folder, f"resume_{user_id}_{file.filename}")
    file.save(filepath)

    try:
        text = parse_resume(filepath)
    except Exception as e:
        return jsonify({"error": f"Could not parse file: {str(e)}"}), 500

    skills = extract_skills(text)
    resume = Resume.query.filter_by(user_id=user_id).first()
    if resume:
        resume.filename = file.filename
        resume.extracted_text = text
        resume.skills = ",".join(skills)
    else:
        resume = Resume(user_id=user_id, filename=file.filename,
                        extracted_text=text, skills=",".join(skills))
        db.session.add(resume)
    db.session.commit()
    return jsonify(resume.to_dict()), 201

@resume_bp.route("/", methods=["GET"])
@jwt_required()
def get_resume():
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(user_id=user_id).first()
    if not resume:
        return jsonify({"error": "No resume uploaded yet"}), 404
    return jsonify(resume.to_dict())

@resume_bp.route("/skills", methods=["PUT"])
@jwt_required()
def update_skills():
    user_id = int(get_jwt_identity())
    data = request.json
    skills = data.get("skills",[])
    resume = Resume.query.filter_by(user_id=user_id).first()
    if not resume:
        resume = Resume(user_id=user_id, skills=",".join(skills))
        db.session.add(resume)
    else:
        resume.skills = ",".join(skills)
    db.session.commit()
    return jsonify(resume.to_dict())
