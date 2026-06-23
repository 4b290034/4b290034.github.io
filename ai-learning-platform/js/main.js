(function () {
  'use strict';

  // ========== NAVIGATION ==========
  const navLinks = document.querySelectorAll('[data-section]');
  const sections = document.querySelectorAll('.page-section');

  let currentSection = 'home';

  function showSection(id) {
    sections.forEach(s => s.classList.remove('active'));
    const target = document.getElementById('section-' + id);
    if (target) target.classList.add('active');
    navLinks.forEach(l => l.classList.remove('active'));
    const link = document.querySelector(`[data-section="${id}"]`);
    if (link) link.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    currentSection = id;
    checkAndInitCharts();
  }

  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(this.dataset.section);
      const nav = document.getElementById('navMenu');
      const bsCollapse = bootstrap.Collapse.getInstance(nav);
      if (bsCollapse) bsCollapse.hide();
    });
  });

  showSection('home');

  // ========== AI CHAT ==========
  const chatBox = document.getElementById('chatBox');
  const chatInput = document.getElementById('chatInput');
  const chatSendBtn = document.getElementById('chatSendBtn');

  const aiKeywords = {
    '物件導向': '物件導向是一種程式設計方法，透過類別與物件來組織程式結構，提高程式的可維護性與重用性。',
    'python': 'Python 是一種高階、直譯式的程式語言，以其簡潔易讀的語法聞名，廣泛應用於資料科學、Web開發與自動化等領域。',
    '資料庫': '資料庫是一種有組織的資料集合，通常由資料庫管理系統（DBMS）進行管理，常見的有 MySQL、PostgreSQL 與 MongoDB。',
    '演算法': '演算法是解決問題的一系列明確步驟。常見的演算法包括排序（如快速排序）、搜尋（如二元搜尋）與動態規劃等。'
  };

  function addChatMessage(text, isUser) {
    const div = document.createElement('div');
    div.className = 'chat-message' + (isUser ? ' user-message' : '');
    div.innerHTML = isUser
      ? `<div class="d-flex align-items-start justify-content-end">
          <div class="chat-bubble user-bubble">${text}</div>
          <div class="chat-avatar bg-secondary ms-2 flex-shrink-0"><i class="fas fa-user text-white"></i></div>
        </div>`
      : `<div class="d-flex align-items-start">
          <div class="chat-avatar bg-primary me-2 flex-shrink-0"><i class="fas fa-robot text-white"></i></div>
          <div class="chat-bubble ai-bubble">${text}</div>
        </div>`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function getAIResponse(question) {
    const lower = question.toLowerCase();
    for (const [key, response] of Object.entries(aiKeywords)) {
      if (lower.includes(key)) return response;
    }
    if (lower.includes('什麼是') || lower.includes('什麼叫') || lower.includes('何謂')) {
      const topic = question.replace(/什麼是|什麼叫|何謂/g, '').trim();
      return `「${topic}」是一個重要的學習主題，建議您從基礎概念開始了解，並透過實際練習來加深理解。`;
    }
    return `感謝您的提問！關於「${question}」這個主題，建議您先參考課程教材中的相關章節，或觀看教學影片深入學習。如果有更具體的問題，歡迎再提出！`;
  }

  function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    addChatMessage(text, true);
    chatInput.value = '';
    setTimeout(() => {
      addChatMessage(getAIResponse(text), false);
    }, 600);
  }

  chatSendBtn.addEventListener('click', sendChatMessage);
  chatInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') sendChatMessage();
  });

  // ========== QUIZ ==========
  const quizSubmitBtn = document.getElementById('quizSubmitBtn');
  const quizResult = document.getElementById('quizResult');

  quizSubmitBtn.addEventListener('click', function () {
    const selected = document.querySelector('input[name="quizOpt"]:checked');
    if (!selected) {
      quizResult.innerHTML = '<div class="alert alert-warning py-2 small mb-0">請選擇一個答案。</div>';
      return;
    }
    const correct = selected.value === 'A';
    quizResult.innerHTML = correct
      ? '<div class="alert alert-success py-2 small mb-0"><i class="fas fa-check-circle me-1"></i>恭喜答對！您的得分：100 分</div>'
      : '<div class="alert alert-danger py-2 small mb-0"><i class="fas fa-times-circle me-1"></i>答錯了！正確答案為：統一塑模語言（A）</div>';
  });

  // ========== TEACHER: MATERIAL CRUD ==========
  let materials = [];
  const materialBody = document.getElementById('materialBody');

  function renderMaterials() {
    if (!materialBody) return;
    if (materials.length === 0) {
      const rows = document.querySelectorAll('#materialTable tbody tr');
      rows.forEach(r => {
        materials.push({
          name: r.cells[0].textContent,
          category: r.cells[1].textContent,
          date: r.cells[2].textContent
        });
      });
    }
    materialBody.innerHTML = materials.map((m, i) =>
      `<tr><td>${m.name}</td><td>${m.category}</td><td>${m.date}</td>
        <td><button class="btn btn-sm btn-outline-primary me-1 edit-material" data-index="${i}"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-outline-danger del-material" data-index="${i}"><i class="fas fa-trash"></i></button></td></tr>`
    ).join('');
    attachMaterialEvents();
  }

  function attachMaterialEvents() {
    document.querySelectorAll('.del-material').forEach(btn => {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.dataset.index);
        if (confirm('確定要刪除「' + materials[idx].name + '」嗎？')) {
          materials.splice(idx, 1);
          renderMaterials();
        }
      });
    });
    document.querySelectorAll('.edit-material').forEach(btn => {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.dataset.index);
        const m = materials[idx];
        document.getElementById('materialEditIndex').value = idx;
        document.getElementById('materialNameInput').value = m.name;
        document.getElementById('materialCategoryInput').value = m.category;
        document.getElementById('materialModalTitle').textContent = '編輯教材';
        new bootstrap.Modal(document.getElementById('materialModal')).show();
      });
    });
  }

  renderMaterials();

  document.getElementById('materialSaveBtn').addEventListener('click', function () {
    const name = document.getElementById('materialNameInput').value.trim();
    const category = document.getElementById('materialCategoryInput').value;
    const idx = document.getElementById('materialEditIndex').value;
    if (!name) { alert('請輸入教材名稱。'); return; }
    const today = new Date().toISOString().split('T')[0];
    if (idx !== '') {
      materials[parseInt(idx)] = { name, category, date: materials[parseInt(idx)].date };
    } else {
      materials.push({ name, category, date: today });
    }
    bootstrap.Modal.getInstance(document.getElementById('materialModal')).hide();
    document.getElementById('materialEditIndex').value = '';
    document.getElementById('materialNameInput').value = '';
    renderMaterials();
  });

  document.getElementById('materialModal').addEventListener('show.bs.modal', function () {
    if (document.getElementById('materialEditIndex').value === '') {
      document.getElementById('materialNameInput').value = '';
      document.getElementById('materialModalTitle').textContent = '新增教材';
    }
  });

  // ========== TEACHER: QUESTION BANK CRUD ==========
  let questions = [];
  const questionBody = document.getElementById('questionBody');

  function renderQuestions() {
    if (!questionBody) return;
    if (questions.length === 0) {
      const rows = document.querySelectorAll('#questionTable tbody tr');
      rows.forEach(r => {
        questions.push({
          text: r.cells[0].textContent,
          answer: r.cells[1].textContent
        });
      });
    }
    questionBody.innerHTML = questions.map((q, i) =>
      `<tr><td>${q.text}</td><td>${q.answer}</td>
        <td><button class="btn btn-sm btn-outline-primary me-1 edit-question" data-index="${i}"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-outline-danger del-question" data-index="${i}"><i class="fas fa-trash"></i></button></td></tr>`
    ).join('');
    attachQuestionEvents();
  }

  function attachQuestionEvents() {
    document.querySelectorAll('.del-question').forEach(btn => {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.dataset.index);
        if (confirm('確定要刪除這道題目嗎？')) {
          questions.splice(idx, 1);
          renderQuestions();
        }
      });
    });
    document.querySelectorAll('.edit-question').forEach(btn => {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.dataset.index);
        const q = questions[idx];
        document.getElementById('questionEditIndex').value = idx;
        document.getElementById('questionTextInput').value = q.text;
        document.getElementById('questionModalTitle').textContent = '編輯題目';
        new bootstrap.Modal(document.getElementById('questionModal')).show();
      });
    });
  }

  renderQuestions();

  document.getElementById('questionSaveBtn').addEventListener('click', function () {
    const text = document.getElementById('questionTextInput').value.trim();
    const optA = document.getElementById('questionOptA').value.trim();
    const optB = document.getElementById('questionOptB').value.trim();
    const optC = document.getElementById('questionOptC').value.trim();
    const optD = document.getElementById('questionOptD').value.trim();
    const ansKey = document.getElementById('questionAnswerInput').value;
    const idx = document.getElementById('questionEditIndex').value;
    if (!text) { alert('請輸入題目。'); return; }
    const opts = { A: optA, B: optB, C: optC, D: optD };
    const answer = opts[ansKey] || optA;
    const newQ = { text, answer };
    if (idx !== '') {
      questions[parseInt(idx)] = newQ;
    } else {
      questions.push(newQ);
    }
    bootstrap.Modal.getInstance(document.getElementById('questionModal')).hide();
    document.getElementById('questionEditIndex').value = '';
    document.getElementById('questionTextInput').value = '';
    document.getElementById('questionOptA').value = '';
    document.getElementById('questionOptB').value = '';
    document.getElementById('questionOptC').value = '';
    document.getElementById('questionOptD').value = '';
    renderQuestions();
  });

  document.getElementById('questionModal').addEventListener('show.bs.modal', function () {
    if (document.getElementById('questionEditIndex').value === '') {
      document.getElementById('questionTextInput').value = '';
      document.getElementById('questionOptA').value = '';
      document.getElementById('questionOptB').value = '';
      document.getElementById('questionOptC').value = '';
      document.getElementById('questionOptD').value = '';
      document.getElementById('questionModalTitle').textContent = '新增題目';
    }
  });

  // ========== CHARTS ==========
  let chartsInitialized = false;
  let chartInstances = [];

  function destroyCharts() {
    chartInstances.forEach(c => c.destroy());
    chartInstances = [];
  }

  function initCharts() {
    if (typeof Chart === 'undefined') return;
    destroyCharts();

    const barCtx = document.getElementById('barChart');
    if (barCtx) {
      chartInstances.push(new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: ['張小明', '李小華', '王大明', '陳美麗'],
          datasets: [{
            label: '學習進度 (%)',
            data: [68, 92, 45, 78],
            backgroundColor: ['#4A6CF7', '#10B981', '#F59E0B', '#06B6D4'],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, max: 100, grid: { display: false } }, x: { grid: { display: false } } }
        }
      }));
    }

    const pieCtx = document.getElementById('pieChart');
    if (pieCtx) {
      chartInstances.push(new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: ['Python程式設計', '資料結構', '網頁設計', '人工智慧概論'],
          datasets: [{
            data: [75, 45, 90, 30],
            backgroundColor: ['#4A6CF7', '#10B981', '#F59E0B', '#06B6D4'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: true,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 8, font: { size: 10 } } } }
        }
      }));
    }

    const lineCtx = document.getElementById('lineChart');
    if (lineCtx) {
      chartInstances.push(new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: ['第1週', '第2週', '第3週', '第4週', '第5週', '第6週'],
          datasets: [{
            label: '平均成績',
            data: [65, 70, 68, 75, 72, 78],
            borderColor: '#4A6CF7',
            backgroundColor: 'rgba(74,108,247,0.1)',
            fill: true, tension: 0.4,
            pointBackgroundColor: '#4A6CF7',
            pointRadius: 4
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, max: 100, grid: { display: false } }, x: { grid: { display: false } } }
        }
      }));
    }
  }

  function checkAndInitCharts() {
    const teacherSection = document.getElementById('section-teacher');
    if (teacherSection && teacherSection.classList.contains('active')) {
      if (!chartsInitialized) {
        chartsInitialized = true;
        setTimeout(initCharts, 150);
      }
    } else {
      chartsInitialized = false;
      destroyCharts();
    }
  }

  // ========== CONTINUE LEARNING BUTTONS ==========
  document.querySelectorAll('.continue-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const course = this.closest('.card-body').querySelector('h5').textContent;
      alert('正在進入「' + course + '」課程...（此為展示功能）');
    });
  });

})();