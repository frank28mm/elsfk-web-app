function GameBoard({ board, currentPiece }) {
  try {
    if (!board || !Array.isArray(board) || board.length === 0) {
      return <div className="game-board" style={{ width: '300px', height: '600px' }}>Loading...</div>;
    }
    
    const displayBoard = board.map(row => [...row]);
    
    // 在显示板上绘制当前方块
    if (currentPiece) {
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x] && 
              currentPiece.y + y >= 0 && 
              currentPiece.y + y < board.length &&
              currentPiece.x + x >= 0 && 
              currentPiece.x + x < board[0].length) {
            displayBoard[currentPiece.y + y][currentPiece.x + x] = currentPiece.color;
          }
        }
      }
    }

    const getCellStyle = (cell) => {
      if (cell === 0) {
        return {
          backgroundColor: '#1e293b',
          borderColor: '#334155'
        };
      }
      return {
        backgroundColor: cell,
        borderColor: '#64748b',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)'
      };
    };

    return (
      <div 
        className="game-board grid grid-cols-10 gap-0 p-2"
        style={{ 
          gridTemplateRows: 'repeat(20, 1fr)',
          width: '300px',
          height: '600px'
        }}
        data-name="game-board" 
        data-file="components/GameBoard.js"
      >
        {displayBoard.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${y}-${x}`}
              className="tetris-cell"
              style={getCellStyle(cell)}
            />
          ))
        )}
      </div>
    );
  } catch (error) {
    console.error('GameBoard component error:', error);
    return null;
  }
}