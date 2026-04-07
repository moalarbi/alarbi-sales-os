// ============================================
// SALES OPERATING SYSTEM - MAIN SCRIPT
// ============================================

class SalesOS {
    constructor() {
        this.leads = [];
        this.tasks = {};
        this.stats = {
            potentialLeads: 0,
            conversations: 0,
            deals: 0
        };
        this.review = {};
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderLeads();
        this.updateUI();
    }

    // ============================================
    // DATA MANAGEMENT
    // ============================================

    loadData() {
        // Load tasks
        const savedTasks = localStorage.getItem('alarbi_sales_tasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }

        // Load leads
        const savedLeads = localStorage.getItem('alarbi_sales_leads');
        if (savedLeads) {
            this.leads = JSON.parse(savedLeads);
        }

        // Load stats
        const savedStats = localStorage.getItem('alarbi_sales_stats');
        if (savedStats) {
            this.stats = JSON.parse(savedStats);
        }

        // Load review
        const savedReview = localStorage.getItem('alarbi_sales_review');
        if (savedReview) {
            this.review = JSON.parse(savedReview);
        }
    }

    saveData() {
        localStorage.setItem('alarbi_sales_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('alarbi_sales_leads', JSON.stringify(this.leads));
        localStorage.setItem('alarbi_sales_stats', JSON.stringify(this.stats));
        localStorage.setItem('alarbi_sales_review', JSON.stringify(this.review));
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    setupEventListeners() {
        // Checkbox listeners
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleCheckboxChange(e));
        });

        // Add lead button
        document.getElementById('add-lead-btn').addEventListener('click', () => {
            this.openAddLeadModal();
        });

        // Add lead form
        document.getElementById('add-lead-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addLead();
        });

        // Modal close button
        document.querySelector('.modal-close').addEventListener('click', () => {
            this.closeAddLeadModal();
        });

        // Modal background click
        document.getElementById('add-lead-modal').addEventListener('click', (e) => {
            if (e.target.id === 'add-lead-modal') {
                this.closeAddLeadModal();
            }
        });

        // Stats input listeners
        document.getElementById('potential-leads').addEventListener('change', (e) => {
            this.stats.potentialLeads = parseInt(e.target.value) || 0;
            this.saveData();
            this.updateUI();
        });

        document.getElementById('conversations').addEventListener('change', (e) => {
            this.stats.conversations = parseInt(e.target.value) || 0;
            this.saveData();
            this.updateUI();
        });

        document.getElementById('deals').addEventListener('change', (e) => {
            this.stats.deals = parseInt(e.target.value) || 0;
            this.saveData();
            this.updateUI();
        });

        // Review input listeners
        document.getElementById('review-contacts').addEventListener('change', (e) => {
            this.review.contacts = parseInt(e.target.value) || 0;
            this.saveData();
        });

        document.getElementById('review-offers').addEventListener('change', (e) => {
            this.review.offers = parseInt(e.target.value) || 0;
            this.saveData();
        });

        document.getElementById('review-content').addEventListener('change', (e) => {
            this.review.content = e.target.value;
            this.saveData();
        });

        document.getElementById('review-deals').addEventListener('change', (e) => {
            this.review.deals = parseInt(e.target.value) || 0;
            this.saveData();
        });

