const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadsDir) },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname) }
});
const upload = multer({ storage: storage });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple JSON Database
const dbFile = 'app_data.json';
let db = {
  users: [],
  mason_details: [],
  worker_details: [],
  projects: [],
  updates: [],
  reviews: []
};

// Load database
if (fs.existsSync(dbFile)) {
  db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
} else {
  saveDb();
}

function saveDb() {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

function generateId(table) {
  return db[table].length > 0 ? Math.max(...db[table].map(item => item.id)) + 1 : 1;
}

// Authentication / Registration Routes
app.post('/api/register', (req, res) => {
  const { role, name, phone, whatsapp, password, location, age, specialization, experience } = req.body;
  
  if (db.users.find(u => u.phone === phone)) {
    return res.status(400).json({ error: 'Phone number already registered' });
  }

  const userId = generateId('users');
  const user = { id: userId, role, name, phone, whatsapp, password, location };
  db.users.push(user);

  if (role === 'mason') {
    db.mason_details.push({
      user_id: userId,
      age: parseInt(age) || 0,
      specialization,
      experience_years: parseInt(experience) || 0,
      rating: 0,
      review_count: 0,
      team_size: 0
    });
  } else if (role === 'worker') {
    db.worker_details.push({
      user_id: userId,
      experience_years: parseInt(experience) || 0,
      rating: 0,
      review_count: 0,
      assigned_mason_id: null
    });
  }
  
  saveDb();
  
  // Return user without password
  const safeUser = { ...user };
  delete safeUser.password;
  res.json({ success: true, user: safeUser });
});

app.post('/api/login', (req, res) => {
  const { phone, password } = req.body;
  const user = db.users.find(u => u.phone === phone && u.password === password);
  if (user) {
    const safeUser = { ...user };
    delete safeUser.password;
    res.json({ success: true, user: safeUser });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// API Routes for Masons
app.get('/api/masons', (req, res) => {
  const { location, specialization } = req.query;
  
  let masons = db.users
      .filter(u => u.role === 'mason')
      .map(u => {
          const details = db.mason_details.find(m => m.user_id === u.id);
          return { ...u, ...details };
      });
      
  if (location) {
    masons = masons.filter(m => m.location.toLowerCase().includes(location.toLowerCase()));
  }
  if (specialization) {
    masons = masons.filter(m => m.specialization === specialization);
  }
  
  masons.sort((a, b) => b.rating - a.rating);
  
  // Remove passwords
  masons = masons.map(m => {
      const safe = {...m};
      delete safe.password;
      return safe;
  });
  
  res.json(masons);
});

// Create project
app.post('/api/projects', (req, res) => {
  const { owner_id, mason_id, category } = req.body;
  const projectId = generateId('projects');
  db.projects.push({
      id: projectId,
      owner_id,
      mason_id,
      category,
      status: 'pending',
      created_at: new Date().toISOString()
  });
  saveDb();
  res.json({ success: true, projectId });
});

app.get('/api/projects/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({error: 'User not found'});
  
  let userProjects = [];
  
  if (user.role === 'owner') {
    userProjects = db.projects
        .filter(p => p.owner_id === userId)
        .map(p => {
            const mason = db.users.find(u => u.id === p.mason_id);
            return { ...p, mason_name: mason?.name, mason_phone: mason?.phone };
        });
  } else if (user.role === 'mason') {
    userProjects = db.projects
        .filter(p => p.mason_id === userId)
        .map(p => {
            const owner = db.users.find(u => u.id === p.owner_id);
            return { ...p, owner_name: owner?.name, owner_phone: owner?.phone, owner_location: owner?.location };
        });
  }
  
  userProjects.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(userProjects);
});

app.post('/api/projects/:projectId/status', (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const { status } = req.body;
  const project = db.projects.find(p => p.id === projectId);
  if(project) {
      project.status = status;
      saveDb();
  }
  res.json({ success: true });
});

// Add daily update
app.post('/api/updates', upload.single('photo'), (req, res) => {
  const { project_id, description } = req.body;
  const updateId = generateId('updates');
  const imageUrl = req.file ? '/uploads/' + req.file.filename : null;
  db.updates.push({
      id: updateId,
      project_id: parseInt(project_id),
      description,
      image_url: imageUrl,
      created_at: new Date().toISOString()
  });
  saveDb();
  res.json({ success: true, updateId });
});

// Get active projects (for workers to see where work is happening)
app.get('/api/projects/active', (req, res) => {
  const { location } = req.query;
  let active = db.projects.filter(p => p.status !== 'completed');
  
  let results = active.map(p => {
      const owner = db.users.find(u => u.id === p.owner_id);
      const mason = db.users.find(u => u.id === p.mason_id);
      return { 
          ...p, 
          mason_name: mason?.name, 
          mason_phone: mason?.phone,
          work_location: owner?.location 
      };
  });

  if (location) {
      results = results.filter(r => r.work_location && r.work_location.toLowerCase().includes(location.toLowerCase()));
  }

  res.json(results);
});

app.get('/api/updates/:projectId', (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const projUpdates = db.updates
      .filter(u => u.project_id === projectId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(projUpdates);
});

app.get('/api/reviews/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userReviews = db.reviews
      .filter(r => r.to_id === userId)
      .map(r => {
          const fromUser = db.users.find(u => u.id === r.from_id);
          return { ...r, reviewer_name: fromUser ? fromUser.name : 'Unknown Owner' };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
  res.json(userReviews);
});

// Review and rate
app.post('/api/reviews', (req, res) => {
  const { from_id, to_id, project_id, rating, comment } = req.body;
  
  db.reviews.push({
      id: generateId('reviews'),
      from_id,
      to_id,
      project_id,
      rating,
      comment,
      created_at: new Date().toISOString()
  });
  
  // Update stats
  const toUser = db.users.find(u => u.id === to_id);
  if (toUser) {
      const userReviews = db.reviews.filter(r => r.to_id === to_id);
      const avgRating = userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length;
      
      if (toUser.role === 'mason') {
          const md = db.mason_details.find(m => m.user_id === to_id);
          if(md) {
              md.rating = avgRating;
              md.review_count = userReviews.length;
          }
      } else if (toUser.role === 'worker') {
          const wd = db.worker_details.find(w => w.user_id === to_id);
          if(wd) {
              wd.rating = avgRating;
              wd.review_count = userReviews.length;
              
              // Promotion logic
              if (wd.rating >= 4.5 && wd.review_count >= 5 && wd.experience_years >= 2) {
                  toUser.role = 'mason';
                  db.mason_details.push({
                      user_id: to_id,
                      age: 0,
                      specialization: 'Construction', // Default specialization
                      experience_years: wd.experience_years,
                      rating: wd.rating,
                      review_count: wd.review_count,
                      team_size: 0
                  });
                  // Remove from worker details
                  db.worker_details = db.worker_details.filter(w => w.user_id !== to_id);
              }
          }
      }
  }
  
  saveDb();
  res.json({ success: true });
});

// Get workers for a mason
app.get('/api/workers/my/:masonId', (req, res) => {
  const masonId = parseInt(req.params.masonId);
  const workers = db.worker_details
      .filter(w => w.assigned_mason_id === masonId)
      .map(w => {
          const u = db.users.find(u => u.id === w.user_id);
          return { ...u, ...w };
      })
      .map(u => {
          const safe = {...u};
          delete safe.password;
          return safe;
      });
  res.json(workers);
});

app.get('/api/workers/details/:workerId', (req, res) => {
    const workerId = parseInt(req.params.workerId);
    let wd = db.worker_details.find(w => w.user_id === workerId);
    if (!wd) return res.status(404).json({error: 'Not found'});
    
    // Create copy to not mutate DB reference directly for client return
    wd = {...wd};
    
    if (wd.assigned_mason_id) {
        const mason = db.users.find(u => u.id === wd.assigned_mason_id);
        if(mason) {
            wd.mason_name = mason.name;
            wd.mason_phone = mason.phone;
        }
    }
    
    res.json(wd);
});

app.post('/api/workers/assign', (req, res) => {
    const { worker_id, mason_id } = req.body;
    const wd = db.worker_details.find(w => w.user_id === worker_id);
    if(wd) {
        wd.assigned_mason_id = mason_id;
        
        // update team size
        const md = db.mason_details.find(m => m.user_id === mason_id);
        if(md) {
            md.team_size = db.worker_details.filter(w => w.assigned_mason_id === mason_id).length;
        }
        
        saveDb();
    }
    res.json({ success: true });
});

app.get('/api/workers/unassigned', (req, res) => {
    const workers = db.worker_details
        .filter(w => w.assigned_mason_id === null)
        .map(w => {
            const u = db.users.find(u => u.id === w.user_id);
            return { ...u, ...w };
        })
        .map(u => {
            const safe = {...u};
            delete safe.password;
            return safe;
        });
    res.json(workers);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
