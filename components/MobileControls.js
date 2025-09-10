function MobileControls({ onControl }) {
  try {
    const handleTouchStart = (action) => (e) => {
      e.preventDefault();
      onControl(action);
    };

    return (
      <div data-name="mobile-controls" data-file="components/MobileControls.js">
        <div className="game-info mb-4">
          <h3 className="text-lg font-bold text-white mb-2 text-center">触屏操作</h3>
        </div>
        
        <div className="flex flex-col gap-4">
          {/* 旋转和硬降落按钮 */}
          <div className="flex justify-center gap-4">
            <button
              onTouchStart={handleTouchStart('rotate')}
              className="control-btn w-16 h-16 flex items-center justify-center text-2xl font-bold"
            >
              <div className="icon-rotate-cw text-2xl text-white"></div>
            </button>
            <button
              onTouchStart={handleTouchStart('hardDrop')}
              className="bg-[var(--accent-color)] text-white w-16 h-16 flex items-center justify-center text-2xl font-bold rounded-lg shadow-lg active:scale-95 transition-all duration-150"
            >
              <div className="icon-arrow-down-to-line text-2xl text-white"></div>
            </button>
          </div>
          
          {/* 方向控制 */}
          <div className="grid grid-cols-3 gap-2 max-w-48">
            <div></div>
            <div></div>
            <div></div>
            
            <button
              onTouchStart={handleTouchStart('left')}
              className="control-btn w-16 h-16 flex items-center justify-center"
            >
              <div className="icon-arrow-left text-2xl text-white"></div>
            </button>
            
            <button
              onTouchStart={handleTouchStart('down')}
              className="control-btn w-16 h-16 flex items-center justify-center"
            >
              <div className="icon-arrow-down text-2xl text-white"></div>
            </button>
            
            <button
              onTouchStart={handleTouchStart('right')}
              className="control-btn w-16 h-16 flex items-center justify-center"
            >
              <div className="icon-arrow-right text-2xl text-white"></div>
            </button>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-400">点击按钮控制方块移动</p>
        </div>
      </div>
    );
  } catch (error) {
    console.error('MobileControls component error:', error);
    return null;
  }
}