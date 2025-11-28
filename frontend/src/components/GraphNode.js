import React, { useState, useEffect } from 'react';

const GraphNode = ({ id, pos, initialWord, gameId }) => {
  const [guess, setGuess] = useState(initialWord || "");
  // Doğrulama durumu: null (nötr), 'correct' (doğru), 'incorrect' (yanlış)
  const [status, setStatus] = useState(null);
  
  const isFixed = !!initialWord;

  // Yeni oyun başladığında state'leri sıfırla
  useEffect(() => {
    setGuess(initialWord || "");
    setStatus(null);
  }, [initialWord, gameId]);

  const checkGuessOnBackend = async (wordToCheck) => {
    if (!gameId || isFixed) return;

    try {
      const response = await fetch('http://localhost:5000/api/check-guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: gameId,
          nodeId: id,
          guess: wordToCheck
        })
      });
      
      const data = await response.json();
      if (data.isCorrect) {
        setStatus('correct');
      } else {
        setStatus('incorrect');
      }
    } catch (error) {
      console.error("Doğrulama hatası:", error);
    }
  };

  const handleChange = (e) => {
    const val = e.target.value.replace(/[^A-Za-zğüşıöçĞÜŞİÖÇ]/gi, '').slice(0, 5);
    setGuess(val);

    // 5 harf tamamlandıysa kontrole gönder
    if (val.length === 5) {
        checkGuessOnBackend(val);
    } else {
        // 5 harften azsa durumu nötr yap (kullanıcı siliyor olabilir)
        setStatus(null);
    }
  };

  // CSS sınıflarını duruma göre belirle
  let statusClass = "";
  if (isFixed) statusClass = "fixed-node";
  else if (status === "correct") statusClass = "correct-node";
  else if (status === "incorrect") statusClass = "incorrect-node";

  const nodeStyle = {
    left: `${pos.x}px`,
    top: `${pos.y}px`,
  };

  return (
    <div className={`graph-node ${statusClass}`} style={nodeStyle}>
        <span className="node-id-label">{id}</span>
      <input 
        type="text" 
        className="node-input"
        value={guess}
        onChange={handleChange}
        placeholder="?????"
        disabled={isFixed}
        maxLength={5}
      />
    </div>
  );
};

export default GraphNode;