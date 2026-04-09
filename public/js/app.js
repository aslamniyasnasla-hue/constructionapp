const API_URL = 'http://localhost:3001/api';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  route();
});

// Basic Router
function route() {
  const hash = window.location.hash || '#/';
  const main = document.getElementById('mainContainer');
  main.innerHTML = ''; // clear

  if (!currentUser && hash !== '#/login' && hash !== '#/register') {
    window.location.hash = '#/login';
    return;
  }

  switch(hash) {
    case '#/login': renderLogin(main); break;
    case '#/register': renderRegister(main); break;
    case '#/dashboard': renderDashboard(main); break;
    default: 
      if (currentUser) window.location.hash = '#/dashboard';
      else window.location.hash = '#/login';
  }
}

window.addEventListener('hashchange', route);

// Navigation
function renderNavbar() {
  const navLinks = document.getElementById('navLinks');
  if (currentUser) {
    navLinks.innerHTML = `
      <span class="nav-link"><i class="fa-regular fa-user"></i> ${currentUser.name} (${currentUser.role})</span>
      <a href="#/dashboard" class="nav-link">Dashboard</a>
      <button class="btn btn-outline" onclick="logout()">Logout</button>
    `;
  } else {
    navLinks.innerHTML = `
      <a href="#/login" class="nav-link">Login</a>
      <a href="#/register" class="btn btn-primary">Sign Up</a>
    `;
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  renderNavbar();
  window.location.hash = '#/login';
}

// ---------------- AUTHENTICATION ----------------
function renderLogin(container) {
  container.innerHTML = `
    <div class="glass-card auth-container">
      <h2 class="title">Welcome Back</h2>
      <form id="loginForm" onsubmit="handleLogin(event)">
        <div class="form-group">
          <label>Phone Number</label>
          <input type="text" class="form-control" id="loginPhone" required placeholder="Enter phone number">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" class="form-control" id="loginPassword" required placeholder="Enter password">
        </div>
        <button type="submit" class="btn btn-primary" style="width: 100%">Login</button>
        <p class="text-center mt-1">Don't have an account? <span class="text-primary" onclick="window.location.hash='#/register'">Sign up</span></p>
      </form>
    </div>
  `;
}

function renderRegister(container) {
  container.innerHTML = `
    <div class="glass-card auth-container" style="max-width: 600px;">
      <h2 class="title">Create Account</h2>
      <form id="registerForm" onsubmit="handleRegister(event)">
        
        <div class="role-selector" id="roleSelector">
          <div class="role-option active" data-role="owner" onclick="selectRole('owner')">
            <i class="fa-solid fa-house-user fa-2x mb-1"></i><br>House Owner
          </div>
          <div class="role-option" data-role="mason" onclick="selectRole('mason')">
            <i class="fa-solid fa-trowel-bricks fa-2x mb-1"></i><br>Mason Manager
          </div>
          <div class="role-option" data-role="worker" onclick="selectRole('worker')">
            <i class="fa-solid fa-person-digging fa-2x mb-1"></i><br>Worker
          </div>
        </div>
        <input type="hidden" id="regRole" value="owner">

        <div class="grid grid-cols-2">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" class="form-control" id="regName" required>
          </div>
          <div class="form-group">
            <label>Location / City</label>
            <input type="text" class="form-control" id="regLocation" required>
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input type="text" class="form-control" id="regPhone" required>
          </div>
          <div class="form-group">
            <label>WhatsApp Number</label>
            <input type="text" class="form-control" id="regWhatsapp">
          </div>
        </div>

        <div class="form-group">
          <label>Password</label>
          <input type="password" class="form-control" id="regPassword" required>
        </div>

        <div id="masonFields" style="display: none;" class="grid grid-cols-2">
          <div class="form-group">
            <label>Age</label>
            <input type="number" class="form-control" id="regAge">
          </div>
          <div class="form-group">
            <label>Specialization</label>
            <select class="form-control" id="regSpecialization">
              <optgroup label="Professions">
                <option value="Mason">Mason</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Electrician">Electrician</option>
                <option value="Plumber">Plumber</option>
                <option value="Welder">Welder</option>
                <option value="Painter">Painter</option>
                <option value="Site Supervisor / Engineer">Site Supervisor / Engineer</option>
              </optgroup>
              <optgroup label="Phases / Works">
                <option value="Site Preparation">Site Preparation (Leveling, Excavation, Demolition)</option>
                <option value="Foundation Work">Foundation work (Digging, Concrete, Pile)</option>
                <option value="Structural Work">Structural work (RCC, Beam, Rebar)</option>
                <option value="Masonry Work">Masonry work (Brick, Block, Stone)</option>
                <option value="Carpentry Work">Carpentry (Doors, Formwork)</option>
                <option value="Electrical Work">Electrical work (Wiring, DB)</option>
                <option value="Plumbing Work">Plumbing (Pipes, Drainage)</option>
                <option value="Flooring & Tiling">Flooring & Tiling</option>
                <option value="Plastering & Finishing">Plastering & Finishing</option>
                <option value="Roofing">Roofing</option>
                <option value="Interior Works">Interior works (Ceiling, Kitchen)</option>
                <option value="Exterior Works">Exterior works (Compound wall, Landscaping)</option>
              </optgroup>
            </select>
          </div>
          <div class="form-group">
            <label>Experience (Years)</label>
            <input type="number" class="form-control" id="regExp">
          </div>
        </div>

        <button type="submit" class="btn btn-primary mt-1" style="width: 100%">Create Account</button>
        <p class="text-center mt-1">Already have an account? <span class="text-primary" onclick="window.location.hash='#/login'">Login</span></p>
      </form>
    </div>
  `;
}

function selectRole(role) {
  document.querySelectorAll('.role-option').forEach(el => el.classList.remove('active'));
  document.querySelector(`.role-option[data-role="${role}"]`).classList.add('active');
  document.getElementById('regRole').value = role;
  
  const masonFields = document.getElementById('masonFields');
  if (role === 'mason' || role === 'worker') {
    masonFields.style.display = 'grid';
    // Hide specialization and age for workers just keeping experience
    if (role === 'worker') {
        masonFields.children[0].style.display = 'none'; // age
        masonFields.children[1].style.display = 'none'; // spec
    } else {
        masonFields.children[0].style.display = 'block'; 
        masonFields.children[1].style.display = 'block';
    }
  } else {
    masonFields.style.display = 'none';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const phone = document.getElementById('loginPhone').value;
  const password = document.getElementById('loginPassword').value;
  
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ phone, password })
    });
    const data = await res.json();
    if(data.success) {
      currentUser = data.user;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      renderNavbar();
      window.location.hash = '#/dashboard';
    } else {
      alert(data.error);
    }
  } catch(err) {
    alert('Error logging in');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const userData = {
    role: document.getElementById('regRole').value,
    name: document.getElementById('regName').value,
    location: document.getElementById('regLocation').value,
    phone: document.getElementById('regPhone').value,
    whatsapp: document.getElementById('regWhatsapp').value,
    password: document.getElementById('regPassword').value,
    age: document.getElementById('regAge').value,
    specialization: document.getElementById('regSpecialization').value,
    experience: document.getElementById('regExp').value
  };

  try {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if(data.success) {
      currentUser = data.user;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      renderNavbar();
      window.location.hash = '#/dashboard';
    } else {
      alert(data.error);
    }
  } catch(err) {
    alert('Error registering');
  }
}

