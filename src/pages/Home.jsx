import React, { useState, useEffect, createContext, useContext } from 'react';
import { RotateCcw, BookOpen, Brain, Trophy, Zap, Star } from 'lucide-react';
import './Home.css';

const AppContext = createContext(null);

const useGameification = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useGameification must be used within an AppProvider');
  }
  return context;
};

const AppProvider = ({ children }) => {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    // Using in-memory storage instead of localStorage for compatibility
    const savedData = window.mindfluxData || { xp: 0, level: 1, badges: [] };
    setXp(savedData.xp);
    setLevel(savedData.level);
    setBadges(savedData.badges);
  }, []);

  useEffect(() => {
    // Save to in-memory storage
    window.mindfluxData = { xp, level, badges };
  }, [xp, level, badges]);

  const addXp = (amount) => {
    const newXp = xp + amount;
    setXp(newXp);
    // Logic to check for level up
    if (newXp >= level * 500) {
      setLevel(level + 1);
      toast({
        title: "Level Up! 🎉",
        description: `You are now level ${level + 1}!`,
        variant: "success",
      });
    }
  };

  const addBadge = (badge) => {
    if (!badges.includes(badge)) {
      setBadges([...badges, badge]);
      toast({
        title: "New Badge Unlocked! 🏆",
        description: `You earned the "${badge}" badge!`,
        variant: "success",
      });
    }
  };

  const resetSession = () => {
    // This is for a new learning session, not a full reset
    // Game stats remain, but any session-specific data is cleared
  };

  const value = { xp, level, badges, addXp, addBadge, resetSession };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom toast function
const toast = ({ title, description, variant }) => {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  
  const toastDiv = document.createElement('div');
  toastDiv.className = `toast toast-${variant || 'default'}`;
  toastDiv.innerHTML = `<h3>${title}</h3><p>${description}</p>`;
  toastContainer.appendChild(toastDiv);

  // Animate toast in
  setTimeout(() => {
    toastDiv.classList.add('toast-show');
  }, 10);

  // Animate toast out and remove
  setTimeout(() => {
    toastDiv.classList.add('toast-hide');
    setTimeout(() => toastDiv.remove(), 300);
  }, 5000);
};

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">Mindflux.io</h1>
      </div>
    </header>
  );
};

const InputSection = ({ onTransmute, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.length > 50) {
      onTransmute(text);
    } else {
      toast({
        title: "Input too short",
        description: "Please enter a longer text to analyze.",
        variant: "error",
      });
    }
  };

  return (
    <div className="input-section">
      <h2 className="input-title">Transmute Passive Knowledge into Active Mastery</h2>
      <p className="input-subtitle">Paste an article, a chapter, or any text below to begin your learning journey.</p>
      <form onSubmit={handleSubmit} className="input-form">
        <textarea
          className="input-textarea"
          placeholder="Paste your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={isLoading}
        >
          {isLoading ? 'Transmuting...' : 'Transmute Knowledge'}
        </button>
      </form>
    </div>
  );
};

