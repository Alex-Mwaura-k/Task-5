// 1. JSON stored contacts
const jsonContacts = [
    { 
        name: "Brian Otieno", 
        email: "botienoke@gmail.com", 
        phone: "+254712345678" 
    },
    { 
        name: "Stacy Wanjiku", 
        email: "wanjikustacy126@outlook.com", 
        phone: "+254722987654" 
    },
    { 
        name: "Alex Mwaura", 
        email: "kmwaura@stu.kemu.ac.ke", 
        phone: "+254729497152" 
    }
];
// Local Storage Logic - browser for demonstratins
let contacts = JSON.parse(localStorage.getItem('myContacts')) || jsonContacts;
function saveToStorage() {
    localStorage.setItem('myContacts', JSON.stringify(contacts));
}
// 2. Toast warnings
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('success', 'error');
    toast.classList.add(type, 'show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}
// 3. Modal Logic
const modal = document.getElementById('confirmModal');
const targetNameEl = document.getElementById('deleteTargetName');
let contactToDelete = null;
function openModal(name) {
    contactToDelete = name;
    targetNameEl.textContent = name;
    modal.classList.add('active');
}
function closeModal() {
    contactToDelete = null;
    modal.classList.remove('active');
}
document.getElementById('cancelDelete').addEventListener('click', closeModal);
document.getElementById('confirmDeleteBtn').addEventListener('click', function() {
    if (contactToDelete) {
        contacts = contacts.filter(contact => contact.name !== contactToDelete);
        saveToStorage();
        renderTable();
        closeModal();
        document.getElementById('removeNameInput').value = ''; // Clear search input
        showToast("Contact deleted successfully!", "success");
    }
});
// 4. Render Table with the JSON data
const tableBody = document.getElementById('tableBody');
function renderTable() {
    tableBody.innerHTML = '';
    contacts.forEach((contact) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${contact.name}</td>
            <td>${contact.email}</td>
            <td>${contact.phone}</td>
            <td><button class="btn-danger action-btn" onclick="requestDelete('${contact.name}')">Delete</button></td>
        `;
        tableBody.appendChild(row);
    });
}
// 5. Validating inputs
function isValidEmail(email) {
    // Basic email format validation
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}
function isValidPhone(phone) {
    const cleanedPhone = phone.replace(/[\s\-\(\)]/g, '');
    const phoneRegex = /^\+[1-9]\d{6,14}$/;
    return phoneRegex.test(cleanedPhone);
}
// 6. Adding Contacts
document.getElementById('addContactForm').addEventListener('submit', function(e) {
    e.preventDefault(); 
    const nameInput = document.getElementById('name').value.trim();
    const emailInput = document.getElementById('email').value.trim().toLowerCase();
    const phoneField = document.getElementById('phone');
    const phoneInput = phoneField.value.trim();
    const phoneErrorEl = document.getElementById('phoneError');
    if (phoneErrorEl) {
        phoneField.classList.remove('invalid');
        phoneErrorEl.classList.remove('visible');
    }
    if (!nameInput || !emailInput || !phoneInput) {
        showToast("Please fill in all fields.", "error");
        return;
    }
    if (!isValidEmail(emailInput)) {
        showToast("Please enter a valid email address.", "error");
        return;
    }
    if (!isValidPhone(phoneInput)) {
        if (phoneErrorEl) {
            phoneField.classList.add('invalid');
            phoneErrorEl.classList.add('visible');
        }
        showToast("Invalid phone number format.", "error");
        return;
    }
    // Checking for Duplicate contacts
    const cleanedNewPhone = phoneInput.replace(/[\s\-\(\)]/g, '');
    const isDuplicate = contacts.some(c => c.phone.replace(/[\s\-\(\)]/g, '') === cleanedNewPhone);
    if (isDuplicate) {
        showToast("This phone number is already saved!", "error");
        return;
    }
    contacts.push({ name: nameInput, email: emailInput, phone: phoneInput });
    saveToStorage();
    renderTable();
    this.reset(); 
    showToast("Contact added successfully!", "success");
});
// 7. Searching & Autocomplete for removing/deleting
const searchInput = document.getElementById('removeNameInput');
const suggestionsBox = document.getElementById('searchSuggestions');
searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();
    suggestionsBox.innerHTML = '';  
    if (!query) {
        suggestionsBox.classList.remove('active');
        return;
    }
    const matches = contacts.filter(c => 
        c.name.toLowerCase().includes(query) || 
        c.phone.toLowerCase().includes(query)
    );
    if (matches.length > 0) {
        matches.forEach(match => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.textContent = `${match.name} - ${match.phone}`;
            div.addEventListener('click', () => {
                searchInput.value = match.name; 
                suggestionsBox.classList.remove('active');
            });
            suggestionsBox.appendChild(div);
        });
        suggestionsBox.classList.add('active');
    } else {
        suggestionsBox.classList.remove('active');
    }
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-group')) {
        suggestionsBox.classList.remove('active');
    }
});
// 8. Handle Removing
document.getElementById('removeBtn').addEventListener('click', function() {
    const nameToRemove = searchInput.value.trim();
    if (!nameToRemove) {
        showToast("Please enter a name to remove.", "error");
        return;
    }
    const exactMatch = contacts.find(c => c.name.toLowerCase() === nameToRemove.toLowerCase());
    if (!exactMatch) {
        showToast("Contact not found! choose available name.", "error");
    } else {
        openModal(exactMatch.name); 
    }
});
// 9. Remove Contact in Table Button
window.requestDelete = function(nameToDelete) {
    openModal(nameToDelete);
};
// return
renderTable();