// ---------------- DASHBOARDS ----------------
function renderDashboard(container) {
  if (currentUser.role === 'owner') renderOwnerDashboard(container);
  else if (currentUser.role === 'mason') renderMasonDashboard(container);
  else if (currentUser.role === 'worker') renderWorkerDashboard(container);
}

// --- OWNER DASHBOARD ---
async function renderOwnerDashboard(container) {
  container.innerHTML = `
    <div class="glass-card">
      <h2 class="title" style="text-align:left;">Find Masons & Builders</h2>
      <div class="grid grid-cols-2" style="margin-bottom: 2rem;">
         <input type="text" id="searchLocation" class="form-control" placeholder="Search by your location/city..." value="${currentUser.location}">
         <select id="searchSpecialization" class="form-control">
            <option value="">All Categories</option>
            <optgroup label="Professions">
              <option value="Mason">Mason</option>
              <option value="Carpenter">Carpenter</option>
              <option value="Electrician">Electrician</option>
              <option value="Plumber">Plumber</option>
              <option value="Welder">Welder</option>
              <option value="Painter">Painter</option>
              <option value="Site Supervisor / Engineer">Site Supervisor / Engineer</option>
            </optgroup>
            <optgroup label="Phases / Works">
              <option value="Site Preparation">Site Preparation (Leveling, Excavation, Demolition)</option>
              <option value="Foundation Work">Foundation work (Digging, Concrete, Pile)</option>
              <option value="Structural Work">Structural work (RCC, Beam, Rebar)</option>
              <option value="Masonry Work">Masonry work (Brick, Block, Stone)</option>
              <option value="Carpentry Work">Carpentry (Doors, Formwork)</option>
              <option value="Electrical Work">Electrical work (Wiring, DB)</option>
              <option value="Plumbing Work">Plumbing (Pipes, Drainage)</option>
              <option value="Flooring & Tiling">Flooring & Tiling</option>
              <option value="Plastering & Finishing">Plastering & Finishing</option>
              <option value="Roofing">Roofing</option>
              <option value="Interior Works">Interior works (Ceiling, Kitchen)</option>
              <option value="Exterior Works">Exterior works (Compound, Landscaping)</option>
            </optgroup>
         </select>
         <button class="btn btn-primary" onclick="loadMasons()">Search Top Masons</button>
      </div>
      <div class="grid grid-cols-3" id="masonList"></div>
    </div>
    
    <div class="glass-card">
       <h2 class="title" style="text-align:left;">My Ongoing Projects</h2>
       <div id="ownerProjectsList">Loading projects...</div>
    </div>
  `;
  
  loadMasons();
  loadOwnerProjects();
}

