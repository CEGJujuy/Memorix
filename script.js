class MemoryGame {
    constructor() {
        this.currentPairs = 6;
        this.currentCategory = 'animals';
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.timer = null;
        this.gameActive = false;
        this.musicEnabled = true;
        
        this.categories = {
            animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🐺', '🐗'],
            instruments: ['🎸', '🎹', '🥁', '🎺', '🎷', '🎻', '🪕', '🎤', '🎧', '🎼', '🎵', '🎶', '🪘', '🎪', '🎭', '🎨', '🎯', '🎲', '🎳', '🎮', '🕹️', '🎰', '🎱', '🎪'],
            flags: ['🇦🇷', '🇧🇷', '🇨🇱', '🇨🇴', '🇪🇸', '🇫🇷', '🇬🇧', '🇮🇹', '🇯🇵', '🇰🇷', '🇲🇽', '🇵🇪', '🇺🇸', '🇺🇾', '🇻🇪', '🇨🇦', '🇩🇪', '🇦🇺', '🇮🇳', '🇨🇳', '🇷🇺', '🇿🇦', '🇳🇱', '🇸🇪'],
            traffic: ['🚦', '🛑', '⚠️', '🚸', '🚫', '🔄', '↩️', '↪️', '⬆️', '⬇️', '⬅️', '➡️', '🔀', '🔁', '🔂', '⏸️', '⏹️', '⏺️', '⏭️', '⏮️', '⏯️', '🔼', '🔽', '◀️'],
            food: ['🍎', '🍌', '🍊', '🍓', '🍇', '🍉', '🍑', '🥝', '🍍', '🥭', '🍒', '🍑', '🥥', '🥑', '🍅', '🥕', '🌽', '🥒', '🥬', '🥦', '🍞', '🥖', '🧀', '🥚']
        };
        
        this.initializeGame();
        this.loadBestScores();
    }
    
    initializeGame() {
        this.setupEventListeners();
        this.updateScoreDisplay();
    }
    
    setupEventListeners() {
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentPairs = parseInt(e.target.dataset.pairs);
                document.getElementById('total-pairs').textContent = this.currentPairs;
            });
        });
        
        // Category selector
        document.getElementById('category-select').addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
        });
        
        // Start game button
        document.getElementById('start-game').addEventListener('click', () => {
            this.startNewGame();
        });
        
        // Music toggle
        document.getElementById('music-toggle').addEventListener('click', () => {
            this.toggleMusic();
        });
        
        // Play again button
        document.getElementById('play-again').addEventListener('click', () => {
            this.closeModal();
            this.startNewGame();
        });
        
        // Close modal on background click
        document.getElementById('victory-modal').addEventListener('click', (e) => {
            if (e.target.id === 'victory-modal') {
                this.closeModal();
            }
        });
    }
    
    startNewGame() {
        this.resetGame();
        this.createCards();
        this.shuffleCards();
        this.renderCards();
        this.startTimer();
        this.gameActive = true;
        
        if (this.musicEnabled) {
            this.playBackgroundMusic();
        }
    }
    
    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = Date.now();
        this.gameActive = false;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        this.updateStats();
    }
    
    createCards() {
        const categoryEmojis = this.categories[this.currentCategory];
        const selectedEmojis = categoryEmojis.slice(0, this.currentPairs);
        
        // Create pairs
        this.cards = [];
        selectedEmojis.forEach((emoji, index) => {
            this.cards.push({ id: index * 2, emoji, matched: false });
            this.cards.push({ id: index * 2 + 1, emoji, matched: false });
        });
    }
    
    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    
    renderCards() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        
        // Set grid class based on difficulty
        gameBoard.className = 'game-board';
        if (this.currentPairs <= 6) {
            gameBoard.classList.add('easy');
        } else if (this.currentPairs <= 12) {
            gameBoard.classList.add('medium');
        } else {
            gameBoard.classList.add('hard');
        }
        
        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.index = index;
            cardElement.innerHTML = '❓';
            cardElement.addEventListener('click', () => this.flipCard(index));
            gameBoard.appendChild(cardElement);
        });
    }
    
    flipCard(index) {
        if (!this.gameActive || this.flippedCards.length >= 2) return;
        
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        if (card.matched || this.flippedCards.includes(index)) return;
        
        // Flip the card
        cardElement.classList.add('flipped');
        cardElement.innerHTML = card.emoji;
        this.flippedCards.push(index);
        
        this.playSound('flip');
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            setTimeout(() => this.checkMatch(), 1000);
        }
    }
    
    checkMatch() {
        const [firstIndex, secondIndex] = this.flippedCards;
        const firstCard = this.cards[firstIndex];
        const secondCard = this.cards[secondIndex];
        const firstElement = document.querySelector(`[data-index="${firstIndex}"]`);
        const secondElement = document.querySelector(`[data-index="${secondIndex}"]`);
        
        if (firstCard.emoji === secondCard.emoji) {
            // Match found
            firstCard.matched = true;
            secondCard.matched = true;
            firstElement.classList.add('matched');
            secondElement.classList.add('matched');
            this.matchedPairs++;
            this.playSound('match');
            
            if (this.matchedPairs === this.currentPairs) {
                setTimeout(() => this.gameWon(), 500);
            }
        } else {
            // No match
            firstElement.classList.add('wrong');
            secondElement.classList.add('wrong');
            this.playSound('wrong');
            
            setTimeout(() => {
                firstElement.classList.remove('flipped', 'wrong');
                secondElement.classList.remove('flipped', 'wrong');
                firstElement.innerHTML = '❓';
                secondElement.innerHTML = '❓';
            }, 1000);
        }
        
        this.flippedCards = [];
        this.updateStats();
    }
    
    gameWon() {
        this.gameActive = false;
        clearInterval(this.timer);
        
        const finalTime = this.getElapsedTime();
        const score = this.calculateScore();
        
        this.saveScore(score, finalTime, this.moves);
        this.showVictoryModal(finalTime, score);
        this.playSound('victory');
    }
    
    calculateScore() {
        const timeBonus = Math.max(0, 300 - this.getElapsedTimeSeconds());
        const moveBonus = Math.max(0, this.currentPairs * 4 - this.moves);
        const difficultyMultiplier = this.currentPairs <= 6 ? 1 : this.currentPairs <= 12 ? 1.5 : 2;
        
        return Math.round((timeBonus + moveBonus * 10) * difficultyMultiplier);
    }
    
    showVictoryModal(time, score) {
        document.getElementById('final-time').textContent = time;
        document.getElementById('final-moves').textContent = this.moves;
        document.getElementById('final-score').textContent = score;
        document.getElementById('victory-modal').style.display = 'block';
    }
    
    closeModal() {
        document.getElementById('victory-modal').style.display = 'none';
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            document.getElementById('timer').textContent = this.getElapsedTime();
        }, 1000);
    }
    
    getElapsedTime() {
        if (!this.startTime) return '00:00';
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    getElapsedTimeSeconds() {
        if (!this.startTime) return 0;
        return Math.floor((Date.now() - this.startTime) / 1000);
    }
    
    updateStats() {
        document.getElementById('moves').textContent = this.moves;
        document.getElementById('pairs-found').textContent = this.matchedPairs;
        document.getElementById('total-pairs').textContent = this.currentPairs;
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        const musicBtn = document.getElementById('music-toggle');
        const music = document.getElementById('background-music');
        
        if (this.musicEnabled) {
            musicBtn.textContent = '🎵 Música: ON';
            if (this.gameActive) {
                music.play().catch(() => {});
            }
        } else {
            musicBtn.textContent = '🔇 Música: OFF';
            music.pause();
        }
    }
    
    playBackgroundMusic() {
        const music = document.getElementById('background-music');
        music.volume = 0.3;
        music.play().catch(() => {});
    }
    
    playSound(type) {
        // Create audio context for sound effects
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch (type) {
            case 'flip':
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                break;
            case 'match':
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                break;
            case 'wrong':
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
                break;
            case 'victory':
                // Play a happy melody
                const frequencies = [523, 659, 784, 1047];
                frequencies.forEach((freq, index) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);
                        osc.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                        osc.start();
                        osc.stop(this.audioContext.currentTime + 0.3);
                    }, index * 150);
                });
                return;
        }
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }
    
    saveScore(score, time, moves) {
        const scores = this.getBestScores();
        const newScore = {
            score,
            time,
            moves,
            difficulty: this.currentPairs,
            category: this.currentCategory,
            date: new Date().toLocaleDateString()
        };
        
        scores.push(newScore);
        scores.sort((a, b) => b.score - a.score);
        scores.splice(10); // Keep only top 10
        
        localStorage.setItem('memorix-scores', JSON.stringify(scores));
        this.updateScoreDisplay();
    }
    
    getBestScores() {
        const scores = localStorage.getItem('memorix-scores');
        return scores ? JSON.parse(scores) : [];
    }
    
    loadBestScores() {
        this.updateScoreDisplay();
    }
    
    updateScoreDisplay() {
        const scores = this.getBestScores();
        const scoresList = document.getElementById('scores-list');
        
        if (scores.length === 0) {
            scoresList.innerHTML = '<p style="color: #74b9ff; font-style: italic;">¡Juega para establecer tu primer récord!</p>';
            return;
        }
        
        scoresList.innerHTML = scores.slice(0, 5).map((score, index) => `
            <div class="score-item">
                <span>${index + 1}. ${score.score} pts</span>
                <span>${score.time} - ${score.moves} movimientos</span>
            </div>
        `).join('');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});

// Add touch support for mobile devices
document.addEventListener('touchstart', function() {}, {passive: true});