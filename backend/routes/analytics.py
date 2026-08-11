from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.interview import Interview

analytics_bp = Blueprint("analytics", __name__)

@analytics_bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    user_id = int(get_jwt_identity())
    interviews = Interview.query.filter_by(user_id=user_id, status="completed").all()
    if not interviews:
        return jsonify({"total":0,"avg_score":0,"best_score":0,"streak":0,"by_role":{},"recent":[]})

    scores = [i.overall_score for i in interviews]
    by_role = {}
    for i in interviews:
        by_role.setdefault(i.role, []).append(i.overall_score)
    by_role_avg = {r: round(sum(s)/len(s),1) for r,s in by_role.items()}

    return jsonify({
        "total": len(interviews),
        "avg_score": round(sum(scores)/len(scores), 1),
        "best_score": round(max(scores), 1),
        "streak": min(len(interviews), 7),
        "by_role": by_role_avg,
        "recent": [
            {"role":i.role,"score":i.overall_score,"date":i.created_at.isoformat()}
            for i in interviews[-7:]
        ]
    })
