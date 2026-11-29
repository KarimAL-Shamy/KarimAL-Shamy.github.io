/**
 * @file game.js
 * @description Pure OOP Tic Tac Toe Game Engine (zero DOM dependencies).
 * Supports both Local 2-Player and Unbeatable Minimax AI opponent modes.
 */

export const WIN_LINES = Object.freeze([
  Object.freeze([0, 1, 2]),
  Object.freeze([3, 4, 5]),
  Object.freeze([6, 7, 8]),
  Object.freeze([0, 3, 6]),
  Object.freeze([1, 4, 7]),
  Object.freeze([2, 5, 8]),
  Object.freeze([0, 4, 8]),
  Object.freeze([2, 4, 6])
]);

export class TicTacToeEngine {
  constructor() {
    this.mode = 'pvp'; // 'pvp' | 'ai'
    this.board = Array(9).fill('');
    this.currentPlayer = 'X';
    this.status = 'playing'; // 'playing' | 'win' | 'draw'
    this.winner = null;
    this.winningLine = [];
    this.scores = { X: 0, O: 0, draws: 0 };
  }

  setMode(mode) {
    this.mode = mode === 'ai' ? 'ai' : 'pvp';
    this.resetMatch();
  }

  playMove(index) {
    if (this.status !== 'playing') return { accepted: false };
    if (index < 0 || index > 8 || this.board[index] !== '') return { accepted: false };

    const mark = this.currentPlayer;
    this.board[index] = mark;

    const evalResult = this._evaluate(this.board);
    if (evalResult.winner) {
      this.status = 'win';
      this.winner = evalResult.winner;
      this.winningLine = evalResult.line;
      this.scores[evalResult.winner]++;
    } else if (evalResult.draw) {
      this.status = 'draw';
      this.scores.draws++;
    } else {
      this.currentPlayer = mark === 'X' ? 'O' : 'X';
    }

    return {
      accepted: true,
      index,
      mark,
      status: this.status,
      winner: this.winner,
      winningLine: this.winningLine
    };
  }

  /**
   * Computes optimal move for 'O' using Minimax with depth-adjusted scoring.
   */
  findBestMove() {
    if (this.status !== 'playing') return -1;
    // Fast opening book: center if open
    if (this.board[4] === '') return 4;

    let bestScore = -Infinity;
    let bestIdx = -1;
    for (let i = 0; i < 9; i++) {
      if (this.board[i] === '') {
        this.board[i] = 'O';
        const score = this._minimax(this.board, 0, false);
        this.board[i] = '';
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }
    return bestIdx;
  }

  _minimax(board, depth, isMaximizing) {
    const res = this._evaluate(board);
    if (res.winner === 'O') return 10 - depth;
    if (res.winner === 'X') return depth - 10;
    if (res.draw) return 0;

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
          board[i] = 'O';
          best = Math.max(best, this._minimax(board, depth + 1, false));
          board[i] = '';
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
          board[i] = 'X';
          best = Math.min(best, this._minimax(board, depth + 1, true));
          board[i] = '';
        }
      }
      return best;
    }
  }

  _evaluate(board) {
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line };
      }
    }
    if (board.every((cell) => cell !== '')) {
      return { draw: true };
    }
    return {};
  }

  resetRound() {
    this.board = Array(9).fill('');
    this.currentPlayer = 'X';
    this.status = 'playing';
    this.winner = null;
    this.winningLine = [];
  }

  resetMatch() {
    this.resetRound();
    this.scores = { X: 0, O: 0, draws: 0 };
  }
}
