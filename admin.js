// Check simple authentication
function checkPassword() {
    const pwd = document.getElementById('adminPassword').value;
    if (pwd === 'admin123') {
        document.getElementById('loginOverlay').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        loadAdminMenu();
    } else {
        document.getElementById('loginError').style.display = 'block';
    }
}

// Load and render menu items for editing
function loadAdminMenu() {
    const menuData = JSON.parse(localStorage.getItem('viyyalaMenuData')) || {};
    const container = document.getElementById('adminMenuLists');
    const categorySelect = document.getElementById('itemCategory');
    
    container.innerHTML = '';
    
    // Check if we need to preserve the current selected category
    const currentSelection = categorySelect.value;
    categorySelect.innerHTML = '';

    for (const [category, items] of Object.entries(menuData)) {
        // Populate the dropdown
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);

        // Render the list items below
        let itemsHtml = items.map((item, index) => {
            const imgHtml = item.img ? `<img src="${item.img}" alt="preview">` : '';
            return `
            <li>
                <div class="item-preview">
                    ${imgHtml}
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>${item.price}</small>
                    </div>
                </div>
                <div class="admin-actions">
                    <button class="btn-edit" onclick="editItem('${category}', ${index})"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn-delete" onclick="deleteItem('${category}', ${index})"><i class="fas fa-trash"></i> Delete</button>
                </div>
            </li>`;
        }).join('');

        container.innerHTML += `
            <div style="margin-bottom: 2rem;">
                <h3>${category} <button class="btn btn-outline" style="padding: 0.2rem 0.5rem; font-size: 0.8rem; margin-left: 10px; color: var(--color-primary);" onclick="deleteCategory('${category}')"><i class="fas fa-trash"></i></button></h3>
                <ul class="admin-list">
                    ${itemsHtml || '<li>No items in this category.</li>'}
                </ul>
            </div>
        `;
    }
    
    // Restore selection if it still exists
    if (currentSelection && document.querySelector(`#itemCategory option[value="${currentSelection}"]`)) {
        categorySelect.value = currentSelection;
    }
}

// Save or Update an item
function saveItem(e) {
    e.preventDefault();
    const id = document.getElementById('itemId').value;
    const category = document.getElementById('itemCategory').value;
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    const img = document.getElementById('itemImageBase64').value; // Get the compressed base64 image

    let menuData = JSON.parse(localStorage.getItem('viyyalaMenuData')) || {};

    const newItem = { name, price, img };

    if (id) {
        // Edit existing
        const [oldCat, index] = id.split('||');
        if (oldCat === category) {
            menuData[category][parseInt(index)] = newItem;
        } else {
            // Moved to new category
            menuData[oldCat].splice(parseInt(index), 1);
            if(!menuData[category]) menuData[category] = [];
            menuData[category].push(newItem);
        }
    } else {
        // Add new
        if(!menuData[category]) menuData[category] = [];
        menuData[category].push(newItem);
    }

    localStorage.setItem('viyyalaMenuData', JSON.stringify(menuData));
    resetForm();
    loadAdminMenu();
}

// Populate form for editing
function editItem(category, index) {
    const menuData = JSON.parse(localStorage.getItem('viyyalaMenuData'));
    const item = menuData[category][index];

    document.getElementById('itemId').value = `${category}||${index}`;
    document.getElementById('itemCategory').value = category;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemPrice').value = item.price;
    
    // Handle image preview for editing
    if (item.img) {
        document.getElementById('imagePreview').src = item.img;
        document.getElementById('itemImageBase64').value = item.img;
        document.getElementById('imagePreviewContainer').style.display = 'block';
    } else {
        removeImage();
    }
    document.getElementById('itemImageFile').value = '';
    
    document.getElementById('formTitle').innerText = 'Edit Item';
    document.getElementById('saveBtn').innerText = 'Update Item';
    window.scrollTo(0, 0);
}

// Delete an item
function deleteItem(category, index) {
    showConfirmModal("Delete Item", "Are you sure you want to delete this menu item?", "Yes, Delete", function() {
        let menuData = JSON.parse(localStorage.getItem('viyyalaMenuData'));
        menuData[category].splice(index, 1);
        localStorage.setItem('viyyalaMenuData', JSON.stringify(menuData));
        loadAdminMenu();
    });
}