async function loadMasons() {
  const loc = document.getElementById('searchLocation').value;
  const spec = document.getElementById('searchSpecialization').value;
  
  try {
    const res = await fetch(`${API_URL}/masons?location=${loc}&specialization=${spec}`);
    const masons = await res.json();
    const list = document.getElementById('masonList');
    
    if (masons.length === 0) {
      list.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;"><i class="fa-solid fa-magnifying-glass"></i><br>No masons found in this area.</div>`;
      return;
    }

    list.innerHTML = masons.map(m => `
      <div class="mason-card">
        <div class="mason-header">
          <div class="mason-title">${m.name}</div>
          <div class="mason-rating" style="cursor:pointer; display:inline-flex;" onclick="viewUserReviews(${m.id}, '${m.name.replace(/'/g, "\\'")}')" title="Click to read reviews">
             <i class="fa-solid fa-star"></i> ${m.rating.toFixed(1)} (${m.review_count} Reviews)
          </div>
        </div>
        <div class="mason-details">
          <p><i class="fa-solid fa-location-dot"></i> ${m.location}</p>
          <p><i class="fa-solid fa-trowel-bricks"></i> ${m.specialization} (Expert)</p>
          <p><i class="fa-solid fa-calendar-check"></i> ${m.experience_years} Years Exp</p>
          <p><i class="fa-solid fa-users"></i> Team Size: ${m.team_size} workers</p>
          <div style="margin-top: 1rem; border-top: 1px dashed #cbd5e1; padding-top: 1rem;">
             <p><i class="fa-solid fa-phone"></i> Call: ${m.phone}</p>
             ${m.whatsapp ? `<p><i class="fa-brands fa-whatsapp" style="color:#25D366"></i> ${m.whatsapp}</p>` : ''}
          </div>
        </div>
        <button class="btn btn-primary" style="width:100%" onclick="bookMason(${m.id}, '${m.specialization}')">Hire & Assign Work</button>
      </div>
    `).join('');
  } catch(err) {
    console.error(err);
  }
}