        // Bottom nav smooth scroll
        document.querySelectorAll('.nav-item').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href !== '#') {
                    e.preventDefault();
                    document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
                    this.updateActiveNav(href);
                }
            });
        });
    }

    handleCheckboxChange(e) {
        const id = e.target.getAttribute('data-id');
        this.tasks[id] = e.target.checked;
        this.saveData();
        this.updateUI();
    }

    // ============================================
    // LEADS MANAGEMENT (CRM)
    // ============================================

    openAddLeadModal() {
        document.getElementById('add-lead-modal').classList.remove('hidden');
    }

    closeAddLeadModal() {
        document.getElementById('add-lead-modal').classList.add('hidden');
        document.getElementById('add-lead-form').reset();
    }

    addLead() {
        const name = document.getElementById('lead-name').value;
        const service = document.getElementById('lead-service').value;
        const status = document.getElementById('lead-status').value;

        if (!name || !service || !status) return;

        const lead = {
            id: Date.now(),
            name,
            service,
            status,
            createdAt: new Date().toLocaleDateString('ar-SA')
        };

        this.leads.push(lead);
        this.saveData();
        this.renderLeads();
        this.closeAddLeadModal();
        this.updateUI();
    }

    deleteLead(leadId) {
        this.leads = this.leads.filter(lead => lead.id !== leadId);
        this.saveData();
        this.renderLeads();
        this.updateUI();
    }

    moveLead(leadId, newStatus) {
        const lead = this.leads.find(l => l.id === leadId);
        if (lead) {
            lead.status = newStatus;
            this.saveData();
            this.renderLeads();
            this.updateUI();
        }
    }

    renderLeads() {
        // Clear all columns
        ['new', 'interested', 'negotiation', 'closed'].forEach(status => {
            document.getElementById(`leads-${status}`).innerHTML = '';
        });

        // Render leads in their columns
        this.leads.forEach(lead => {
            const leadCard = document.createElement('div');
            leadCard.className = 'lead-card';
            leadCard.draggable = true;
            leadCard.innerHTML = `
                <div class="lead-name">${lead.name}</div>
                <div class="lead-service">${lead.service === 'store' ? '🏪 متجر' : '📈 تسويق'}</div>
                <div class="lead-actions">
                    <button class="lead-delete" onclick="salesOS.deleteLead(${lead.id})">حذف</button>
                </div>
            `;

            // Drag events
            leadCard.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('leadId', lead.id);
            });

            document.getElementById(`leads-${lead.status}`).appendChild(leadCard);
        });

        // Setup drop zones
        ['new', 'interested', 'negotiation', 'closed'].forEach(status => {
            const column = document.getElementById(`leads-${status}`);
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                column.style.background = 'rgba(168, 85, 247, 0.1)';
            });

            column.addEventListener('dragleave', () => {
                column.style.background = '';
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                const leadId = parseInt(e.dataTransfer.getData('leadId'));
                this.moveLead(leadId, status);
                column.style.background = '';
            });
        });
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        this.updateProgressBar();
        this.updateDynamicMessage();
        this.updateStats();
        this.updateCounters();
        this.restoreInputValues();
    }

    updateProgressBar() {
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        const checkedCount = document.querySelectorAll('input[type="checkbox"]:checked').length;
        const percentage = Math.round((checkedCount / checkboxes.length) * 100) || 0;

        document.getElementById('tasks-percentage').textContent = `${percentage}%`;
        document.getElementById('tasks-progress').style.width = `${percentage}%`;
    }

    updateDynamicMessage() {
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        const checkedCount = document.querySelectorAll('input[type="checkbox"]:checked').length;
        const percentage = Math.round((checkedCount / checkboxes.length) * 100) || 0;

        const messageEl = document.getElementById('dynamic-message');
        
        if (percentage >= 80) {
            messageEl.textContent = '🔥 أنت شغال صح اليوم';
            messageEl.style.borderLeftColor = '#22c55e';
            messageEl.style.background = 'rgba(34, 197, 94, 0.1)';
        } else if (percentage >= 40) {
            messageEl.textContent = 'استمر يا بطل 💪';
            messageEl.style.borderLeftColor = '#3b82f6';
            messageEl.style.background = 'rgba(59, 130, 246, 0.1)';
        } else {
            messageEl.textContent = 'ركز أكثر 💪';
            messageEl.style.borderLeftColor = '#a855f7';
            messageEl.style.background = 'rgba(168, 85, 247, 0.1)';
        }
    }

    updateStats() {
        const leadsAdded = this.leads.filter(l => {
            const createdAt = new Date(l.createdAt);
            const today = new Date();
            return createdAt.toDateString() === today.toDateString();
        }).length;

        document.getElementById('leads-today').textContent = leadsAdded;
        document.getElementById('conversations-count').textContent = this.stats.conversations;
        document.getElementById('deals-progress').textContent = this.leads.filter(l => l.status === 'negotiation').length;
    }

    updateCounters() {
        // Count completed outreach tasks
        const outreachTasks = ['o1', 'o2', 'o3'];
        const completedOutreach = outreachTasks.filter(id => this.tasks[id]).length;
        document.getElementById('messages-count').textContent = completedOutreach * 10;
    }

    restoreInputValues() {
        document.getElementById('potential-leads').value = this.stats.potentialLeads || 0;
        document.getElementById('conversations').value = this.stats.conversations || 0;
        document.getElementById('deals').value = this.stats.deals || 0;

        document.getElementById('review-contacts').value = this.review.contacts || 0;
        document.getElementById('review-offers').value = this.review.offers || 0;
        document.getElementById('review-content').value = this.review.content || '';
        document.getElementById('review-deals').value = this.review.deals || 0;
    }

    updateActiveNav(sectionId) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === sectionId) {
                item.classList.add('active');
            }
        });
    }
}

// ============================================
// INITIALIZE APP
// ============================================

let salesOS;

document.addEventListener('DOMContentLoaded', () => {
    salesOS = new SalesOS();
});

// Handle scroll to update active nav
window.addEventListener('scroll', () => {
    const sections = ['daily-score', 'content-engine', 'leads-pipeline', 'daily-review'];
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        const rect = section.getBoundingClientRect();
        
        if (rect.top <= 150 && rect.bottom >= 150) {
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector(`a[href="#${sectionId}"]`).classList.add('active');
        }
    });
});
