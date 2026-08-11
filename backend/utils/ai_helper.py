import requests
import json
import re
from flask import current_app

def ollama_chat(prompt, system="You are a helpful AI assistant."):
    """Send a prompt to Ollama (Llama 3) and return the response text."""
    url = f"{current_app.config['OLLAMA_BASE_URL']}/api/chat"
    payload = {
        "model": current_app.config["OLLAMA_MODEL"],
        "stream": False,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": prompt}
        ]
    }
    try:
        resp = requests.post(url, json=payload, timeout=120)
        resp.raise_for_status()
        data = resp.json()
        return data["message"]["content"]
    except requests.exceptions.ConnectionError:
        raise RuntimeError("Cannot connect to Ollama. Make sure it is running: ollama serve")
    except Exception as e:
        raise RuntimeError(f"Ollama error: {str(e)}")


def generate_questions(role, interview_type, resume_text="", count=5):
    system = (
        "You are an expert technical interviewer. "
        "Return ONLY a valid JSON array — no explanation, no markdown fences."
    )
    prompt = (
        f"Generate exactly {count} {interview_type} interview questions for a {role} position.\n"
        f"{'Candidate resume context: ' + resume_text[:500] if resume_text else ''}\n"
        "Each question must be a JSON object with keys: "
        '"q" (question text), "type" (coding|concept|behavioral), "difficulty" (easy|medium|hard).\n'
        "Return only the JSON array."
    )
    raw = ollama_chat(prompt, system)
    match = re.search(r'\[.*\]', raw, re.DOTALL)
    if not match:
        raise ValueError("AI did not return a valid JSON array.")
    return json.loads(match.group())


def _extract_json_object(raw):
    """Try hard to pull a valid JSON object out of an LLM response."""
    raw = re.sub(r'```(?:json)?', '', raw).strip()

    try:
        return json.loads(raw)
    except Exception:
        pass

    start = raw.find('{')
    end = raw.rfind('}')
    if start == -1 or end == -1 or end <= start:
        raise ValueError("AI did not return valid JSON evaluation.")

    candidate = raw[start:end+1]
    try:
        return json.loads(candidate)
    except Exception:
        pass

    cleaned = re.sub(r',\s*([}\]])', r'\1', candidate)
    try:
        return json.loads(cleaned)
    except Exception as e:
        raise ValueError(f"AI did not return valid JSON evaluation: {e}")


def evaluate_answer(question, answer, role, q_type, difficulty):
    system = (
        "You are an expert interviewer evaluating a candidate answer. "
        "Return ONLY a single valid JSON object. "
        "Do not include any text, explanation, or markdown fences before or after the JSON."
    )
    prompt = (
        f"Role: {role}\n"
        f"Question ({q_type}, {difficulty}): {question}\n"
        f"Candidate answer: {answer}\n\n"
        "Evaluate this answer and return a JSON object with exactly these keys:\n"
        '{"score": <integer 0-100>, "feedback": "<overall 1-2 sentence feedback>", '
        '"strengths": ["<point>", "<point>"], "weaknesses": ["<point>"], '
        '"tips": ["<improvement tip>"]}\n'
        "Return only the JSON object, nothing else."
    )
    raw = ollama_chat(prompt, system)
    try:
        result = _extract_json_object(raw)
    except ValueError:
        result = {
            "score": 60,
            "feedback": "Could not fully parse AI evaluation; default score applied.",
            "strengths": [],
            "weaknesses": [],
            "tips": []
        }
    result.setdefault("score", 60)
    result.setdefault("feedback", "")
    result.setdefault("strengths", [])
    result.setdefault("weaknesses", [])
    result.setdefault("tips", [])
    return result


def generate_resume_questions(resume_text, role, count=5):
    system = (
        "You are an expert interviewer. "
        "Return ONLY a valid JSON array — no explanation."
    )
    prompt = (
        f"Based on this resume, generate {count} tailored interview questions for a {role} role.\n"
        f"Resume:\n{resume_text[:1000]}\n\n"
        "Each question: "
        '{"q": "question text", "type": "coding|concept|behavioral", "difficulty": "easy|medium|hard"}\n'
        "Return only the JSON array."
    )
    raw = ollama_chat(prompt, system)
    match = re.search(r'\[.*\]', raw, re.DOTALL)
    if not match:
        raise ValueError("AI did not return a valid JSON array.")
    return json.loads(match.group())
