document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const mapsList = document.getElementById('maps-list');
    const newMapNameInput = document.getElementById('new-map-name');
    const addMapBtn = document.getElementById('add-map-btn');
    const addNodeBtn = document.getElementById('add-node-btn');
    const removeNodeBtn = document.getElementById('remove-node-btn');
    const saveMapBtn = document.getElementById('save-map-btn');
    const exportPngBtn = document.getElementById('export-png-btn');
    const jsmindContainer = document.getElementById('jsmind-container');

    // State
    let mindMaps = JSON.parse(localStorage.getItem('mindMaps') || '{}');
    let selectedMapId = null;
    let jm = null;

    // --- jsMind Initialization ---
    const options = {
        container: 'jsmind-container',
        theme: 'primary', // a custom theme name, or default like 'orange'
        editable: true,
    };
    jm = new jsMind(options);

    // --- Map Management ---
    const saveMaps = () => localStorage.setItem('mindMaps', JSON.stringify(mindMaps));

    const renderMapsList = () => {
        mapsList.innerHTML = '';
        Object.keys(mindMaps).forEach(id => {
            const li = document.createElement('li');
            li.textContent = mindMaps[id].name;
            li.dataset.id = id;
            if (id === selectedMapId) {
                li.classList.add('active');
            }
            mapsList.appendChild(li);
        });
    };

    const loadMap = (id) => {
        if (!mindMaps[id]) return;
        selectedMapId = id;
        jm.show(mindMaps[id].data);
        renderMapsList();
    };

    addMapBtn.addEventListener('click', () => {
        const name = newMapNameInput.value.trim();
        if (name && !Object.values(mindMaps).some(m => m.name === name)) {
            const id = Date.now().toString();
            mindMaps[id] = {
                name: name,
                data: {
                    meta: { name: name, author: 'user', version: '0.1' },
                    format: 'node_tree',
                    data: { id: 'root', topic: name, children: [] }
                }
            };
            saveMaps();
            newMapNameInput.value = '';
            loadMap(id);
        } else {
            alert('Please enter a unique name for the new mind map.');
        }
    });

    mapsList.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            loadMap(e.target.dataset.id);
        }
    });

    saveMapBtn.addEventListener('click', () => {
        if (selectedMapId) {
            mindMaps[selectedMapId].data = jm.get_data('node_tree');
            saveMaps();
            alert('Mind map saved!');
        } else {
            alert('No mind map selected to save.');
        }
    });

    // --- Node Operations ---
    const getNewNodeId = () => 'jm_' + Date.now();

    addNodeBtn.addEventListener('click', () => {
        const selectedNode = jm.get_selected_node();
        if (!selectedNode) {
            alert('Please select a node first.');
            return;
        }
        const nodeId = getNewNodeId();
        const topic = prompt('Enter node text:', 'New Node');
        if (topic) {
            jm.add_node(selectedNode, nodeId, topic);
        }
    });

    removeNodeBtn.addEventListener('click', () => {
        const selectedNode = jm.get_selected_node();
        if (!selectedNode || selectedNode.isroot) {
            alert('Please select a non-root node to remove.');
            return;
        }
        jm.remove_node(selectedNode);
    });

    // --- Export ---
    exportPngBtn.addEventListener('click', () => {
        if (typeof html2canvas === 'undefined') {
            alert('Error: html2canvas library not found.');
            return;
        }
        html2canvas(jsmindContainer).then(canvas => {
            const image = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `${mindMaps[selectedMapId]?.name || 'mindmap'}.png`;
            link.href = image;
            link.click();
        });
    });

    // --- Initial Load ---
    const firstMapId = Object.keys(mindMaps)[0];
    if (firstMapId) {
        loadMap(firstMapId);
    } else {
        jm.show({
            meta: { name: "New Map", author: 'user', version: '0.1' },
            format: 'node_tree',
            data: { id: 'root', topic: 'My First Mind Map' }
        });
    }
    renderMapsList();
});
