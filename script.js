// State Management
let currentTab = 'tab-dashboard';
let schoolCurrentPage = 1;
const schoolPageSize = 15;
let deptCurrentPage = 1;
const deptPageSize = 15;
let staffCurrentPage = 1;
const staffPageSize = 15;
let studentHistoryCurrentPage = 1;
const studentHistoryPageSize = 15;
let regHistoryCurrentPage = 1;
const regHistoryPageSize = 15;
let teachingHoursCurrentPage = 1;
const teachingHoursPageSize = 15;
let teacherCountsCurrentPage = 1;
const teacherCountsPageSize = 15;
let researchCurrentPage = 1;
const researchPageSize = 15;
let financialCurrentPage = 1;
const financialPageSize = 15;

// Selected Departments, Schools, Staff, Student History, Reg History, Teaching Hours, Teacher Counts, Research & Financial Items for Multi-Select Comparison
const selectedDeptsMap = new Map();
const selectedSchoolsMap = new Map();
const selectedStaffMap = new Map();
const selectedStudentHistoryMap = new Map();
const selectedRegHistoryMap = new Map();
const selectedTeachingHoursMap = new Map();
const selectedTeacherCountsMap = new Map();
const selectedResearchMap = new Map();
const selectedFinancialMap = new Map();

document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
  populateSchoolDropdown();
  renderSchoolsTable();
  renderDeptsTable();
  renderStaffTable();
  renderStudentHistoryTable();
  renderRegHistoryTable();
  renderTeachingHoursTable();
  renderTeacherCountsTable();
  renderResearchTable();
  renderFinancialTable();
});

function switchTab(tabId) {
  currentTab = tabId;
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
  
  document.getElementById(tabId).classList.add('active');
  event.currentTarget.classList.add('active');

  updateCompareActionBar();
  updateSchoolCompareActionBar();
  updateStaffCompareActionBar();
  updateStudentHistoryCompareActionBar();
  updateRegHistoryCompareActionBar();
  updateTeachingHoursCompareActionBar();
  updateTeacherCountsCompareActionBar();
  updateResearchCompareActionBar();
  updateFinancialCompareActionBar();
}

// 1. Dashboard Init & Chart Rendering
function initDashboard() {
  if (typeof SCHOOLS_DATA !== 'undefined' && SCHOOLS_DATA.length > 0) {
    const totalStudents = SCHOOLS_DATA.reduce((sum, s) => sum + (s['學生總數'] || 0), 0);
    const totalTeachers = SCHOOLS_DATA.reduce((sum, s) => sum + (s['專任教師總數'] || 0), 0);
    const totalStaff = SCHOOLS_DATA.reduce((sum, s) => sum + (s['職員總計'] || 0), 0);
    
    const totalDayWeighted = SCHOOLS_DATA.reduce((sum, s) => sum + (s['日間加權學生數'] || 0), 0);
    const totalDayTeachers = SCHOOLS_DATA.reduce((sum, s) => sum + (s['日間教師數'] || 0), 0);
    const avgDayRatio = totalDayTeachers > 0 ? (totalDayWeighted / totalDayTeachers) : 0;
    
    const totalOverallWeighted = SCHOOLS_DATA.reduce((sum, s) => sum + (s['全體加權學生數'] || 0), 0);
    const totalOverallTeachers = SCHOOLS_DATA.reduce((sum, s) => sum + (s['全體教師數'] || 0), 0);
    const avgOverallRatio = totalOverallTeachers > 0 ? (totalOverallWeighted / totalOverallTeachers) : 0;
    
    const avgStaffRatio = totalStaff > 0 ? (totalStudents / totalStaff) : 0;

    document.getElementById('kpi-total-students').innerText = totalStudents.toLocaleString();
    document.getElementById('kpi-total-teachers').innerText = totalTeachers.toLocaleString();
    document.getElementById('kpi-total-staff').innerText = totalStaff.toLocaleString();
    document.getElementById('kpi-avg-day-ratio').innerText = avgDayRatio.toFixed(2);
    document.getElementById('kpi-avg-overall-ratio').innerText = avgOverallRatio.toFixed(2);
    document.getElementById('kpi-avg-student-staff').innerText = avgStaffRatio.toFixed(2);
  }

  renderRatioChart();
  renderStaffBreakdownChart();
}

function renderRatioChart() {
  const ctx = document.getElementById('chart-ratios-top').getContext('2d');
  
  let validSchools = SCHOOLS_DATA.filter(s => s['日間生師比'] > 0);
  validSchools.sort((a, b) => a['日間生師比'] - b['日間生師比']);
  const sampleSchools = validSchools.slice(0, 10);

  const labels = sampleSchools.map(s => s['學校名稱'].replace('大學', ''));
  const dayRatios = sampleSchools.map(s => s['日間生師比']);
  const overallRatios = sampleSchools.map(s => s['全體生師比'] || 0);

  // Destroy existing chart if it exists to avoid overlapping renders
  if (window.ratioChartInstance) {
    window.ratioChartInstance.destroy();
  }

  window.ratioChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: '日間生師比',
          data: dayRatios,
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          borderRadius: 6
        },
        {
          label: '全體生師比',
          data: overallRatios,
          backgroundColor: 'rgba(16, 185, 129, 0.85)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: '生師比 (學生/教師)' } }
      }
    }
  });
}
function renderStaffBreakdownChart() {
  const ctx = document.getElementById('chart-staff-breakdown').getContext('2d');
  const staffCats = {
    '秘書': 0, '教務': 0, '學務': 0, '總務': 0, '會計': 0,
    '人事': 0, '圖書管理': 0, '資訊': 0, '助教': 0, '其他': 0
  };

  SCHOOLS_DATA.forEach(s => {
    staffCats['秘書'] += s['秘書總數'] || 0;
    staffCats['教務'] += s['教務總數'] || 0;
    staffCats['學務'] += s['學務總數'] || 0;
    staffCats['總務'] += s['總務總數'] || 0;
    staffCats['會計'] += s['會計總數'] || 0;
    staffCats['人事'] += s['人事總數'] || 0;
    staffCats['圖書管理'] += s['圖書管理總數'] || 0;
    staffCats['資訊'] += s['資訊總數'] || 0;
    staffCats['助教'] += s['助教總數'] || 0;
    staffCats['其他'] += s['其他職員總數'] || 0;
  });

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(staffCats),
      datasets: [{
        data: Object.values(staffCats),
        backgroundColor: [
          '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
          '#06b6d4', '#ec4899', '#6366f1', '#14b8a6', '#64748b'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right' }
      }
    }
  });
}

// 2. School Table Functions
function populateSchoolDropdown() {
  const select = document.getElementById('dept-school-filter');
  SCHOOLS_DATA.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s['學校名稱'];
    opt.textContent = `${s['學校代碼']} ${s['學校名稱']}`;
    select.appendChild(opt);
  });
}

