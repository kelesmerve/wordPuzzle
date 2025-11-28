import React, { useState, useRef } from 'react';
import GraphNode from './GraphNode';
import GraphEdge from './GraphEdge';
import Tooltip from './Tooltip';

// gameId prop'unu karşıla
const GameBoard = ({ nodes, edges, gameId }) => {
  const [hoveredEdgeInfo, setHoveredEdgeInfo] = useState(null);
  const boardRef = useRef(null);

  const radius = 250;
  const center = 300;
  
  const nodePositions = {};
  nodes.forEach((node, index) => {
    const angle = (index * (360 / nodes.length) - 90) * (Math.PI / 180);
    nodePositions[node.id] = {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle)
    };
  });

  const handleEdgeHover = (edgeData, event) => {
    if (!edgeData) {
      setHoveredEdgeInfo(null);
      return;
    }
    
    const boardRect = boardRef.current.getBoundingClientRect();
    setHoveredEdgeInfo({
      data: edgeData,
      x: event.clientX - boardRect.left,
      y: event.clientY - boardRect.top
    });
  };

  return (
    <div className="game-board-container" ref={boardRef}>
      <svg className="edges-svg">
        {edges.map((edge) => {
          // --- SORUN 1 ÇÖZÜMÜ: Benzersiz Key ---
          const edgeKey = `${edge.source}-${edge.target}`;
          return (
            <GraphEdge 
              key={edgeKey} // Index yerine bunu kullanıyoruz
              edge={edge}
              startPos={nodePositions[edge.source]}
              endPos={nodePositions[edge.target]}
              onHover={handleEdgeHover}
            />
          );
        })}
      </svg>

      {nodes.map((node) => (
        <GraphNode 
          key={node.id}
          id={node.id}
          pos={nodePositions[node.id]}
          initialWord={node.initialWord}
          gameId={gameId} // gameId'yi düğüme aktar
        />
      ))}

      {hoveredEdgeInfo && (
        <Tooltip 
          info={hoveredEdgeInfo.data} 
          x={hoveredEdgeInfo.x} 
          y={hoveredEdgeInfo.y} 
        />
      )}
    </div>
  );
};

export default GameBoard;