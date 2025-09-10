class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">游戏出错了</h1>
            <p className="text-gray-600 mb-4">抱歉，游戏遇到了意外错误</p>
            <button
              onClick={() => window.location.reload()}
              className="control-btn px-4 py-2"
            >
              重新加载
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  try {
    const [gameState, setGameState] = React.useState('ready'); // ready, playing, paused, over
    const [board, setBoard] = React.useState(() => TetrisEngine.createBoard());
    const [currentPiece, setCurrentPiece] = React.useState(null);
    const [nextPiece, setNextPiece] = React.useState(null);
    const [score, setScore] = React.useState(0);
    const [level, setLevel] = React.useState(1);
    const [lines, setLines] = React.useState(0);
    const [isMobile, setIsMobile] = React.useState(false);
    const [dropSpeed, setDropSpeed] = React.useState(500); // 方块下落速度(ms)
    const [showSettings, setShowSettings] = React.useState(false);
    const gameLoopRef = React.useRef(null);
    
    // 检测设备类型
    React.useEffect(() => {
      const checkDevice = () => {
        const userAgent = navigator.userAgent.toLowerCase();
        const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const isSmallScreen = window.innerWidth <= 1024;
        
        setIsMobile(isMobileDevice || (isTouchDevice && isSmallScreen));
      };
      
      checkDevice();
      window.addEventListener('resize', checkDevice);
      return () => window.removeEventListener('resize', checkDevice);
    }, []);

    React.useEffect(() => {
      initializeGame();
      return () => {
        if (gameLoopRef.current) {
          clearInterval(gameLoopRef.current);
        }
      };
    }, []);

    // 键盘控制
    React.useEffect(() => {
      const handleKeyPress = (e) => {
        if (gameState !== 'playing' || !currentPiece) return;
        
        if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          
          if (e.key === ' ') {
            // 空格键 - 硬降落
            hardDrop();
            return;
          }
          
          let newPiece = currentPiece;
          switch (e.key) {
            case 'ArrowLeft':
              newPiece = TetrisEngine.movePiece(currentPiece, -1, 0);
              break;
            case 'ArrowRight':
              newPiece = TetrisEngine.movePiece(currentPiece, 1, 0);
              break;
            case 'ArrowDown':
              newPiece = TetrisEngine.movePiece(currentPiece, 0, 1);
              break;
            case 'ArrowUp':
              newPiece = TetrisEngine.rotatePiece(currentPiece);
              break;
          }
          
          if (TetrisEngine.canPlacePiece(board, newPiece)) {
            setCurrentPiece(newPiece);
          }
        }
      };

      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }, [gameState, currentPiece, board]);

    const initializeGame = () => {
      const newBoard = TetrisEngine.createBoard();
      const firstPiece = TetrisEngine.getRandomPiece();
      const secondPiece = TetrisEngine.getRandomPiece();
      
      setBoard(newBoard);
      setCurrentPiece(firstPiece);
      setNextPiece(secondPiece);
      setScore(0);
      setLevel(1);
      setLines(0);
    };

    const hardDrop = () => {
      if (!currentPiece) return;
      
      let dropPiece = currentPiece;
      let dropDistance = 0;
      
      // 找到最底部可放置位置
      while (TetrisEngine.canPlacePiece(board, TetrisEngine.movePiece(dropPiece, 0, 1))) {
        dropPiece = TetrisEngine.movePiece(dropPiece, 0, 1);
        dropDistance++;
      }
      
      // 立即放置方块
      if (dropDistance > 0) {
        const boardWithPiece = TetrisEngine.placePiece(board, dropPiece);
        const clearedResult = TetrisEngine.clearLines(boardWithPiece);
        
        setBoard(clearedResult.board);
        
        // 更新分数（硬降落获得额外分数）
        setScore(prevScore => prevScore + dropDistance * 2);
        
        if (clearedResult.linesCleared > 0) {
          setLines(prev => {
            const newLines = prev + clearedResult.linesCleared;
            setScore(prevScore => prevScore + clearedResult.linesCleared * 100 * level);
            setLevel(Math.floor(newLines / 10) + 1);
            return newLines;
          });
        }
        
        // 生成新方块
        setNextPiece(prevNext => {
          const newPiece = TetrisEngine.getRandomPiece();
          
          if (!TetrisEngine.canPlacePiece(clearedResult.board, prevNext)) {
            setGameState('over');
            if (gameLoopRef.current) {
              clearInterval(gameLoopRef.current);
            }
            return newPiece;
          }
          
          setTimeout(() => setCurrentPiece(prevNext), 0);
          return newPiece;
        });
        
        setCurrentPiece(null);
      }
    };

    const startGame = () => {
      setGameState('playing');
      gameLoopRef.current = setInterval(gameLoop, Math.max(50, dropSpeed - (level - 1) * 50));
    };

    const pauseGame = () => {
      setGameState(gameState === 'paused' ? 'playing' : 'paused');
      if (gameState === 'playing') {
        clearInterval(gameLoopRef.current);
      } else {
        gameLoopRef.current = setInterval(gameLoop, Math.max(50, dropSpeed - (level - 1) * 50));
      }
    };

    const gameLoop = () => {
      setCurrentPiece(prevPiece => {
        if (!prevPiece) return prevPiece;
        
        const moved = TetrisEngine.movePiece(prevPiece, 0, 1);
        
        setBoard(currentBoard => {
          if (TetrisEngine.canPlacePiece(currentBoard, moved)) {
            // 方块可以继续下降
            return currentBoard;
          } else {
            // 方块落地 - 将方块固定到游戏板上
            const boardWithPiece = TetrisEngine.placePiece(currentBoard, prevPiece);
            const clearedResult = TetrisEngine.clearLines(boardWithPiece);
            
            // 更新分数和等级
            if (clearedResult.linesCleared > 0) {
              setLines(prev => {
                const newLines = prev + clearedResult.linesCleared;
                setScore(prevScore => prevScore + clearedResult.linesCleared * 100 * level);
                setLevel(Math.floor(newLines / 10) + 1);
                return newLines;
              });
            }
            
            // 生成新方块
            setNextPiece(prevNext => {
              const newPiece = TetrisEngine.getRandomPiece();
              
              // 检查游戏结束
              if (!TetrisEngine.canPlacePiece(clearedResult.board, prevNext)) {
                setGameState('over');
                if (gameLoopRef.current) {
                  clearInterval(gameLoopRef.current);
                }
                return newPiece;
              }
              
              // 设置下一个方块为当前方块
              setTimeout(() => setCurrentPiece(prevNext), 0);
              return newPiece;
            });
            
            // 返回固定方块后的游戏板
            return clearedResult.board;
          }
        });
        
        // 如果方块可以继续下降，返回下降后的位置
        // 如果方块已经落地，返回null等待新方块生成
        return TetrisEngine.canPlacePiece(board, moved) ? moved : null;
      });
    };



    const handleMobileControl = (action) => {
      if (gameState !== 'playing' || !currentPiece) return;
      
      if (action === 'hardDrop') {
        hardDrop();
        return;
      }
      
      let newPiece = currentPiece;
      switch (action) {
        case 'left':
          newPiece = TetrisEngine.movePiece(currentPiece, -1, 0);
          break;
        case 'right':
          newPiece = TetrisEngine.movePiece(currentPiece, 1, 0);
          break;
        case 'down':
          newPiece = TetrisEngine.movePiece(currentPiece, 0, 1);
          break;
        case 'rotate':
          newPiece = TetrisEngine.rotatePiece(currentPiece);
          break;
      }
      
      if (TetrisEngine.canPlacePiece(board, newPiece)) {
        setCurrentPiece(newPiece);
      }
    };

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4" data-name="tetris-app" data-file="app.js">
        <h1 className="text-4xl font-bold text-white mb-8">俄罗斯方块</h1>
        
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          <GameInfo 
            score={score}
            level={level}
            lines={lines}
            nextPiece={nextPiece}
          />
          
          <div className="flex flex-col items-center gap-4">
            <GameBoard 
              board={board}
              currentPiece={currentPiece}
            />
            
            {gameState === 'ready' && (
              <div className="flex flex-col gap-4 items-center">
                <button 
                  onClick={startGame}
                  className="control-btn px-8 py-3 text-lg font-semibold"
                >
                  开始游戏
                </button>
                <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className="bg-slate-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                >
                  <div className="icon-settings text-lg"></div>
                  设置
                </button>
              </div>
            )}
            
            {gameState === 'over' && (
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400 mb-4">游戏结束!</div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      initializeGame();
                      setGameState('ready');
                    }}
                    className="control-btn px-8 py-3 text-lg font-semibold"
                  >
                    重新开始
                  </button>
                  <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className="bg-slate-600 text-white px-6 py-3 rounded-lg"
                  >
                    设置
                  </button>
                </div>
              </div>
            )}
            
            {gameState !== 'ready' && gameState !== 'over' && (
              <div className="flex gap-4">
                <button 
                  onClick={pauseGame}
                  className="control-btn px-6 py-2"
                >
                  {gameState === 'paused' ? '继续' : '暂停'}
                </button>
                
                <button 
                  onClick={() => {
                    if (gameLoopRef.current) {
                      clearInterval(gameLoopRef.current);
                    }
                    initializeGame();
                    setGameState('ready');
                  }}
                  className="bg-slate-600 text-white px-6 py-2 rounded-lg"
                >
                  重新开始
                </button>
              </div>
            )}
            
            {showSettings && (
              <div className="game-info">
                <h3 className="text-lg font-bold text-white mb-4">游戏设置</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-white mb-2">下落速度 (毫秒)</label>
                    <input
                      type="range"
                      min="100"
                      max="1000"
                      step="50"
                      value={dropSpeed}
                      onChange={(e) => setDropSpeed(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-sm text-gray-400 mt-1">
                      <span>快 (100ms)</span>
                      <span className="text-[var(--accent-color)]">{dropSpeed}ms</span>
                      <span>慢 (1000ms)</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="control-btn px-4 py-2 w-full"
                  >
                    确定
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {isMobile && <MobileControls onControl={handleMobileControl} />}
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);