const QuestionCard = ({ question, onAnswer }) => {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleAnswerClick = (answer) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    
    // Corrected logic: compare the selected option's label to the correct answer label.
    const selectedLabel = answer.charAt(0);
    onAnswer(selectedLabel === question.correctAnswer);
  };

  const getButtonClass = (answer) => {
    if (!isAnswered) return 'btn btn-answer';

    // Corrected logic: compare the answer's label to the correct answer label.
    const answerLabel = answer.charAt(0);
    if (answerLabel === question.correctAnswer) return 'btn btn-answer btn-correct';

    if (answer === selectedAnswer) return 'btn btn-answer btn-incorrect';
    return 'btn btn-answer btn-disabled';
  };

  return (
    <div className="question-card">
      <p className="question-text">{question.questionText}</p>
      <div className="answers-grid">
        {question.answers.map((answer, index) => (
          <button
            key={index}
            onClick={() => handleAnswerClick(answer)}
            className={getButtonClass(answer)}
            disabled={isAnswered}
          >
            {answer}
          </button>
        ))}
      </div>
    </div>
  );
};
const QuizInterface = ({ questions, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const { addXp, addBadge } = useGameification();
  const totalQuestions = questions.length;

  const handleAnswer = (isCorrect) => {
    if (isCorrect) {
      addXp(100);
      addBadge('Correct Answerer');
      setScore(prevScore => prevScore + 1);
    } else {
      addXp(20);
    }

    setTimeout(() => {
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        addXp(500);
        onComplete(score + (isCorrect ? 1 : 0));
        addBadge('Quiz Master');
      }
    }, 1000);
  };

  return (
    <div className="quiz-interface">
      <h2 className="quiz-title">Quiz Challenge</h2>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${(currentQuestionIndex / totalQuestions) * 100}%` }}
        />
      </div>
      <QuestionCard
        key={currentQuestionIndex}
        question={questions[currentQuestionIndex]}
        onAnswer={handleAnswer}
      />
    </div>
  );
};

const ResultsInterface = ({ score, total, onNewSession }) => {
  return (
    <div className="results-interface">
      <h2 className="results-title">Quiz Complete! 🎉</h2>
      <p className="results-text">You scored {score} out of {total}!</p>
      <button onClick={onNewSession} className="btn btn-primary">
        Start a New Session
      </button>
    </div>
  );
};

const Flashcard = ({ flashcard }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  return (
    <div
      onClick={() => setIsFlipped(!isFlipped)}
      className={`flashcard ${isFlipped ? 'flipped' : ''}`}
    >
      <div className="flashcard-inner">
        {/* Card Front */}
        <div className="flashcard-front">
          <p className="flashcard-term">{flashcard.term}</p>
          <p className="flashcard-hint">Click to see the definition</p>
        </div>
        {/* Card Back */}
        <div className="flashcard-back">
          <p className="flashcard-definition">{flashcard.definition}</p>
        </div>
      </div>
    </div>
  );
};

const FlashcardInterface = ({ flashcards, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { addXp, addBadge } = useGameification();

  const handleNextCard = () => {
    addXp(20);
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete();
      addBadge('Flashcard Fanatic');
    }
  };

  return (
    <div className="flashcard-interface">
      <h2 className="flashcard-title">Flashcard Session</h2>
      <Flashcard flashcard={flashcards[currentIndex]} />
      <div className="flashcard-controls">
        <button onClick={handleNextCard} className="btn btn-primary">
          {currentIndex < flashcards.length - 1 ? 'Next Card' : 'Finish Session'}
        </button>
      </div>
    </div>
  );
};

const GameStats = () => {
  const { xp, level, badges } = useGameification();
  const xpForNextLevel = level * 500;
  const xpProgress = (xp / xpForNextLevel) * 100;
  
  return (
    <div className="game-stats">
      <h3 className="stats-title">Your Progress</h3>
      
      {/* XP and Level */}
      <div className="xp-section">
        <div className="xp-info">
          <span>Level {level}</span>
          <span>XP: {xp} / {xpForNextLevel}</span>
        </div>
        <div className="xp-bar">
          <div
            className="xp-fill"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      {/* Badges */}
      <div className="badges-section">
        <h4 className="badges-title">Badges Unlocked ({badges.length})</h4>
        <div className="badges-grid">
          {badges.length > 0 ? (
            badges.map((badge, index) => (
              <span key={index} className="badge">
                <Trophy className="badge-icon" />
                {badge}
              </span>
            ))
          ) : (
            <p className="no-badges">No badges yet. Keep learning!</p>
          )}
        </div>
      </div>
    </div>
  );
};

const TextParser = {
  cleanText: (text) => {
    return text.replace(/(\r\n|\n|\r)/gm, " ").replace(/\s+/g, ' ').trim();
  },
  extractKeyTerms: (text) => {
    // Simple heuristic: extract capitalized words that are not at the start of a sentence
    const sentences = text.split('.');
    const keyTerms = new Set();
    sentences.forEach(sentence => {
      const words = sentence.trim().split(' ');
      words.forEach((word, index) => {
        if (index > 0 && word.length > 2 && word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
          keyTerms.add(word.replace(/[^a-zA-Z0-9]/g, ''));
        }
      });
    });
    // Add first word of each sentence if capitalized
    sentences.forEach(sentence => {
      const firstWord = sentence.trim().split(' ')[0];
      if (firstWord && firstWord.length > 2 && firstWord[0] === firstWord[0].toUpperCase()) {
        keyTerms.add(firstWord.replace(/[^a-zA-Z0-9]/g, ''));
      }
    });

    return Array.from(keyTerms);
  },
  generateQuiz: (text, keyTerms) => {
    const questions = keyTerms.map(term => {
      const sentence = text.split('.').find(s => s.includes(term)) || text;
      const questionText = sentence.replace(term, '______').trim() + '?';
      
      let answers = [term];
      const distractors = keyTerms.filter(kt => kt !== term);
      while (answers.length < 4 && distractors.length > 0) {
        const randomIndex = Math.floor(Math.random() * distractors.length);
        answers.push(distractors.splice(randomIndex, 1)[0]);
      }

      // Shuffle answers
      for (let i = answers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [answers[i], answers[j]] = [answers[j], answers[i]];
      }

      return {
        questionText,
        answers,
        correctAnswer: term,
      };
    });
    return questions.filter(q => q.answers.length === 4);
  },
  generateFlashcards: (text, keyTerms) => {
    return keyTerms.map(term => {
      const definition = text.split('.').find(s => s.includes(term)) || 'Definition not found.';
      return {
        term,
        definition: definition.trim(),
      };
    });
  }
};

const App = () => {
  const [currentView, setCurrentView] = useState('input');
  const [questions, setQuestions] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [interactiveMode, setInteractiveMode] = useState('quiz');
  const [results, setResults] = useState(null); 
  const handleTransmute = async (text) => {
  setIsLoading(true);

  try {
    const res = await fetch("http://localhost:5000/api/transmute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();

    // Suppose backend sends { questions, flashcards }
    setQuestions(data.questions);
    setFlashcards(data.flashcards);
    setCurrentView(interactiveMode);

    toast({
      title: "Knowledge transmuted successfully!",
      description: `Generated ${data.questions.length} questions and ${data.flashcards.length} flashcards`,
      variant: "success",
    });
  } catch (error) {
    toast({
      title: "Transmutation failed",
      description: "Something went wrong. Please try again.",
      variant: "error",
    });
  } finally {
    setIsLoading(false);
  }
};


  const handleComplete = () => {
    toast({
      title: "Great job! 🎉",
      description: "You've completed this learning session. Ready for more?",
      variant: "success",
    });
    setCurrentView('input');
    setResults({ correct: 0, total: 0 }); // Initialize results
    setCurrentView('results'); // Change view to 'results'
  };

  const handleReset = () => {
    setCurrentView('input');
    setQuestions([]);
    setFlashcards([]);
    toast({ title: "Session reset", description: "You can start a new learning journey.", variant: "success" });
  };
  
  return (
    <AppProvider>
      <div className="app">
        <Header />
        <div className="main-container">
          <div className="layout-grid">
            
            {/* Gamification Sidebar */}
            <div className="sidebar">
              <GameStats />
              
              {/* Mode Selector */}
              {currentView === 'input' && (
                <div className="mode-selector">
                  <h3 className="mode-title">Learning Mode</h3>
                  <div className="mode-buttons">
                    <button
                      onClick={() => setInteractiveMode('quiz')}
                      className={`mode-btn ${interactiveMode === 'quiz' ? 'mode-btn-active' : ''}`}
                    >
                      <Brain className="mode-icon" />
                      Quiz
                    </button>
                    <button
                      onClick={() => setInteractiveMode('flashcards')}
                      className={`mode-btn ${interactiveMode === 'flashcards' ? 'mode-btn-active' : ''}`}
                    >
                      <BookOpen className="mode-icon" />
                      Cards
                    </button>
                  </div>
                </div>
              )}

              {/* Reset Button */}
              {currentView !== 'input' && (
                <button
                  onClick={handleReset}
                  className="btn btn-reset"
                >
                  <RotateCcw className="btn-icon" />
                  New Session
                </button>
              )}
            </div>

            {/* Main Content */}
            <div className="main-content">
              {currentView === 'input' && (
                <InputSection
                  onTransmute={handleTransmute}
                  isLoading={isLoading}
                />
              )}
              {currentView === 'quiz' && questions.length > 0 && (
                <QuizInterface
                  questions={questions}
                  onComplete={(finalScore) => {
                    setResults({ correct: finalScore, total: questions.length });
                    setCurrentView('results');
                  }}
                />
              )}
              {currentView === 'flashcards' && flashcards.length > 0 && (
                <FlashcardInterface
                  flashcards={flashcards}
                  onComplete={handleComplete}
                />
              )}
              {currentView === 'results' && results && (
                <ResultsInterface
                  score={results.correct}
                  total={results.total}
                  onNewSession={handleReset}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </AppProvider>
  );
};

export default App;
