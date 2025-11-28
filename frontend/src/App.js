import React, { useState, useEffect } from 'react';
import GameBoard from './components/GameBoard';
import './App.css';

function App() {
  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Oyun ID'sini saklamak için yeni state
  const [currentGameId, setCurrentGameId] = useState(null);

  const fetchNewGame = () => {
    setLoading(true);
    setGameData(null); // Eski veriyi temizle
    setError(null);
    
    fetch('http://localhost:5000/api/new-game')
      .then(response => {
        if (!response.ok) throw new Error('Sunucu hatası');
        return response.json();
      })
      .then(data => {
        setGameData(data);
        setCurrentGameId(data.gameId); // ID'yi kaydet
        setLoading(false);
      })
      .catch(err => {
        console.error("API Hatası:", err);
        setError("Oyun verisi yüklenemedi. Backend'i kontrol edin.");
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchNewGame();
  }, []);

  return (
    <div className="App">
      <h1>Graf Teorisi Kelime Yapbozu</h1>
      <button className="new-game-btn" onClick={fetchNewGame} disabled={loading}>
        {loading ? "Yükleniyor..." : "Yeni Oyun Başlat"}
      </button>

      {error && <div className="error">{error}</div>}
      
      {!loading && !error && gameData && (
        // gameId'yi GameBoard'a aktar
        <GameBoard 
            nodes={gameData.nodes} 
            edges={gameData.edges} 
            gameId={currentGameId}
        />
      )}
    </div>
  );
}

export default App;