function getFilteredSchools() {
  const query = document.getElementById('school-search').value.trim().toLowerCase();
  const sortKey = document.getElementById('school-sort').value;

  let filtered = SCHOOLS_DATA.filter(s => {
    return s['學校名稱'].toLowerCase().includes(query) || s['學校代碼'].toString().includes(query);
  });

  const [field, direction] = sortKey.split('_');
  
  filtered.sort((a, b) => {
    let valA = a[field];
    let valB = b[field];
    
    if (valA == null || isNaN(valA)) return 1;
    if (valB == null || isNaN(valB)) return -1;

    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  filtered.forEach((s, idx) => {
    s._rank = idx + 1;
  });

  return filtered;
}

function renderSchoolsTable() {
  const filtered = getFilteredSchools();
  const total = filtered.length;
  const totalPages = Math.ceil(total / schoolPageSize) || 1;

  if (schoolCurrentPage > totalPages) schoolCurrentPage = totalPages;

  const start = (schoolCurrentPage - 1) * schoolPageSize;
  const end = Math.min(start + schoolPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('schools-tbody');
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const schoolKey = String(s['學校代碼']);
    const isChecked = selectedSchoolsMap.has(schoolKey);

    const tr = document.createElement('tr');
    let rankBadge = `<span class="badge" style="background:#e2e8f0; color:#334155;">第 ${s._rank} 名</span>`;
    if (s._rank === 1) rankBadge = `<span class="badge" style="background:#fef08a; color:#854d0e; font-weight:800;">🥇 第 1 名</span>`;
    else if (s._rank === 2) rankBadge = `<span class="badge" style="background:#e2e8f0; color:#475569; font-weight:800;">🥈 第 2 名</span>`;
    else if (s._rank === 3) rankBadge = `<span class="badge" style="background:#ffedd5; color:#9a3412; font-weight:800;">🥉 第 3 名</span>`;

    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="school-checkbox" value="${schoolKey}" ${isChecked ? 'checked' : ''} onchange="toggleSchoolSelect('${schoolKey}', this)">
      </td>
      <td style="text-align: center;">${rankBadge}</td>
      <td><code>${s['學校代碼']}</code></td>
      <td><strong>${s['學校名稱']}</strong></td>
      <td>${(s['學生總數'] || 0).toLocaleString()}</td>
      <td>${(s['專任教師總數'] || 0).toLocaleString()}</td>
      <td>${(s['職員總計'] || 0).toLocaleString()}</td>
      <td><span class="badge badge-blue">${s['日間生師比'] != null ? s['日間生師比'].toFixed(2) : '-'}</span></td>
      <td><span class="badge badge-green">${s['全體生師比'] != null ? s['全體生師比'].toFixed(2) : '-'}</span></td>
      <td>${s['生職比'] != null ? s['生職比'].toFixed(2) : '-'}</td>
      <td>${s['師職比'] != null ? s['師職比'].toFixed(2) : '-'}</td>
      <td>${s['純生師比'] != null ? s['純生師比'].toFixed(2) : '-'}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('schools-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total} 筆學校資料`;
  renderPagination('schools-pagination', totalPages, schoolCurrentPage, (p) => {
    schoolCurrentPage = p;
    renderSchoolsTable();
  });

  updateSchoolCompareActionBar();
}

function toggleSchoolSelect(schoolKey, checkboxElem) {
  if (checkboxElem.checked) {
    const schoolObj = SCHOOLS_DATA.find(s => String(s['學校代碼']) === String(schoolKey));
    if (schoolObj) selectedSchoolsMap.set(String(schoolKey), schoolObj);
  } else {
    selectedSchoolsMap.delete(String(schoolKey));
  }
  updateSchoolCompareActionBar();
}

function toggleAllSchools(masterCheckbox) {
  const pageFiltered = getFilteredSchools();
  const start = (schoolCurrentPage - 1) * schoolPageSize;
  const end = Math.min(start + schoolPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    const schoolKey = String(s['學校代碼']);
    if (masterCheckbox.checked) {
      selectedSchoolsMap.set(schoolKey, s);
    } else {
      selectedSchoolsMap.delete(schoolKey);
    }
  });

  renderSchoolsTable();
}

function updateSchoolCompareActionBar() {
  const count = selectedSchoolsMap.size;
  const bar = document.getElementById('school-compare-bar');
  const countElem = document.getElementById('school-compare-count');

  if (count > 0 && currentTab === 'tab-schools') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedSchools() {
  selectedSchoolsMap.clear();
  const masterCb = document.getElementById('check-all-schools');
  if (masterCb) masterCb.checked = false;
  renderSchoolsTable();
}

// Open Multi-School Comparison Modal
function openSchoolCompareModal() {
  const selectedList = Array.from(selectedSchoolsMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-school-compare-body');
  
  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 所學校進行各項生師比、師職比與生職比交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學校代碼</th>
            <th>學校名稱</th>
            <th>學生總數</th>
            <th>專任教師數</th>
            <th>職員總數</th>
            <th>日間加權生師比</th>
            <th>全體加權生師比</th>
            <th>生職比</th>
            <th>師職比</th>
            <th>純生師比</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    html += `
      <tr>
        <td><code>${s['學校代碼']}</code></td>
        <td><strong style="color: #1e40af; font-size: 1.05rem;">${s['學校名稱']}</strong></td>
        <td>${(s['學生總數'] || 0).toLocaleString()} 人</td>
        <td>${(s['專任教師總數'] || 0).toLocaleString()} 人</td>
        <td>${(s['職員總計'] || 0).toLocaleString()} 人</td>
        <td><span class="badge badge-blue">${s['日間生師比'] != null ? s['日間生師比'].toFixed(2) : '-'}</span></td>
        <td><span class="badge badge-green">${s['全體生師比'] != null ? s['全體生師比'].toFixed(2) : '-'}</span></td>
        <td><span class="badge badge-amber">${s['生職比'] != null ? s['生職比'].toFixed(2) : '-'}</span></td>
        <td>${s['師職比'] != null ? s['師職比'].toFixed(2) : '-'}</td>
        <td>${s['純生師比'] != null ? s['純生師比'].toFixed(2) : '-'}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
      <div class="chart-title" style="margin-bottom: 16px;">📊 所選學校 多維指標 (生師比 / 師職比 / 生職比) 視覺化柱狀對比</div>
      <div style="height: 320px; position: relative;">
        <canvas id="chart-school-compare-modal"></canvas>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-school-compare').classList.add('active');

  // Render Modal Chart
  setTimeout(() => {
    const ctx = document.getElementById('chart-school-compare-modal').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: selectedList.map(s => s['學校名稱'].replace('國立', '')),
        datasets: [
          {
            label: '日間加權生師比',
            data: selectedList.map(s => s['日間生師比'] || 0),
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 6
          },
          {
            label: '全體加權生師比',
            data: selectedList.map(s => s['全體生師比'] || 0),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '生職比',
            data: selectedList.map(s => s['生職比'] || 0),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          },
          {
            label: '師職比',
            data: selectedList.map(s => s['師職比'] || 0),
            backgroundColor: 'rgba(139, 92, 246, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: '數值 (比率 / 人數比)' } }
        }
      }
    });
  }, 100);
}

function closeSchoolCompareModal() {
  document.getElementById('modal-school-compare').classList.remove('active');
}

// 3. Dept Table Functions (Multi-Select Comparison)
function getFilteredDepts() {
  const query = document.getElementById('dept-search').value.trim().toLowerCase();
  const schoolFilter = document.getElementById('dept-school-filter').value;

  return DEPTS_DATA.filter(d => {
    const validDayRatio = d.日間生師比 != null && !isNaN(d.日間生師比);
    if (!validDayRatio) return false;

    const matchSchool = schoolFilter === 'ALL' || d.學校名稱 === schoolFilter;
    const matchQuery = !query || d.科系名稱.toLowerCase().includes(query) || d.學校名稱.toLowerCase().includes(query);
    return matchSchool && matchQuery;
  });
}

function renderDeptsTable() {
  const filtered = getFilteredDepts();
  const total = filtered.length;
  const totalPages = Math.ceil(total / deptPageSize) || 1;

  if (deptCurrentPage > totalPages) deptCurrentPage = totalPages;

  const start = (deptCurrentPage - 1) * deptPageSize;
  const end = Math.min(start + deptPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('depts-tbody');
  tbody.innerHTML = '';

  pageData.forEach(d => {
    const deptKey = `${d.學校代碼}_${d.科系代碼}`;
    const isChecked = selectedDeptsMap.has(deptKey);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="dept-checkbox" value="${deptKey}" ${isChecked ? 'checked' : ''} onchange="toggleDeptSelect('${deptKey}', this)">
      </td>
      <td><code>${d.學校代碼}</code></td>
      <td>${d.學校名稱}</td>
      <td><code>${d.科系代碼}</code></td>
      <td><strong>${d.科系名稱}</strong></td>
      <td>${(d.日間學生原始數 || 0).toLocaleString()} 人</td>
      <td>${(d.日間加權學生數 || 0).toLocaleString()} 人</td>
      <td>${d.日間教師數 || 0} 人</td>
      <td><span class="badge badge-blue">${d.日間生師比 != null ? d.日間生師比.toFixed(2) : '-'}</span></td>
      <td>${(d.全體學生原始數 || 0).toLocaleString()} 人</td>
      <td>${(d.全體加權學生數 || 0).toLocaleString()} 人</td>
      <td>${d.全體教師數 || 0} 人</td>
      <td><span class="badge badge-green">${d.全體生師比 != null ? d.全體生師比.toFixed(2) : '-'}</span></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('depts-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total} 筆有效日間生師比科系數據`;
  renderPagination('depts-pagination', totalPages, deptCurrentPage, (p) => {
    deptCurrentPage = p;
    renderDeptsTable();
  });

  updateCompareActionBar();
}

function toggleDeptSelect(deptKey, checkboxElem) {
  if (checkboxElem.checked) {
    const deptObj = DEPTS_DATA.find(d => `${d.學校代碼}_${d.科系代碼}` === deptKey);
    if (deptObj) selectedDeptsMap.set(deptKey, deptObj);
  } else {
    selectedDeptsMap.delete(deptKey);
  }
  updateCompareActionBar();
}

function toggleAllDepts(masterCheckbox) {
  const pageFiltered = getFilteredDepts();
  const start = (deptCurrentPage - 1) * deptPageSize;
  const end = Math.min(start + deptPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(d => {
    const deptKey = `${d.學校代碼}_${d.科系代碼}`;
    if (masterCheckbox.checked) {
      selectedDeptsMap.set(deptKey, d);
    } else {
      selectedDeptsMap.delete(deptKey);
    }
  });

  renderDeptsTable();
}

function updateCompareActionBar() {
  const count = selectedDeptsMap.size;
  const bar = document.getElementById('dept-compare-bar');
  const countElem = document.getElementById('compare-count');

  if (count > 0 && currentTab === 'tab-depts') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedDepts() {
  selectedDeptsMap.clear();
  const masterCb = document.getElementById('check-all-depts');
  if (masterCb) masterCb.checked = false;
  renderDeptsTable();
}

// Open Multi-Department Comparison Modal
function openDeptCompareModal() {
  const selectedList = Array.from(selectedDeptsMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-compare-body');
  
  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 個科系進行學生規模與生師比交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學校名稱</th>
            <th>科系名稱</th>
            <th>日間學生原始數</th>
            <th>日間學生加權數</th>
            <th>日間教師數</th>
            <th>日間生師比</th>
            <th>全體學生原始數</th>
            <th>全體學生加權數</th>
            <th>全體教師數</th>
            <th>全體生師比</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(d => {
    html += `
      <tr>
        <td><strong>${d.學校名稱}</strong> <code>(${d.學校代碼})</code></td>
        <td><strong style="color: #1e40af;">${d.科系名稱}</strong> <code>(${d.科系代碼})</code></td>
        <td>${(d.日間學生原始數 || 0).toLocaleString()} 人</td>
        <td>${(d.日間加權學生數 || 0).toLocaleString()} 人</td>
        <td>${d.日間教師數 || 0} 人</td>
        <td><span class="badge badge-blue">${d.日間生師比 != null ? d.日間生師比.toFixed(2) : '-'}</span></td>
        <td>${(d.全體學生原始數 || 0).toLocaleString()} 人</td>
        <td>${(d.全體加權學生數 || 0).toLocaleString()} 人</td>
        <td>${d.全體教師數 || 0} 人</td>
        <td><span class="badge badge-green">${d.全體生師比 != null ? d.全體生師比.toFixed(2) : '-'}</span></td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
      <div class="chart-title" style="margin-bottom: 16px;">📊 所選科系 日間生師比 視覺化對比條</div>
      <div style="height: 280px; position: relative;">
        <canvas id="chart-compare-modal"></canvas>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-dept-compare').classList.add('active');

  // Render Modal Chart
  setTimeout(() => {
    const ctx = document.getElementById('chart-compare-modal').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: selectedList.map(d => `${d.學校名稱}\n${d.科系名稱}`),
        datasets: [
          {
            label: '日間生師比',
            data: selectedList.map(d => d.日間生師比 || 0),
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 6
          },
          {
            label: '全體生師比',
            data: selectedList.map(d => d.全體生師比 || 0),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' }
        },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: '生師比' } }
        }
      }
    });
  }, 100);
}

function closeDeptCompareModal() {
  document.getElementById('modal-dept-compare').classList.remove('active');
}

// Universal Pagination Component
function renderPagination(containerId, totalPages, currentPage, onPageClick) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  const maxBtns = 5;
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxBtns - 1);

  if (endPage - startPage < maxBtns - 1) {
    startPage = Math.max(1, endPage - maxBtns + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    const btn = document.createElement('button');
    btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
    btn.innerText = i;
    btn.onclick = () => onPageClick(i);
    container.appendChild(btn);
  }
}

// CSV Export Helpers
function exportSchoolCSV() {
  const filtered = getFilteredSchools();
  let csv = '排名,學校代碼,學校名稱,學生總數,專任教師數,職員總數,日間加權生師比,全體加權生師比,生職比,師職比,純生師比\n';
  filtered.forEach(s => {
    csv += `${s._rank},"${s['學校代碼']}","${s['學校名稱']}",${s['學生總數']},${s['專任教師總數']},${s['職員總計']},${s['日間生師比'] ?? ''},${s['全體生師比'] ?? ''},${s['生職比'] ?? ''},${s['師職比'] ?? ''},${s['純生師比'] ?? ''}\n`;
  });
  downloadCSV(csv, '114學年度校別生師比與職員比率排行榜.csv');
}

function exportDeptCSV() {
  const filtered = getFilteredDepts();
  let csv = '學校代碼,學校名稱,科系代碼,科系名稱,日間學生原始數,日間加權學生數,日間教師數,日間生師比,全體學生原始數,全體加權學生數,全體教師數,全體生師比\n';
  filtered.forEach(d => {
    csv += `"${d.學校代碼}","${d.學校名稱}","${d.科系代碼}","${d.科系名稱}",${d.日間學生原始數},${d.日間加權學生數},${d.日間教師數},${d.日間生師比 ?? ''},${d.全體學生原始數},${d.全體加權學生數},${d.全體教師數},${d.全體生師比 ?? ''}\n`;
  });
  downloadCSV(csv, '114學年度科系生師比全量資料導出.csv');
}

function downloadCSV(csvContent, filename) {
  const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

// 4. Research Data & Comparison Functions (105-113學年度)
function getFilteredResearch() {
  if (typeof RESEARCH_DATA === 'undefined') return [];
  const query = document.getElementById('research-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('research-year-filter').value;
  const sortKey = document.getElementById('research-sort').value;

  let filtered = RESEARCH_DATA.filter(r => {
    const matchYear = yearFilter === 'ALL' || String(r.年度) === yearFilter;
    const matchQuery = !query || r.學校名稱.toLowerCase().includes(query) || String(r.學校代碼).includes(query);
    return matchYear && matchQuery;
  });

  const [field, direction] = sortKey.split('_');
  filtered.sort((a, b) => {
    let valA = a[field] ?? 0;
    let valB = b[field] ?? 0;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function renderResearchTable() {
  const filtered = getFilteredResearch();
  const total = filtered.length;
  const totalPages = Math.ceil(total / researchPageSize) || 1;

  if (researchCurrentPage > totalPages) researchCurrentPage = totalPages;

  const start = (researchCurrentPage - 1) * researchPageSize;
  const end = Math.min(start + researchPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('research-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(r => {
    const itemKey = `${r.年度}_${r.學校代碼}`;
    const isChecked = selectedResearchMap.has(itemKey);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="research-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleResearchSelect('${itemKey}', this)">
      </td>
      <td><span class="badge" style="background:#e0f2fe; color:#0369a1;">${r.年度} 學年</span></td>
      <td><code>${r.學校代碼}</code></td>
      <td><strong>${r.學校名稱}</strong></td>
      <td>${(r.專任教師數 || 0).toLocaleString()} 人</td>
      <td><span class="badge badge-blue">NT$ ${Math.round(r.每師平均各類計畫經費 || 0).toLocaleString()}</span></td>
      <td><span class="badge badge-green">NT$ ${Math.round(r.每師平均產學合作經費 || 0).toLocaleString()}</span></td>
      <td><span class="badge badge-amber">NT$ ${Math.round(r.每師平均學術研究經費_外資助 || 0).toLocaleString()}</span></td>
      <td><strong style="color:#1e40af;">${(r.各類計畫經費_總額 || 0).toLocaleString()} 元</strong></td>
      <td>${(r.產學合作經費_總額 || 0).toLocaleString()} 元</td>
      <td>${(r.學術研究經費_總額 || 0).toLocaleString()} 元</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('research-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total} 筆研究計畫資料`;
  renderPagination('research-pagination', totalPages, researchCurrentPage, (p) => {
    researchCurrentPage = p;
    renderResearchTable();
  });

  updateResearchCompareActionBar();
}

function toggleResearchSelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = RESEARCH_DATA.find(r => `${r.年度}_${r.學校代碼}` === itemKey);
    if (obj) selectedResearchMap.set(itemKey, obj);
  } else {
    selectedResearchMap.delete(itemKey);
  }
  updateResearchCompareActionBar();
}

function toggleAllResearch(masterCheckbox) {
  const pageFiltered = getFilteredResearch();
  const start = (researchCurrentPage - 1) * researchPageSize;
  const end = Math.min(start + researchPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(r => {
    const itemKey = `${r.年度}_${r.學校代碼}`;
    if (masterCheckbox.checked) {
      selectedResearchMap.set(itemKey, r);
    } else {
      selectedResearchMap.delete(itemKey);
    }
  });

  renderResearchTable();
}

function updateResearchCompareActionBar() {
  const count = selectedResearchMap.size;
  const bar = document.getElementById('research-compare-bar');
  const countElem = document.getElementById('research-compare-count');

  if (count > 0 && currentTab === 'tab-history') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedResearch() {
  selectedResearchMap.clear();
  const masterCb = document.getElementById('check-all-research');
  if (masterCb) masterCb.checked = false;
  renderResearchTable();
}

function openResearchCompareModal() {
  const selectedList = Array.from(selectedResearchMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-research-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆學校/年度資料進行研究經費與每師平均金額交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>教師數</th>
            <th>每師平均各類計畫</th>
            <th>每師平均產學合作</th>
            <th>每師平均學術研究(外資)</th>
            <th>各類計畫總經費</th>
            <th>產學合作經費</th>
            <th>學術研究經費</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(r => {
    html += `
      <tr>
        <td><span class="badge" style="background:#e0f2fe; color:#0369a1;">${r.年度} 學年</span></td>
        <td><strong style="color: #1e40af; font-size: 1.05rem;">${r.學校名稱}</strong> <code>(${r.學校代碼})</code></td>
        <td>${(r.專任教師數 || 0).toLocaleString()} 人</td>
        <td><span class="badge badge-blue">NT$ ${Math.round(r.每師平均各類計畫經費 || 0).toLocaleString()}</span></td>
        <td><span class="badge badge-green">NT$ ${Math.round(r.每師平均產學合作經費 || 0).toLocaleString()}</span></td>
        <td><span class="badge badge-amber">NT$ ${Math.round(r.每師平均學術研究經費_外資助 || 0).toLocaleString()}</span></td>
        <td><strong style="color: #1d4ed8;">NT$ ${(r.各類計畫經費_總額 || 0).toLocaleString()}</strong></td>
        <td>NT$ ${(r.產學合作經費_總額 || 0).toLocaleString()}</td>
        <td>NT$ ${(r.學術研究經費_總額 || 0).toLocaleString()}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📊 所選學校 各類計畫 vs 產學 vs 學術經費總額對比 (萬元)</div>
        <div style="height: 300px; position: relative;">
          <canvas id="chart-research-total-modal"></canvas>
        </div>
      </div>

      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📈 所選學校 每師平均計畫承接金額對比 (元/師)</div>
        <div style="height: 300px; position: relative;">
          <canvas id="chart-research-avg-modal"></canvas>
        </div>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-research-compare').classList.add('active');

  // Render Modal Charts
  setTimeout(() => {
    const labels = selectedList.map(r => `${r.學校名稱.replace('國立', '')}\n(${r.年度}學年)`);

    // Chart 1: Total Amounts (in 萬元)
    const ctx1 = document.getElementById('chart-research-total-modal').getContext('2d');
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '各類計畫總經費 (萬元)',
            data: selectedList.map(r => Math.round((r.各類計畫經費_總額 || 0) / 10000)),
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 6
          },
          {
            label: '產學合作總經費 (萬元)',
            data: selectedList.map(r => Math.round((r.產學合作經費_總額 || 0) / 10000)),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '學術研究總經費 (萬元)',
            data: selectedList.map(r => Math.round((r.學術研究經費_總額 || 0) / 10000)),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '金額 (萬元)' } } }
      }
    });

    // Chart 2: Per Teacher Averages
    const ctx2 = document.getElementById('chart-research-avg-modal').getContext('2d');
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '每師平均各類計畫經費 (元)',
            data: selectedList.map(r => Math.round(r.每師平均各類計畫經費 || 0)),
            backgroundColor: 'rgba(59, 130, 246, 0.85)',
            borderRadius: 6
          },
          {
            label: '每師平均產學合作經費 (元)',
            data: selectedList.map(r => Math.round(r.每師平均產學合作經費 || 0)),
            backgroundColor: 'rgba(20, 184, 166, 0.85)',
            borderRadius: 6
          },
          {
            label: '每師平均學術研究經費 (元)',
            data: selectedList.map(r => Math.round(r.每師平均學術研究經費_外資助 || 0)),
            backgroundColor: 'rgba(139, 92, 246, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '金額 (元/師)' } } }
      }
    });
  }, 100);
}

function closeResearchCompareModal() {
  document.getElementById('modal-research-compare').classList.remove('active');
}

function exportResearchCSV() {
  const filtered = getFilteredResearch();
  let csv = '學年度,學校代碼,學校名稱,設立別,學校類別,專任教師數,各類計畫經費_總額,各類計畫經費_政府資助,各類計畫經費_企業資助,各類計畫經費_其他資助,產學合作經費_總額,產學合作經費_政府資助,產學合作經費_企業資助,產學合作經費_其他資助,學術研究經費_總額,學術研究經費_政府資助,學術研究經費_企業資助,學術研究經費_其他資助,學術研究經費_學校自籌,每師平均各類計畫經費,每師平均產學合作經費,每師平均學術研究經費_外資助,每師平均學術研究經費_自籌\n';
  filtered.forEach(r => {
    csv += `${r.年度},"${r.學校代碼}","${r.學校名稱}","${r.設立別}","${r.學校類別}",${r.專任教師數},${r.各類計畫經費_總額},${r.各類計畫經費_政府資助},${r.各類計畫經費_企業資助},${r.各類計畫經費_其他資助},${r.產學合作經費_總額},${r.產學合作經費_政府資助},${r.產學合作經費_企業資助},${r.產學合作經費_其他資助},${r.學術研究經費_總額},${r.學術研究經費_政府資助},${r.學術研究經費_企業資助},${r.學術研究經費_其他資助},${r.學術研究經費_學校自籌},${r.每師平均各類計畫經費},${r.每師平均產學合作經費},${r.每師平均學術研究經費_外資助},${r.每師平均學術研究經費_自籌}\n`;
  });
  downloadCSV(csv, '105-113學年度大專校院研究與產學計畫經費資料導出.csv');
}

// 5. Private School Financial Data & Comparison Functions (105-112學年度)
function renderPersonnelRatioBadge(val) {
  const num = val || 0;
  if (num > 50) {
    return `<span class="badge" style="background:#fee2e2; color:#b91c1c; font-weight:bold;" title="人事費占比過高 (>50%)，人力成本負擔偏重">🔥 ${num.toFixed(2)}% (高於50%)</span>`;
  }
  return `<span class="badge badge-amber">${num.toFixed(2)}%</span>`;
}

function renderTuitionRatioBadge(val) {
  const num = val || 0;
  if (num > 60) {
    return `<span class="badge" style="background:#fef3c7; color:#b45309; font-weight:bold;" title="學雜費占比過高 (>60%)，高度仰賴學雜費，易受少子化衝擊">⚠️ ${num.toFixed(2)}% (高於60%)</span>`;
  }
  return `<span class="badge badge-blue">${num.toFixed(2)}%</span>`;
}

function getFilteredFinancial() {
  if (typeof FINANCIAL_DATA === 'undefined') return [];
  const query = document.getElementById('financial-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('financial-year-filter').value;
  const statusFilterElem = document.getElementById('financial-status-filter');
  const statusFilter = statusFilterElem ? statusFilterElem.value : 'ALL';
  const sortKey = document.getElementById('financial-sort').value;

  let filtered = FINANCIAL_DATA.filter(f => {
    const matchYear = yearFilter === 'ALL' || String(f.學年度) === yearFilter;
    const matchQuery = !query || f.學校名稱.toLowerCase().includes(query) || String(f.學校代碼).includes(query);
    let matchStatus = true;
    if (statusFilter === 'PERSONNEL_HIGH') {
      matchStatus = (f.人事費占經常支出比率 || 0) > 50;
    } else if (statusFilter === 'TUITION_HIGH') {
      matchStatus = (f.學雜費占總收入比率 || 0) > 60;
    }
    return matchYear && matchQuery && matchStatus;
  });

  const parts = sortKey.split('_');
  const direction = parts.pop();
  const fieldName = parts.join('_');

  filtered.sort((a, b) => {
    let valA = a[fieldName] ?? 0;
    let valB = b[fieldName] ?? 0;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function renderFinancialTable() {
  const filtered = getFilteredFinancial();
  const total = filtered.length;
  const totalPages = Math.ceil(total / financialPageSize) || 1;

  if (financialCurrentPage > totalPages) financialCurrentPage = totalPages;

  const start = (financialCurrentPage - 1) * financialPageSize;
  const end = Math.min(start + financialPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('financial-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(f => {
    const itemKey = `${f.學年度}_${f.學校代碼}`;
    const isChecked = selectedFinancialMap.has(itemKey);
    const balance = f.收支餘絀_千元 || 0;
    const balanceBadge = balance >= 0
      ? `<span class="badge badge-green">+${balance.toLocaleString()}</span>`
      : `<span class="badge badge-red">${balance.toLocaleString()}</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="financial-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleFinancialSelect('${itemKey}', this)">
      </td>
      <td><span class="badge" style="background:#fef3c7; color:#92400e;">${f.學年度} 學年</span></td>
      <td><code>${f.學校代碼}</code></td>
      <td><strong>${f.學校名稱}</strong></td>
      <td>${renderPersonnelRatioBadge(f.人事費占經常支出比率)}</td>
      <td>${renderTuitionRatioBadge(f.學雜費占總收入比率)}</td>
      <td><strong style="color:#1d4ed8;">${(f.總收入_千元 || 0).toLocaleString()}</strong></td>
      <td>${(f.總經常支出_千元 || 0).toLocaleString()}</td>
      <td>${(f.總資本支出_千元 || 0).toLocaleString()}</td>
      <td>${balanceBadge}</td>
      <td>${(f.收入_學雜費 || 0).toLocaleString()}</td>
      <td>${(f.經常支出_人事費 || 0).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('financial-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total} 筆私校財務資料`;
  renderPagination('financial-pagination', totalPages, financialCurrentPage, (p) => {
    financialCurrentPage = p;
    renderFinancialTable();
  });

  updateFinancialCompareActionBar();
}

function toggleFinancialSelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = FINANCIAL_DATA.find(f => `${f.學年度}_${f.學校代碼}` === itemKey);
    if (obj) selectedFinancialMap.set(itemKey, obj);
  } else {
    selectedFinancialMap.delete(itemKey);
  }
  updateFinancialCompareActionBar();
}

function toggleAllFinancial(masterCheckbox) {
  const pageFiltered = getFilteredFinancial();
  const start = (financialCurrentPage - 1) * financialPageSize;
  const end = Math.min(start + financialPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(f => {
    const itemKey = `${f.學年度}_${f.學校代碼}`;
    if (masterCheckbox.checked) {
      selectedFinancialMap.set(itemKey, f);
    } else {
      selectedFinancialMap.delete(itemKey);
    }
  });

  renderFinancialTable();
}

function updateFinancialCompareActionBar() {
  const count = selectedFinancialMap.size;
  const bar = document.getElementById('financial-compare-bar');
  const countElem = document.getElementById('financial-compare-count');

  if (count > 0 && currentTab === 'tab-financial') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedFinancial() {
  selectedFinancialMap.clear();
  const masterCb = document.getElementById('check-all-financial');
  if (masterCb) masterCb.checked = false;
  renderFinancialTable();
}

function openFinancialCompareModal() {
  const selectedList = Array.from(selectedFinancialMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-financial-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆私立學校/學年度財務數據進行收入、支出、餘絀與核心比率多維交叉對比 (數據單位：千元)：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>人事費占經常支出比</th>
            <th>學雜費占總收入比</th>
            <th>總收入</th>
            <th>總經常支出</th>
            <th>總資本支出</th>
            <th>收支餘絀</th>
            <th>學雜費收入</th>
            <th>人事費支出</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(f => {
    const bal = f.收支餘絀_千元 || 0;
    const balStyle = bal >= 0 ? 'color: #059669; font-weight: bold;' : 'color: #dc2626; font-weight: bold;';
    const balSign = bal >= 0 ? `+${bal.toLocaleString()}` : bal.toLocaleString();

    html += `
      <tr>
        <td><span class="badge" style="background:#fef3c7; color:#92400e;">${f.學年度} 學年</span></td>
        <td><strong style="color: #1e40af; font-size: 1.05rem;">${f.學校名稱}</strong> <code>(${f.學校代碼})</code></td>
        <td>${renderPersonnelRatioBadge(f.人事費占經常支出比率)}</td>
        <td>${renderTuitionRatioBadge(f.學雜費占總收入比率)}</td>
        <td><strong style="color: #1d4ed8;">${(f.總收入_千元 || 0).toLocaleString()}</strong></td>
        <td>${(f.總經常支出_千元 || 0).toLocaleString()}</td>
        <td>${(f.總資本支出_千元 || 0).toLocaleString()}</td>
        <td style="${balStyle}">${balSign}</td>
        <td>${(f.收入_學雜費 || 0).toLocaleString()}</td>
        <td>${(f.經常支出_人事費 || 0).toLocaleString()}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📊 所選私校 收入來源結構比率對比圖 (%)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-financial-overview-modal"></canvas>
        </div>
      </div>

      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📈 所選私校 經常支出結構比率對比圖 (%)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-financial-structure-modal"></canvas>
        </div>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-financial-compare').classList.add('active');

  // Render Modal Charts (Using Ratio %)
  setTimeout(() => {
    const labels = selectedList.map(f => `${f.學校名稱}\n(${f.學年度}學年)`);

    // Chart 1: Revenue Structure Ratios (%)
    const ctx1 = document.getElementById('chart-financial-overview-modal').getContext('2d');
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '學雜費收入占比 (%)',
            data: selectedList.map(f => {
              const total = f.總收入_千元 || 0;
              return total > 0 ? Number(((f.收入_學雜費 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 6
          },
          {
            label: '推廣及產學占比 (%)',
            data: selectedList.map(f => {
              const total = f.總收入_千元 || 0;
              return total > 0 ? Number(((f.收入_推廣產學 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '政府補助占比 (%)',
            data: selectedList.map(f => {
              const total = f.總收入_千元 || 0;
              return total > 0 ? Number(((f.收入_補助 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(147, 51, 234, 0.85)',
            borderRadius: 6
          },
          {
            label: '其他各項收入占比 (%)',
            data: selectedList.map(f => {
              const total = f.總收入_千元 || 0;
              const sub = (f.收入_學雜費 || 0) + (f.收入_推廣產學 || 0) + (f.收入_補助 || 0);
              return total > 0 ? Number((((total - sub) / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.raw}%` } }
        },
        scales: { y: { beginAtZero: true, max: 100, title: { display: true, text: '占總收入比率 (%)' } } }
      }
    });

    // Chart 2: Operating Expense Structure Ratios (%)
    const ctx2 = document.getElementById('chart-financial-structure-modal').getContext('2d');
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '人事費支出占比 (%)',
            data: selectedList.map(f => {
              const total = f.總經常支出_千元 || 0;
              return total > 0 ? Number(((f.經常支出_人事費 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(244, 63, 94, 0.85)',
            borderRadius: 6
          },
          {
            label: '業務費支出占比 (%)',
            data: selectedList.map(f => {
              const total = f.總經常支出_千元 || 0;
              return total > 0 ? Number(((f.經常支出_業務費 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(20, 184, 166, 0.85)',
            borderRadius: 6
          },
          {
            label: '折舊與攤銷占比 (%)',
            data: selectedList.map(f => {
              const total = f.總經常支出_千元 || 0;
              return total > 0 ? Number(((f.經常支出_折舊攤銷 / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(107, 114, 128, 0.85)',
            borderRadius: 6
          },
          {
            label: '獎助學金與其他占比 (%)',
            data: selectedList.map(f => {
              const total = f.總經常支出_千元 || 0;
              const sub = (f.經常支出_人事費 || 0) + (f.經常支出_業務費 || 0) + (f.經常支出_折舊攤銷 || 0);
              return total > 0 ? Number((((total - sub) / total) * 100).toFixed(2)) : 0;
            }),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.raw}%` } }
        },
        scales: { y: { beginAtZero: true, max: 100, title: { display: true, text: '占總經常支出比率 (%)' } } }
      }
    });
  }, 100);
}

function closeFinancialCompareModal() {
  document.getElementById('modal-financial-compare').classList.remove('active');
}

function exportFinancialCSV() {
  const filtered = getFilteredFinancial();
  let csv = '學年度,學校代碼,學校名稱,設立別,學校類別,總收入_千元,總經常支出_千元,總資本支出_千元,收支餘絀_千元,學雜費占總收入比率(%),人事費占經常支出比率(%),收入_學雜費,收入_推廣產學,收入_補助,收入_受贈,收入_利息,收入_投資基金,收入_其他,經常支出_人事費,經常支出_業務費,經常支出_折舊攤銷,經常支出_獎學金,經常支出_助學金,經常支出_維護費,經常支出_利息費用,經常支出_投資損失,經常支出_其他,資本支出_機械設備,資本支出_圖書博物,資本支出_無形資產,資本支出_土地土地改良,資本支出_房屋建築,資本支出_其他動產\n';
  filtered.forEach(f => {
    csv += `${f.學年度},"${f.學校代碼}","${f.學校名稱}","${f.設立別}","${f.學校類別}",${f.總收入_千元},${f.總經常支出_千元},${f.總資本支出_千元},${f.收支餘絀_千元},${f.學雜費占總收入比率 ?? ''},${f.人事費占經常支出比率 ?? ''},${f.收入_學雜費},${f.收入_推廣產學},${f.收入_補助},${f.收入_受贈},${f.收入_利息},${f.收入_投資基金},${f.收入_其他},${f.經常支出_人事費},${f.經常支出_業務費},${f.經常支出_折舊攤銷},${f.經常支出_獎學金},${f.經常支出_助學金},${f.經常支出_維護費},${f.經常支出_利息費用},${f.經常支出_投資損失},${f.經常支出_其他},${f.資本支出_機械設備},${f.資本支出_圖書博物},${f.資本支出_無形資產},${f.資本支出_土地土地改良},${f.資本支出_房屋建築},${f.資本支出_其他動產}\n`;
  });
  downloadCSV(csv, '105-112學年度私立大專校院財務收支與資本支出整合資料導出.csv');
}

// 6. Staff Structure & Category Percentages Functions (114學年度)
function getFilteredStaff() {
  if (typeof STAFF_DATA === 'undefined') return [];
  const query = document.getElementById('staff-search').value.trim().toLowerCase();
  const sortKey = document.getElementById('staff-sort').value;

  let filtered = STAFF_DATA.filter(s => {
    return !query || s['學校名稱'].toLowerCase().includes(query) || String(s['學校代碼']).includes(query);
  });

  const parts = sortKey.split('_');
  const direction = parts.pop();
  const fieldName = parts.join('_');

  filtered.sort((a, b) => {
    let valA = a[fieldName] ?? 0;
    let valB = b[fieldName] ?? 0;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function renderStaffTable() {
  const filtered = getFilteredStaff();
  const total = filtered.length;
  const totalPages = Math.ceil(total / staffPageSize) || 1;

  if (staffCurrentPage > totalPages) staffCurrentPage = totalPages;

  const start = (staffCurrentPage - 1) * staffPageSize;
  const end = Math.min(start + staffPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('staff-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const isChecked = selectedStaffMap.has(s['學校代碼']);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="staff-checkbox" value="${s['學校代碼']}" ${isChecked ? 'checked' : ''} onchange="toggleStaffSelect('${s['學校代碼']}', this)">
      </td>
      <td><code>${s['學校代碼']}</code></td>
      <td><strong>${s['學校名稱']}</strong></td>
      <td><strong style="color:#1e40af;">${(s['職員總數'] || 0).toLocaleString()} 人</strong></td>
      <td><span class="badge" style="background:#fef3c7; color:#92400e; font-weight:bold;">🏆 ${s['最高占比類別']} (${s['最高占比']}%)</span></td>
      <td><span class="badge badge-blue">${s['助教占比']}%</span></td>
      <td>${s['總務占比']}%</td>
      <td>${s['教務占比']}%</td>
      <td>${s['學務占比']}%</td>
      <td>${s['資訊占比']}%</td>
      <td>${s['產學合作占比']}%</td>
      <td>${s['國際交流占比']}%</td>
      <td>${s['圖書管理占比']}%</td>
      <td>${s['人事占比']}%</td>
      <td>${s['會計占比']}%</td>
      <td>${s['秘書占比']}%</td>
      <td>${s['體育衛生占比']}%</td>
      <td>${s['環安占比']}%</td>
      <td>${s['其他占比']}%</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('staff-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total} 筆學校職員資料`;
  renderPagination('staff-pagination', totalPages, staffCurrentPage, (p) => {
    staffCurrentPage = p;
    renderStaffTable();
  });

  updateStaffCompareActionBar();
}

function toggleStaffSelect(schoolCode, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = STAFF_DATA.find(s => s['學校代碼'] === schoolCode);
    if (obj) selectedStaffMap.set(schoolCode, obj);
  } else {
    selectedStaffMap.delete(schoolCode);
  }
  updateStaffCompareActionBar();
}

function toggleAllStaff(masterCheckbox) {
  const pageFiltered = getFilteredStaff();
  const start = (staffCurrentPage - 1) * staffPageSize;
  const end = Math.min(start + staffPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    if (masterCheckbox.checked) {
      selectedStaffMap.set(s['學校代碼'], s);
    } else {
      selectedStaffMap.delete(s['學校代碼']);
    }
  });

  renderStaffTable();
}

function updateStaffCompareActionBar() {
  const count = selectedStaffMap.size;
  const bar = document.getElementById('staff-compare-bar');
  const countElem = document.getElementById('staff-compare-count');

  if (count > 0 && currentTab === 'tab-staff') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedStaff() {
  selectedStaffMap.clear();
  const masterCb = document.getElementById('check-all-staff');
  if (masterCb) masterCb.checked = false;
  renderStaffTable();
}

function openStaffCompareModal() {
  const selectedList = Array.from(selectedStaffMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-staff-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 所學校進行職員人力結構與 14 類職別占比交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學校名稱</th>
            <th>職員總數</th>
            <th>最高占比職別</th>
            <th>助教占比</th>
            <th>總務占比</th>
            <th>教務占比</th>
            <th>學務占比</th>
            <th>資訊占比</th>
            <th>產學合作占比</th>
            <th>國際交流占比</th>
            <th>圖書管理占比</th>
            <th>人事占比</th>
            <th>會計占比</th>
            <th>秘書占比</th>
            <th>體育衛生占比</th>
            <th>環安占比</th>
            <th>其他占比</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    html += `
      <tr>
        <td><strong style="color: #1e40af; font-size: 1.05rem;">${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
        <td><strong>${(s['職員總數'] || 0).toLocaleString()} 人</strong></td>
        <td><span class="badge" style="background:#fef3c7; color:#92400e; font-weight:bold;">🏆 ${s['最高占比類別']} (${s['最高占比']}%)</span></td>
        <td><span class="badge badge-blue">${s['助教占比']}%</span></td>
        <td>${s['總務占比']}%</td>
        <td>${s['教務占比']}%</td>
        <td>${s['學務占比']}%</td>
        <td>${s['資訊占比']}%</td>
        <td>${s['產學合作占比']}%</td>
        <td>${s['國際交流占比']}%</td>
        <td>${s['圖書管理占比']}%</td>
        <td>${s['人事占比']}%</td>
        <td>${s['會計占比']}%</td>
        <td>${s['秘書占比']}%</td>
        <td>${s['體育衛生占比']}%</td>
        <td>${s['環安占比']}%</td>
        <td>${s['其他占比']}%</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📊 所選學校 14類職員結構 100% 堆疊比率圖 (%)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-staff-stacked-modal"></canvas>
        </div>
      </div>

      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📈 所選學校 核心職類占比比較長條圖 (%)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-staff-core-modal"></canvas>
        </div>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-staff-compare').classList.add('active');

  // Render Modal Charts
  setTimeout(() => {
    const labels = selectedList.map(s => s['學校名稱']);

    const categories = ['秘書', '教務', '學務', '總務', '會計', '人事', '圖書管理', '體育衛生', '產學合作', '國際交流', '資訊', '環安', '助教', '其他'];
    const colors = [
      '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1',
      '#f97316', '#06b6d4', '#84cc16', '#a855f7', '#0284c7', '#64748b'
    ];

    // Chart 1: 100% Stacked Bar Chart for all 14 categories
    const ctx1 = document.getElementById('chart-staff-stacked-modal').getContext('2d');
    const stackedDatasets = categories.map((cat, idx) => ({
      label: `${cat} (%)`,
      data: selectedList.map(s => s[`${cat}占比`] || 0),
      backgroundColor: colors[idx]
    }));

    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: stackedDatasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { boxWidth: 12 } },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.raw}%` } }
        },
        scales: {
          x: { stacked: true },
          y: { stacked: true, min: 0, max: 100, title: { display: true, text: '占比 (%)' } }
        }
      }
    });

    // Chart 2: Grouped Bar Chart for Key Categories
    const ctx2 = document.getElementById('chart-staff-core-modal').getContext('2d');
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '助教占比 (%)',
            data: selectedList.map(s => s['助教占比'] || 0),
            backgroundColor: 'rgba(2, 132, 199, 0.85)',
            borderRadius: 6
          },
          {
            label: '總務占比 (%)',
            data: selectedList.map(s => s['總務占比'] || 0),
            backgroundColor: 'rgba(239, 68, 68, 0.85)',
            borderRadius: 6
          },
          {
            label: '教務占比 (%)',
            data: selectedList.map(s => s['教務占比'] || 0),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '學務占比 (%)',
            data: selectedList.map(s => s['學務占比'] || 0),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          },
          {
            label: '資訊占比 (%)',
            data: selectedList.map(s => s['資訊占比'] || 0),
            backgroundColor: 'rgba(132, 204, 22, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.raw}%` } }
        },
        scales: { y: { beginAtZero: true, title: { display: true, text: '占比 (%)' } } }
      }
    });
  }, 100);
}

function closeStaffCompareModal() {
  document.getElementById('modal-staff-compare').classList.remove('active');
}

function exportStaffCSV() {
  const filtered = getFilteredStaff();
  let csv = '學校代碼,學校名稱,職員總數,最高占比職別,最高占比(%),秘書占比(%),教務占比(%),學務占比(%),總務占比(%),會計占比(%),人事占比(%),圖書管理占比(%),體育衛生占比(%),產學合作占比(%),國際交流占比(%),資訊占比(%),環安占比(%),助教占比(%),其他占比(%)\n';
  filtered.forEach(s => {
    csv += `"${s['學校代碼']}","${s['學校名稱']}",${s['職員總數']},"${s['最高占比類別']}",${s['最高占比']},${s['秘書占比']},${s['教務占比']},${s['學務占比']},${s['總務占比']},${s['會計占比']},${s['人事占比']},${s['圖書管理占比']},${s['體育衛生占比']},${s['產學合作占比']},${s['國際交流占比']},${s['資訊占比']},${s['環安占比']},${s['助教占比']},${s['其他占比']}\n`;
  });
  downloadCSV(csv, '114學年度大專校院校別職員結構與各職類比率分析.csv');
}

// 7. Student History Data Functions (106-114學年度 學1-1 正式學籍在學學生人數)
function getFilteredStudentHistory() {
  if (typeof STUDENT_HISTORY_DATA === 'undefined') return [];
  const query = document.getElementById('student-history-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('student-history-year-filter').value;
  const sortKey = document.getElementById('student-history-sort').value;

  let filtered = STUDENT_HISTORY_DATA.filter(s => {
    const matchYear = (yearFilter === 'ALL' || String(s['學年度']) === yearFilter);
    const matchQuery = !query || 
      s['學校名稱'].toLowerCase().includes(query) || 
      s['系所名稱'].toLowerCase().includes(query) || 
      s['學制班別'].toLowerCase().includes(query) || 
      String(s['學校代碼']).includes(query) || 
      String(s['系所代碼']).includes(query);
    return matchYear && matchQuery;
  });

  const parts = sortKey.split('_');
  const direction = parts.pop();
  const fieldName = parts.join('_');

  filtered.sort((a, b) => {
    let valA = a[fieldName] ?? 0;
    let valB = b[fieldName] ?? 0;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function getItemKeyStudentHistory(s) {
  return `${s['學年度']}_${s['學校代碼']}_${s['系所代碼']}_${s['學制班別']}`;
}

function renderStudentHistoryTable() {
  const filtered = getFilteredStudentHistory();
  const total = filtered.length;
  const totalPages = Math.ceil(total / studentHistoryPageSize) || 1;

  if (studentHistoryCurrentPage > totalPages) studentHistoryCurrentPage = totalPages;

  const start = (studentHistoryCurrentPage - 1) * studentHistoryPageSize;
  const end = Math.min(start + studentHistoryPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('student-history-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const itemKey = getItemKeyStudentHistory(s);
    const isChecked = selectedStudentHistoryMap.has(itemKey);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="student-history-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleStudentHistorySelect('${itemKey}', this)">
      </td>
      <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
      <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
      <td><strong style="color:#0f766e;">${s['系所名稱']}</strong> <code>(${s['系所代碼']})</code></td>
      <td><span class="badge" style="background:#f1f5f9; color:#475569;">${s['學制班別']}</span></td>
      <td><strong style="color:#1e40af; font-size:1.05rem;">${(s['在學學生數'] || 0).toLocaleString()} 人</strong></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('student-history-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total.toLocaleString()} 筆學生人數紀錄`;
  renderPagination('student-history-pagination', totalPages, studentHistoryCurrentPage, (p) => {
    studentHistoryCurrentPage = p;
    renderStudentHistoryTable();
  });

  updateStudentHistoryCompareActionBar();
}

function toggleStudentHistorySelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = STUDENT_HISTORY_DATA.find(s => getItemKeyStudentHistory(s) === itemKey);
    if (obj) selectedStudentHistoryMap.set(itemKey, obj);
  } else {
    selectedStudentHistoryMap.delete(itemKey);
  }
  updateStudentHistoryCompareActionBar();
}

function toggleAllStudentHistory(masterCheckbox) {
  const pageFiltered = getFilteredStudentHistory();
  const start = (studentHistoryCurrentPage - 1) * studentHistoryPageSize;
  const end = Math.min(start + studentHistoryPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    const key = getItemKeyStudentHistory(s);
    if (masterCheckbox.checked) {
      selectedStudentHistoryMap.set(key, s);
    } else {
      selectedStudentHistoryMap.delete(key);
    }
  });

  renderStudentHistoryTable();
}

function updateStudentHistoryCompareActionBar() {
  const count = selectedStudentHistoryMap.size;
  const bar = document.getElementById('student-history-compare-bar');
  const countElem = document.getElementById('student-history-compare-count');

  if (count > 0 && currentTab === 'tab-student-history') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedStudentHistory() {
  selectedStudentHistoryMap.clear();
  const masterCb = document.getElementById('check-all-student-history');
  if (masterCb) masterCb.checked = false;
  renderStudentHistoryTable();
}

function openStudentHistoryCompareModal() {
  const selectedList = Array.from(selectedStudentHistoryMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-student-history-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆系所/學制在學學生資料進行交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>系所名稱</th>
            <th>學制班別</th>
            <th>在學學生數小計 (人)</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    html += `
      <tr>
        <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
        <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
        <td><strong style="color: #0f766e;">${s['系所名稱']}</strong> <code>(${s['系所代碼']})</code></td>
        <td><span class="badge" style="background:#f1f5f9; color:#475569;">${s['學制班別']}</span></td>
        <td><strong style="color: #1e40af; font-size: 1.1rem;">${(s['在學學生數'] || 0).toLocaleString()} 人</strong></td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
      <div class="chart-title" style="margin-bottom: 16px;">📊 所選系所/學制 在學學生人數 (小計) 比較長條圖 (人)</div>
      <div style="height: 360px; position: relative;">
        <canvas id="chart-student-history-modal"></canvas>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-student-history-compare').classList.add('active');

  // Render Modal Chart
  setTimeout(() => {
    const labels = selectedList.map(s => `${s['學年度']}學年 ${s['學校名稱']} ${s['系所名稱']} (${s['學制班別']})`);

    const ctx = document.getElementById('chart-student-history-modal').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '在學學生人數小計 (人)',
          data: selectedList.map(s => s['在學學生數'] || 0),
          backgroundColor: 'rgba(30, 64, 175, 0.85)',
          borderColor: 'rgb(30, 64, 175)',
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { callbacks: { label: ctx => `在學學生數: ${ctx.raw.toLocaleString()} 人` } }
        },
        scales: { y: { beginAtZero: true, title: { display: true, text: '學生人數 (人)' } } }
      }
    });
  }, 100);
}

function closeStudentHistoryCompareModal() {
  document.getElementById('modal-student-history-compare').classList.remove('active');
}

function exportStudentHistoryCSV() {
  const filtered = getFilteredStudentHistory();
  let csv = '學年度,學校代碼,學校名稱,系所代碼,系所名稱,學制班別,在學學生數小計\n';
  filtered.forEach(s => {
    csv += `${s['學年度']},"${s['學校代碼']}","${s['學校名稱']}","${s['系所代碼']}","${s['系所名稱']}","${s['學制班別']}",${s['在學學生數']}\n`;
  });
  downloadCSV(csv, '106-114學年度大專校院系所學制在學學生人數統計.csv');
}

// 8. Registration Rate History Data Functions (106-114學年度 學12-1 新生(含境外生)註冊率)
function getFilteredRegHistory() {
  if (typeof REGISTRATION_HISTORY_DATA === 'undefined') return [];
  const query = document.getElementById('reg-history-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('reg-history-year-filter').value;
  const sortKey = document.getElementById('reg-history-sort').value;

  let filtered = REGISTRATION_HISTORY_DATA.filter(s => {
    const matchYear = (yearFilter === 'ALL' || String(s['學年度']) === yearFilter);
    const matchQuery = !query || 
      s['學校名稱'].toLowerCase().includes(query) || 
      s['系所名稱'].toLowerCase().includes(query) || 
      s['學制班別'].toLowerCase().includes(query) || 
      String(s['學校代碼']).includes(query) || 
      String(s['系所代碼']).includes(query);
    return matchYear && matchQuery;
  });

  const parts = sortKey.split('_');
  const direction = parts.pop();
  const fieldName = parts.join('_');

  filtered.sort((a, b) => {
    let valA = a[fieldName] ?? 0;
    let valB = b[fieldName] ?? 0;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function getItemKeyRegHistory(s) {
  return `${s['學年度']}_${s['學校代碼']}_${s['系所代碼']}_${s['學制班別']}`;
}

function renderRegHistoryTable() {
  const filtered = getFilteredRegHistory();
  const total = filtered.length;
  const totalPages = Math.ceil(total / regHistoryPageSize) || 1;

  if (regHistoryCurrentPage > totalPages) regHistoryCurrentPage = totalPages;

  const start = (regHistoryCurrentPage - 1) * regHistoryPageSize;
  const end = Math.min(start + regHistoryPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('reg-history-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const itemKey = getItemKeyRegHistory(s);
    const isChecked = selectedRegHistoryMap.has(itemKey);

    let badgeBg = '#dcfce7';
    let badgeColor = '#15803d';
    if (s['新生註冊率'] >= 100) {
      badgeBg = '#dbeafe'; badgeColor = '#1e40af';
    } else if (s['新生註冊率'] < 60) {
      badgeBg = '#fee2e2'; badgeColor = '#b91c1c';
    } else if (s['新生註冊率'] < 80) {
      badgeBg = '#fef3c7'; badgeColor = '#b45309';
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="reg-history-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleRegHistorySelect('${itemKey}', this)">
      </td>
      <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
      <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
      <td><strong style="color:#0f766e;">${s['系所名稱']}</strong> <code>(${s['系所代碼']})</code></td>
      <td><span class="badge" style="background:#f1f5f9; color:#475569;">${s['學制班別']}</span></td>
      <td><span class="badge" style="background:${badgeBg}; color:${badgeColor}; font-weight:bold; font-size:1.05rem;">${s['新生註冊率']}%</span></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('reg-history-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total.toLocaleString()} 筆註冊率紀錄`;
  renderPagination('reg-history-pagination', totalPages, regHistoryCurrentPage, (p) => {
    regHistoryCurrentPage = p;
    renderRegHistoryTable();
  });

  updateRegHistoryCompareActionBar();
}

function toggleRegHistorySelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = REGISTRATION_HISTORY_DATA.find(s => getItemKeyRegHistory(s) === itemKey);
    if (obj) selectedRegHistoryMap.set(itemKey, obj);
  } else {
    selectedRegHistoryMap.delete(itemKey);
  }
  updateRegHistoryCompareActionBar();
}

function toggleAllRegHistory(masterCheckbox) {
  const pageFiltered = getFilteredRegHistory();
  const start = (regHistoryCurrentPage - 1) * regHistoryPageSize;
  const end = Math.min(start + regHistoryPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    const key = getItemKeyRegHistory(s);
    if (masterCheckbox.checked) {
      selectedRegHistoryMap.set(key, s);
    } else {
      selectedRegHistoryMap.delete(key);
    }
  });

  renderRegHistoryTable();
}

function updateRegHistoryCompareActionBar() {
  const count = selectedRegHistoryMap.size;
  const bar = document.getElementById('reg-history-compare-bar');
  const countElem = document.getElementById('reg-history-compare-count');

  if (count > 0 && currentTab === 'tab-reg-history') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedRegHistory() {
  selectedRegHistoryMap.clear();
  const masterCb = document.getElementById('check-all-reg-history');
  if (masterCb) masterCb.checked = false;
  renderRegHistoryTable();
}

function openRegHistoryCompareModal() {
  const selectedList = Array.from(selectedRegHistoryMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-reg-history-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆系所/學制當學年度新生註冊率資料進行交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>系所名稱</th>
            <th>學制班別</th>
            <th>當學年度新生註冊率 (%)</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    let badgeBg = '#dcfce7';
    let badgeColor = '#15803d';
    if (s['新生註冊率'] >= 100) {
      badgeBg = '#dbeafe'; badgeColor = '#1e40af';
    } else if (s['新生註冊率'] < 60) {
      badgeBg = '#fee2e2'; badgeColor = '#b91c1c';
    } else if (s['新生註冊率'] < 80) {
      badgeBg = '#fef3c7'; badgeColor = '#b45309';
    }

    html += `
      <tr>
        <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
        <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
        <td><strong style="color: #0f766e;">${s['系所名稱']}</strong> <code>(${s['系所代碼']})</code></td>
        <td><span class="badge" style="background:#f1f5f9; color:#475569;">${s['學制班別']}</span></td>
        <td><span class="badge" style="background:${badgeBg}; color:${badgeColor}; font-weight:bold; font-size:1.1rem;">${s['新生註冊率']}%</span></td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
      <div class="chart-title" style="margin-bottom: 16px;">📊 所選系所/學制 當學年度新生註冊率 比較長條圖 (%)</div>
      <div style="height: 360px; position: relative;">
        <canvas id="chart-reg-history-modal"></canvas>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-reg-history-compare').classList.add('active');

  // Render Modal Chart
  setTimeout(() => {
    const labels = selectedList.map(s => `${s['學年度']}學年 ${s['學校名稱']} ${s['系所名稱']} (${s['學制班別']})`);

    const ctx = document.getElementById('chart-reg-history-modal').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '新生註冊率 (%)',
          data: selectedList.map(s => s['新生註冊率'] || 0),
          backgroundColor: selectedList.map(s => s['新生註冊率'] < 60 ? 'rgba(239, 68, 68, 0.85)' : 'rgba(16, 185, 129, 0.85)'),
          borderColor: selectedList.map(s => s['新生註冊率'] < 60 ? 'rgb(239, 68, 68)' : 'rgb(16, 185, 129)'),
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { callbacks: { label: ctx => `新生註冊率: ${ctx.raw}%` } }
        },
        scales: { y: { beginAtZero: true, max: 100, title: { display: true, text: '註冊率 (%)' } } }
      }
    });
  }, 100);
}

function closeRegHistoryCompareModal() {
  document.getElementById('modal-reg-history-compare').classList.remove('active');
}

function exportRegHistoryCSV() {
  const filtered = getFilteredRegHistory();
  let csv = '學年度,學校代碼,學校名稱,系所代碼,系所名稱,學制班別,當學年度新生註冊率(%)\n';
  filtered.forEach(s => {
    csv += `${s['學年度']},"${s['學校代碼']}","${s['學校名稱']}","${s['系所代碼']}","${s['系所名稱']}","${s['學制班別']}",${s['新生註冊率']}\n`;
  });
  downloadCSV(csv, '106-114學年度大專校院系所學制新生註冊率統計.csv');
}

// 9. Teaching Hours Data Functions (106-114學年度 教4-1, 教4-2, 教19 專任教師授課時數與規定時數比對)
function getFilteredTeachingHours() {
  if (typeof TEACHING_HOURS_DATA === 'undefined') return [];
  const query = document.getElementById('teaching-hours-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('teaching-hours-year-filter').value;
  const sortKey = document.getElementById('teaching-hours-sort').value;

  let filtered = TEACHING_HOURS_DATA.filter(s => {
    const matchYear = (yearFilter === 'ALL' || String(s['學年度']) === yearFilter);
    const matchQuery = !query || 
      s['學校名稱'].toLowerCase().includes(query) || 
      s['單位名稱'].toLowerCase().includes(query) || 
      String(s['學校代碼']).includes(query) || 
      String(s['單位代碼']).includes(query);
    return matchYear && matchQuery;
  });

  const parts = sortKey.split('_');
  const direction = parts.pop();
  const rankName = parts[0];
  const fieldName = parts[1];

  filtered.sort((a, b) => {
    if (sortKey === '學年度_desc') return b['學年度'] - a['學年度'];
    if (sortKey === '學年度_asc') return a['學年度'] - b['學年度'];

    let valA = a[rankName]?.[fieldName] ?? -999;
    let valB = b[rankName]?.[fieldName] ?? -999;
    if (direction === 'asc') return valA - valB;
    return valB - valA;
  });

  return filtered;
}

function getItemKeyTeachingHours(s) {
  return `${s['學年度']}_${s['學校代碼']}_${s['單位代碼']}_${s['單位名稱']}`;
}

function renderRankCell(rankData) {
  if (!rankData || rankData.avg === null) {
    return `<span style="color:#cbd5e1;">-</span>`;
  }

  let badgeBg = '#f1f5f9';
  let badgeColor = '#475569';
  let prefix = '';
  let subText = '';

  if (rankData.status === 'OVER') {
    badgeBg = '#fef3c7'; // Amber/Orange
    badgeColor = '#b45309';
    prefix = '🔥 ';
    subText = ` (超授 +${rankData.diff})`;
  } else if (rankData.status === 'UNDER') {
    badgeBg = '#e0f2fe'; // Sky/Blue
    badgeColor = '#0369a1';
    prefix = '📉 ';
    subText = ` (未達 ${rankData.diff})`;
  } else if (rankData.status === 'EQUAL') {
    badgeBg = '#dcfce7'; // Green
    badgeColor = '#15803d';
    prefix = '✅ ';
    subText = ` (符合)`;
  }

  return `
    <span class="badge" style="background:${badgeBg}; color:${badgeColor}; font-weight:bold; font-size:0.92rem;" title="${prefix}${rankData.display}${subText}">
      ${prefix}${rankData.display}
    </span>
  `;
}

function renderTeachingHoursTable() {
  const filtered = getFilteredTeachingHours();
  const total = filtered.length;
  const totalPages = Math.ceil(total / teachingHoursPageSize) || 1;

  if (teachingHoursCurrentPage > totalPages) teachingHoursCurrentPage = totalPages;

  const start = (teachingHoursCurrentPage - 1) * teachingHoursPageSize;
  const end = Math.min(start + teachingHoursPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('teaching-hours-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const itemKey = getItemKeyTeachingHours(s);
    const isChecked = selectedTeachingHoursMap.has(itemKey);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="teaching-hours-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleTeachingHoursSelect('${itemKey}', this)">
      </td>
      <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
      <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
      <td><strong style="color:${s['單位名稱'] === '全校合計' ? '#1e40af' : '#0f766e'};">${s['單位名稱']}</strong></td>
      <td>${renderRankCell(s['教授'])}</td>
      <td>${renderRankCell(s['副教授'])}</td>
      <td>${renderRankCell(s['助理教授'])}</td>
      <td>${renderRankCell(s['講師'])}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('teaching-hours-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total.toLocaleString()} 筆授課時數紀錄`;
  renderPagination('teaching-hours-pagination', totalPages, teachingHoursCurrentPage, (p) => {
    teachingHoursCurrentPage = p;
    renderTeachingHoursTable();
  });

  updateTeachingHoursCompareActionBar();
}

function toggleTeachingHoursSelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = TEACHING_HOURS_DATA.find(s => getItemKeyTeachingHours(s) === itemKey);
    if (obj) selectedTeachingHoursMap.set(itemKey, obj);
  } else {
    selectedTeachingHoursMap.delete(itemKey);
  }
  updateTeachingHoursCompareActionBar();
}

function toggleAllTeachingHours(masterCheckbox) {
  const pageFiltered = getFilteredTeachingHours();
  const start = (teachingHoursCurrentPage - 1) * teachingHoursPageSize;
  const end = Math.min(start + teachingHoursPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    const key = getItemKeyTeachingHours(s);
    if (masterCheckbox.checked) {
      selectedTeachingHoursMap.set(key, s);
    } else {
      selectedTeachingHoursMap.delete(key);
    }
  });

  renderTeachingHoursTable();
}

function updateTeachingHoursCompareActionBar() {
  const count = selectedTeachingHoursMap.size;
  const bar = document.getElementById('teaching-hours-compare-bar');
  const countElem = document.getElementById('teaching-hours-compare-count');

  if (count > 0 && currentTab === 'tab-teaching-hours') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedTeachingHours() {
  selectedTeachingHoursMap.clear();
  const masterCb = document.getElementById('check-all-teaching-hours');
  if (masterCb) masterCb.checked = false;
  renderTeachingHoursTable();
}

function openTeachingHoursCompareModal() {
  const selectedList = Array.from(selectedTeachingHoursMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-teaching-hours-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆單位/學校授課與規定時數資料進行交叉對比 (呈現格式：<code>平均授課時數 / 規定授課時數</code>)：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>單位名稱</th>
            <th>教授 (平均/規定)</th>
            <th>副教授 (平均/規定)</th>
            <th>助理教授 (平均/規定)</th>
            <th>講師 (平均/規定)</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    html += `
      <tr>
        <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
        <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
        <td><strong style="color: #0f766e;">${s['單位名稱']}</strong></td>
        <td>${renderRankCell(s['教授'])}</td>
        <td>${renderRankCell(s['副教授'])}</td>
        <td>${renderRankCell(s['助理教授'])}</td>
        <td>${renderRankCell(s['講師'])}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📊 所選單位 教授 vs 副教授 平均每週授課時數 (小時)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-teaching-hours-p-modal"></canvas>
        </div>
      </div>

      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📈 所選單位 助理教授 vs 講師 平均每週授課時數 (小時)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-teaching-hours-l-modal"></canvas>
        </div>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-teaching-hours-compare').classList.add('active');

  // Render Modal Charts
  setTimeout(() => {
    const labels = selectedList.map(s => `${s['學年度']}學年 ${s['學校名稱']} ${s['單位名稱']}`);

    const ctx1 = document.getElementById('chart-teaching-hours-p-modal').getContext('2d');
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '教授平均授課 (小時)',
            data: selectedList.map(s => s['教授']?.avg || 0),
            backgroundColor: 'rgba(59, 130, 246, 0.85)',
            borderRadius: 6
          },
          {
            label: '教授規定授課 (小時)',
            data: selectedList.map(s => s['教授']?.req || 0),
            backgroundColor: 'rgba(203, 213, 225, 0.85)',
            borderRadius: 6
          },
          {
            label: '副教授平均授課 (小時)',
            data: selectedList.map(s => s['副教授']?.avg || 0),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '副教授規定授課 (小時)',
            data: selectedList.map(s => s['副教授']?.req || 0),
            backgroundColor: 'rgba(148, 163, 184, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '小時/週' } } }
      }
    });

    const ctx2 = document.getElementById('chart-teaching-hours-l-modal').getContext('2d');
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '助理教授平均授課 (小時)',
            data: selectedList.map(s => s['助理教授']?.avg || 0),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          },
          {
            label: '助理教授規定授課 (小時)',
            data: selectedList.map(s => s['助理教授']?.req || 0),
            backgroundColor: 'rgba(203, 213, 225, 0.85)',
            borderRadius: 6
          },
          {
            label: '講師平均授課 (小時)',
            data: selectedList.map(s => s['講師']?.avg || 0),
            backgroundColor: 'rgba(239, 68, 68, 0.85)',
            borderRadius: 6
          },
          {
            label: '講師規定授課 (小時)',
            data: selectedList.map(s => s['講師']?.req || 0),
            backgroundColor: 'rgba(148, 163, 184, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '小時/週' } } }
      }
    });
  }, 100);
}

function closeTeachingHoursCompareModal() {
  document.getElementById('modal-teaching-hours-compare').classList.remove('active');
}

function exportTeachingHoursCSV() {
  const filtered = getFilteredTeachingHours();
  let csv = '學年度,學校代碼,學校名稱,單位代碼,單位名稱,教授平均時數,教授規定時數,教授比對,教授狀態,副教授平均時數,副教授規定時數,副教授比對,副教授狀態,助理教授平均時數,助理教授規定時數,助理教授比對,助理教授狀態,講師平均時數,講師規定時數,講師比對,講師狀態\n';
  filtered.forEach(s => {
    csv += `${s['學年度']},"${s['學校代碼']}","${s['學校名稱']}","${s['單位代碼']}","${s['單位名稱']}",${s['教授']?.avg ?? ''},${s['教授']?.req ?? ''},"${s['教授']?.display ?? ''}","${s['教授']?.status ?? ''}",${s['副教授']?.avg ?? ''},${s['副教授']?.req ?? ''},"${s['副教授']?.display ?? ''}","${s['副教授']?.status ?? ''}",${s['助理教授']?.avg ?? ''},${s['助理教授']?.req ?? ''},"${s['助理教授']?.display ?? ''}","${s['助理教授']?.status ?? ''}",${s['講師']?.avg ?? ''},${s['講師']?.req ?? ''},"${s['講師']?.display ?? ''}","${s['講師']?.status ?? ''}"\n`;
  });
  downloadCSV(csv, '106-114學年度大專校院專任教師每週授課時數與規定時數整合統計.csv');
}

// 10. Teacher Counts Data Functions (106-114學年度 教1-1, 教2-1 專任與兼任教師人數整合與4職級對比)
function getFilteredTeacherCounts() {
  if (typeof TEACHER_COUNTS_DATA === 'undefined') return [];
  const query = document.getElementById('teacher-counts-search').value.trim().toLowerCase();
  const yearFilter = document.getElementById('teacher-counts-year-filter').value;
  const statusFilter = document.getElementById('teacher-counts-status-filter').value;
  const sortKey = document.getElementById('teacher-counts-sort').value;

  let filtered = TEACHER_COUNTS_DATA.filter(s => {
    const matchYear = (yearFilter === 'ALL' || String(s['學年度']) === yearFilter);
    const matchStatus = (statusFilter === 'ALL' || (statusFilter === 'HIGHER_ONLY' && s['兼任高於專任']));
    const matchQuery = !query || 
      s['學校名稱'].toLowerCase().includes(query) || 
      s['單位名稱'].toLowerCase().includes(query) || 
      String(s['學校代碼']).includes(query) || 
      String(s['單位代碼']).includes(query);
    return matchYear && matchStatus && matchQuery;
  });

  filtered.sort((a, b) => {
    if (sortKey === 'pt_desc') return b['兼任教師總數'] - a['兼任教師總數'];
    if (sortKey === 'ft_desc') return b['專任教師總數'] - a['專任教師總數'];
    if (sortKey === 'diff_desc') return b['兼專差額'] - a['兼專差額'];
    if (sortKey === 'yr_desc') return b['學年度'] - a['學年度'];
    return b['兼任教師總數'] - a['兼任教師總數'];
  });

  return filtered;
}

function getItemKeyTeacherCounts(s) {
  return `${s['學年度']}_${s['學校代碼']}_${s['單位代碼']}_${s['單位名稱']}`;
}

function renderTeacherCountsTable() {
  const filtered = getFilteredTeacherCounts();
  const total = filtered.length;
  const totalPages = Math.ceil(total / teacherCountsPageSize) || 1;

  if (teacherCountsCurrentPage > totalPages) teacherCountsCurrentPage = totalPages;

  const start = (teacherCountsCurrentPage - 1) * teacherCountsPageSize;
  const end = Math.min(start + teacherCountsPageSize, total);
  const pageData = filtered.slice(start, end);

  const tbody = document.getElementById('teacher-counts-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  pageData.forEach(s => {
    const itemKey = getItemKeyTeacherCounts(s);
    const isChecked = selectedTeacherCountsMap.has(itemKey);

    let statusBadge = s['兼任高於專任'] ? 
      `<span class="badge" style="background:#fee2e2; color:#b91c1c; font-weight:bold;">🔥 兼任高於專任 (+${s['兼專差額']})</span>` :
      `<span class="badge" style="background:#f1f5f9; color:#64748b;">正常</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align: center;">
        <input type="checkbox" class="teacher-counts-checkbox" value="${itemKey}" ${isChecked ? 'checked' : ''} onchange="toggleTeacherCountsSelect('${itemKey}', this)">
      </td>
      <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
      <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
      <td><strong style="color:#0f766e;">${s['單位名稱']}</strong></td>
      <td><span class="badge badge-green" style="font-size:0.95rem;">${s['專任教師總數']} 人</span></td>
      <td><span class="badge ${s['兼任高於專任'] ? 'badge-red' : 'badge-purple'}" style="font-size:0.95rem;">${s['兼任教師總數']} 人</span></td>
      <td>${s['教授']}</td>
      <td>${s['副教授']}</td>
      <td>${s['助理教授']}</td>
      <td>${s['講師']}</td>
      <td>${statusBadge}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('teacher-counts-count-info').innerText = `顯示第 ${start + 1} 到 ${end} 筆，共 ${total.toLocaleString()} 筆教師人數紀錄`;
  renderPagination('teacher-counts-pagination', totalPages, teacherCountsCurrentPage, (p) => {
    teacherCountsCurrentPage = p;
    renderTeacherCountsTable();
  });

  updateTeacherCountsCompareActionBar();
}

function toggleTeacherCountsSelect(itemKey, checkboxElem) {
  if (checkboxElem.checked) {
    const obj = TEACHER_COUNTS_DATA.find(s => getItemKeyTeacherCounts(s) === itemKey);
    if (obj) selectedTeacherCountsMap.set(itemKey, obj);
  } else {
    selectedTeacherCountsMap.delete(itemKey);
  }
  updateTeacherCountsCompareActionBar();
}

function toggleAllTeacherCounts(masterCheckbox) {
  const pageFiltered = getFilteredTeacherCounts();
  const start = (teacherCountsCurrentPage - 1) * teacherCountsPageSize;
  const end = Math.min(start + teacherCountsPageSize, pageFiltered.length);
  const pageData = pageFiltered.slice(start, end);

  pageData.forEach(s => {
    const key = getItemKeyTeacherCounts(s);
    if (masterCheckbox.checked) {
      selectedTeacherCountsMap.set(key, s);
    } else {
      selectedTeacherCountsMap.delete(key);
    }
  });

  renderTeacherCountsTable();
}

function updateTeacherCountsCompareActionBar() {
  const count = selectedTeacherCountsMap.size;
  const bar = document.getElementById('teacher-counts-compare-bar');
  const countElem = document.getElementById('teacher-counts-compare-count');

  if (count > 0 && currentTab === 'tab-teacher-counts') {
    bar.style.display = 'flex';
    countElem.innerText = count;
  } else {
    bar.style.display = 'none';
  }
}

function clearSelectedTeacherCounts() {
  selectedTeacherCountsMap.clear();
  const masterCb = document.getElementById('check-all-teacher-counts');
  if (masterCb) masterCb.checked = false;
  renderTeacherCountsTable();
}

function openTeacherCountsCompareModal() {
  const selectedList = Array.from(selectedTeacherCountsMap.values());
  if (selectedList.length === 0) return;

  const modalBody = document.getElementById('modal-teacher-counts-compare-body');

  let html = `
    <div style="margin-bottom: 20px;">
      <p style="color: #64748b; font-size: 0.95rem;">您目前選取了 <strong>${selectedList.length}</strong> 筆系所/單位專兼任教師人數數據進行交叉對比：</p>
    </div>
    
    <div class="table-responsive" style="margin-bottom: 24px;">
      <table class="data-table">
        <thead>
          <tr>
            <th>學年度</th>
            <th>學校名稱</th>
            <th>單位名稱</th>
            <th>專任教師總數</th>
            <th>兼任教師總數</th>
            <th>教授 (合)</th>
            <th>副教授 (合)</th>
            <th>助理教授 (合)</th>
            <th>講師 (合)</th>
            <th>特別註記</th>
          </tr>
        </thead>
        <tbody>
  `;

  selectedList.forEach(s => {
    let statusBadge = s['兼任高於專任'] ? 
      `<span class="badge" style="background:#fee2e2; color:#b91c1c; font-weight:bold;">🔥 兼任高於專任 (+${s['兼專差額']})</span>` :
      `<span class="badge" style="background:#f1f5f9; color:#64748b;">正常</span>`;

    html += `
      <tr>
        <td><span class="badge badge-blue">${s['學年度']} 學年</span></td>
        <td><strong>${s['學校名稱']}</strong> <code>(${s['學校代碼']})</code></td>
        <td><strong style="color: #0f766e;">${s['單位名稱']}</strong></td>
        <td><span class="badge badge-green" style="font-size:0.95rem;">${s['專任教師總數']} 人</span></td>
        <td><span class="badge ${s['兼任高於專任'] ? 'badge-red' : 'badge-purple'}" style="font-size:0.95rem;">${s['兼任教師總數']} 人</span></td>
        <td>${s['教授']}</td>
        <td>${s['副教授']}</td>
        <td>${s['助理教授']}</td>
        <td>${s['講師']}</td>
        <td>${statusBadge}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>

    <div class="charts-grid" style="grid-template-columns: 1fr 1fr; gap: 20px;">
      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📊 所選單位 專任教師總數 vs 兼任教師總數 (人數對比)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-teacher-counts-totals-modal"></canvas>
        </div>
      </div>

      <div class="chart-card" style="box-shadow: none; border: 1px solid #e2e8f0;">
        <div class="chart-title" style="margin-bottom: 16px;">📈 所選單位 專任教師4職級人數結構 (教授/副教授/助理教授/講師)</div>
        <div style="height: 320px; position: relative;">
          <canvas id="chart-teacher-counts-ranks-modal"></canvas>
        </div>
      </div>
    </div>
  `;

  modalBody.innerHTML = html;

  document.getElementById('modal-teacher-counts-compare').classList.add('active');

  // Render Modal Charts
  setTimeout(() => {
    const labels = selectedList.map(s => `${s['學年度']}學年 ${s['學校名稱']} ${s['單位名稱']}`);

    const ctx1 = document.getElementById('chart-teacher-counts-totals-modal').getContext('2d');
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '專任教師總數',
            data: selectedList.map(s => s['專任教師總數']),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '兼任教師總數',
            data: selectedList.map(s => s['兼任教師總數']),
            backgroundColor: 'rgba(239, 68, 68, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '人數' } } }
      }
    });

    const ctx2 = document.getElementById('chart-teacher-counts-ranks-modal').getContext('2d');
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '教授 (人)',
            data: selectedList.map(s => s['教授']),
            backgroundColor: 'rgba(59, 130, 246, 0.85)',
            borderRadius: 6
          },
          {
            label: '副教授 (人)',
            data: selectedList.map(s => s['副教授']),
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            borderRadius: 6
          },
          {
            label: '助理教授 (人)',
            data: selectedList.map(s => s['助理教授']),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 6
          },
          {
            label: '講師 (人)',
            data: selectedList.map(s => s['講師']),
            backgroundColor: 'rgba(148, 163, 184, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: '人數' } } }
      }
    });
  }, 100);
}

function closeTeacherCountsCompareModal() {
  document.getElementById('modal-teacher-counts-compare').classList.remove('active');
}

function exportTeacherCountsCSV() {
  const filtered = getFilteredTeacherCounts();
  let csv = '學年度,學校代碼,學校名稱,單位代碼,單位名稱,專任教師總數,兼任教師總數,教授,副教授,助理教授,講師,特別註記,兼專差額\n';
  filtered.forEach(s => {
    csv += `${s['學年度']},"${s['學校代碼']}","${s['學校名稱']}","${s['單位代碼']}","${s['單位名稱']}",${s['專任教師總數']},${s['兼任教師總數']},${s['教授']},${s['副教授']},${s['助理教授']},${s['講師']},"${s['狀態特別註記']}",${s['兼專差額']}\n`;
  });
  downloadCSV(csv, '106-114學年度大專校院系所專任與兼任教師人數整合統計.csv');
}

// --- Reports Logic ---
function switchReport(reportKey) {
  // Update buttons
  const btns = document.querySelectorAll('.report-nav-btn');
  btns.forEach(btn => {
    if (btn.innerText.includes(reportKey)) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Load content
  const contentBox = document.getElementById('report-content-box');
  if (typeof reportsData !== 'undefined' && reportsData[reportKey]) {
    contentBox.innerHTML = reportsData[reportKey];
  } else {
    contentBox.innerHTML = '<p>�䤣����i���...</p>';
  }
}

// Initialize reports on load if tab is selected
document.addEventListener('DOMContentLoaded', () => {
  if (typeof reportsData !== 'undefined') {
    switchReport('��X������R');
  }
});
