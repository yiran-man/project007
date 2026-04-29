// 2048 游戏主逻辑
// 使用面向对象方式组织代码

/**
 * 2048游戏类
 * 封装游戏的所有逻辑和操作
 */
class Game2048 {
    /**
     * 构造函数
     * 初始化游戏状态和DOM元素
     */
    constructor() {
        // 游戏配置
        this.gridSize = 4; // 网格大小 4x4
        this.startTiles = 2; // 初始方块数量
        
        // 游戏状态
        this.grid = []; // 游戏网格，存储所有方块数据
        this.score = 0; // 当前分数
        this.bestScore = 0; // 最高分
        this.gameOver = false; // 游戏是否结束
        this.gameWon = false; // 游戏是否获胜
        
        // DOM元素
        this.tileContainer = document.getElementById('tile-container');
        this.currentScoreElement = document.getElementById('current-score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');
        this.messageTitle = document.getElementById('message-title');
        this.messageText = document.getElementById('message-text');
        this.messageButton = document.getElementById('message-button');
        this.restartButton = document.getElementById('restart-button');
        
        // 初始化游戏
        this.init();
    }
    
    /**
     * 初始化游戏
     */
    init() {
        // 从localStorage加载最高分
        this.loadBestScore();
        
        // 重置游戏状态
        this.resetGame();
        
        // 绑定事件
        this.bindEvents();
    }
    
    /**
     * 重置游戏
     */
    resetGame() {
        // 清空网格
        this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(null));
        
        // 重置分数
        this.score = 0;
        this.updateScoreDisplay();
        
        // 重置游戏状态
        this.gameOver = false;
        this.gameWon = false;
        
        // 隐藏游戏消息
        this.hideGameMessage();
        
        // 清空所有方块
        this.tileContainer.innerHTML = '';
        
