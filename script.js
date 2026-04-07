// ============================================
// HARD EXECUTION DAY OS - MOHAMMED ALARBI
// ============================================

class ExecutionOS {
    constructor() {
        this.tasks = {};
        this.counters = {
            s1: 0, s2: 0, s3: 0,
            dm: 0, follow: 0
        };
        this.leads = [];
        this.notes = {
            contentIdeas: '',
            studyNotes: '',
            tomorrowPlan: ''
        };
        this.reflection = {
            contacts: 0,
            offers: 0,
            deals: 0,
            posted: 'no'
        };
        this.timer = {
            timeLeft: 3600,
            isRunning: false,
            interval: null
        };

        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderLeads();
        this.updateUI();
    }

    // ============================================
    // DATA PERSISTENCE
    // ============================================

    loadData() {
        const saved = localStorage.getItem('alarbi_hed_os');
        if (saved) {
            const data = JSON.parse(saved);
            this.tasks = data.tasks || {};
            this.counters = data.counters || this.counters;
            this.leads = data.leads || [];
            this.notes = data.notes || this.notes;
            this.reflection = data.reflection || this.reflection;
        }
    }

    saveData() {
        const data = {
            tasks: this.tasks,
            counters: this.counters,
            leads: this.leads,
            notes: this.notes,
            reflection: this.reflection
        };
        localStorage.setItem('alarbi_hed_os', JSON.stringify(data));
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    setupEventListeners() {
        // Checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.checked = this.tasks[cb.dataset.id] || false;
            cb.addEventListener('change', (e) => {
                this.tasks[e.target.dataset.id] = e.target.checked;
                this.saveData();
                this.updateUI();
            });
        });

        // Counters
        document.querySelectorAll('.plus').forEach(btn => {
            btn.addEventListener('click', () => {
                this.counters[btn.dataset.id]++;
                this.saveData();
                this.updateUI();
            });
        });

