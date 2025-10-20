import { useEffect, useMemo, useState } from "react";
import QuestionModal from "./modals/QuestionModal";
import ResultModal from "./modals/ResultModal";
import WinnerModal from "./modals/WinnerModal";
import { QUESTIONS } from "../data/gameData";
import bgImage from "/src/assets/backgrond.jpg";

// Ular & tangga (50 kotak versi Anda)
const SNAKES_AND_LADDERS = {
  9: 29,   // Tangga
  18: 24,  // Tangga
  21: 39,  // Tangga
  30: 44,  // Tangga
  20: 2,   // Ular
  26: 16,  // Ular
  36: 14,  // Ular
  48: 28,  // Ular
};

// Komponen Dadu dengan titik yang jelas
function DiceDisplay({ value, isRolling }) {
  const getDots = (num) => {
    const positions = {
      1: [[50, 50]],
      2: [[25, 25], [75, 75]],
      3: [[25, 25], [50, 50], [75, 75]],
      4: [[25, 25], [75, 25], [25, 75], [75, 75]],
      5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
      6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
    };
    return positions[num] || [];
  };

  return (
    <div className="flex flex-col items-center gap-4 mb-6">
      <div
        className={`relative bg-white rounded-3xl shadow-2xl border-4 border-gray-800 ${
          isRolling ? "animate-spin" : ""
        }`}
        style={{ width: "140px", height: "140px" }}
      >
        {value &&
          getDots(value).map((pos, idx) => (
            <div
              key={idx}
              className="absolute bg-red-600 rounded-full shadow-lg"
              style={{
                width: "24px",
                height: "24px",
                left: `${pos[0]}%`,
                top: `${pos[1]}%`,
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
      </div>
      {value && !isRolling && (
        <div className="text-3xl font-bold text-white bg-blue-600 px-6 py-2 rounded-full shadow-lg">
          Dadu: {value}
        </div>
      )}
    </div>
  );
}

export default function GameBoard({ playersInit, onHome, onRestartSetup }) {
  const [players, setPlayers] = useState(playersInit);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dice, setDice] = useState(null);
  const [winner, setWinner] = useState(null);
  const [diceAnimating, setDiceAnimating] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  // Quiz - dengan tracking pertanyaan yang sudah muncul
  const [ask, setAsk] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [usedQuestions, setUsedQuestions] = useState([]);

  // Hasil jawaban
  const [result, setResult] = useState({
    open: false,
    icon: "",
    title: "",
    explanation: "",
  });

  const playerIcons = [
    { icon: "👨", color: "#FF6B6B", name: "Pemain 1" },
    { icon: "👩", color: "#4ECDC4", name: "Pemain 2" },
    { icon: "👦", color: "#45B7D1", name: "Pemain 3" },
    { icon: "👧", color: "#96CEB4", name: "Pemain 4" },
  ];

  // Generate papan 50 kotak (5 baris x 10 kolom)
  const boardCells = useMemo(() => {
    const cells = [];
    for (let row = 0; row < 5; row++) {
      let rowCells = [];
      for (let col = 0; col < 10; col++) {
        let num = row * 10 + col + 1;
        rowCells.push(num);
      }
      if (row % 2 === 1) rowCells.reverse();
      cells.unshift(...rowCells);
    }
    return cells;
  }, []);

  useEffect(() => {
    if (playersInit?.length) setPlayers(playersInit);
  }, [playersInit]);

  // Effect untuk mengunci scroll ketika modal terbuka
  useEffect(() => {
    if (ask || result.open || winner) {
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    }

    return () => {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    };
  }, [ask, result.open, winner]);

  // Fungsi untuk mendapatkan pertanyaan random yang belum pernah muncul
  const getRandomQuestion = () => {
    let availableQuestions = QUESTIONS.filter(
      (_, idx) => !usedQuestions.includes(idx)
    );

    // Reset jika semua pertanyaan sudah dipakai
    if (availableQuestions.length === 0) {
      setUsedQuestions([]);
      availableQuestions = QUESTIONS;
    }

    const randomIdx = Math.floor(Math.random() * availableQuestions.length);
    const selectedQuestion = availableQuestions[randomIdx];
    const originalIdx = QUESTIONS.indexOf(selectedQuestion);
    
    setUsedQuestions([...usedQuestions, originalIdx]);
    return selectedQuestion;
  };

  // Lempar dadu
  const handleRoll = () => {
    if (winner || isMoving || ask) return;

    setDiceAnimating(true);

    let rollCount = 0;
    const rollInterval = setInterval(() => {
      const randomNum = Math.floor(Math.random() * 6) + 1;
      setDice(randomNum);
      rollCount++;

      if (rollCount >= 15) {
        clearInterval(rollInterval);
        const finalResult = Math.floor(Math.random() * 6) + 1;
        setDice(finalResult);
        setDiceAnimating(false);

        setTimeout(() => {
          movePlayerWithAnimation(finalResult);
        }, 500);
      }
    }, 100);
  };

  // Animasi pergerakan pemain
  const movePlayerWithAnimation = (steps) => {
    setIsMoving(true);
    const p = [...players];
    const me = { ...p[currentIdx] };
    const targetPosition = Math.min(50, me.position + steps);

    let currentPos = me.position;
    const moveInterval = setInterval(() => {
      if (currentPos < targetPosition) {
        currentPos++;
        me.position = currentPos;
        p[currentIdx] = me;
        setPlayers([...p]);
      } else {
        clearInterval(moveInterval);

        if (SNAKES_AND_LADDERS[me.position]) {
          setTimeout(() => {
            me.position = SNAKES_AND_LADDERS[me.position];
            p[currentIdx] = me;
            setPlayers([...p]);

            setTimeout(() => {
              setIsMoving(false);
              checkWinnerOrShowQuiz(me);
            }, 800);
          }, 500);
        } else {
          setIsMoving(false);
          checkWinnerOrShowQuiz(me);
        }
      }
    }, 300);
  };

  // Cek apakah sudah menang atau tampilkan kuis
  const checkWinnerOrShowQuiz = (player) => {
    if (player.position >= 50) {
      setWinner(player.name);
    } else {
      const q = getRandomQuestion(); // Gunakan fungsi random yang baru
      setCurrentQuestion(q);
      setAsk(true);
    }
  };

  // Saat pemain jawab kuis - DENGAN SISTEM REWARD/PUNISHMENT
  const handleAnswer = (selected) => {
    setAsk(false);
    const q = currentQuestion;
    const correct = selected === q.correct;

    const p = [...players];
    const me = { ...p[currentIdx] };

    if (correct) {
      // BENAR: Maju 1 langkah
      me.position = Math.min(50, me.position + 1);
      p[currentIdx] = me;
      setPlayers(p);

      setResult({
        open: true,
        icon: "✅",
        title: "Jawaban Benar! 🎉",
        explanation: `${q.explanation}\n\n🎁 Bonus: Maju 1 langkah!`,
      });

      // Cek apakah menang setelah bonus
      if (me.position >= 50) {
        setTimeout(() => {
          setResult({ open: false, icon: "", title: "", explanation: "" });
          setWinner(me.name);
        }, 2000);
        return;
      }
    } else {
      // SALAH: Mundur 2 langkah
      me.position = Math.max(0, me.position - 2);
      p[currentIdx] = me;
      setPlayers(p);

      setResult({
        open: true,
        icon: "❌",
        title: "Jawaban Salah! 😔",
        explanation: `Jawaban yang benar adalah: ${q.options[q.correct]}.\n\n${q.explanation}\n\n⚠️ Hukuman: Mundur 2 langkah!`,
      });
    }

    setTimeout(() => {
      setCurrentIdx((currentIdx + 1) % players.length);
    }, 0);
  };

  const closeResult = () => setResult((prev) => ({ ...prev, open: false }));

  return (
    <div
      className="min-h-screen p-4 bg-cover bg-center relative"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundAttachment: "fixed",
      }}
    >
      {/* Header */}
      <div className="relative mb-6">
        <button
          onClick={onHome}
          className="absolute top-0 left-0 z-40 bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-full shadow-lg flex items-center gap-2 transition-all duration-300 hover:scale-105"
        >
          ⬅️ Kembali
        </button>
        <div className="text-center pt-4">
          <h1 style={{
            color: "#FFEB3B", 
            textAlign: "center",
            fontSize: "4rem",
            fontWeight: "900",
            marginBottom: "16px",
            textShadow: "1px 1px 3px #fff",
            WebkitTextStrokeWidth: "2px", 
            WebkitTextStrokeColor: "#000000" 
          }}>
            ULAR TANGGA EDUKASI
          </h1>
        </div>
      </div>

      {/* Game Container */}
      <div className="max-w-6xl mx-auto">
        {/* Info pemain */}
        <div className="flex justify-between items-center mb-8 px-4">
          {players.map((pl, idx) => (
            <div
              key={idx}
              className={`bg-white/95 backdrop-blur-sm rounded-2xl p-5 shadow-xl border-4 transition-all duration-300 ${
                currentIdx === idx
                  ? "border-yellow-400 scale-105 animate-pulse"
                  : "border-gray-400"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{playerIcons[idx]?.icon}</div>
                <div>
                  <h3 className="font-bold text-lg text-gray-800">
                    {pl.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Posisi:{" "}
                    <span className="font-bold text-lg">{pl.position}</span>
                  </p>
                  {currentIdx === idx && !isMoving && (
                    <p className="text-yellow-600 font-bold">🎯 Giliran Anda!</p>
                  )}
                  {currentIdx === idx && isMoving && (
                    <p className="text-blue-600 font-bold">🏃 Bergerak...</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dadu Display */}
        <div className="flex justify-center mb-4">
          <DiceDisplay value={dice} isRolling={diceAnimating} />
        </div>

        {/* Papan ular tangga - DENGAN GAMBAR ULAR DAN TANGGA LEBIH BESAR */}
        <div className="mb-8 flex justify-center">
          <div className="bg-white/15 backdrop-blur-md rounded-3xl shadow-2xl p-6 border-4 border-green-400 max-w-4xl">
            <div className="grid grid-cols-10 gap-2 p-4 rounded-2xl shadow-inner bg-gradient-to-br from-green-200 via-blue-100 to-green-300">
              {boardCells.map((num) => {
                const isSnake = SNAKES_AND_LADDERS[num] && num > SNAKES_AND_LADDERS[num];
                const isLadder = SNAKES_AND_LADDERS[num] && num < SNAKES_AND_LADDERS[num];
                
                return (
                  <div
                    key={num}
                    className="relative flex items-center justify-center text-lg font-bold aspect-square rounded-lg shadow-lg transform transition-all hover:scale-105"
                    style={{
                      width: "60px",
                      height: "60px",
                      background:
                        num % 2 === 0
                          ? "linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)"
                          : "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)",
                      border: "3px solid #8B4513",
                    }}
                  >
                    {/* Nomor kotak */}
                    <div className="absolute top-1 left-1 text-xs font-bold rounded w-5 h-5 flex items-center justify-center bg-white/90 text-gray-800 border border-gray-400 z-10">
                      {num}
                    </div>

                    {/* Trophy untuk finish */}
                    {num === 50 && <div className="text-3xl animate-bounce z-10">🏆</div>}

                    {/* Ular dan Tangga - DIPERBESAR */}
                    {isSnake && (
                      <div className="absolute inset-0 flex items-center justify-center z-20">
                        <div className="text-5xl drop-shadow-lg">🐍</div>
                      </div>
                    )}
                    {isLadder && (
                      <div className="absolute inset-0 flex items-center justify-center z-20">
                        <div className="text-5xl drop-shadow-lg">🪜</div>
                      </div>
                    )}

                    {/* Pion pemain */}
                    <div className="absolute bottom-1 right-1 flex gap-1 z-30">
                      {players.map((pl, idx) =>
                        pl.position === num ? (
                          <div
                            key={idx}
                            className={`w-7 h-7 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-base ${
                              currentIdx === idx && isMoving
                                ? "animate-bounce scale-125"
                                : ""
                            }`}
                            style={{ backgroundColor: pl.color }}
                          >
                            {playerIcons[idx]?.icon}
                          </div>
                        ) : null
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tombol Lempar Dadu */}
        <div className="flex justify-center">
          <button
            onClick={handleRoll}
            disabled={isMoving || ask || diceAnimating || winner}
            className="rounded-full shadow-2xl transition-all duration-300 hover:scale-110 text-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold px-10 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {diceAnimating
              ? "🎲 Mengocok Dadu..."
              : isMoving
              ? "🏃 Bergerak..."
              : ask
              ? "❓ Jawab Kuis..."
              : "🎲 Lempar Dadu"}
          </button>
        </div>

        {winner && (
          <div className="mt-3 text-center text-2xl font-bold text-green-600 bg-white/90 rounded-full py-3 px-6 inline-block">
            🎉 Permainan Selesai! 🎉
          </div>
        )}
      </div>

      {/* === MODALS === */}
      
      {/* Modal Kuis */}
      {ask && (
        <QuestionModal
          open={ask}
          question={currentQuestion}
          onAnswer={handleAnswer}
        />
      )}

      {/* Modal Hasil */}
      {result.open && (
        <ResultModal
          open={result.open}
          correct={result.icon === "✅"}
          explanation={result.explanation}
          image="/src/assets/stop-drugs.png"
          onClose={closeResult}
        />
      )}

      {/* Modal Pemenang */}
      {winner && (
        <WinnerModal
          open={!!winner}
          name={winner}
          onHome={onHome}
          onRestart={onRestartSetup}
        />
      )}
    </div>
  );
}