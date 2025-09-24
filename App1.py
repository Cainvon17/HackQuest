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
def generate_mcqs(topic, n, typ, max_tokens=300, output_file="mcqs.json"):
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
            f"Generate {n} entirely distinct easy multiple-choice questions  "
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

    # Save to JSON
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump({"questions": questions}, f, ensure_ascii=False, indent=4)

    print(f"✅ {len(questions)} distinct MCQs saved to {output_file}")


# ------------------------------
# 3. Function to summarize a passage
# ------------------------------
def summarize(passage, max_tokens=200):
    """
    Summarize a passage into simple, short, and easy-to-understand lines.
    """
    model = genai.GenerativeModel("gemini-1.5-flash")

    prompt = (
        "Summarize the following passage into very short, clear, simple lines so that "
        "anyone can understand it easily:\n\n"
        f"{passage}"
    )

    response = model.generate_content(
        prompt,
        generation_config={"max_output_tokens": max_tokens}
    )

    summary = response.to_dict()["candidates"][0]["content"]["parts"][0]["text"].strip()
    print("\n📝 Summary:\n", summary)
    return summary


# ------------------------------
# 4. Example usage
# ------------------------------
if __name__ == "__main__":
    
    passage = input("Enter the passage to summarize: ")
    summarize(passage)

    choice = input("Enter 'mcq' to generate mcq questions : ").strip().lower()

    if choice == "mcq":
        n_mcqs = int(input("Enter the number of distinct MCQs to generate: "))
        typ = input("Enter your level (hard/easy/moderate): ").upper()
        generate_mcqs(passage, n_mcqs, typ)