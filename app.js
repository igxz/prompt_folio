// State
let prompts = [];
let currentEditingId = null;

// DOM Elements
const promptsGrid = document.getElementById('promptsGrid');
const searchInput = document.getElementById('searchInput');
const addPromptBtn = document.getElementById('addPromptBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const promptModal = document.getElementById('promptModal');
const variableModal = document.getElementById('variableModal');
const toast = document.getElementById('toast');

// Modal Elements
const promptTitleInput = document.getElementById('promptTitle');
const promptTagsInput = document.getElementById('promptTags');
const promptContentInput = document.getElementById('promptContent');
const savePromptBtn = document.getElementById('savePromptBtn');
const promptModalTitle = document.getElementById('promptModalTitle');
const variableInputsContainer = document.getElementById('variableInputs');
const copyFilledBtn = document.getElementById('copyFilledBtn');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadPrompts();
    renderPrompts();
    setupEventListeners();
    setupTheme();
});

// Event Listeners
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        renderPrompts(e.target.value);
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
    });

    // Modals
    addPromptBtn.addEventListener('click', () => openPromptModal());
    
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            promptModal.classList.add('hidden');
            variableModal.classList.add('hidden');
        });
    });

    promptModal.addEventListener('click', (e) => {
        if (e.target === promptModal) promptModal.classList.add('hidden');
    });

    variableModal.addEventListener('click', (e) => {
        if (e.target === variableModal) variableModal.classList.add('hidden');
    });

    // Save Prompt
    savePromptBtn.addEventListener('click', savePrompt);

    // Theme Toggle
    themeToggleBtn.addEventListener('click', toggleTheme);
}

// Data Management
function loadPrompts() {
    const storedPrompts = localStorage.getItem('prompts');
    if (storedPrompts) {
        prompts = JSON.parse(storedPrompts);
    } else {
        // Load initial seed data if empty
        prompts = [
            {
                id: '1',
                title: 'Code Refactoring',
                content: 'Refactor the following {{language}} code to be more readable and efficient:\n\n```\n{{code}}\n```',
                tags: ['coding', 'refactoring']
            },
            {
                id: '2',
                title: 'Email Professional',
                content: 'Rewrite this email to be more professional and concise. The recipient is {{recipient}}.\n\nEmail draft:\n{{draft}}',
                tags: ['writing', 'email']
            }
        ];
        savePromptsToStorage();
    }
}

function savePromptsToStorage() {
    localStorage.setItem('prompts', JSON.stringify(prompts));
}

// Rendering
function renderPrompts(filter = '') {
    promptsGrid.innerHTML = '';
    
    const filteredPrompts = prompts.filter(prompt => {
        const search = filter.toLowerCase();
        return prompt.title.toLowerCase().includes(search) || 
               prompt.content.toLowerCase().includes(search) ||
               prompt.tags.some(tag => tag.toLowerCase().includes(search));
    });

    filteredPrompts.forEach(prompt => {
        const card = document.createElement('div');
        card.className = 'prompt-card';
        card.onclick = (e) => {
            if (!e.target.closest('.card-actions')) {
                handlePromptClick(prompt);
            }
        };

        const tagsHtml = prompt.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        card.innerHTML = `
            <div class="card-header">
                <h3 class="card-title">${prompt.title}</h3>
                <div class="card-actions">
                    <button class="card-action-btn edit-btn" title="Edit">✎</button>
                    <button class="card-action-btn delete-btn" title="Delete">🗑</button>
                </div>
            </div>
            <div class="card-preview">${escapeHtml(prompt.content)}</div>
            <div class="card-tags">${tagsHtml}</div>
        `;

        // Attach event listeners to buttons
        const editBtn = card.querySelector('.edit-btn');
        editBtn.onclick = (e) => {
            e.stopPropagation();
            openPromptModal(prompt);
        };

        const deleteBtn = card.querySelector('.delete-btn');
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deletePrompt(prompt.id);
        };

        promptsGrid.appendChild(card);
    });
}

// Logic
function handlePromptClick(prompt) {
    const variables = extractVariables(prompt.content);
    
    if (variables.length > 0) {
        openVariableModal(prompt, variables);
    } else {
        copyToClipboard(prompt.content);
    }
}

function extractVariables(content) {
    const regex = /{{([^}]+)}}/g;
    const variables = new Set();
    let match;
    while ((match = regex.exec(content)) !== null) {
        variables.add(match[1].trim());
    }
    return Array.from(variables);
}

function openVariableModal(prompt, variables) {
    variableInputsContainer.innerHTML = '';
    
    variables.forEach(variable => {
        const div = document.createElement('div');
        div.className = 'form-group';
        div.innerHTML = `
            <label>${variable}</label>
            <textarea class="variable-input" data-var="${variable}" rows="2"></textarea>
        `;
        variableInputsContainer.appendChild(div);
    });

    // Focus first input
    setTimeout(() => {
        const firstInput = variableInputsContainer.querySelector('textarea');
        if (firstInput) firstInput.focus();
    }, 100);

    copyFilledBtn.onclick = () => {
        let filledContent = prompt.content;
        const inputs = variableInputsContainer.querySelectorAll('.variable-input');
        
        inputs.forEach(input => {
            const variable = input.dataset.var;
            const value = input.value;
            // Global replace
            filledContent = filledContent.split(`{{${variable}}}`).join(value);
        });

        copyToClipboard(filledContent);
        variableModal.classList.add('hidden');
    };

    variableModal.classList.remove('hidden');
}

function openPromptModal(prompt = null) {
    if (prompt) {
        currentEditingId = prompt.id;
        promptModalTitle.textContent = 'Edit Prompt';
        promptTitleInput.value = prompt.title;
        promptTagsInput.value = prompt.tags.join(', ');
        promptContentInput.value = prompt.content;
    } else {
        currentEditingId = null;
        promptModalTitle.textContent = 'New Prompt';
        promptTitleInput.value = '';
        promptTagsInput.value = '';
        promptContentInput.value = '';
    }
    promptModal.classList.remove('hidden');
    promptTitleInput.focus();
}

function savePrompt() {
    const title = promptTitleInput.value.trim();
    const content = promptContentInput.value.trim();
    const tags = promptTagsInput.value.split(',').map(t => t.trim()).filter(t => t);

    if (!title || !content) {
        alert('Title and Content are required');
        return;
    }

    if (currentEditingId) {
        const index = prompts.findIndex(p => p.id === currentEditingId);
        if (index !== -1) {
            prompts[index] = { ...prompts[index], title, content, tags };
        }
    } else {
        const newPrompt = {
            id: Date.now().toString(),
            title,
            content,
            tags
        };
        prompts.unshift(newPrompt);
    }

    savePromptsToStorage();
    renderPrompts(searchInput.value);
    promptModal.classList.add('hidden');
}

function deletePrompt(id) {
    if (confirm('Are you sure you want to delete this prompt?')) {
        prompts = prompts.filter(p => p.id !== id);
        savePromptsToStorage();
        renderPrompts(searchInput.value);
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast();
    });
}

function showToast() {
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setupTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    themeToggleBtn.textContent = theme === 'dark' ? '🌙' : '☀️';
}
