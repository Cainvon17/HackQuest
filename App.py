from flask import Flask, request, jsonify
from flask_cors import CORS
# Correctly import the function from your script
from your_script_name import generate_mcqs

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

@app.route('/api/transmute', methods=['POST'])
def transmute_knowledge():
    data = request.get_json()
    text_content = data.get('text')
    
    if not text_content:
        return jsonify({"error": "No text provided"}), 400

    # You'll need to decide on the number of questions (n) and difficulty (typ)
    # This information should ideally come from the frontend request.
    # For now, let's use a placeholder.
    n_questions = 7  # Example: generate 5 questions
    difficulty = 'MODERATE' # Example: moderate difficulty

    try:
        # Call the modified generate_mcqs function
        questions = generate_mcqs(text_content, n_questions, difficulty)
        
        # In the original code, you only generate MCQs.
        # The frontend expects both questions and flashcards.
        # Let's mock the flashcard data for now to avoid errors.
        flashcards = [
            {"term": "Example Term 1", "definition": "A placeholder definition for the first flashcard."},
            {"term": "Example Term 2", "definition": "A placeholder definition for the second flashcard."},
        ]

        # Return both questions and flashcards as a single JSON object
        return jsonify({"questions": questions, "flashcards": flashcards})
    
    except Exception as e:
        print(f"An error occurred: {e}")
        return jsonify({"error": "Failed to generate content. Please try again."}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)