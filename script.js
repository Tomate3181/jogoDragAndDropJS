document.addEventListener('DOMContentLoaded', () => {
    // Seletores de elementos
    const difficultySelector = document.getElementById('difficulty-selector');
    const gameArea = document.getElementById('game-area');
    const itemsContainer = document.getElementById('items-container');
    const dropZones = document.querySelectorAll('.drop-zone');
    const scoreDisplay = document.getElementById('score');
    const correctSound = document.getElementById('correct-sound');
    const wrongSound = document.getElementById('wrong-sound');
    // NOVOS seletores
    const timerDisplay = document.getElementById('timer');
    const comboDisplay = document.getElementById('combo-streak');
    // Seletor para o botão de voltar
    const backToMenuBtn = document.getElementById('back-to-menu-btn');

    // Variáveis de estado do jogo
    let score = 100;
    let items;
    let totalItems = 0;
    let timerInterval = null; // Para controlar o setInterval do timer
    let timeLeft = 0;
    let comboStreak = 0;

    const technologies = {
        'Linguagens de Programação': ['JavaScript', 'Python', 'Java', 'C#', 'PHP', 'TypeScript', 'Go', 'Swift', 'Kotlin', 'Ruby'],
        'Frameworks / Bibliotecas': ['React', 'Angular', 'Vue.js', 'Node.js', 'Django', '.NET', 'Spring', 'jQuery', 'Laravel', 'Express.js'],
        'Banco de Dados Relacional': ['MySQL', 'PostgreSQL', 'SQL Server', 'Oracle', 'MariaDB', 'SQLite'],
        'Banco de Dados Não Relacional': ['MongoDB', 'Redis', 'Cassandra', 'Firebase', 'DynamoDB', 'Couchbase']
    };

    difficultySelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn')) {
            const difficulty = e.target.getAttribute('data-difficulty');
            startGame(difficulty);
        }
    });

    // Event listener para o botão de voltar
    backToMenuBtn.addEventListener('click', () => {
        Swal.fire({
            title: 'Tem certeza?',
            text: "Seu progresso na partida atual será perdido!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sim, quero sair!',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                clearInterval(timerInterval); // Para o cronômetro
                gameArea.classList.add('hidden');
                difficultySelector.classList.remove('hidden');
            }
        });
    });

    function resetGame() {
        clearInterval(timerInterval);
        dropZones.forEach(zone => {
            const droppedItems = zone.querySelectorAll('.item');
            droppedItems.forEach(item => item.remove());
        });
        itemsContainer.innerHTML = '';
        comboStreak = 0;
        updateComboDisplay();
    }

    function startGame(difficulty) {
        resetGame();
        difficultySelector.classList.add('hidden');
        gameArea.classList.remove('hidden');
        score = 100;
        updateScore();
        
        let itemsToDisplay = [];
        let gameTime = 60;

        switch (difficulty) {
            case 'facil':
                itemsToDisplay = getRandomItems(8);
                gameTime = 60;
                break;
            case 'medio':
                itemsToDisplay = getRandomItems(15);
                gameTime = 90;
                break;
            case 'dificil':
                itemsToDisplay = getRandomItems(25);
                gameTime = 120;
                break;
        }
        totalItems = itemsToDisplay.length;
        renderItems(itemsToDisplay);
        addDragAndDropListeners();
        startTimer(gameTime); // Inicia o cronômetro
    }

    // NOVO: Função para o Cronômetro
    function startTimer(duration) {
        timeLeft = duration;
        timerDisplay.innerText = timeLeft;
        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.innerText = timeLeft;
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                gameOver('O tempo acabou!');
            }
        }, 1000);
    }
    
    function getRandomItems(num) {
        const allItems = [];
        for (const category in technologies) {
            technologies[category].forEach(name => {
                allItems.push({ name, category });
            });
        }
        return allItems.sort(() => 0.5 - Math.random()).slice(0, num);
    }

    function renderItems(itemsToRender) {
        itemsContainer.innerHTML = '';
        for (const item of itemsToRender) {
            const itemElement = document.createElement('div');
            itemElement.classList.add('item');
            itemElement.setAttribute('draggable', 'true');
            itemElement.innerText = item.name;
            itemElement.dataset.category = item.category;
            itemsContainer.appendChild(itemElement);
        }
        items = document.querySelectorAll('.item');
    }

    function addDragAndDropListeners() {
        items.forEach(item => {
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
        });

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', handleDragOver);
            zone.addEventListener('dragenter', handleDragEnter);
            zone.addEventListener('dragleave', handleDragLeave);
            zone.addEventListener('drop', handleDrop);
        });
    }

    let draggedItem = null;

    function handleDragStart(e) {
        draggedItem = this;
        setTimeout(() => this.classList.add('dragging'), 0);
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
    }

    function handleDragOver(e) { e.preventDefault(); }
    function handleDragEnter(e) { e.preventDefault(); this.classList.add('hover'); }
    function handleDragLeave() { this.classList.remove('hover'); }

    function handleDrop(e) {
        e.preventDefault();
        this.classList.remove('hover');

        const dropZoneCategory = this.dataset.category;
        const itemCategory = draggedItem.dataset.category;

        if (dropZoneCategory === itemCategory) {
            // --- ACERTO ---
            this.appendChild(draggedItem);
            draggedItem.setAttribute('draggable', 'false');
            draggedItem.style.cursor = 'default';
            
            comboStreak++; // Aumenta o combo
            if(comboStreak >= 3) { // Dá pontos bônus por combos
                score += 5;
            }
            updateComboDisplay();
            updateScore();
            
            playFeedback(this, 'correct');
            totalItems--;
            checkGameEnd();
        } else {
            // --- ERRO ---
            score -= 5;
            comboStreak = 0; // Zera o combo
            updateComboDisplay();
            updateScore();
            playFeedback(this, 'wrong');

            // Animação de erro e retorna o item
            draggedItem.classList.add('item-wrong');
            setTimeout(() => {
                draggedItem.classList.remove('item-wrong');
            }, 500);
        }
    }

    function playFeedback(zone, type) {
        if (type === 'correct') {
            correctSound.play();
            zone.classList.add('correct');
        } else {
            wrongSound.play();
            zone.classList.add('wrong');
        }
        setTimeout(() => zone.classList.remove('correct', 'wrong'), 500);
    }
    
    function updateScore() {
        scoreDisplay.innerText = score;
    }
    
    // NOVO: Atualiza o display do combo
    function updateComboDisplay(){
        comboDisplay.innerText = `${comboStreak}x`;
    }

    function checkGameEnd() {
        if (totalItems === 0) {
            clearInterval(timerInterval); // Para o cronômetro
            score += timeLeft; // Bônus por tempo restante!
            updateScore();

            Swal.fire({
                title: 'Parabéns!',
                html: `Você completou o desafio com <b>${score} pontos</b>!<br>Bônus de tempo: ${timeLeft} pontos.`,
                icon: 'success',
                confirmButtonText: 'Jogar Novamente'
            }).then(() => {
                gameArea.classList.add('hidden');
                difficultySelector.classList.remove('hidden');
            });
        }
    }
    
    // NOVO: Função de Game Over
    function gameOver(message) {
        Swal.fire({
            title: 'Fim de Jogo!',
            text: message,
            icon: 'error',
            confirmButtonText: 'Tentar Novamente'
        }).then(() => {
            gameArea.classList.add('hidden');
            difficultySelector.classList.remove('hidden');
        });
    }
});