async function bookMason(masonId, category) {
  if(confirm('Do you want to book this mason for your house project?')) {
     const res = await fetch(`${API_URL}/projects`, {
       method: 'POST', headers: {'Content-Type': 'application/json'},
       body: JSON.stringify({ owner_id: currentUser.id, mason_id: masonId, category })
     });
     const data = await res.json();
     if(data.success) {
       alert("Project started successfully!");
       loadOwnerProjects();
     }
  }
}

async function loadOwnerProjects() {
  try {
    const res = await fetch(`${API_URL}/projects/${currentUser.id}`);
    const projects = await res.json();
    const list = document.getElementById('ownerProjectsList');
    
    if (projects.length === 0) {
      list.innerHTML = `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><br>You have no ongoing projects. Search for a mason to assign work.</div>`;
      return;
    }
    
    let html = '<div class="grid grid-cols-2">';
    for (const p of projects) {
       html += `
         <div class="mason-card">
           <div class="mason-header">
             <div class="mason-title">House ${p.category} Work</div>
             <div class="badge badge-${p.status}">${p.status.toUpperCase()}</div>
           </div>
           <div class="mason-details">
             <p><i class="fa-solid fa-helmet-safety"></i> Block / Mason: ${p.mason_name}</p>
             <p><i class="fa-solid fa-phone"></i> Contact: ${p.mason_phone}</p>
             <p><i class="fa-solid fa-clock"></i> Started: ${new Date(p.created_at).toLocaleDateString()}</p>
           </div>
           <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button class="btn btn-secondary flex-1" onclick="viewUpdates(${p.id})" style="flex:1">Updates</button>
              <button class="btn btn-outline flex-1" onclick="rateUser(${p.mason_id}, ${p.id}, 'Mason')" style="flex:1">Rate</button>
              ${p.status !== 'completed' ? `<button class="btn btn-primary flex-1" onclick="markCompleted(${p.id})" style="flex:1">Finish</button>` : ''}
           </div>
         </div>
       `;
    }
    html += '</div>';
    list.innerHTML = html;
  } catch(err) { console.error(err); }
}

async function viewUpdates(projectId) {
  try {
    const res = await fetch(`${API_URL}/updates/${projectId}`);
    const updates = await res.json();
    
    let content = `<h2 class="title" style="margin-bottom: 2rem;">House Progress Updates</h2>`;
    
    if(currentUser.role === 'mason') {
      content += `
        <div style="background:var(--light); padding:1rem; border-radius:12px; margin-bottom: 2rem; border:1px solid #cbd5e1">
           <input type="text" id="newUpdateText" class="form-control mb-1" placeholder="Today's progress... (e.g., Plastering done for hall)">
           <div style="display:flex; gap:1rem;">
             <input type="file" id="newUpdatePhoto" accept="image/*" class="form-control" style="flex:1">
             <button class="btn btn-primary" onclick="postUpdate(${projectId})">Post Update</button>
           </div>
        </div>
      `;
    }

    if(updates.length === 0) {
      content += `<p class="text-center">No updates posted yet.</p>`;
    } else {
      content += '<div class="timeline">';
      content += updates.map(u => `
        <div class="timeline-item">
           <div class="timeline-date">${new Date(u.created_at).toLocaleString()}</div>
           <div style="font-weight: 500; margin-bottom:0.5rem;">${u.description}</div>
           ${u.image_url ? `<img src="http://localhost:3001${u.image_url}" style="max-width:100%; border-radius:8px; border:1px solid #e2e8f0; margin-top:0.5rem;">` : ''}
        </div>
      `).join('');
      content += '</div>';
    }

    showModal(content);
  } catch(err) { console.error(err); }
}

async function postUpdate(projectId) {
    const desc = document.getElementById('newUpdateText').value;
    const photoInput = document.getElementById('newUpdatePhoto');
    if(!desc) return;
    
    const formData = new FormData();
    formData.append('project_id', projectId);
    formData.append('description', desc);
    if(photoInput && photoInput.files[0]) {
        formData.append('photo', photoInput.files[0]);
    }
    
    await fetch(`${API_URL}/updates`, {
       method: 'POST',
       body: formData
    });
    hideModal();
    viewUpdates(projectId);
}

