class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameMode = 'twoPlayer'; // 'twoPlayer' or 'vsBot'
        this.scores = { player: 0, bot: 0, draw: 0 };
        this.playerSymbol = 'X';
        this.botSymbol = 'O';
        
        this.elements = {
            board: document.getElementById('board'),
            status: document.getElementById('status'),
            scorePlayer: document.getElementById('scorePlayer'),
            scoreBot: document.getElementById('scoreBot'),
            scoreDraw: document.getElementById('scoreDraw'),
            resetBtn: document.getElementById('resetBtn'),
            resetScoreBtn: document.getElementById('resetScoreBtn'),
            twoPlayerBtn: document.getElementById('twoPlayerBtn'),
            vsBotBtn: document.getElementById('vsBotBtn')
        };

        this.initializeGame();
    }

    initializeGame() {
        this.elements.board.innerHTML = '';
        this.createBoard();
        this.addEventListeners();
        this.updateStatus();
        this.updateScores();
    }

    createBoard() {
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.handleCellClick(i));
            this.elements.board.appendChild(cell);
        }
    }

    addEventListeners() {
        this.elements.resetBtn.addEventListener('click', () => this.resetGame());
        this.elements.resetScoreBtn.addEventListener('click', () => this.resetScores());
        
        this.elements.twoPlayerBtn.addEventListener('click', () => this.setGameMode('twoPlayer'));
        this.elements.vsBotBtn.addEventListener('click', () => this.setGameMode('vsBot'));
    }

    setGameMode(mode) {
        this.gameMode = mode;
        
        // Update active button
        this.elements.twoPlayerBtn.classList.toggle('active', mode === 'twoPlayer');
        this.elements.vsBotBtn.classList.toggle('active', mode === 'vsBot');
        
        // Reset game for new mode
        this.resetGame();
        
        if (mode === 'vsBot') {
            this.playerSymbol = 'X';
            this.botSymbol = 'O';
            this.currentPlayer = 'X';
            this.elements.status.textContent = "Your Turn (X)";
        } else {
            this.currentPlayer = 'X';
            this.elements.status.textContent = "X's Turn";
        }
    }

    handleCellClick(index) {
        if (!this.gameActive || this.board[index] !== '') return;

        // Human player move
        this.makeMove(index);

        // Bot move if in VS Bot mode and game still active
        if (this.gameMode === 'vsBot' && this.gameActive && this.currentPlayer === this.botSymbol) {
            setTimeout(() => this.botMove(), 500);
        }
    }

    makeMove(index) {
        this.board[index] = this.currentPlayer;
        this.updateBoard();
        
        if (this.checkWinner()) {
            this.handleWin();
        } else if (this.board.every(cell => cell !== '')) {
            this.handleDraw();
        } else {
            this.switchPlayer();
        }
    }

    botMove() {
        const bestMove = this.getBestMove();
        if (bestMove !== -1) {
            const cell = document.querySelector(`.cell[data-index="${bestMove}"]`);
            cell.classList.add('bot-move');
            
            setTimeout(() => {
                this.makeMove(bestMove);
                cell.classList.remove('bot-move');
            }, 300);
        }
    }

   getBestMove() {
    const availableMoves = this.board
        .map((cell, index) => cell === '' ? index : -1)
        .filter(index => index !== -1);
    
    // Yutish imkoniyati
    for (let move of availableMoves) {
        this.board[move] = this.botSymbol;
        if (this.checkWinner()) {
            this.board[move] = '';
            return move;
        }
        this.board[move] = '';
    }
    
    // Bloklash
    for (let move of availableMoves) {
        this.board[move] = this.playerSymbol;
        if (this.checkWinner()) {
            this.board[move] = '';
            return move;
        }
        this.board[move] = '';
    }
    
    // Markaz
    if (this.board[4] === '') return 4;
    
    // Burchaklar
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(corner => this.board[corner] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    
    // Qolgan harakatlar
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}
    handleWin() {
        const winner = this.currentPlayer;
        if (this.gameMode === 'vsBot') {
            if (winner === this.playerSymbol) {
                this.scores.player++;
                this.elements.status.textContent = "You Win! 🎉";
            } else {
                this.scores.bot++;
                this.elements.status.textContent = "Bot Wins! 🤖";
            }
        } else {
            this.elements.status.textContent = `${winner} Wins!`;
        }
        
        this.highlightWinningCells();
        this.gameActive = false;
        this.updateScores();
    }

    handleDraw() {
        this.scores.draw++;
        this.elements.status.textContent = "It's a Draw!";
        this.gameActive = false;
        this.updateScores();
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        
        if (this.gameMode === 'vsBot') {
            if (this.currentPlayer === this.playerSymbol) {
                this.elements.status.textContent = "Your Turn";
            } else {
                this.elements.status.textContent = "Bot's Turn...";
            }
        } else {
            this.elements.status.textContent = `${this.currentPlayer}'s Turn`;
        }
    }

    updateBoard() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            cell.textContent = this.board[index];
            cell.className = `cell ${this.board[index].toLowerCase()}`;
        });
    }

    updateScores() {
        this.elements.scorePlayer.textContent = this.scores.player;
        this.elements.scoreBot.textContent = this.scores.bot;
        this.elements.scoreDraw.textContent = this.scores.draw;
    }

    checkWinner() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        return winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return this.board[a] && 
                   this.board[a] === this.board[b] && 
                   this.board[a] === this.board[c];
        });
    }

    highlightWinningCells() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        const winningPattern = winPatterns.find(pattern => {
            const [a, b, c] = pattern;
            return this.board[a] && 
                   this.board[a] === this.board[b] && 
                   this.board[a] === this.board[c];
        });

        if (winningPattern) {
            winningPattern.forEach(index => {
                document.querySelector(`.cell[data-index="${index}"]`).classList.add('winner');
            });
        }
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.updateBoard();
        
        if (this.gameMode === 'vsBot') {
            this.elements.status.textContent = "Your Turn (X)";
        } else {
            this.elements.status.textContent = "X's Turn";
        }
    }

    resetScores() {
        this.scores = { player: 0, bot: 0, draw: 0 };
        this.updateScores();
        this.resetGame();
    }
}


// Start the game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToe();
});