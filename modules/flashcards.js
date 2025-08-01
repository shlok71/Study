document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const decksList = document.getElementById('decks-list');
    const newDeckNameInput = document.getElementById('new-deck-name');
    const addDeckBtn = document.getElementById('add-deck');
    const currentDeckName = document.getElementById('current-deck-name');
    const deckStats = document.getElementById('deck-stats');
    const deleteDeckBtn = document.getElementById('delete-deck');
    const cardFrontInput = document.getElementById('card-front');
    const cardBackInput = document.getElementById('card-back');
    const addCardBtn = document.getElementById('add-card');
    const startStudyBtn = document.getElementById('start-study');
    const deckView = document.getElementById('deck-view');
    const studyView = document.getElementById('study-view');
    const studyCardFront = document.querySelector('.study-card-front');
    const studyCardBack = document.querySelector('.study-card-back');
    const studyCard = document.querySelector('.study-card');
    const revealAnswerBtn = document.getElementById('reveal-answer');
    const difficultyButtons = document.getElementById('difficulty-buttons');
    const endStudyBtn = document.getElementById('end-study');
    const exportDeckBtn = document.getElementById('export-deck');
    const importDeckBtn = document.getElementById('import-deck');

    // State
    let decks = JSON.parse(localStorage.getItem('flashcardDecks') || '{}');
    let currentDeckId = null;
    let currentStudySession = null;

    // --- Deck Management ---
    const saveDecks = () => localStorage.setItem('flashcardDecks', JSON.stringify(decks));

    const decksListCarousel = document.getElementById('decks-list-carousel');

    const renderDecksList = () => {
        decksListCarousel.innerHTML = '';
        if (Object.keys(decks).length === 0) {
            decksListCarousel.innerHTML = '<p>No decks yet. Add one!</p>';
            return;
        }
        Object.keys(decks).forEach(id => {
            const deck = decks[id];
            const card = document.createElement('div');
            card.className = 'deck-card card';
            card.textContent = deck.name;
            card.dataset.id = id;
            if (id === currentDeckId) {
                card.classList.add('active');
            }
            decksListCarousel.appendChild(card);
        });
    };

    const selectDeck = (id) => {
        currentDeckId = id;
        if (currentDeckId) {
            currentDeckName.textContent = decks[currentDeckId].name;
            document.getElementById('add-card-form').classList.remove('hidden');
            document.querySelector('.deck-controls').classList.remove('hidden');
        } else {
            currentDeckName.textContent = 'Select a Deck';
            document.getElementById('add-card-form').classList.add('hidden');
            document.querySelector('.deck-controls').classList.add('hidden');
        }
        renderDecksList();
        updateDeckStats();
    };

    addDeckBtn.addEventListener('click', () => {
        const name = newDeckNameInput.value.trim();
        if (name) {
            const id = Date.now().toString();
            decks[id] = { name, cards: [] };
            saveDecks();
            newDeckNameInput.value = '';
            selectDeck(id);
        }
    });

    decksListCarousel.addEventListener('click', (e) => {
        const card = e.target.closest('.deck-card');
        if (card) {
            selectDeck(card.dataset.id);
        }
    });

    deleteDeckBtn.addEventListener('click', () => {
        if (currentDeckId && confirm('Are you sure you want to delete this deck?')) {
            delete decks[currentDeckId];
            saveDecks();
            currentDeckId = null;
            selectDeck(null);
        }
    });

    const updateDeckStats = () => {
        if (!currentDeckId) {
            deckStats.innerHTML = '';
            return;
        }
        const deck = decks[currentDeckId];
        const dueCards = deck.cards.filter(c => new Date(c.dueDate) <= new Date()).length;
        deckStats.innerHTML = `<p>${deck.cards.length} cards total</p><p>${dueCards} cards due for review</p>`;
    };


    // --- Card Management ---
    addCardBtn.addEventListener('click', () => {
        if (!currentDeckId) return;
        const front = cardFrontInput.value.trim();
        const back = cardBackInput.value.trim();
        if (front && back) {
            decks[currentDeckId].cards.push({
                id: Date.now().toString(),
                front,
                back,
                easeFactor: 2.5,
                interval: 0,
                dueDate: new Date().toISOString()
            });
            saveDecks();
            cardFrontInput.value = '';
            cardBackInput.value = '';
            updateDeckStats();
        }
    });

    // --- Study Mode & SRS ---
    startStudyBtn.addEventListener('click', () => {
        if (!currentDeckId || decks[currentDeckId].cards.length === 0) {
            alert('Select a deck with cards to study.');
            return;
        }
        deckView.classList.add('hidden');
        studyView.classList.remove('hidden');
        const dueCards = decks[currentDeckId].cards.filter(c => new Date(c.dueDate) <= new Date());
        currentStudySession = {
            cards: dueCards.sort(() => Math.random() - 0.5), // Shuffle
            currentIndex: 0
        };
        showNextCard();
    });

    const showNextCard = () => {
        studyCard.classList.remove('is-flipped');
        revealAnswerBtn.classList.remove('hidden');
        difficultyButtons.classList.add('hidden');

        if (currentStudySession.currentIndex >= currentStudySession.cards.length) {
            endStudySession();
            alert('No more cards to review for now!');
            return;
        }
        const card = currentStudySession.cards[currentStudySession.currentIndex];
        studyCardFront.textContent = card.front;
        studyCardBack.textContent = card.back;
    };

    revealAnswerBtn.addEventListener('click', () => {
        studyCard.classList.add('is-flipped');
        revealAnswerBtn.classList.add('hidden');
        difficultyButtons.classList.remove('hidden');
    });

    difficultyButtons.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') return;
        const rating = parseInt(e.target.dataset.rating, 10);
        processCardReview(rating);
        currentStudySession.currentIndex++;
        showNextCard();
    });

    const processCardReview = (rating) => {
        const card = currentStudySession.cards[currentStudySession.currentIndex];

        if (rating < 3) { // If rating is "Again"
            card.interval = 0;
        } else {
            card.easeFactor = Math.max(1.3, card.easeFactor + 0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02));
            if (card.interval === 0) {
                card.interval = 1;
            } else if (card.interval === 1) {
                card.interval = 6;
            } else {
                card.interval = Math.round(card.interval * card.easeFactor);
            }
        }

        const newDueDate = new Date();
        newDueDate.setDate(newDueDate.getDate() + card.interval);
        card.dueDate = newDueDate.toISOString();

        saveDecks();
    };

    const endStudySession = () => {
        deckView.classList.remove('hidden');
        studyView.classList.add('hidden');
        currentStudySession = null;
        updateDeckStats();
    };

    endStudyBtn.addEventListener('click', endStudySession);

    // --- Import/Export ---
    exportDeckBtn.addEventListener('click', () => {
        if (!currentDeckId) {
            alert('Please select a deck to export.');
            return;
        }
        const deck = decks[currentDeckId];
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(deck, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${deck.name}_deck.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    });

    importDeckBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = e => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.readAsText(file, 'UTF-8');
            reader.onload = readerEvent => {
                try {
                    const newDeck = JSON.parse(readerEvent.target.result);
                    if (newDeck.name && Array.isArray(newDeck.cards)) {
                        const id = Date.now().toString();
                        decks[id] = newDeck;
                        saveDecks();
                        selectDeck(id);
                        alert('Deck imported successfully!');
                    } else {
                        alert('Invalid deck format.');
                    }
                } catch (error) {
                    alert('Failed to import deck.');
                }
            }
        }
        input.click();
    });

    const claudeCardGeneratorBtn = document.getElementById('claude-card-generator');
    claudeCardGeneratorBtn.addEventListener('click', async () => {
        if (!currentDeckId) {
            alert('Please select a deck to add cards to.');
            return;
        }

        const noteTitle = prompt('Enter the title of the note to generate flashcards from:');
        if (!noteTitle) return;

        const notes = JSON.parse(localStorage.getItem('notes') || '{}');
        const note = Object.values(notes).find(n => n.title.toLowerCase() === noteTitle.toLowerCase());

        if (!note) {
            alert(`Note with title "${noteTitle}" not found.`);
            return;
        }

        // A very basic way to get text from Quill's Delta format
        const noteText = note.content.ops.map(op => op.insert).join('');

        claudeCardGeneratorBtn.textContent = 'Generating...';
        claudeCardGeneratorBtn.disabled = true;

        const result = await MANUS_API.generateFlashcards(noteText);

        if (result && result.flashcards) {
            result.flashcards.forEach(card => {
                decks[currentDeckId].cards.push({
                    id: Date.now().toString() + Math.random(),
                    front: card.front,
                    back: card.back,
                    easeFactor: 2.5,
                    interval: 0,
                    dueDate: new Date().toISOString()
                });
            });
            saveDecks();
            updateDeckStats();
            alert(`${result.flashcards.length} flashcards generated and added to the deck!`);
        } else {
            alert('Could not generate flashcards.');
        }

        claudeCardGeneratorBtn.textContent = 'Generate with AI';
        claudeCardGeneratorBtn.disabled = false;
    });

    // Initial Load
    selectDeck(null);
});
