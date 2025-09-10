function GameInfo({ score, level, lines, nextPiece }) {
  try {
    return (
      <div className="flex flex-col gap-4" data-name="game-info" data-file="components/GameInfo.js">
        <div className="game-info">
          <h3 className="text-lg font-bold text-white mb-2">游戏信息</h3>
          <div className="space-y-2 text-white">
            <div className="flex justify-between">
              <span>得分:</span>
              <span className="font-mono text-[var(--accent-color)]">{score.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>等级:</span>
              <span className="font-mono">{level}</span>
            </div>
            <div className="flex justify-between">
              <span>消除行数:</span>
              <span className="font-mono">{lines}</span>
            </div>
          </div>
        </div>
        
        {nextPiece && (
          <div className="game-info">
            <h3 className="text-lg font-bold text-white mb-2">下一个方块</h3>
            <div className="flex justify-center">
              <div 
                className="grid gap-1 p-2"
                style={{
                  gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, 1fr)`,
                  gridTemplateRows: `repeat(${nextPiece.shape.length}, 1fr)`
                }}
              >
                {nextPiece.shape.map((row, y) =>
                  row.map((cell, x) => (
                    <div
                      key={`${y}-${x}`}
                      className="w-6 h-6 border border-slate-600"
                      style={{
                        backgroundColor: cell ? nextPiece.color : '#1e293b'
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="game-info">
          <h3 className="text-lg font-bold text-white mb-2">操作说明</h3>
          <div className="text-sm text-gray-300 space-y-1">
            <div>← → 左右移动</div>
            <div>↓ 加速下降</div>
            <div>↑ 旋转方块</div>
            <div>空格键 快速到底</div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('GameInfo component error:', error);
    return null;
  }
}