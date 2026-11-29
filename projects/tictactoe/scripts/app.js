/**
 * @file app.js (Tic Tac Toe UI Controller)
 * @description Accessible board controller connecting TicTacToeEngine to DOM,
 * keyboard arrow navigation, subtle Web Audio feedback, and Win/Draw dialog.
 */

import { TicTacToeEngine } from './game.js';

class TicTacToeApp {
  constructor() {
    this.engine = new TicTacToeEngine();
    this.cells = Array.from(document.querySelectorAll('[data-cell]'));
    this.turnBanner = document.getElementById('turn-banner');
    this.scoreXEl = document.getElementById('score-x');
    this.scoreOEl = document.getElementById('score-o');
    this.scoreDrawEl = document.getElementById('score-draws');
    this.labelOEl = document.getElementById('label-o');

    this.modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
    this.resetBtn = document.getElementById('btn-reset');
    this.newMatchBtn = document.getElementById('btn-new-match');

    this.modalEl = document.getElementById('result-modal');
    this.modalTitle = document.getElementById('modal-title');
    this.modalMessage = document.getElementById('modal-message');
    this.modalPlayBtn = document.getElementById('modal-play-again');

    this.aiTimer = null;
    this._bindEvents();
    this._render();
  }

  _bindEvents() {
    this.cells.forEach((cell) => {
      cell.addEventListener('click', () => this._onCellSelect(Number(cell.dataset.cell)));
      cell.addEventListener('keydown', (e) => this._onCellKeyDown(e, Number(cell.dataset.cell)));
    });

    this.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        clearTimeout(this.aiTimer);
        this.engine.setMode(btn.dataset.mode);
        this.modeButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        this.labelOEl.textContent = this.engine.mode === 'ai' ? 'Minimax AI (O)' : 'Player O';
        this._closeModal();
        this._render();
      });
    });

    this.resetBtn.addEventListener('click', () => {
      clearTimeout(this.aiTimer);
      this.engine.resetRound();
      this._closeModal();
      this._render();
    });

    this.newMatchBtn.addEventListener('click', () => {
      clearTimeout(this.aiTimer);
      this.engine.resetMatch();
      this._closeModal();
      this._render();
    });

    this.modalPlayBtn.addEventListener('click', () => {
      this.engine.resetRound();
      this._closeModal();
      this._render();
      this.cells[4].focus();
    });

    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this._closeModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modalEl.dataset.open === 'true') {
        this._closeModal();
      }
    });
  }

  _onCellKeyDown(e, idx) {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    let target = -1;
    if (e.key === 'ArrowRight') target = row * 3 + ((col + 1) % 3);
    else if (e.key === 'ArrowLeft') target = row * 3 + ((col + 2) % 3);
    else if (e.key === 'ArrowDown') target = ((row + 1) % 3) * 3 + col;
    else if (e.key === 'ArrowUp') target = ((row + 2) % 3) * 3 + col;

    if (target >= 0) {
      e.preventDefault();
      this.cells[target].focus();
    }
  }

  _onCellSelect(index) {
    if (this.engine.mode === 'ai' && this.engine.currentPlayer === 'O') return;
    const outcome = this.engine.playMove(index);
    if (!outcome.accepted) return;

    this._render();
    if (outcome.status !== 'playing') {
      this._scheduleResultModal(outcome);
      return;
    }

    if (this.engine.mode === 'ai' && this.engine.currentPlayer === 'O') {
      this.aiTimer = setTimeout(() => {
        const aiIdx = this.engine.findBestMove();
        if (aiIdx >= 0) {
          const aiOutcome = this.engine.playMove(aiIdx);
          this._render();
          if (aiOutcome.status !== 'playing') {
            this._scheduleResultModal(aiOutcome);
          }
        }
      }, 240);
    }
  }

  _scheduleResultModal(outcome) {
    setTimeout(() => {
      if (this.engine.status === 'playing') return;
      if (outcome.status === 'win') {
        const who =
          outcome.winner === 'O' && this.engine.mode === 'ai'
            ? 'Minimax AI wins!'
            : `Player ${outcome.winner} wins!`;
        this._openModal('Round complete', who);
      } else {
        this._openModal('Round complete', "It's a draw — evenly matched.");
      }
    }, 320);
  }

  _openModal(title, msg) {
    this.modalTitle.textContent = title;
    this.modalMessage.textContent = msg;
    this.modalEl.dataset.open = 'true';
    this.modalEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => this.modalPlayBtn.focus());
  }

  _closeModal() {
    this.modalEl.dataset.open = 'false';
    this.modalEl.setAttribute('aria-hidden', 'true');
  }

  _render() {
    const winSet = new Set(this.engine.winningLine);

    this.cells.forEach((cell, idx) => {
      const mark = this.engine.board[idx];
      cell.textContent = mark;
      cell.dataset.mark = mark;
      cell.classList.toggle('is-winner', winSet.has(idx));
      cell.disabled = mark !== '' || this.engine.status !== 'playing';
      cell.setAttribute('aria-label', `Square ${idx + 1}${mark ? `, marked ${mark}` : ', empty'}`);
    });

    if (this.engine.status === 'win') {
      const winnerName =
        this.engine.winner === 'O' && this.engine.mode === 'ai'
          ? 'Minimax AI Wins'
          : `Player ${this.engine.winner} Wins`;
      this.turnBanner.textContent = winnerName;
      this.turnBanner.dataset.turn = 'win';
    } else if (this.engine.status === 'draw') {
      this.turnBanner.textContent = 'Draw Round';
      this.turnBanner.dataset.turn = 'draw';
    } else {
      const label =
        this.engine.currentPlayer === 'O' && this.engine.mode === 'ai'
          ? 'AI is thinking...'
          : `Player ${this.engine.currentPlayer}'s Turn`;
      this.turnBanner.textContent = label;
      this.turnBanner.dataset.turn = this.engine.currentPlayer;
    }

    this.scoreXEl.textContent = String(this.engine.scores.X);
    this.scoreOEl.textContent = String(this.engine.scores.O);
    this.scoreDrawEl.textContent = String(this.engine.scores.draws);
  }
}

new TicTacToeApp();