        document.querySelectorAll('.minus').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.counters[btn.dataset.id] > 0) {
                    this.counters[btn.dataset.id]--;
                    this.saveData();
                    this.updateUI();
                }
            });
        });

        // Textareas & Inputs
        const bindInput = (id, obj, key) => {
            const el = document.getElementById(id);
            el.value = obj[key] || '';
            el.addEventListener('input', (e) => {
                obj[key] = e.target.value;
                this.saveData();
            });
        };

        bindInput('content-ideas', this.notes, 'contentIdeas');
        bindInput('study-notes', this.notes, 'studyNotes');
        bindInput('tomorrow-plan', this.notes, 'tomorrowPlan');
        bindInput('ref-contacts', this.reflection, 'contacts');
        bindInput('ref-offers', this.reflection, 'offers');
        bindInput('ref-deals', this.reflection, 'deals');
        bindInput('ref-posted', this.reflection, 'posted');

        // CRM Modal
        document.getElementById('add-lead-btn').addEventListener('click', () => {
            document.getElementById('lead-modal').classList.remove('hidden');
        });

        document.getElementById('close-modal').addEventListener('click', () => {
            document.getElementById('lead-modal').classList.add('hidden');
        });

        document.getElementById('lead-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addLead();
        });

        // Timer
        const startBtn = document.getElementById('start-timer');
        const bigStartBtn = document.getElementById('big-start-timer');
        const resetBtn = document.getElementById('reset-timer');
        const bigResetBtn = document.getElementById('big-reset-timer');

        const toggleTimer = () => {
            if (this.timer.isRunning) {
                this.stopTimer();
                startBtn.textContent = 'ابدأ';
                bigStartBtn.textContent = 'ابدأ التركيز';
            } else {
                this.startTimer();
                startBtn.textContent = 'توقف';
                bigStartBtn.textContent = 'توقف';
            }
        };

        startBtn.addEventListener('click', toggleTimer);
        bigStartBtn.addEventListener('click', toggleTimer);
        
        const resetTimer = () => {
            this.stopTimer();
            this.timer.timeLeft = 3600;
            this.updateTimerDisplay();
            startBtn.textContent = 'ابدأ';
            bigStartBtn.textContent = 'ابدأ التركيز';
        };

        resetBtn.addEventListener('click', resetTimer);
        bigResetBtn.addEventListener('click', resetTimer);

        // Nav
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(item.getAttribute('href').substring(1));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                    item.classList.add('active');
                }
            });
        });
    }

    // ============================================
    // CRM LOGIC
    // ============================================

    addLead() {
        const lead = {
            id: Date.now(),
            name: document.getElementById('lead-name').value,
            service: document.getElementById('lead-service').value,
            value: document.getElementById('lead-value').value,
            nextStep: document.getElementById('lead-next-step').value,
            status: 'new',
            movedToday: false
        };

        this.leads.push(lead);
        this.saveData();
        this.renderLeads();
        document.getElementById('lead-modal').classList.add('hidden');
        document.getElementById('lead-form').reset();
        this.updateUI();
    }

    moveLead(id) {
        const lead = this.leads.find(l => l.id === id);
        const stages = ['new', 'interested', 'negotiation', 'closed'];
        const currentIndex = stages.indexOf(lead.status);
        
        if (currentIndex < stages.length - 1) {
            lead.status = stages[currentIndex + 1];
            lead.movedToday = true;
            this.saveData();
            this.renderLeads();
            this.updateUI();
        }
    }

    deleteLead(id) {
        this.leads = this.leads.filter(l => l.id !== id);
        this.saveData();
        this.renderLeads();
        this.updateUI();
    }

    renderLeads() {
        const containers = {
            new: document.getElementById('leads-new'),
            interested: document.getElementById('leads-interested'),
            negotiation: document.getElementById('leads-negotiation'),
            closed: document.getElementById('leads-closed')
        };

        Object.values(containers).forEach(c => c.innerHTML = '');

        this.leads.forEach(lead => {
            const card = document.createElement('div');
            card.className = 'lead-card';
            card.innerHTML = `
                <h4>${lead.name}</h4>
                <div class="lead-meta">${lead.service} | ${lead.value || 0} ر.س</div>
                <div class="lead-next">الخطوة: ${lead.nextStep || 'لا يوجد'}</div>
                <div class="lead-actions">
                    <button class="btn-small btn-move" onclick="executionOS.moveLead(${lead.id})">تحريك</button>
                    <button class="btn-small btn-del" onclick="executionOS.deleteLead(${lead.id})">حذف</button>
                </div>
            `;
            containers[lead.status].appendChild(card);
        });
    }

    // ============================================
    // TIMER LOGIC
    // ============================================

    startTimer() {
        this.timer.isRunning = true;
        this.timer.interval = setInterval(() => {
            if (this.timer.timeLeft > 0) {
                this.timer.timeLeft--;
                this.updateTimerDisplay();
            } else {
                this.stopTimer();
                alert('انتهى وقت التركيز! خذ استراحة قصيرة.');
            }
        }, 1000);
    }

    stopTimer() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
    }

    updateTimerDisplay() {
        const mins = Math.floor(this.timer.timeLeft / 60);
        const secs = this.timer.timeLeft % 60;
        const display = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        document.getElementById('timer-display').textContent = display;
        document.getElementById('big-timer-display').textContent = display;
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        // Update Counters
        Object.keys(this.counters).forEach(id => {
            const el = document.getElementById(`${id}-val`);
            if (el) el.textContent = this.counters[id];
        });

        // Update KPIs
        const totalTasks = document.querySelectorAll('input[type="checkbox"]').length;
        const completedTasks = Object.values(this.tasks).filter(v => v).length;
        const progress = Math.round((completedTasks / totalTasks) * 100) || 0;

        document.getElementById('overall-progress').textContent = `${progress}%`;
        document.getElementById('progress-fill').style.width = `${progress}%`;

        const videoChecks = document.querySelectorAll('.video-check:checked').length;
        document.getElementById('videos-count').textContent = `${videoChecks} / 2`;
        
        document.getElementById('messages-count').textContent = `${this.counters.dm} / 20`;
        
        const movedCount = this.leads.filter(l => l.movedToday).length;
        document.getElementById('moved-leads').textContent = movedCount;

        // Smart Message
        const msgEl = document.getElementById('smart-message');
        if (progress >= 80) msgEl.textContent = '🔥 مستوى عالي اليوم';
        else if (progress >= 40) msgEl.textContent = 'ممتاز، كمل الدفع';
        else msgEl.textContent = 'ركز أكثر 💪';
    }
}

// Initialize Global Instance
let executionOS;
document.addEventListener('DOMContentLoaded', () => {
    executionOS = new ExecutionOS();
    window.executionOS = executionOS; // For inline onclick events
});