function showModal(html) {
  let modal = document.getElementById('appModal');
  if(!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'appModal';
    modal.innerHTML = `<div class="modal-content"><div id="modalInner"></div><button class="btn btn-outline mt-2" onclick="hideModal()" style="width:100%">Close</button></div>`;
    document.body.appendChild(modal);
  }
  document.getElementById('modalInner').innerHTML = html;
  setTimeout(() => modal.classList.add('active'), 10);
}
function hideModal() {
  const modal = document.getElementById('appModal');
  if(modal) {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 300);
  }
}

// --- MASON DASHBOARD ---
async function renderMasonDashboard(container) {
  container.innerHTML = `
    <div class="glass-card">
       <h2 class="title" style="text-align:left;">My Assigned Projects</h2>
       <div id="masonProjectsList">Loading projects...</div>
    </div>

    <div class="grid grid-cols-2">
      <div class="glass-card">
        <h2 class="title" style="text-align:left;">My Workers Team</h2>
        <div id="myWorkersList"></div>
      </div>
      <div class="glass-card">
        <h2 class="title" style="text-align:left;">Hire Available Workers</h2>
        <div id="marketWorkersList"></div>
      </div>
    </div>
  `;
  loadMasonProjects();
  loadMasonWorkers();
  loadUnassignedWorkers();
}

async function loadMasonProjects() {
  try {
    const res = await fetch(`${API_URL}/projects/${currentUser.id}`);
    const projects = await res.json();
    const list = document.getElementById('masonProjectsList');
    
    if (projects.length === 0) {
      list.innerHTML = `<div class="empty-state"><i class="fa-solid fa-clipboard-list"></i><br>No projects assigned yet. House owners will contact you.</div>`;
      return;
    }
    
    let html = '<div class="grid grid-cols-2">';
    for (const p of projects) {
       html += `
         <div class="mason-card">
           <div class="mason-header">
             <div class="mason-title">Client: ${p.owner_name}</div>
             <div class="badge badge-${p.status}">${p.status.toUpperCase()}</div>
           </div>
           <div class="mason-details">
             <p><i class="fa-solid fa-location-dot"></i> ${p.owner_location}</p>
             <p><i class="fa-solid fa-phone"></i> Contact: ${p.owner_phone}</p>
             <p><i class="fa-solid fa-trowel-bricks"></i> Type: ${p.category}</p>
           </div>
           <div style="display:flex; gap:1rem;">
              <button class="btn btn-primary" onclick="viewUpdates(${p.id})" style="flex:1">Update Progress</button>
           </div>
         </div>
       `;
    }
    html += '</div>';
    list.innerHTML = html;
  } catch(err) { console.error(err); }
}

async function loadMasonWorkers() {
    const res = await fetch(`${API_URL}/workers/my/${currentUser.id}`);
    const workers = await res.json();
    const list = document.getElementById('myWorkersList');
    if(workers.length === 0) {
        list.innerHTML = '<p>You have no workers in your team. Hire them from the right panel.</p>';
        return;
    }
    list.innerHTML = workers.map(w => `
        <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 1rem; background: white;">
           <div style="display:flex; justify-content:space-between;">
              <strong>${w.name}</strong>
              <span class="mason-rating" style="padding: 0 5px;"><i class="fa-solid fa-star"></i> ${w.rating.toFixed(1)}</span>
           </div>
           <p style="color:#64748b; font-size:0.9rem; margin-top:0.5rem;"><i class="fa-solid fa-clock"></i> ${w.experience_years} years exp</p>
           <button class="btn btn-outline" style="padding: 0.4rem 1rem; width:100%; margin-top:1rem;" onclick="rateUser(${w.id}, null, 'Worker')">Rate performance</button>
        </div>
    `).join('');
}

async function loadUnassignedWorkers() {
    const res = await fetch(`${API_URL}/workers/unassigned`);
    const workers = await res.json();
    const list = document.getElementById('marketWorkersList');
    if(workers.length === 0) {
        list.innerHTML = '<p>No free workers available in the market.</p>';
        return;
    }
    list.innerHTML = workers.map(w => `
        <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 1rem; background: white; display:flex; justify-content:space-between; align-items:center;">
           <div>
              <strong>${w.name}</strong>
              <div style="color:#64748b; font-size:0.85rem;">${w.location} • ${w.experience_years} yr exp</div>
              <div style="color:#854d0e; font-size:0.85rem;"><i class="fa-solid fa-star"></i> ${w.rating.toFixed(1)} (${w.review_count} revs)</div>
           </div>
           <button class="btn btn-secondary" style="padding: 0.5rem 1rem;" onclick="assignWorker(${w.id})">Hire</button>
        </div>
    `).join('');
}

