import React from 'react';

const Tooltip = ({ info, x, y }) => {
  const { source, target, weight, details } = info;

  const style = {
    left: `${x}px`,
    top: `${y}px`,
  };

  return (
    <div className="tooltip-container" style={style}>
      {/* Başlık: Hangi düğümler arası */}
      <div style={{fontWeight: 'bold', marginBottom: '5px'}}>
        {source.toUpperCase()} ↔ {target.toUpperCase()}
      </div>
      
      {/* Tam Eşleşme Detayları (Yeşil) */}
      {details.exact.length > 0 && (
        <div className="tooltip-section">
          <span className="tooltip-title">Aynı Yer (x3):</span>
          {details.exact.map((item, idx) => (
            <span key={idx} className="letter-badge badge-exact">
              {item.letter}
            </span>
          ))}
        </div>
      )}

      {/* Kısmi Eşleşme Detayları (Sarı) */}
      {details.partial.length > 0 && (
        <div className="tooltip-section">
          <span className="tooltip-title">Farklı Yer (x1):</span>
          {details.partial.map((letter, idx) => (
            <span key={idx} className="letter-badge badge-partial">
              {letter}
            </span>
          ))}
        </div>
      )}
      
      {/* Toplam Puan Özeti */}
      <div style={{marginTop: '8px', borderTop: '1px solid #eee', paddingTop: '4px'}}>
        Toplam Puan: <strong>{weight}</strong>
      </div>
    </div>
  );
};

export default Tooltip;