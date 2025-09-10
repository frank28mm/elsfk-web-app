const TetrisEngine = {
  BOARD_WIDTH: 10,
  BOARD_HEIGHT: 20,
  
  PIECES: {
    I: {
      shape: [[1, 1, 1, 1]],
      color: '#00f5ff'
    },
    O: {
      shape: [
        [1, 1],
        [1, 1]
      ],
      color: '#ffff00'
    },
    T: {
      shape: [
        [0, 1, 0],
        [1, 1, 1]
      ],
      color: '#800080'
    },
    S: {
      shape: [
        [0, 1, 1],
        [1, 1, 0]
      ],
      color: '#00ff00'
    },
    Z: {
      shape: [
        [1, 1, 0],
        [0, 1, 1]
      ],
      color: '#ff0000'
    },
    J: {
      shape: [
        [1, 0, 0],
        [1, 1, 1]
      ],
      color: '#0000ff'
    },
    L: {
      shape: [
        [0, 0, 1],
        [1, 1, 1]
      ],
      color: '#ffa500'
    }
  },

  createBoard() {
    return Array(this.BOARD_HEIGHT).fill().map(() => 
      Array(this.BOARD_WIDTH).fill(0)
    );
  },

  getRandomPiece() {
    const pieces = Object.keys(this.PIECES);
    const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
    return {
      type: randomPiece,
      shape: this.PIECES[randomPiece].shape,
      color: this.PIECES[randomPiece].color,
      x: Math.floor(this.BOARD_WIDTH / 2) - Math.floor(this.PIECES[randomPiece].shape[0].length / 2),
      y: 0
    };
  },

  canPlacePiece(board, piece) {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = piece.x + x;
          const newY = piece.y + y;
          
          if (newX < 0 || newX >= this.BOARD_WIDTH || 
              newY >= this.BOARD_HEIGHT || 
              (newY >= 0 && board[newY][newX])) {
            return false;
          }
        }
      }
    }
    return true;
  },

  movePiece(piece, deltaX, deltaY) {
    return {
      ...piece,
      x: piece.x + deltaX,
      y: piece.y + deltaY
    };
  },

  rotatePiece(piece) {
    const rotated = piece.shape[0].map((_, index) =>
      piece.shape.map(row => row[index]).reverse()
    );
    
    return {
      ...piece,
      shape: rotated
    };
  },

  placePiece(board, piece) {
    const newBoard = board.map(row => [...row]);
    
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x] && piece.y + y >= 0 && piece.y + y < this.BOARD_HEIGHT) {
          newBoard[piece.y + y][piece.x + x] = piece.color;
        }
      }
    }
    
    return newBoard;
  },

  clearLines(board) {
    let linesCleared = 0;
    const newBoard = [];
    
    // 检查每一行是否完整
    for (let y = 0; y < board.length; y++) {
      const row = board[y];
      const isFullLine = row.every(cell => cell !== 0);
      
      if (isFullLine) {
        linesCleared++;
      } else {
        newBoard.push([...row]);
      }
    }
    
    // 在顶部添加空行
    while (newBoard.length < this.BOARD_HEIGHT) {
      newBoard.unshift(Array(this.BOARD_WIDTH).fill(0));
    }
    
    return { board: newBoard, linesCleared };
  }
};