// Reset the form
function resetForm() {
    document.getElementById('menuForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('formTitle').innerText = 'Add New Item';
    document.getElementById('saveBtn').innerText = 'Add Item';
    removeImage();
    
    // Keep the first category selected rather than blank
    const categorySelect = document.getElementById('itemCategory');
    if(categorySelect.options.length > 0) {
        categorySelect.selectedIndex = 0;
    }
}

// Add a New Category
function promptNewCategory() {
    showPromptModal("Add New Category", "Enter the name for the new category:", function(newCategoryName) {
        if (!newCategoryName || newCategoryName.trim() === "") return;
        
        const trimmedName = newCategoryName.trim();
        let menuData = JSON.parse(localStorage.getItem('viyyalaMenuData')) || {};
        
        if (menuData[trimmedName]) {
            showAlertModal("Duplicate Category", "This category already exists!");
            return;
        }
        
        // Add the new category as an empty array
        menuData[trimmedName] = [];
        localStorage.setItem('viyyalaMenuData', JSON.stringify(menuData));
        
        // Reload UI and select the new category
        loadAdminMenu();
        document.getElementById('itemCategory').value = trimmedName;
    });
}

// Delete an entire category
function deleteCategory(category) {
    let menuData = JSON.parse(localStorage.getItem('viyyalaMenuData')) || {};
    
    // Check if empty
    if (menuData[category] && menuData[category].length > 0) {
        showConfirmModal(
            "Delete Entire Category?", 
            `The "${category}" category contains ${menuData[category].length} items. Are you SURE you want to delete the whole category and all its items?`,
            "Yes, Delete All",
            function() {
                delete menuData[category];
                localStorage.setItem('viyyalaMenuData', JSON.stringify(menuData));
                loadAdminMenu();
            }
        );
    } else {
        showConfirmModal(
            "Remove Category?", 
            `Are you sure you want to remove the empty "${category}" category?`,
            "Yes, Remove",
            function() {
                delete menuData[category];
                localStorage.setItem('viyyalaMenuData', JSON.stringify(menuData));
                loadAdminMenu();
            }
        );
    }
}

// Handle Image Selection and Client-Side Compression
function previewSelectedImage(event) {
    const file = event.target.files[0];
    if (!file) {
        removeImage();
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            // Create a canvas to compress the image
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 150; // Keep thumbnail small for localStorage
            const MAX_HEIGHT = 150;
            let width = img.width;
            let height = img.height;

            // Crop to square and resize
            let sourceX = 0;
            let sourceY = 0;
            let sourceSize = Math.min(width, height);
            
            if (width > height) {
                sourceX = (width - height) / 2;
            } else {
                sourceY = (height - width) / 2;
            }

            canvas.width = MAX_WIDTH;
            canvas.height = MAX_HEIGHT;
            const ctx = canvas.getContext('2d');
            
            // Draw cropped & resized image to canvas
            ctx.drawImage(img, sourceX, sourceY, sourceSize, sourceSize, 0, 0, MAX_WIDTH, MAX_HEIGHT);

            // Compress to base64 webp or jpeg
            const dataUrl = canvas.toDataURL('image/jpeg', 0.6); // 60% quality JPEG

            document.getElementById('imagePreview').src = dataUrl;
            document.getElementById('itemImageBase64').value = dataUrl;
            document.getElementById('imagePreviewContainer').style.display = 'block';
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    document.getElementById('imagePreview').src = '';
    document.getElementById('itemImageBase64').value = '';
    document.getElementById('itemImageFile').value = '';
    document.getElementById('imagePreviewContainer').style.display = 'none';
}

// Backup data - uses Save As dialog for reliable filename
async function exportData() {
    try {
        const rawData = localStorage.getItem('viyyalaMenuData');
        if (!rawData) {
            showAlertModal("No Data", "No menu data found to backup!");
            return;
        }
        
        // Parse and stringify with indentation for readability
        const parsedData = JSON.parse(rawData);
        const formattedJson = JSON.stringify(parsedData, null, 4);
        
        // Use current date in filename
        const dateStr = new Date().toISOString().split('T')[0];
        const filename = `viyyala_menu_backup_${dateStr}.json`;

        // Use modern File System Access API (works in Edge & Chrome)
        // This opens a proper Windows "Save As" dialog
        if (window.showSaveFilePicker) {
            const handle = await window.showSaveFilePicker({
                suggestedName: filename,
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] }
                }]
            });
            const writable = await handle.createWritable();
            await writable.write(formattedJson);
            await writable.close();
            showAlertModal("Success", "Menu backup saved successfully!");
            return;
        }

        // Fallback for older browsers
        const blob = new Blob([formattedJson], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);
    } catch (e) {
        if (e.name === 'AbortError') return; // User cancelled the save dialog
        console.error("Error creating backup:", e);
        showAlertModal("Error", "Failed to create backup file. Please try again.");
    }
}

// Restore data from JSON backup
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            if (typeof data !== 'object' || Array.isArray(data)) {
                throw new Error("Invalid format structure");
            }
            
            showConfirmModal(
                "Restore Data?", 
                "This will overwrite your existing menu completely. Are you sure?", 
                "Yes, Overwrite", 
                function() {
                    localStorage.setItem('viyyalaMenuData', JSON.stringify(data));
                    loadAdminMenu();
                    showAlertModal("Success", "Menu data has been successfully restored!");
                }
            );
            
        } catch (error) {
            showAlertModal("Error", "The uploaded file is not a valid JSON menu backup.");
        }
        document.getElementById('importDataInput').value = ''; // Reset file input
    };
    reader.readAsText(file);
}

// Allow pressing enter on password field
document.getElementById('adminPassword').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        checkPassword();
    }
});

// --- Modal System Helpers ---
let promptCallback = null;
let confirmCallback = null;

function showPromptModal(title, text, callback) {
    document.getElementById('promptModalTitle').innerText = title;
    document.getElementById('promptModalText').innerText = text;
    document.getElementById('promptModalInput').value = '';
    document.getElementById('promptModal').style.display = 'flex';
    promptCallback = callback;
    setTimeout(() => document.getElementById('promptModalInput').focus(), 100);
}

function confirmPromptModal() {
    const val = document.getElementById('promptModalInput').value;
    closeModal('promptModal');
    if (promptCallback) promptCallback(val);
}

document.getElementById('promptModalInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') confirmPromptModal();
});

function showConfirmModal(title, text, btnText, callback) {
    document.getElementById('confirmModalTitle').innerText = title;
    document.getElementById('confirmModalText').innerText = text;
    document.getElementById('confirmModalYesBtn').innerText = btnText;
    document.getElementById('confirmModal').style.display = 'flex';
    confirmCallback = callback;
}

document.getElementById('confirmModalYesBtn').onclick = function() {
    closeModal('confirmModal');
    if (confirmCallback) confirmCallback();
};

function showAlertModal(title, text) {
    document.getElementById('alertModalTitle').innerText = title;
    document.getElementById('alertModalText').innerText = text;
    document.getElementById('alertModal').style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}