        // 添加初始方块
        this.addStartTiles();
    }
    
    /**
     * 添加初始方块
     */
    addStartTiles() {
        for (let i = 0; i < this.startTiles; i++) {
            this.addRandomTile();
        }
    }
    
    /**
     * 添加随机方块
     * 在随机的空格子上生成2（90%概率）或4（10%概率）
     */
    addRandomTile() {
        // 获取所有空位置
        const emptyCells = this.getEmptyCells();
        
        if (emptyCells.length === 0) {
            return; // 没有空位置，无法添加
        }
        
        // 随机选择一个空位置
        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        
        // 随机生成2或4
        const value = Math.random() < 0.9 ? 2 : 4;
        
        // 在网格中设置方块
        this.grid[randomCell.row][randomCell.col] = {
            value: value,
            row: randomCell.row,
            col: randomCell.col,
            mergedFrom: null, // 用于合并动画
            isNew: true // 标记为新生成的方块
        };
        
        // 渲染新方块
        this.renderTile(this.grid[randomCell.row][randomCell.col]);
    }
    
    /**
     * 获取所有空位置
     * @returns {Array} 空位置的数组，每个元素包含row和col
     */
    getEmptyCells() {
        const emptyCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === null) {
                    emptyCells.push({ row, col });
                }
            }
        }
        return emptyCells;
    }
    
    /**
     * 渲染单个方块
     * @param {Object} tile 方块对象
     * @param {boolean} isMerge 是否为合并动画
     */
    renderTile(tile, isMerge = false) {
        const tileElement = document.createElement('div');
        tileElement.classList.add('tile', `tile-${tile.value}`);
        
        // 为超过8192的超大方块添加额外样式类
        if (tile.value > 8192) {
            tileElement.classList.add('tile-super');
        }
        
        // 设置方块位置
        this.setTilePosition(tileElement, tile.row, tile.col);
        
        // 创建方块内部内容
        const innerElement = document.createElement('div');
        innerElement.classList.add('tile-inner');
        innerElement.textContent = tile.value;
        tileElement.appendChild(innerElement);
        
        // 添加到容器
        this.tileContainer.appendChild(tileElement);
        
        // 添加动画类
        if (tile.isNew) {
            setTimeout(() => {
                tileElement.classList.add('tile-new');
                tile.isNew = false;
            }, 10);
        }
        
        if (isMerge) {
            tileElement.classList.add('tile-merged');
        }
        
        // 存储元素引用，用于后续操作
        tile.element = tileElement;
    }
    
    /**
     * 设置方块位置
     * @param {HTMLElement} element 方块元素
     * @param {number} row 行
     * @param {number} col 列
     */
    setTilePosition(element, row, col) {
        // 获取容器的实际尺寸
        const containerWidth = this.tileContainer.offsetWidth;
        const containerHeight = this.tileContainer.offsetHeight;
        
        // 根据CSS的响应式设计选择参数
        // 大屏幕：padding 15px, gap 15px
        // 小屏幕：padding 10px, gap 10px
        const isLargeScreen = containerWidth > 400;
        const padding = isLargeScreen ? 15 : 10;
        const gap = isLargeScreen ? 15 : 10;
        
        // 计算方块大小（与CSS Grid逻辑完全一致）
        // 公式：(容器宽度 - padding*2 - gap*3) / 4
        // 因为4个方块之间有3个间距
        const totalPadding = padding * 2;
        const totalGap = gap * 3;
        const tileWidth = (containerWidth - totalPadding - totalGap) / 4;
        const tileHeight = (containerHeight - totalPadding - totalGap) / 4;
        
        // 计算位置
        // 公式：padding + col/row * (tileSize + gap)
        const left = padding + col * (tileWidth + gap);
        const top = padding + row * (tileHeight + gap);
        
        // 设置位置和尺寸
        element.style.left = `${left}px`;
        element.style.top = `${top}px`;
        element.style.width = `${tileWidth}px`;
        element.style.height = `${tileHeight}px`;
        
        // 动态调整字体大小
        const maxFontSize = isLargeScreen ? 55 : 35;
        const fontSize = Math.min(tileWidth * 0.55, maxFontSize);
        element.style.fontSize = `${fontSize}px`;
    }
    
    /**
     * 移动方块
     * @param {string} direction 方向 ('up', 'down', 'left', 'right')
     * @returns {boolean} 是否有方块移动
     */
    move(direction) {
        if (this.gameOver && !this.gameWon) {
            return false; // 游戏已结束
        }
        
        let moved = false;
        const beforeMove = this.gridToString();
        
        // 重置所有方块的合并标记
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col]) {
                    this.grid[row][col].mergedFrom = null;
                }
            }
        }
        
        // 根据方向处理移动
        switch (direction) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        // 如果有移动，添加新方块并检查游戏状态
        if (moved) {
            this.addRandomTile();
            this.checkGameState();
        }
        
        return moved;
    }
    
    /**
     * 向上移动
     * @returns {boolean} 是否有方块移动
     */
    moveUp() {
        let moved = false;
        
        // 逐列处理
        for (let col = 0; col < this.gridSize; col++) {
            // 获取当前列的所有方块
            const tiles = [];
            for (let row = 0; row < this.gridSize; row++) {
                if (this.grid[row][col]) {
                    tiles.push(this.grid[row][col]);
                }
            }
            
            // 合并相同数值的方块
            const mergedTiles = this.mergeTiles(tiles);
            
            // 清空当前列
            for (let row = 0; row < this.gridSize; row++) {
                this.grid[row][col] = null;
            }
            
            // 将合并后的方块放回网格
            for (let i = 0; i < mergedTiles.length; i++) {
                const tile = mergedTiles[i];
                const newRow = i;
                const newCol = col;
                
                if (tile.row !== newRow || tile.col !== newCol) {
                    moved = true;
                }
                
                // 检查是否是合并后的方块
                if (tile.mergedFrom) {
                    // 处理合并动画
                    this.handleMergeAnimation(tile, tile.mergedFrom[0], tile.mergedFrom[1], newRow, newCol);
                } else {
                    // 普通方块，直接移动
                    this.moveTileElement(tile, newRow, newCol);
                }
                
                this.grid[newRow][newCol] = tile;
                tile.row = newRow;
                tile.col = newCol;
            }
        }
        
        return moved;
    }
    
    /**
     * 向下移动
     * @returns {boolean} 是否有方块移动
     */
    moveDown() {
        let moved = false;
        
        // 逐列处理
        for (let col = 0; col < this.gridSize; col++) {
            // 获取当前列的所有方块（从下到上）
            const tiles = [];
            for (let row = this.gridSize - 1; row >= 0; row--) {
                if (this.grid[row][col]) {
                    tiles.push(this.grid[row][col]);
                }
            }
            
            // 合并相同数值的方块
            const mergedTiles = this.mergeTiles(tiles);
            
            // 清空当前列
            for (let row = 0; row < this.gridSize; row++) {
                this.grid[row][col] = null;
            }
            
            // 将合并后的方块放回网格（从下到上）
            for (let i = 0; i < mergedTiles.length; i++) {
                const tile = mergedTiles[i];
                const newRow = this.gridSize - 1 - i;
                const newCol = col;
                
                if (tile.row !== newRow || tile.col !== newCol) {
                    moved = true;
                }
                
                // 检查是否是合并后的方块
                if (tile.mergedFrom) {
                    // 处理合并动画
                    this.handleMergeAnimation(tile, tile.mergedFrom[0], tile.mergedFrom[1], newRow, newCol);
                } else {
                    // 普通方块，直接移动
                    this.moveTileElement(tile, newRow, newCol);
                }
                
                this.grid[newRow][newCol] = tile;
                tile.row = newRow;
                tile.col = newCol;
            }
        }
        
        return moved;
    }
    
    /**
     * 向左移动
     * @returns {boolean} 是否有方块移动
     */
    moveLeft() {
        let moved = false;
        
        // 逐行处理
        for (let row = 0; row < this.gridSize; row++) {
            // 获取当前行的所有方块
            const tiles = [];
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col]) {
                    tiles.push(this.grid[row][col]);
                }
            }
            
            // 合并相同数值的方块
            const mergedTiles = this.mergeTiles(tiles);
            
            // 清空当前行
            for (let col = 0; col < this.gridSize; col++) {
                this.grid[row][col] = null;
            }
            
            // 将合并后的方块放回网格
            for (let i = 0; i < mergedTiles.length; i++) {
                const tile = mergedTiles[i];
                const newRow = row;
                const newCol = i;
                
                if (tile.row !== newRow || tile.col !== newCol) {
                    moved = true;
                }
                
                // 检查是否是合并后的方块
                if (tile.mergedFrom) {
                    // 处理合并动画
                    this.handleMergeAnimation(tile, tile.mergedFrom[0], tile.mergedFrom[1], newRow, newCol);
                } else {
                    // 普通方块，直接移动
                    this.moveTileElement(tile, newRow, newCol);
                }
                
                this.grid[newRow][newCol] = tile;
                tile.row = newRow;
                tile.col = newCol;
            }
        }
        
        return moved;
    }
    
    /**
     * 向右移动
     * @returns {boolean} 是否有方块移动
     */
    moveRight() {
        let moved = false;
        
        // 逐行处理
        for (let row = 0; row < this.gridSize; row++) {
            // 获取当前行的所有方块（从右到左）
            const tiles = [];
            for (let col = this.gridSize - 1; col >= 0; col--) {
                if (this.grid[row][col]) {
                    tiles.push(this.grid[row][col]);
                }
            }
            
            // 合并相同数值的方块
            const mergedTiles = this.mergeTiles(tiles);
            
            // 清空当前行
            for (let col = 0; col < this.gridSize; col++) {
                this.grid[row][col] = null;
            }
            
            // 将合并后的方块放回网格（从右到左）
            for (let i = 0; i < mergedTiles.length; i++) {
                const tile = mergedTiles[i];
                const newRow = row;
                const newCol = this.gridSize - 1 - i;
                
                if (tile.row !== newRow || tile.col !== newCol) {
                    moved = true;
                }
                
                // 检查是否是合并后的方块
                if (tile.mergedFrom) {
                    // 处理合并动画
                    this.handleMergeAnimation(tile, tile.mergedFrom[0], tile.mergedFrom[1], newRow, newCol);
                } else {
                    // 普通方块，直接移动
                    this.moveTileElement(tile, newRow, newCol);
                }
                
                this.grid[newRow][newCol] = tile;
                tile.row = newRow;
                tile.col = newCol;
            }
        }
        
        return moved;
    }
    
    /**
     * 合并方块
     * @param {Array} tiles 方块数组
     * @returns {Array} 合并后的方块数组
     */
    mergeTiles(tiles) {
        const mergedTiles = [];
        
        for (let i = 0; i < tiles.length; i++) {
            const currentTile = tiles[i];
            
            // 检查是否可以与下一个方块合并
            if (i < tiles.length - 1 && currentTile.value === tiles[i + 1].value) {
                // 保存对两个旧方块的引用（在i++之前）
                const tile1 = currentTile;
                const tile2 = tiles[i + 1];
                
                // 合并两个方块
                const mergedValue = currentTile.value * 2;
                
                // 创建合并后的方块，立即渲染（但先隐藏）
                const mergedTile = {
                    value: mergedValue,
                    row: tile1.row,  // 临时位置，会在移动后更新
                    col: tile1.col,
                    mergedFrom: [tile1, tile2],
                    isNew: false
                };
                
                // 更新分数
                this.score += mergedValue;
                this.updateScoreDisplay();
                
                // 添加到合并后的数组
                mergedTiles.push(mergedTile);
                
                // 跳过下一个方块，因为已经合并了
                i++;
                
                // 先移动旧方块到目标位置，然后在动画结束后处理合并
                // 注意：我们需要在移动逻辑完成后再处理DOM更新
                // 这里只准备数据，实际的合并动画会在移动后由调用方处理
            } else {
                // 不能合并，直接添加
                mergedTiles.push(currentTile);
            }
        }
        
        return mergedTiles;
    }
    
    /**
     * 移动方块元素
     * @param {Object} tile 方块对象
     * @param {number} newRow 新行
     * @param {number} newCol 新列
     */
    moveTileElement(tile, newRow, newCol) {
        if (tile.element) {
            this.setTilePosition(tile.element, newRow, newCol);
        }
    }
    
    /**
     * 处理合并动画
     * @param {Object} mergedTile 合并后的方块
     * @param {Object} tile1 第一个方块
     * @param {Object} tile2 第二个方块
     * @param {number} newRow 新行
     * @param {number} newCol 新列
     */
    handleMergeAnimation(mergedTile, tile1, tile2, newRow, newCol) {
        // 先移动两个旧方块到目标位置
        if (tile1.element) {
            this.setTilePosition(tile1.element, newRow, newCol);
        }
        if (tile2.element) {
            this.setTilePosition(tile2.element, newRow, newCol);
        }
        
        // 等待移动动画完成后，移除旧方块并创建新方块
        setTimeout(() => {
            // 移除旧元素
            if (tile1.element) {
                tile1.element.remove();
            }
            if (tile2.element) {
                tile2.element.remove();
            }
            
            // 创建新的合并方块
            this.renderTile(mergedTile, true);
        }, 150);
    }
    
    /**
     * 检查游戏状态
     * 检查是否获胜或游戏结束
     */
    checkGameState() {
        // 检查是否获胜（有方块达到2048）
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const tile = this.grid[row][col];
                if (tile && tile.value === 2048 && !this.gameWon) {
                    this.gameWon = true;
                    this.showWinMessage();
                    return;
                }
            }
        }
        
        // 检查是否游戏结束
        if (this.getEmptyCells().length === 0 && !this.canMove()) {
            this.gameOver = true;
            this.showGameOverMessage();
        }
    }
    
    /**
     * 检查是否可以移动
     * @returns {boolean} 是否可以移动
     */
    canMove() {
        // 检查是否有相邻的相同方块可以合并
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const tile = this.grid[row][col];
                if (tile) {
                    // 检查右边的方块
                    if (col < this.gridSize - 1) {
                        const rightTile = this.grid[row][col + 1];
                        if (rightTile && rightTile.value === tile.value) {
                            return true;
                        }
                    }
                    
                    // 检查下面的方块
                    if (row < this.gridSize - 1) {
                        const bottomTile = this.grid[row + 1][col];
                        if (bottomTile && bottomTile.value === tile.value) {
                            return true;
                        }
                    }
                }
            }
        }
        
        return false;
    }
    
    /**
     * 显示获胜消息
     */
    showWinMessage() {
        this.messageTitle.textContent = '恭喜获胜！';
        this.messageText.textContent = `你已经达到了2048！当前得分：${this.score}。是否继续挑战？`;
        this.messageButton.textContent = '继续游戏';
        this.gameMessage.classList.add('show', 'win');
    }
    
    /**
     * 显示游戏结束消息
     */
    showGameOverMessage() {
        this.messageTitle.textContent = '游戏结束';
        this.messageText.textContent = `最终得分：${this.score}。再试一次吧！`;
        this.messageButton.textContent = '重新开始';
        this.gameMessage.classList.add('show');
        this.gameMessage.classList.remove('win');
    }
    
    /**
     * 隐藏游戏消息
     */
    hideGameMessage() {
        this.gameMessage.classList.remove('show', 'win');
    }
    
    /**
     * 更新分数显示
     */
    updateScoreDisplay() {
        this.currentScoreElement.textContent = this.score;
        
        // 更新最高分
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestScoreElement.textContent = this.bestScore;
            this.saveBestScore();
        }
    }
    
    /**
     * 保存最高分到localStorage
     */
    saveBestScore() {
        try {
            localStorage.setItem('2048-best-score', this.bestScore.toString());
        } catch (e) {
            console.log('无法保存最高分到localStorage:', e);
        }
    }
    
    /**
     * 从localStorage加载最高分
     */
    loadBestScore() {
        try {
            const savedScore = localStorage.getItem('2048-best-score');
            if (savedScore) {
                this.bestScore = parseInt(savedScore, 10);
                this.bestScoreElement.textContent = this.bestScore;
            }
        } catch (e) {
            console.log('无法从localStorage加载最高分:', e);
        }
    }
    
    /**
     * 网格转字符串（用于比较）
     * @returns {string} 网格的字符串表示
     */
    gridToString() {
        return JSON.stringify(this.grid);
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (event) => {
            // 防止默认行为（如滚动）
            event.preventDefault();
            
            switch (event.key) {
                case 'ArrowUp':
                    this.move('up');
                    break;
                case 'ArrowDown':
                    this.move('down');
                    break;
                case 'ArrowLeft':
                    this.move('left');
                    break;
                case 'ArrowRight':
                    this.move('right');
                    break;
            }
        });
        
        // 重新开始按钮
        this.restartButton.addEventListener('click', () => {
            this.resetGame();
        });
        
        // 消息按钮
        this.messageButton.addEventListener('click', () => {
            if (this.gameWon && !this.gameOver) {
                // 获胜后继续游戏
                this.hideGameMessage();
            } else {
                // 重新开始
                this.resetGame();
            }
        });
        
        // 触摸事件支持（移动端）
        this.setupTouchControls();
    }
    
    /**
     * 设置触摸控制
     */
    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        
        const gridContainer = document.getElementById('grid-container');
        
        // 触摸开始
        gridContainer.addEventListener('touchstart', (event) => {
            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
        }, { passive: true });
        
        // 触摸移动
        gridContainer.addEventListener('touchmove', (event) => {
            // 阻止默认的滚动行为
            event.preventDefault();
        }, { passive: false });
        
        // 触摸结束
        gridContainer.addEventListener('touchend', (event) => {
            touchEndX = event.changedTouches[0].clientX;
            touchEndY = event.changedTouches[0].clientY;
            this.handleSwipe();
        }, { passive: true });
        
        // 处理滑动
        const handleSwipe = () => {
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            // 最小滑动距离
            const minSwipeDistance = 30;
            
            // 判断滑动方向
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // 水平滑动
                if (Math.abs(diffX) > minSwipeDistance) {
                    if (diffX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                }
            } else {
                // 垂直滑动
                if (Math.abs(diffY) > minSwipeDistance) {
                    if (diffY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                }
            }
        };
        
        this.handleSwipe = handleSwipe;
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});