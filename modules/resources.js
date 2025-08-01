document.addEventListener('DOMContentLoaded', () => {
    // Check for PDF.js
    if (typeof pdfjsLib === 'undefined') {
        alert('Error: PDF.js library not found.');
        return;
    }
    const { pdfjsLib } = globalThis;
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.172/pdf.worker.min.mjs`;

    // DOM Elements
    const uploadBtn = document.getElementById('upload-btn');
    const resourceUploadInput = document.getElementById('resource-upload');
    const uploadDetails = document.getElementById('upload-details');
    const resourceTitleInput = document.getElementById('resource-title');
    const resourceTagsInput = document.getElementById('resource-tags');
    const saveResourceBtn = document.getElementById('save-resource-btn');
    const resourcesList = document.getElementById('resources-list');
    const searchInput = document.getElementById('search-resources');
    const viewerWelcome = document.getElementById('viewer-welcome');
    const imageViewer = document.getElementById('image-viewer');
    const imageDisplay = document.getElementById('image-display');
    const pdfViewer = document.getElementById('pdf-viewer');
    const pdfCanvas = document.getElementById('pdf-canvas');
    const pdfPrevBtn = document.getElementById('pdf-prev');
    const pdfNextBtn = document.getElementById('pdf-next');
    const pdfPageNum = document.getElementById('pdf-page-num');
    const pdfPageCount = document.getElementById('pdf-page-count');

    // State
    let db;
    let currentFile;
    let pdfDoc = null;
    let pageNum = 1;

    // --- IndexedDB Setup ---
    const request = indexedDB.open('StudyOS_Resources', 1);

    request.onerror = (event) => {
        console.error('Database error:', event.target.errorCode);
    };

    request.onupgradeneeded = (event) => {
        db = event.target.result;
        const objectStore = db.createObjectStore('resources', { keyPath: 'id', autoIncrement: true });
        objectStore.createIndex('title', 'title', { unique: false });
        objectStore.createIndex('tags', 'tags', { multiEntry: true });
    };

    request.onsuccess = (event) => {
        db = event.target.result;
        renderResourcesList();
    };

    // --- File Handling ---
    uploadBtn.addEventListener('click', () => resourceUploadInput.click());
    resourceUploadInput.addEventListener('change', (e) => {
        currentFile = e.target.files[0];
        if (currentFile) {
            resourceTitleInput.value = currentFile.name;
            uploadDetails.classList.remove('hidden');
        }
    });

    saveResourceBtn.addEventListener('click', () => {
        if (!currentFile) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const resource = {
                title: resourceTitleInput.value.trim(),
                tags: resourceTagsInput.value.split(',').map(t => t.trim()).filter(Boolean),
                type: currentFile.type,
                data: e.target.result,
                lastOpened: new Date(),
                viewCount: 0
            };

            const transaction = db.transaction(['resources'], 'readwrite');
            const objectStore = transaction.objectStore('resources');
            const request = objectStore.add(resource);

            request.onsuccess = () => {
                alert('Resource saved!');
                renderResourcesList();
                uploadDetails.classList.add('hidden');
                resourceTitleInput.value = '';
                resourceTagsInput.value = '';
                currentFile = null;
            };
            request.onerror = (event) => console.error('Error saving resource:', event.target.errorCode);
        };
        reader.readAsArrayBuffer(currentFile);
    });

    // --- Resource Listing & Display ---
    const renderResourcesList = (filter = '') => {
        const transaction = db.transaction(['resources'], 'readonly');
        const objectStore = transaction.objectStore('resources');
        const request = objectStore.getAll();

        request.onsuccess = (event) => {
            resourcesList.innerHTML = '';
            const allResources = event.target.result;
            const filtered = allResources.filter(r =>
                r.title.toLowerCase().includes(filter.toLowerCase()) ||
                r.tags.join(',').toLowerCase().includes(filter.toLowerCase())
            );

            filtered.forEach(resource => {
                const li = document.createElement('li');
                li.textContent = resource.title;
                li.dataset.id = resource.id;
                resourcesList.appendChild(li);
            });
        };
    };

    resourcesList.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            const id = Number(e.target.dataset.id);
            loadResource(id);
        }
    });

    searchInput.addEventListener('input', () => renderResourcesList(searchInput.value));

    const loadResource = (id) => {
        const transaction = db.transaction(['resources'], 'readonly');
        const objectStore = transaction.objectStore('resources');
        const request = objectStore.get(id);

        request.onsuccess = (event) => {
            const resource = event.target.result;
            viewerWelcome.classList.add('hidden');
            imageViewer.classList.add('hidden');
            pdfViewer.classList.add('hidden');

            if (resource.type.startsWith('image/')) {
                const blob = new Blob([resource.data], { type: resource.type });
                imageDisplay.src = URL.createObjectURL(blob);
                imageViewer.classList.remove('hidden');
            } else if (resource.type === 'application/pdf') {
                pdfViewer.classList.remove('hidden');
                renderPdf(resource.data);
            }
        };
    };

    // --- PDF Viewer Logic ---
    const renderPdf = (pdfData) => {
        const loadingTask = pdfjsLib.getDocument({ data: pdfData });
        loadingTask.promise.then(pdf => {
            pdfDoc = pdf;
            pdfPageCount.textContent = pdf.numPages;
            pageNum = 1;
            renderPage(pageNum);
        });
    };

    const renderPage = (num) => {
        pdfDoc.getPage(num).then(page => {
            const viewport = page.getViewport({ scale: 1.5 });
            const context = pdfCanvas.getContext('2d');
            pdfCanvas.height = viewport.height;
            pdfCanvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            page.render(renderContext);
        });
        pdfPageNum.textContent = num;
    };

    const queueRenderPage = (num) => {
        if (pdfDoc && num >= 1 && num <= pdfDoc.numPages) {
            pageNum = num;
            renderPage(pageNum);
        }
    };

    pdfPrevBtn.addEventListener('click', () => queueRenderPage(pageNum - 1));
    pdfNextBtn.addEventListener('click', () => queueRenderPage(pageNum + 1));

    // Initial load
    // renderResourcesList is called on db success
});
