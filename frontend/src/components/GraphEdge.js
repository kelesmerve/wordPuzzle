import React from 'react';

const GraphEdge = ({ edge, startPos, endPos, onHover }) => {
  // Puan kutusunun konumu için orta noktayı hesapla
  const midX = (startPos.x + endPos.x) / 2;
  const midY = (startPos.y + endPos.y) / 2;

  const handleMouseEnter = (e) => onHover(edge, e);
  const handleMouseLeave = (e) => onHover(null, e);

  return (
    <g>
      {/* Ana bağlantı çizgisi */}
      <line 
        x1={startPos.x} y1={startPos.y} 
        x2={endPos.x} y2={endPos.y} 
        className="edge-line"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />
      
      {/* Çizgi üzerindeki puan rozeti (SVG grubu) */}
      <g 
        className="score-badge-container"
        transform={`translate(${midX}, ${midY})`} // Merkeze taşı
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Rozet Arka Planı (Dikdörtgen) */}
        <rect 
          x="-15" y="-12" 
          width="30" height="24" 
          className="score-badge-rect"
        />
        {/* Puan Metni */}
        <text className="score-badge-text">
          {edge.weight}
        </text>
      </g>
    </g>
  );
};

export default GraphEdge;