async function assignWorker(workerId) {
    await fetch(`${API_URL}/workers/assign`, {
       method: 'POST', headers: {'Content-Type': 'application/json'},
       body: JSON.stringify({ worker_id: workerId, mason_id: currentUser.id })
    });
    loadMasonWorkers();
    loadUnassignedWorkers();
}


// --- WORKER DASHBOARD ---
async function renderWorkerDashboard(container) {
    const res = await fetch(`${API_URL}/workers/details/${currentUser.id}`);
    const worker = await res.json();

    container.innerHTML = `
      <div class="glass-card" style="margin: 0 auto; text-align:center;">
        <i class="fa-solid fa-person-digging fa-4x mb-1" style="color:var(--primary)"></i>
        <h2 class="title">My Worker Profile</h2>
        
        <div class="grid grid-cols-2" style="text-align:left; gap:1rem; margin-bottom:2rem;">
           <div style="background: white; padding: 1rem; border-radius:12px; border:1px solid #e2e8f0">
              <div style="color:var(--text-light); text-transform:uppercase; font-size:0.8rem; font-weight:700">My Rating</div>
              <div style="font-size:2rem; font-weight:800; color:#854d0e; display:flex; align-items:center; gap:0.5rem;">
                 <i class="fa-solid fa-star" style="color:#fef08a"></i> ${worker.rating.toFixed(1)}
              </div>
              <div style="font-size:0.85rem; color:#64748b">${worker.review_count} Total Reviews</div>
           </div>
           <div style="background: white; padding: 1rem; border-radius:12px; border:1px solid #e2e8f0">
              <div style="color:var(--text-light); text-transform:uppercase; font-size:0.8rem; font-weight:700">Promotion Progress</div>
              <div style="font-size:1.2rem; font-weight:700; margin-top:0.5rem;">Requires: 4.5 <i class="fa-solid fa-star" style="color:#fef08a"></i></div>
              <div style="font-size:0.85rem; color:#64748b">Need 5 reviews + 2 yrs exp</div>
           </div>
        </div>

        <h3 style="font-size:1.2rem; font-weight:700; margin-bottom:1rem; text-align:left;">Current Assignment</h3>
        ${worker.mason_name ? `
            <div style="background: linear-gradient(135deg, var(--light), white); border: 1px solid var(--primary); padding:1.5rem; border-radius:12px; text-align:left;">
               <div style="font-size:1.1rem; font-weight:700;">${worker.mason_name}</div>
               <div style="color:var(--text-light);"><i class="fa-solid fa-phone"></i> ${worker.mason_phone}</div>
               <div class="badge badge-active inline-block mt-1">Working Under Mason</div>
            </div>
        ` : `
            <div class="empty-state" style="padding: 1.5rem; background:white; border-radius:12px; border:1px dashed #cbd5e1;">
               Currently looking for work. Masons in your area can hire you.
            </div>
        `}
      </div>

      <div class="glass-card mt-2">
        <h2 class="title" style="text-align:left;">Local Active Projects</h2>
        <p style="color:var(--text-light); margin-bottom:1rem;">See masons who are actively working in your area.</p>
        <div class="grid grid-cols-2" style="margin-bottom: 2rem;">
           <input type="text" id="workerSearchLoc" class="form-control" placeholder="Search your location..." value="${currentUser.location}">
           <button class="btn btn-primary" onclick="loadActiveProjectsForWorker()">Find active works</button>
        </div>
        <div id="activeProjectsList" class="grid grid-cols-2"></div>
      </div>
    `;
    loadActiveProjectsForWorker();
}

