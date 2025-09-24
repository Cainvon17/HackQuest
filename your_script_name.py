import os
import json
import google.generativeai as genai

# ------------------------------
# 1. Configure API key
# ------------------------------
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Please set GEMINI_API_KEY in your environment")

genai.configure(api_key=api_key)

# ------------------------------
# 2. Function to generate multiple distinct MCQs at once
# ------------------------------
def generate_mcqs(topic, n, typ, max_tokens=1000):
    """
    Generate N distinct MCQs for a topic with 4 options each and the correct answer.
    """
    model = genai.GenerativeModel("gemini-1.5-flash")

    # Prompt asks for multiple distinct MCQs
    if(typ == "HARD"):
        prompt = (
            f"Generate {n} entirely distinct multiple-choice questions (JEE/NEET style) "
            f"on the topic: {topic}. For each question, provide: \n"
            "1. Question text\n"
            "2. Four short, meaningful options labeled A, B, C, D\n"
            "3. Correct answer\n\n"
            "Format clearly as:\n"
            "Q1: ...\nA. ...\nB. ...\nC. ...\nD. ...\nCorrect Answer: ...\n"
            "Q2: ...\n..."
        )
    elif(typ == "EASY"):
        prompt = (
            f"Generate {n} entirely distinct easy multiple-choice questions "
            f"on the topic: {topic}. For each question, provide: \n"
            "1. Question text\n"
            "2. Four short, meaningful options labeled A, B, C, D\n"
            "3. Correct answer\n\n"
            "Format clearly as:\n"
            "Q1: ...\nA. ...\nB. ...\nC. ...\nD. ...\nCorrect Answer: ...\n"
            "Q2: ...\n..."
        )
    else:
        prompt = (
            f"Generate {n} entirely distinct moderate multiple-choice questions "
            f"on the topic: {topic}. For each question, provide: \n"
            "1. Question text\n"
            "2. Four short, meaningful options labeled A, B, C, D\n"
            "3. Correct answer\n\n"
            "Format clearly as:\n"
            "Q1: ...\nA. ...\nB. ...\nC. ...\nD. ...\nCorrect Answer: ...\n"
            "Q2: ...\n..."
        )

    response = model.generate_content(
        prompt,
        generation_config={"max_output_tokens": max_tokens}
    )

    ai_text = response.to_dict()["candidates"][0]["content"]["parts"][0]["text"].strip()

    # ------------------------------
    # Parse the LLM output
    # ------------------------------
    questions = []
    current_q = {}
    for line in ai_text.split("\n"):
        line = line.strip()
        if line.startswith("Q"):
            if current_q:
                questions.append(current_q)
            current_q = {"questionText": "", "answers": [], "correctAnswer": ""}
            current_q["questionText"] = line.split(":", 1)[1].strip()
        elif line.startswith(("A.", "B.", "C.", "D.")):
            current_q["answers"].append(line.strip())
        elif line.lower().startswith("correct answer"):
            current_q["correctAnswer"] = line.split(":", 1)[1].strip()
    if current_q:
        questions.append(current_q)
    
    # Return the questions list
    return questions

# ------------------------------
# 3. Example usage (for testing)
# ------------------------------
if __name__ == "__main__":
    topic = input("Enter the topic: ")
    n_mcqs = int(input("Enter the number of distinct MCQs to generate: "))
    typ = input("Enter your level (hard/easy/moderate): ").upper()
    
    generated_questions = generate_mcqs(topic, n_mcqs, typ)
    print("Generated Questions:", json.dumps(generated_questions, indent=2))