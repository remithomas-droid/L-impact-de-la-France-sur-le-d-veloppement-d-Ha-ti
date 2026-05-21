import React, { useState, useEffect, useRef } from "react";
import {
  Anchor,
  Swords,
  Coins,
  BookOpen,
  Scale,
  GraduationCap,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  FileText,
  AlertCircle,
  ThumbsUp,
  HelpCircle,
  Volume2
} from "lucide-react";
import {
  HISTORICAL_SECTIONS,
  HISTORICAL_FIGURES,
  QUIZ_QUESTIONS,
  REVISION_SLIDES,
  HistoricalSection,
  HistoricalFigure
} from "./data";

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"fiches" | "figures" | "quiz" | "jury" | "deroulement">("fiches");

  // Selected Section for deeper viewing
  const [selectedSection, setSelectedSection] = useState<HistoricalSection>(HISTORICAL_SECTIONS[0]);

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizAnswersHistory, setQuizAnswersHistory] = useState<{ questionId: number; userAns: number; correct: boolean }[]>([]);

  // Timer state for training
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Chat/Jury simulation state
  const [juryPersonality, setJuryPersonality] = useState<"realiste" | "bienveillant" | "exigeant">("realiste");
  const [chatHistory, setChatHistory] = useState<{ role: "student" | "jury"; text: string }[]>([
    {
      role: "jury",
      text: "Bonjour ! Bienvenue pour votre entraînement à l'oral blanc du DNB. Je suis le jury. Quand vous êtes prêt, vous pouvez commencer à présenter votre exposé en m'expliquant votre sujet de présentation, ou me demander de vous poser des questions de cours sur Haïti et la France ! Je m'adapterai de mon mieux."
    }
  ]);
  const [studentMessage, setStudentMessage] = useState("");
  const [isJuryLoading, setIsJuryLoading] = useState(false);
  const [audioHelpActive, setAudioHelpActive] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Timer counter effect
  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  // Handle section icon picker
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Anchor":
        return <Anchor className="w-5 h-5" />;
      case "Swords":
        return <Swords className="w-5 h-5" />;
      case "Coins":
        return <Coins className="w-5 h-5" />;
      case "BookOpen":
        return <BookOpen className="w-5 h-5" />;
      case "Scale":
        return <Scale className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  // Chat message submit to backend
  const handleSendToJury = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentMessage.trim()) return;

    const userText = studentMessage.trim();
    const updatedHistory = [...chatHistory, { role: "student" as const, text: userText }];
    setChatHistory(updatedHistory);
    setStudentMessage("");
    setIsJuryLoading(true);

    try {
      const response = await fetch("/api/jury-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: updatedHistory,
          personality: juryPersonality,
          currentPhase: "interactive"
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur de communication avec le serveur.");
      }

      const data = await response.json();
      setChatHistory((prev) => [
        ...prev,
        { role: "jury" as const, text: data.response || "Je n'ai pas pu générer de réponse." }
      ]);
    } catch (err: any) {
      setChatHistory((prev) => [
        ...prev,
        { role: "jury" as const, text: `⚠️ Désolé, une erreur est survenue : ${err.message}. Veuillez vérifier que la clé API Gemini est bien configurée dans vos secrets.` }
      ]);
    } finally {
      setIsJuryLoading(false);
    }
  };

  // Quick prompt triggers to help the student start
  const handleQuickPrompt = async (promptText: string) => {
    const updatedHistory = [...chatHistory, { role: "student" as const, text: promptText }];
    setChatHistory(updatedHistory);
    setIsJuryLoading(true);

    try {
      const response = await fetch("/api/jury-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: updatedHistory,
          personality: juryPersonality,
          currentPhase: "interactive"
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur serveur.");
      }

      const data = await response.json();
      setChatHistory((prev) => [
        ...prev,
        { role: "jury" as const, text: data.response }
      ]);
    } catch (err: any) {
      setChatHistory((prev) => [
        ...prev,
        { role: "jury" as const, text: `⚠️ Impossible de joindre le jury : ${err.message}` }
      ]);
    } finally {
      setIsJuryLoading(false);
    }
  };

  // Reset the quiz
  const resetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizAnswersHistory([]);
  };

  // Handle quiz options selection
  const handleAnswerSubmit = () => {
    if (selectedAnswer === null) return;
    const currentQuestion = QUIZ_QUESTIONS[currentQuizIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
    }

    setQuizAnswersHistory((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        userAns: selectedAnswer,
        correct: isCorrect
      }
    ]);

    setQuizSubmitted(true);
  };

  // Next Question
  const handleNextQuiz = () => {
    if (currentQuizIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setQuizSubmitted(false);
    } else {
      setQuizFinished(true);
    }
  };

  // Clear chat logs
  const clearChatLogs = () => {
    setChatHistory([
      {
        role: "jury",
        text: `Nouveau départ ! Bonjour, je suis votre jury en mode "${juryPersonality.toUpperCase()}". Veuillez m'indiquer comment vous voulez débuter votre exposé d'histoire aujourd'hui.`
      }
    ]);
  };

  // Timer helper formatting
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#1A1A1A] font-sans flex flex-col antialiased">
      
      {/* SECTION SUPÉRIEURE : EN-TÊTE EDITORIAL "ARTISTIC FLAIR" */}
      <header className="border-b-4 border-[#1A1A1A] bg-[#fcfbe8] px-4 md:px-8 py-5 md:py-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="max-w-4xl">
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#1A1A1A] text-white text-[10px] md:text-xs font-mono uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-sm">
              Oral Blanc DNB (Brevet des Collèges)
            </span>
            <span className="text-xs font-mono text-[#7A7A7A]">• Thème d'Histoire & Citoyenneté</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-serif italic font-black text-[#1A1A1A] leading-tight mt-1">
            L'Impact de la France sur le <span className="text-[#9B2C2C] not-italic underline decoration-2 underline-offset-4">Développement d'Haïti</span>
          </h1>
          <p className="text-xs md:text-sm text-[#444] font-serif mt-2 max-w-2xl leading-relaxed">
            Support d'étude pour analyser les torts de la colonisation, l'esclavage, l'étranglement financier de la dette d'indépendance de 1825, les héritages légaux et administratifs, ainsi que les actes de mémoire contemporains.
          </p>
        </div>
        <div className="w-full md:w-auto text-left md:text-right border-l-4 md:border-l-0 md:border-r-4 border-[#1A1A1A] pl-4 md:pl-0 md:pr-4 py-1 flex flex-col justify-end">
          <p className="text-xs uppercase tracking-[0.1em] text-[#7A7A7A] font-bold">Évaluation Scolaire</p>
          <p className="text-sm font-serif italic text-[#1A1A1A] font-bold">"La France a-t-elle affecté Haïti positivement ou négativement ?"</p>
          <div className="mt-2 flex items-center justify-start md:justify-end gap-2 text-xs">
            <span className="font-mono bg-[#9B2C2C]/10 text-[#9B2C2C] px-2 py-0.5 rounded-sm font-bold">I. Torts commis</span>
            <span className="font-mono bg-[#2C5282]/10 text-[#2C5282] px-2 py-0.5 rounded-sm font-bold">II. Actes de justice</span>
          </div>
        </div>
      </header>

      {/* COMPTEUR DE TEMPS & FLASH CARD RAPIDE */}
      <div className="bg-[#1A1A1A] text-[#FDFCF8] px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1A1A1A]">
        <div className="flex items-center gap-3">
          <div className="p-1 bg-[#9B2C2C] rounded-sm animate-pulse">
            <Clock className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-xs text-gray-400 block font-mono leading-none">Chronomètre de l'exposé (S'entraîner à tenir 5 minutes)</span>
            <span className="text-lg font-mono font-bold tracking-widest text-[#FDFCF8]">
              {formatTime(timerSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            {!timerActive ? (
              <button
                onClick={() => setTimerActive(true)}
                className="bg-[#2C5282] hover:bg-[#2c5282]/90 text-white text-xs font-bold px-3 py-1 rounded transition duration-150 flex items-center gap-1"
                title="Lancer l'entraînement"
                id="btn-start-timer"
              >
                <Play className="w-3 h-3 fill-current" /> Démarrer
              </button>
            ) : (
              <button
                onClick={() => setTimerActive(false)}
                className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded transition duration-150 flex items-center gap-1"
                id="btn-pause-timer"
              >
                <Pause className="w-3 h-3 fill-current" /> Suspendre
              </button>
            )}
            <button
              onClick={() => {
                setTimerActive(false);
                setTimerSeconds(0);
              }}
              className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs px-2.5 py-1 rounded transition duration-150"
              title="Réinitialiser le temps"
              id="btn-reset-timer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-xs">
          <span className="text-gray-400 font-mono">Conseil clé de 3ème :</span>
          <span className="italic font-serif text-amber-200">
            "Structurez vos propos en nuançant l'histoire coloniale de l'indemnisation économique de Charles X."
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-400">Élève :</span>
          <span className="bg-[#FDFCF8] text-[#1A1A1A] font-bold text-xs px-2 py-0.5 rounded border border-gray-400"> Rémi Thomas </span>
        </div>
      </div>

      {/* LE MENU DE NAVIGATION / ONGLES TEXTUELS */}
      <nav className="bg-[#f2efe2] border-b-2 border-[#1A1A1A] sticky top-0 z-40 px-4 md:px-8">
        <ul className="flex flex-nowrap overflow-x-auto gap-1 py-2 md:py-3 scrollbar-none">
          <li>
            <button
              onClick={() => setActiveTab("fiches")}
              className={`px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-2 ${
                activeTab === "fiches"
                  ? "bg-[#1A1A1A] text-[#FDFCF8] border-[#1A1A1A]"
                  : "bg-transparent text-[#1A1A1A] border-transparent hover:border-gray-400"
              }`}
              id="tab-fiches"
            >
              📖 Fiches Synthèses (Cours)
            </button>
          </li>
          <li>
            <button
              onClick={() => setActiveTab("figures")}
              className={`px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-2 ${
                activeTab === "figures"
                  ? "bg-[#1A1A1A] text-[#FDFCF8] border-[#1A1A1A]"
                  : "bg-transparent text-[#1A1A1A] border-transparent hover:border-gray-400"
              }`}
              id="tab-figures"
            >
              👥 Figures Clés de l'Histoire
            </button>
          </li>
          <li>
            <button
              onClick={() => setActiveTab("quiz")}
              className={`px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-2 ${
                activeTab === "quiz"
                  ? "bg-[#1A1A1A] text-[#FDFCF8] border-[#1A1A1A]"
                  : "bg-transparent text-[#1A1A1A] border-transparent hover:border-gray-400"
              }`}
              id="tab-quiz"
            >
              📝 Le Quiz Brevet (10 questions)
            </button>
          </li>
          <li>
            <button
              onClick={() => setActiveTab("deroulement")}
              className={`px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-2 ${
                activeTab === "deroulement"
                  ? "bg-[#1A1A1A] text-[#FDFCF8] border-[#1A1A1A]"
                  : "bg-transparent text-[#1A1A1A] border-transparent hover:border-gray-400"
              }`}
              id="tab-deroulement"
            >
              ⏱️ Trame 5 Mins & Méthodologie
            </button>
          </li>
          <li>
            <button
              onClick={() => setActiveTab("jury")}
              className={`px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-2 flex items-center gap-1.5 ${
                activeTab === "jury"
                  ? "bg-[#9B2C2C] text-[#FDFCF8] border-[#9B2C2C]"
                  : "bg-amber-100/60 text-[#1A1A1A] border-dotted border-amber-400 hover:bg-amber-100"
              }`}
              id="tab-jury"
            >
              💬 Simulateur de Jury (Oral Blanc)
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
            </button>
          </li>
        </ul>
      </nav>

      {/* CONTENU PRINCIPAL DE L'APPLICATION */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {/* ONGLET 1: FICHES SYNTHÈSES */}
        {activeTab === "fiches" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="view-fiches">
            
            {/* Colonne Gauche : Table des matières et frise de l'exposé */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="bg-[#f7f5e9] p-5 border-2 border-[#1A1A1A] rounded-sm">
                <h2 className="text-xl font-serif italic font-extrabold mb-3 text-[#1A1A1A] border-b border-gray-300 pb-1.5">
                  Plan de l'Exposé d'Oral
                </h2>
                <p className="text-xs text-[#555] mb-4">
                  Cliquez sur un chapitre pour charger la fiche de connaissances correspondante et ses précieux chiffes mémoriels.
                </p>

                <div className="space-y-2.5">
                  {HISTORICAL_SECTIONS.map((sec) => {
                    const isSelected = selectedSection.id === sec.id;
                    return (
                      <button
                        key={sec.id}
                        onClick={() => setSelectedSection(sec)}
                        className={`w-full text-left p-3 border rounded transition duration-150 flex items-start gap-3 ${
                          isSelected
                            ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                            : "bg-[#FDFCF8] hover:bg-amber-50/50 border-gray-300 text-[#1A1A1A]"
                        }`}
                        id={`btn-select-sec-${sec.id}`}
                      >
                        <div
                          className={`p-1.5 rounded text-white ${
                            sec.impactLevel === "negative"
                              ? "bg-[#9B2C2C]"
                              : sec.impactLevel === "positive"
                              ? "bg-[#2C5282]"
                              : sec.impactLevel === "mixed"
                              ? "bg-amber-700"
                              : "bg-gray-600"
                          }`}
                        >
                          {getIcon(sec.icon)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono tracking-wider opacity-85 block">
                              {sec.period}
                            </span>
                            <span className={`text-[9px] uppercase font-bold tracking-widest px-1.5 rounded ${
                              sec.category === "tort"
                                ? "bg-red-200 text-red-900" 
                                : sec.category === "justice"
                                ? "bg-green-200 text-green-900"
                                : sec.category === "contexte"
                                ? "bg-gray-200 text-gray-800"
                                : "bg-[#2C5282]/20 text-[#2C5282]"
                            }`}>
                              {sec.category === "tort" ? "Tort" : sec.category === "justice" ? "Justice" : sec.category === "contexte" ? "Origine" : "Impact"}
                            </span>
                          </div>
                          <h3 className="font-bold text-xs md:text-sm mt-0.5 truncate">{sec.shortTitle}</h3>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Petit encadré sur l'ouverture de l'oral */}
              <div className="bg-[#9B2C2C]/5 border-2 border-dashed border-[#9B2C2C] p-4 text-xs rounded-sm">
                <span className="text-[#9B2C2C] font-mono tracking-widest block uppercase font-bold mb-1">⚖️ Bilan pour l'examen DNB</span>
                <p className="leading-relaxed font-serif text-gray-800 italic">
                  "L'impact de la France est globalement jugé asymétrique et négatif pour le développement structurel d'Haïti à cause de la dette de 1825. Les mémoires s'apaisent toutefois grâce aux valeurs républicaines partagées et l'OIF, même si une justice financière reste attendue."
                </p>
              </div>
            </div>

            {/* Colonne Droite : Fiche de cours complète en mode Editorial */}
            <div className="lg:col-span-8 bg-[#FDFCF8] border-3 border-[#1A1A1A] p-5 md:p-8 rounded-sm shadow-sm relative">
              
              {/* Filigrane décoratif esthétique */}
              <div className="absolute top-4 right-4 text-[#FDFCF8] font-mono select-none pointer-events-none text-7xl font-extrabold opacity-10">
                {selectedSection.period}
              </div>

              {/* En-tête de fiche */}
              <div className="border-b-2 border-gray-300 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-wider text-white ${
                    selectedSection.impactLevel === "negative"
                      ? "bg-[#9B2C2C]"
                      : selectedSection.impactLevel === "positive"
                      ? "bg-[#2C5282]"
                      : "bg-gray-700"
                  }`}>
                    {selectedSection.period}
                  </span>
                  <span className="text-xs text-[#555] font-mono font-semibold uppercase">
                    Catégorie : {selectedSection.category.toUpperCase()}
                  </span>
                </div>
                <h2 className="text-2xl md:text-3.5xl font-serif italic font-black text-[#1A1A1A] mt-2 leading-tight">
                  {selectedSection.title}
                </h2>
                <p className="text-sm text-gray-600 mt-2 font-serif leading-relaxed italic">
                  "{selectedSection.summary}"
                </p>
              </div>

              {/* Chiffres clés de la fiche */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 bg-[#f7f5e9]/50 border border-gray-300 p-4 rounded-sm">
                {selectedSection.details.keyStats.map((stat, i) => (
                  <div key={i} className="text-center sm:text-left border-b sm:border-b-0 sm:border-r border-gray-300 last:border-0 pr-2 pb-2 sm:pb-0">
                    <span className="block text-2xl md:text-3xl font-serif italic font-black text-[#9B2C2C]">{stat.value}</span>
                    <span className="text-[11px] leading-tight text-gray-700 block mt-0.5">{stat.label}</span>
                  </div>
                ))}
              </div>

              {/* Récit détaillé */}
              <div className="prose prose-sm max-w-none text-[#1A1A1A] space-y-4 font-serif">
                <h4 className="text-base font-sans font-extrabold tracking-tight uppercase text-gray-800 border-b border-gray-200 pb-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-3 bg-[#1A1A1A]"></span>
                  {selectedSection.details.subtitle}
                </h4>
                
                {selectedSection.details.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm md:text-base leading-relaxed text-gray-800 text-justify">
                    {p}
                  </p>
                ))}
              </div>

              {/* Points Clés à Noter (Flash card style) */}
              <div className="mt-8 border-t-2 border-[#1A1A1A] pt-4">
                <h4 className="text-xs font-sans font-black uppercase tracking-wider text-[#1A1A1A] mb-3">
                  💡 Arguments indispensables pour votre oral :
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm">
                  {selectedSection.details.bullets.map((bullet, idx) => (
                    <li key={idx} className="bg-amber-50/40 border border-amber-100 p-2.5 rounded-sm flex items-start gap-2 text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] mt-1.5 flex-shrink-0"></div>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bouton de progression */}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => {
                    const currentIndex = HISTORICAL_SECTIONS.findIndex((s) => s.id === selectedSection.id);
                    const nextIndex = (currentIndex + 1) % HISTORICAL_SECTIONS.length;
                    setSelectedSection(HISTORICAL_SECTIONS[nextIndex]);
                  }}
                  className="bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/95 px-4 py-2 text-xs font-mono font-bold uppercase rounded-sm flex items-center gap-1.5 group transition duration-150"
                  id="btn-next-fiche"
                >
                  Fiche suivante <ArrowRight className="w-4.5 h-4.5 transform group-hover:translate-x-1 transition duration-150" />
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ONGLET 2: FIGURES CLÉS */}
        {activeTab === "figures" && (
          <div className="space-y-6" id="view-figures">
            <div className="bg-[#f7f5e9] p-6 border-2 border-[#1A1A1A] rounded-sm">
              <h2 className="text-2xl font-serif italic font-extrabold mb-2 text-[#1A1A1A]">
                Qui a marqué cette destinée tumultueuse ?
              </h2>
              <p className="text-sm text-[#444] max-w-3xl">
                L'impact de la France sur Haïti est incarné par des visages. Voici les personnages indispensables à citer pour montrer votre maîtrise historique au jury DNB. Utilisez les filtres pour les étudier par camp politique ou historique !
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {HISTORICAL_FIGURES.map((figure, idx) => {
                const borderClass =
                  figure.side === "haiti"
                    ? "border-[#9B2C2C] bg-[#9B2C2C]/5"
                    : figure.side === "france"
                    ? "border-[#2C5282] bg-[#2C5282]/5"
                    : "border-gray-400 bg-gray-50";

                const badgeClass =
                  figure.side === "haiti"
                    ? "bg-[#9B2C2C] text-white"
                    : figure.side === "france"
                    ? "bg-[#2C5282] text-white"
                    : "bg-gray-700 text-white";

                const sideLabel =
                  figure.side === "haiti"
                    ? "Camp Haïtien / Révolutionnaire"
                    : figure.side === "france"
                    ? "Camp Français / Métropole"
                    : "Neutre / Juriste Contemporain";

                return (
                  <div
                    key={idx}
                    className={`border-t-4 p-5 rounded-sm flex flex-col justify-between shadow-sm transition transform hover:-translate-y-1 duration-150 bg-white ${borderClass}`}
                    id={`figure-card-${figure.name.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className={`text-[9px] uppercase font-mono tracking-widest px-2 py-0.5 rounded ${badgeClass}`}>
                          {sideLabel}
                        </span>
                        <span className="font-mono text-xs text-gray-500 font-bold">{figure.period}</span>
                      </div>
                      
                      <h3 className="text-lg md:text-xl font-serif italic font-bold text-[#1A1A1A] leading-tight">
                        {figure.name}
                      </h3>
                      
                      <p className="text-xs uppercase font-bold text-amber-900 tracking-wider mt-1 mb-3">
                        {figure.role}
                      </p>
                      
                      <p className="text-sm text-gray-700 font-serif leading-relaxed line-clamp-6 bg-[#FDFCF8] p-3 rounded border border-gray-200">
                        {figure.bio}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-200">
                      <span className="text-[10px] uppercase font-sans font-black tracking-wider text-gray-600 block mb-1">
                        Impact pour votre argumentation :
                      </span>
                      <p className="text-xs italic text-gray-800 font-serif leading-tight">
                        {figure.impact}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500 text-xs md:text-sm rounded text-amber-900 text-center font-serif">
              ⚠️ <strong>Conseil Posture :</strong> Si vous citez Toussaint Louverture, précisez toujours sa mort tragique au <strong>Fort de Joux (France) en 1803</strong>. Cela illustre particulièrement le tort moral infligé par la France de Napoléon.
            </div>
          </div>
        )}

        {/* ONGLET 3: LE QUIZ BREVET */}
        {activeTab === "quiz" && (
          <div className="max-w-3xl mx-auto" id="view-quiz">
            <div className="bg-[#f7f5e9] p-6 border-b-4 border-[#1A1A1A] border-2 border-[#1A1A1A] rounded-sm mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-serif italic font-black text-[#1A1A1A]">
                  Préparez-vous à l'interrogatoire du Jury !
                </h2>
                <p className="text-xs text-gray-600 mt-1">
                  10 questions réelles sur l'histoire d'Haïti et de la France pour valider vos connaissances.
                </p>
              </div>
              <div className="bg-[#1A1A1A] text-white px-4 py-2 font-mono text-center rounded-sm">
                <span className="text-[10px] block uppercase text-gray-400">Score de révision :</span>
                <span className="text-lg font-bold">{quizScore} / {QUIZ_QUESTIONS.length}</span>
              </div>
            </div>

            {!quizFinished ? (
              <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 rounded-sm shadow-sm">
                
                {/* Barre de progression du quiz */}
                <div className="w-full bg-gray-200 h-2 rounded-full mb-6 overflow-hidden">
                  <div
                    className="bg-[#9B2C2C] h-full transition-all duration-300"
                    style={{ width: `${((currentQuizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-xs font-mono text-[#7A7A7A] mb-2 font-bold">
                  <span>QUESTION {currentQuizIndex + 1} SUR {QUIZ_QUESTIONS.length}</span>
                  <span className="text-amber-800">NIVEAU EXAMEN</span>
                </div>

                <h3 className="text-lg md:text-xl font-serif font-bold text-[#1A1A1A] mb-6">
                  {QUIZ_QUESTIONS[currentQuizIndex].question}
                </h3>

                <div className="space-y-3 mb-6">
                  {QUIZ_QUESTIONS[currentQuizIndex].options.map((opt, optionId) => {
                    let btnStyle = "border-gray-200 bg-[#FDFCF8] hover:bg-gray-100 text-[#1A1A1A]";
                    
                    if (quizSubmitted) {
                      if (optionId === QUIZ_QUESTIONS[currentQuizIndex].correctAnswer) {
                        btnStyle = "bg-green-100 border-green-600 text-green-900 font-bold";
                      } else if (selectedAnswer === optionId) {
                        btnStyle = "bg-red-100 border-red-600 text-red-900";
                      } else {
                        btnStyle = "bg-gray-50 border-gray-200 text-gray-400 opacity-60";
                      }
                    } else if (selectedAnswer === optionId) {
                      btnStyle = "bg-[#1A1A1A] text-white border-[#1A1A1A]";
                    }

                    return (
                      <button
                        key={optionId}
                        onClick={() => !quizSubmitted && setSelectedAnswer(optionId)}
                        disabled={quizSubmitted}
                        className={`w-full text-left p-4 rounded-sm border-2 transition duration-150 flex items-center justify-between text-sm md:text-base ${btnStyle}`}
                        id={`quiz-option-${optionId}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-gray-200 text-xs font-mono font-bold flex items-center justify-center text-[#1A1A1A] shrink-0">
                            {String.fromCharCode(65 + optionId)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {quizSubmitted && optionId === QUIZ_QUESTIONS[currentQuizIndex].correctAnswer && (
                          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                        )}
                        {quizSubmitted && selectedAnswer === optionId && optionId !== QUIZ_QUESTIONS[currentQuizIndex].correctAnswer && (
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explication après soumission */}
                {quizSubmitted && (
                  <div className="bg-[#2C5282]/5 border-l-4 border-[#2C5282] p-4 text-xs md:text-sm text-[#2C5282] mb-6 rounded-sm">
                    <span className="font-bold flex items-center gap-1 mb-1 font-sans text-[11px] uppercase tracking-wider">
                      <AlertCircle className="w-4 h-4" /> Explication pour votre Grand Oral :
                    </span>
                    <p className="font-serif leading-relaxed italic">{QUIZ_QUESTIONS[currentQuizIndex].explanation}</p>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  {!quizSubmitted ? (
                    <button
                      onClick={handleAnswerSubmit}
                      disabled={selectedAnswer === null}
                      className={`px-5 py-2.5 text-xs font-mono font-bold uppercase rounded ${
                        selectedAnswer !== null
                          ? "bg-[#1A1A1A] text-white cursor-pointer"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                      id="btn-submit-answer"
                    >
                      Valider ma réponse
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuiz}
                      className="bg-[#9B2C2C] text-white hover:bg-[#9B2C2C]/90 px-5 py-2.5 text-xs font-mono font-bold uppercase rounded"
                      id="btn-next-question"
                    >
                      {currentQuizIndex + 1 === QUIZ_QUESTIONS.length ? "Terminer le quiz" : "Question Suivante"}
                    </button>
                  )}
                </div>

              </div>
            ) : (
              <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-10 rounded shadow-sm text-center">
                <GraduationCap className="w-16 h-16 text-[#9B2C2C] mx-auto mb-4" />
                <h3 className="text-2xl md:text-3xl font-serif italic font-black text-[#1A1A1A] mb-2">
                  Évaluation Terminée !
                </h3>
                <p className="text-sm text-gray-600 max-w-lg mx-auto mb-6">
                  Félicitations pour avoir traversé l'interrogatoire de cours. Voici votre bilan d'apprentissage.
                </p>

                <div className="inline-block bg-[#f7f5e9] border border-gray-300 px-8 py-5 rounded mb-8 min-w-xs">
                  <span className="text-xs uppercase tracking-widest text-[#7A7A7A] block font-semibold">Note d'Oral DNB émulée</span>
                  <span className="text-4xl md:text-5xl font-mono font-bold text-[#1A1A1A] block my-2">
                    {quizScore * 2} <span className="text-lg text-gray-500">/ 20</span>
                  </span>
                  <span className="text-xs text-gray-600 font-medium">
                    {quizScore >= 8 ? "🏆 Succès ! Vous maîtrisez les faits." : quizScore >= 5 ? "⚡ Convenable, mais à réviser !" : "⚠️ Attention, approfondissez les fiches !"}
                  </span>
                </div>

                <div className="mb-8 max-w-lg mx-auto text-left space-y-2 text-xs text-gray-700 bg-gray-50 p-4 border rounded">
                  <span className="font-bold uppercase tracking-wider block mb-2">Détail des réponses :</span>
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const ansHistory = quizAnswersHistory.find((ah) => ah.questionId === q.id);
                    return (
                      <div key={q.id} className="flex justify-between items-center border-b border-gray-200 py-1 last:border-0">
                        <span className="truncate max-w-[80%]">Q{idx + 1} : {q.question}</span>
                        <span>
                          {ansHistory?.correct ? (
                            <span className="text-green-600 font-bold">Juste</span>
                          ) : (
                            <span className="text-red-500 font-semibold">Faux</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-center gap-4">
                  <button
                    onClick={resetQuiz}
                    className="bg-[#1A1A1A] hover:bg-[#1A1A1A]/95 text-white px-5 py-2.5 text-xs font-mono font-bold uppercase rounded"
                    id="btn-retry-quiz"
                  >
                    Recommencer le quiz
                  </button>
                  <button
                    onClick={() => setActiveTab("fiches")}
                    className="border border-[#1A1A1A] hover:bg-gray-100 text-[#1A1A1A] px-5 py-2.5 text-xs font-mono font-bold uppercase rounded"
                  >
                    Retourner aux fiches
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ONGLET 4: TRAME 5 MINS & METHODOLOGIE */}
        {activeTab === "deroulement" && (
          <div className="space-y-6" id="view-deroulement">
            <div className="bg-[#f7f5e9] p-6 border-2 border-[#1A1A1A] rounded-sm">
              <h2 className="text-2xl font-serif italic font-extrabold text-[#1A1A1A] mb-2">
                ⏱️ Comment argumenter en 5 minutes chrono ?
              </h2>
              <p className="text-sm text-[#444] max-w-3xl">
                L'épreuve orale du diplôme national du brevet (DNB) exige une présentation libre de 5 minutes suivies de 10 minutes d'échange avec le jury. Voici votre structure heure par heure (ou plutôt minute par minute) avec les éléments clés à énoncer.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Colonne Gauche : État et trame minutée */}
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs uppercase font-black text-gray-500 block mb-2 tracking-wider">STRUCTURE PROGRESSIVE :</span>
                {REVISION_SLIDES.map((slide, idx) => {
                  const isActive = activeSlideIndex === idx;
                  return (
                    <div
                      key={slide.id}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={`p-5 border-2 rounded transition-all cursor-pointer relative ${
                        isActive
                          ? "bg-white border-[#1A1A1A] shadow-md scale-[1.01]"
                          : "bg-gray-50/70 hover:bg-gray-50 border-gray-300"
                      }`}
                      id={`slide-card-${slide.id}`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="bg-[#9B2C2C] text-white text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase">
                          Étape {slide.id} • {slide.duration} conseillée
                        </span>
                        <span className="text-xs font-mono text-gray-500 font-bold">Objectif : {slide.objective}</span>
                      </div>

                      <h3 className="text-lg font-serif italic font-bold text-[#1A1A1A] mb-3">
                        {slide.title}
                      </h3>

                      {isActive && (
                        <div className="space-y-3 mt-4 border-t border-gray-200 pt-4 animate-fadeIn">
                          <p className="text-xs font-bold uppercase tracking-widest text-[#9B2C2C]">Éléments à dire à voix haute :</p>
                          <ul className="space-y-1.5 pl-3 list-disc text-sm text-gray-800 font-serif">
                            {slide.talkingPoints.map((point, pIdx) => (
                              <li key={pIdx} className="leading-relaxed">
                                {point}
                              </li>
                            ))}
                          </ul>

                          <div className="mt-4 pt-3 border-t border-dashed border-gray-200">
                            <span className="text-[10px] font-mono uppercase text-gray-600 block mb-1">Mots-clés indispensables à placer pour impressionner :</span>
                            <div className="flex flex-wrap gap-1.5">
                              {slide.keyKeywords.map((kw, kwIdx) => (
                                <span key={kwIdx} className="bg-[#2C5282]/5 text-[#2C5282] border border-[#2C5282]/20 rounded px-2 py-0.5 text-[11px] font-mono">
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {!isActive && (
                        <p className="text-xs text-gray-500 italic">Cliquez pour déplier les éléments indispensables de cet argument.</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Colonne Droite : Conseils Généraux et posture d'examen */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-[#1A1A1A] text-[#FDFCF8] p-6 rounded-sm shadow-sm border-2 border-[#1A1A1A]">
                  <div className="flex items-center gap-2 mb-4">
                    <GraduationCap className="text-amber-400 w-6 h-6" />
                    <h3 className="text-xl font-serif italic font-bold">Conseils de Rédaction & Posture d'Exposition</h3>
                  </div>

                  <div className="space-y-4 text-xs md:text-sm">
                    <div className="border-l-2 border-amber-400 pl-3">
                      <h4 className="font-bold text-amber-300">1. Ne lisez jamais vos notes</h4>
                      <p className="text-gray-300 font-serif mt-1 leading-relaxed">
                        Le jury valorise le contact visuel. Ce site sert à ancrer vos connaissances mentales mais entraînez-vous à regarder de face !
                      </p>
                    </div>

                    <div className="border-l-2 border-amber-400 pl-3">
                      <h4 className="font-bold text-amber-300">2. Maîtrisez le temps (5 minutes)</h4>
                      <p className="text-gray-300 font-serif mt-1 leading-relaxed">
                        Si vous faites moins de 4 minutes, vous manquerez de contenu. Si vous dépassez 5 minutes, le jury vous coupera impitoyablement au milieu d'une phrase. Utilisez notre minuteur !
                      </p>
                    </div>

                    <div className="border-l-2 border-amber-400 pl-3">
                      <h4 className="font-bold text-amber-300">3. Structurez l'opposition morale</h4>
                      <p className="text-gray-300 font-serif mt-1 leading-relaxed">
                        Expliquez bien la bascule morale : la France a commis l'esclavage et la rançon financière oppressive de 1825 (torts), mais tente aujourd'hui de réparer symboliquement via l'éducation et la Loi Taubira (justice).
                      </p>
                    </div>

                    <div className="border-l-2 border-amber-400 pl-3">
                      <h4 className="font-bold text-amber-300">4. Le vocabulaire spécifique de 3ème</h4>
                      <p className="text-gray-300 font-serif mt-1 leading-relaxed">
                        Ne dites pas juste "de l'argent à payer". Dites : <strong>"l'indemnité forcée d'indépendance imposée par Charles X"</strong> ou la <strong>"diplomatie des canonnières"</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#2C5282]/5 border-2 border-[#2C5282] p-5 rounded-sm">
                  <h4 className="text-sm font-bold uppercase tracking-wide text-[#2C5282] mb-2">ℹ️ Critères d'Évaluation Officiels :</h4>
                  <ul className="space-y-2 text-xs text-gray-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-green-600 shrink-0 mt-0.5" />
                      <span><strong>Qualité de l'expression orale</strong> (vocabulaire, diction, clarté) : <strong>20 points</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-green-600 shrink-0 mt-0.5" />
                      <span><strong>Rigueur de l'argumentation historique</strong> (dates précises, connaissances) : <strong>20 points</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-green-600 shrink-0 mt-0.5" />
                      <span><strong>Savoir répondre aux questions du jury</strong> (réactivité, maîtrise) : <strong>10 points</strong></span>
                    </li>
                  </ul>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ONGLET 5: SIMULATEUR DE JURY (JURY BLANC / CHAT GEMINI) */}
        {activeTab === "jury" && (
          <div className="max-w-4xl mx-auto space-y-6" id="view-jury">
            
            {/* Boîte de configuration du Jury */}
            <div className="bg-[#f7f5e9] p-5 border-2 border-[#1A1A1A] rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-serif italic font-extrabold text-[#1A1A1A]">
                  Pratiquez face à un Jury Réel (IA Gemini)
                </h2>
                <p className="text-xs text-gray-600 max-w-xl mt-1">
                  Sélectionnez le tempérament de vos examinateurs ci-dessous puis commencez à dicter vos arguments de 14-15 ans pour simuler le face-à-face du diplôme d'État.
                </p>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0 w-full md:w-auto">
                <span className="text-[10px] uppercase font-bold text-gray-500 font-mono">Personnalité des examinateurs :</span>
                <div className="flex rounded-sm bg-gray-200 p-0.5 border border-[#1A1A1A]">
                  <button
                    onClick={() => {
                      setJuryPersonality("realiste");
                      clearChatLogs();
                    }}
                    className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm ${
                      juryPersonality === "realiste" ? "bg-[#1A1A1A] text-white" : "text-gray-700 hover:text-[#1A1A1A]"
                    }`}
                  >
                    Réaliste ⚖️
                  </button>
                  <button
                    onClick={() => {
                      setJuryPersonality("bienveillant");
                      clearChatLogs();
                    }}
                    className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm ${
                      juryPersonality === "bienveillant" ? "bg-[#2C5282] text-white" : "text-gray-700 hover:text-[#1A1A1A]"
                    }`}
                  >
                    Bienveillant 🌸
                  </button>
                  <button
                    onClick={() => {
                      setJuryPersonality("exigeant");
                      clearChatLogs();
                    }}
                    className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm ${
                      juryPersonality === "exigeant" ? "bg-[#9B2C2C] text-white" : "text-gray-700 hover:text-[#1A1A1A]"
                    }`}
                  >
                    Exigeant 👑
                  </button>
                </div>
              </div>
            </div>

            {/* Zone de discussion de l'oral blanc */}
            <div className="bg-white border-3 border-[#1A1A1A] rounded-sm flex flex-col h-[550px] shadow-md relative">
              
              {/* Entête de discussion */}
              <div className="bg-gray-100 border-b-2 border-[#1A1A1A] px-4 py-2.5 flex justify-between items-center text-xs font-mono font-bold">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full inline-block ${
                    juryPersonality === "bienveillant"
                      ? "bg-green-500"
                      : juryPersonality === "exigeant"
                      ? "bg-red-500"
                      : "bg-[#2C5282]"
                  }`}></span>
                  <span>JURY MODE : {juryPersonality.toUpperCase()} (EN DIRECT)</span>
                </div>
                <button
                  onClick={clearChatLogs}
                  className="text-gray-500 hover:text-red-600 font-bold underline cursor-pointer"
                  id="btn-clear-chat"
                >
                  Réinitialiser l'entretien
                </button>
              </div>

              {/* Messages log */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FDFCF8]/90">
                {chatHistory.map((msg, index) => {
                  const isJury = msg.role === "jury";
                  return (
                    <div
                      key={index}
                      className={`flex ${isJury ? "justify-start" : "justify-end"} animate-fadeIn`}
                    >
                      <div
                        className={`max-w-[85%] p-4 rounded-sm border ${
                          isJury
                            ? "bg-white border-gray-300 text-gray-900 border-l-4 border-l-[#1A1A1A]"
                            : "bg-[#2C5282]/15 text-gray-900 border-[#2C5282]/30 border-r-4 border-r-[#2C5282]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] font-mono tracking-wider font-extrabold text-gray-500">
                          {isJury ? (
                            <span className="text-[#9B2C2C] flex items-center gap-1">
                              💬 EXAMINATEUR ({juryPersonality})
                            </span>
                          ) : (
                            <span className="text-[#2C5282]">🎓 VOUS (ÉLÈVE DE 3ÈME)</span>
                          )}
                        </div>

                        <p className="text-sm font-serif leading-relaxed text-justify whitespace-pre-line">
                          {msg.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {isJuryLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border text-xs max-w-[85%] p-4 rounded-sm border-gray-300 border-l-4 border-l-[#9B2C2C] flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#9B2C2C] animate-ping"></div>
                      <span className="font-mono text-gray-500 font-bold">L'examinateur note vos arguments et formule sa réponse...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef}></div>
              </div>

              {/* Raccourcis de questions (Prompts guidés) */}
              <div className="bg-[#f7f5e9] p-3 border-t-2 border-[#1A1A1A]">
                <p className="text-[10px] font-mono uppercase text-gray-500 font-black mb-1.5">
                  💡 Raccourcis pour simuler directement des répliques :
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleQuickPrompt("Bonjour ! Je souhaite commencer la présentation de mon oral sur Haïti et son histoire.")}
                    className="bg-white hover:bg-gray-150 border border-gray-300 text-gray-800 text-[11px] px-2.5 py-1 rounded transition font-serif cursor-pointer"
                    disabled={isJuryLoading}
                  >
                    🚀 Commencer l'exposé
                  </button>
                  <button
                    onClick={() => handleQuickPrompt("Pourquoi dit-on que la dette de Charles X de 1825 a ruiné durablement et dramatiquement l'économie d'Haïti ?")}
                    className="bg-white hover:bg-gray-150 border border-gray-300 text-gray-800 text-[11px] px-2.5 py-1 rounded transition font-serif cursor-pointer"
                    disabled={isJuryLoading}
                  >
                    💸 Questionner sur la dette de 1825
                  </button>
                  <button
                    onClick={() => handleQuickPrompt("Quels arguments puis-je avancer pour montrer que la France a aussi apporté des influences institutionnelles neutres ou positives ?")}
                    className="bg-white hover:bg-gray-150 border border-gray-300 text-gray-800 text-[11px] px-2.5 py-1 rounded transition font-serif cursor-pointer"
                    disabled={isJuryLoading}
                  >
                    ⚖️ Demander les apports positifs (Lois, Langue)
                  </button>
                  <button
                    onClick={() => handleQuickPrompt("Pouvez-vous me poser une question test sur les figures clés comme Toussaint Louverture pour m'entraîner ?")}
                    className="bg-white hover:bg-gray-150 border border-gray-300 text-gray-800 text-[11px] px-2.5 py-1 rounded transition font-serif cursor-pointer"
                    disabled={isJuryLoading}
                  >
                    🙋 Posez-moi une question sur les personnages !
                  </button>
                </div>
              </div>

              {/* Formulaire d'envoi de message */}
              <form onSubmit={handleSendToJury} className="border-t-2 border-[#1A1A1A] p-2 flex gap-2 bg-gray-100">
                <input
                  type="text"
                  value={studentMessage}
                  onChange={(e) => setStudentMessage(e.target.value)}
                  placeholder="Épelez votre argumentaire ou posez une question au jury... (ex: 'Que pensez-vous du Code Noir ?')"
                  className="flex-1 bg-[#FDFCF8] border border-gray-400 px-3 py-2 text-sm rounded focus:outline-none focus:ring-1 focus:ring-[#9B2C2C]"
                  disabled={isJuryLoading}
                  id="input-student-msg"
                />
                <button
                  type="submit"
                  disabled={isJuryLoading || !studentMessage.trim()}
                  className={`px-5 py-2 text-xs font-mono font-bold uppercase rounded ${
                    isJuryLoading || !studentMessage.trim()
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#9B2C2C] text-white hover:bg-[#9B2C2C]/90 cursor-pointer"
                  }`}
                  id="btn-send-to-jury"
                >
                  Présenter
                </button>
              </form>

            </div>

            <div className="bg-[#2C5282]/5 border border-[#2C5282]/40 rounded p-4 text-xs font-serif text-gray-700 leading-relaxed flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-[#2C5282] shrink-0 mt-0.5" />
              <div>
                <strong>Comment utiliser ce simulateur ?</strong> Dictez l'introduction de votre exposé ou essayez de répondre à voix haute puis transcrivez votre intervention dans l'encadré. L'intelligence artificielle Gemini réagira comme un véritable jury de profs en vous glissant des conseils de posture <strong>(&#62; Conseil du Jury)</strong> pour obtenir le maximum de points lors du vrai brevet !
              </div>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER : DESIGN DE CONCLUSION ENTIÈREMENT POLI "ARTISTIC FLAIR" */}
      <footer className="mt-auto border-t-4 border-[#1A1A1A] bg-[#fcfbe8] px-4 md:px-8 py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-widest font-black text-[#7A7A7A] mb-1">
            Synthèse d'Exposé Brevet d'Histoire
          </p>
          <p className="text-sm font-serif italic text-gray-800 leading-snug">
            "Si la domination coloniale puis la terrible dette d'indépendance de 1825 constituent les blessures insurmontables du développement économique d'Haïti de la part de la France, les mémoires commencent enfin aujourd'hui à converger grâce aux réparations morales fortes instaurées par les institutions démocratiques républicaines."
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
          <div className="bg-[#1A1A1A] text-white px-3.5 py-1 text-[11px] font-mono tracking-widest uppercase font-bold rounded-sm">
            Plan Révisions DNB
          </div>
          <div className="space-y-1">
            <div className="w-32 h-1 bg-[#9B2C2C]" title="Wrongs / Torts de la France"></div>
            <div className="w-32 h-1 bg-[#2C5282]" title="Justice morale / Support"></div>
          </div>
          <span className="text-[10px] font-mono text-gray-500 mt-1">Conçu avec rigueur et clarté pour l'élite scolaire • 2026</span>
        </div>
      </footer>

    </div>
  );
}