async function loadActiveProjectsForWorker() {
    const loc = document.getElementById('workerSearchLoc').value;
    try {
        const res = await fetch(`${API_URL}/projects/active?location=${loc}`);
        const projects = await res.json();
        const list = document.getElementById('activeProjectsList');
        
        if(projects.length === 0) {
            list.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No active projects in this location.</div>';
            return;
        }
        
        list.innerHTML = projects.map(p => `
            <div class="mason-card">
               <div class="badge badge-active mb-1 inline-block" style="float:right;">Hiring</div>
               <div style="font-weight:700; font-size:1.1rem; margin-bottom:0.5rem;"><i class="fa-solid fa-person-digging"></i> ${p.category}</div>
               <div style="color:var(--text-light); margin-bottom:1rem;"><i class="fa-solid fa-location-dot"></i> Site: ${p.work_location}</div>
               <div style="border-top:1px dashed #cbd5e1; padding-top:1rem;">
                  <div style="font-weight:600;"><i class="fa-solid fa-helmet-safety"></i> Mason: ${p.mason_name}</div>
                  <div style="color:var(--primary); font-weight:600; margin-top:0.5rem;"><i class="fa-solid fa-phone"></i> Contact: ${p.mason_phone}</div>
               </div>
            </div>
        `).join('');
    } catch(err) {
        console.error(err);
    }
}

// --- UTILS ---
async function markCompleted(projectId) {
    if(confirm('Is the project completed?')) {
        await fetch(`${API_URL}/projects/${projectId}/status`, {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ status: 'completed' })
        });
        loadOwnerProjects();
    }
}

function rateUser(targetId, projectId, roleName) {
    const html = `
       <h3 class="title" style="margin-bottom:1rem; font-size:1.5rem">Rate ${roleName}</h3>
       <div class="form-group">
          <label>Rating Out of 5</label>
          <select id="reviewRating" class="form-control">
             <option value="5">5 - Excellent work</option>
             <option value="4">4 - Good</option>
             <option value="3">3 - Average</option>
             <option value="2">2 - Bad</option>
             <option value="1">1 - Terrible</option>
          </select>
       </div>
       <div class="form-group">
          <label>Comments</label>
          <textarea id="reviewComment" class="form-control" rows="3" placeholder="Write your experience..."></textarea>
       </div>
       <button class="btn btn-primary" style="width:100%" onclick="submitReview(${targetId}, ${projectId})">Submit Review</button>
    `;
    showModal(html);
}

async function submitReview(targetId, projectId) {
    const rating = document.getElementById('reviewRating').value;
    const comment = document.getElementById('reviewComment').value;
    
    await fetch(`${API_URL}/reviews`, {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ 
            from_id: currentUser.id, 
            to_id: targetId, 
            project_id: projectId || null, 
            rating: parseInt(rating), 
            comment 
        })
    });
    
    hideModal();
    alert('Review submitted! Thank you.');
    if(currentUser.role === 'mason') loadMasonWorkers();
}

async function viewUserReviews(userId, name) {
  try {
     const res = await fetch(`${API_URL}/reviews/user/${userId}`);
     const reviews = await res.json();
     
     let content = `<h2 class="title" style="margin-bottom: 2rem;">Reviews for ${name}</h2>`;
     
     if (reviews.length === 0) {
        content += `<p class="text-center">No reviews yet.</p>`;
     } else {
        content += '<div style="display:grid; gap:1rem; max-height:400px; overflow-y:auto; padding-right:0.5rem;">';
        content += reviews.map(r => `
           <div style="background:var(--light); padding:1rem; border-radius:12px; border:1px solid #e2e8f0;">
              <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                 <strong style="color:var(--primary)">${r.reviewer_name}</strong>
                 <span class="mason-rating"><i class="fa-solid fa-star"></i> ${r.rating}</span>
              </div>
              <p style="color:var(--text-main); font-size:0.95rem;">"${r.comment || 'No comment provided'}"</p>
              <div style="color:var(--text-light); font-size:0.8rem; margin-top:0.5rem; text-align:right;">
                 ${new Date(r.created_at).toLocaleDateString()}
              </div>
           </div>
        `).join('');
        content += '</div>';
     }
     
     showModal(content);
  } catch(e) { console.error(e); }
}
