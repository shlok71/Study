document.addEventListener('DOMContentLoaded', () => {
    const toolbarOptions = [
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block'],
        [{ 'header': 1 }, { 'header': 2 }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'script': 'sub'}, { 'script': 'super' }],
        [{ 'indent': '-1'}, { 'indent': '+1' }],
        [{ 'direction': 'rtl' }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'font': [] }],
        [{ 'align': [] }],
        ['clean']
    ];

    const quill = new Quill('#editor', {
        modules: {
            toolbar: toolbarOptions
        },
        theme: 'snow'
    });

    const notesList = document.getElementById('notes-list');
    const noteTitleInput = document.getElementById('note-title');
    const noteTagsInput = document.getElementById('note-tags');
    const newNoteBtn = document.getElementById('new-note');
    const saveNoteBtn = document.getElementById('save-note');
    const deleteNoteBtn = document.getElementById('delete-note');
    const searchInput = document.getElementById('search-notes');

    let currentNoteId = null;
    let autoSaveTimer;

    const getNotes = () => {
        return JSON.parse(localStorage.getItem('notes') || '{}');
    };

    const saveNotes = (notes) => {
        localStorage.setItem('notes', JSON.stringify(notes));
    };

    const renderNotesList = (filter = '') => {
        const notes = getNotes();
        notesList.innerHTML = '';
        Object.keys(notes)
            .filter(id => notes[id].title.toLowerCase().includes(filter.toLowerCase()) || notes[id].tags.join(',').toLowerCase().includes(filter.toLowerCase()))
            .forEach(id => {
                const note = notes[id];
                const li = document.createElement('li');
                li.textContent = note.title;
                li.dataset.id = id;
                if (id === currentNoteId) {
                    li.classList.add('active');
                }
                notesList.appendChild(li);
            });
    };

    const loadNote = (id) => {
        const notes = getNotes();
        if (notes[id]) {
            const note = notes[id];
            noteTitleInput.value = note.title;
            noteTagsInput.value = note.tags.join(', ');
            quill.setContents(note.content);
            currentNoteId = id;
            renderNotesList();
        }
    };

    const saveCurrentNote = () => {
        const notes = getNotes();
        const title = noteTitleInput.value.trim();
        const tags = noteTagsInput.value.split(',').map(tag => tag.trim()).filter(Boolean);
        const content = quill.getContents();

        if (!title) {
            alert('Please enter a title for your note.');
            return;
        }

        if (currentNoteId && !notes[currentNoteId]) {
            // If the note was deleted from another tab, treat as new
            currentNoteId = null;
        }

        const isNewNote = currentNoteId === null;
        if (isNewNote) {
            currentNoteId = Date.now().toString();
        }

        notes[currentNoteId] = {
            title,
            tags,
            content,
            lastModified: new Date().toISOString()
        };

        saveNotes(notes);

        if (isNewNote) {
            GAMIFICATION.addXP(5);
            if (Object.keys(notes).length >= 10) {
                GAMIFICATION.unlockAchievement('10_NOTES');
            }
        }
        renderNotesList();
        console.log('Note saved!');
    };

    const newNote = () => {
        currentNoteId = null;
        noteTitleInput.value = '';
        noteTagsInput.value = '';
        quill.setContents([]);
        renderNotesList();
    };

    const deleteCurrentNote = () => {
        if (currentNoteId === null) {
            alert('No note selected to delete.');
            return;
        }

        if (!confirm('Are you sure you want to delete this note?')) {
            return;
        }

        const notes = getNotes();
        delete notes[currentNoteId];
        saveNotes(notes);
        newNote();
    };

    notesList.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            loadNote(e.target.dataset.id);
        }
    });

    newNoteBtn.addEventListener('click', newNote);
    saveNoteBtn.addEventListener('click', saveCurrentNote);
    deleteNoteBtn.addEventListener('click', deleteCurrentNote);
    searchInput.addEventListener('input', () => renderNotesList(searchInput.value));

    quill.on('text-change', () => {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = setTimeout(saveCurrentNote, 2000); // Auto-save after 2 seconds of inactivity
    });

    const exportNoteBtn = document.getElementById('export-note');
    const importNoteBtn = document.getElementById('import-note');

    const exportNotes = () => {
        const notes = getNotes();
        if (Object.keys(notes).length === 0) {
            alert('No notes to export.');
            return;
        }
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "studyos_notes_export.json");
        document.body.appendChild(downloadAnchorNode); // required for firefox
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const importNotes = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = e => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.readAsText(file, 'UTF-8');
            reader.onload = readerEvent => {
                try {
                    const content = readerEvent.target.result;
                    const newNotes = JSON.parse(content);
                    if (confirm('This will merge the imported notes with your existing notes. Continue?')) {
                        const existingNotes = getNotes();
                        const mergedNotes = { ...existingNotes, ...newNotes };
                        saveNotes(mergedNotes);
                        renderNotesList();
                        alert('Notes imported successfully!');
                    }
                } catch (error) {
                    alert('Failed to import notes. Please make sure it is a valid JSON file.');
                    console.error(error);
                }
            }
        }
        input.click();
    };

    exportNoteBtn.addEventListener('click', exportNotes);
    importNoteBtn.addEventListener('click', importNotes);

    const manusSummarizeBtn = document.getElementById('manus-summarize-btn');
    manusSummarizeBtn.addEventListener('click', async () => {
        const text = quill.getText();
        if (text.trim().length < 100) { // Require a minimum length for a useful summary
            alert('Please write more content before summarizing.');
            return;
        }

        manusSummarizeBtn.textContent = 'Summarizing...';
        manusSummarizeBtn.disabled = true;

        const result = await MANUS_API.summarizeText(text);

        if (result && result.summary) {
            const summaryHeader = { insert: '\n\n--- Manus Summary ---\n', attributes: { bold: true } };
            const summaryText = { insert: result.summary + '\n' };
            const delta = new Delta().insert(quill.getContents().ops).insert(summaryHeader).insert(summaryText);
            quill.setContents(delta);
        } else {
            alert('Could not generate a summary.');
        }

        manusSummarizeBtn.textContent = 'Summarize with Manus';
        manusSummarizeBtn.disabled = false;
    });


    // Initial load
    renderNotesList();
});
