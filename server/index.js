import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { join } from 'path';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3001;
app.use(cors());
app.use(express.json());

const dbFile = join(process.cwd(), 'server', 'db.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, {});

async function seed() {
  // Diagnostic: confirm raw content of db.json before letting lowdb parse it
  try {
    const raw = await fs.promises.readFile(dbFile, 'utf8');
    console.log('db.json raw length:', raw.length);
    const preview = raw.slice(0, 200).replace(/\n/g, '\\n');
    console.log('db.json preview:', preview);
    try {
      JSON.parse(raw);
    } catch (e) {
      console.error('db.json contains invalid JSON, will reset it. JSON.parse error:', e.message || e);
      await fs.promises.writeFile(dbFile, JSON.stringify({}, null, 2));
    }
  } catch (e) {
    // file may not exist; that's fine, we'll create it below
    console.log('db.json read error (may not exist yet):', e.message || e);
  }

  // Now let lowdb read; any parse error should now be handled because we ensured file is valid
  try {
    await db.read();
  } catch (e) {
    console.error('Error reading db.json after sanitization, resetting to a clean JSON', e.message || e);
    await fs.promises.writeFile(dbFile, JSON.stringify({}, null, 2));
    await db.read();
  }

  db.data ||= {};
  
  // Initialize with seed data - use = instead of ||= to always set
  db.data.properties = [
    {
      id: 'prop_1',
      title: 'Luxury 1-Bed Apartment in DHA Phase 6',
      location: 'DHA Phase 6',
      property_type: 'apartment',
      price: 25000000,
      featured: true,
      images: [],
      created_date: Date.now()
    },
    {
      id: 'prop_2',
      title: '5 Marla House in DHA Phase 7',
      location: 'DHA Phase 7',
      property_type: 'house',
      price: 45000000,
      featured: false,
      images: [],
      created_date: Date.now() - 100000
    },
    {
      id: 'prop_3',
      title: 'Spacious 3-Bed House in DHA Phase 5',
      location: 'DHA Phase 5',
      property_type: 'house',
      price: 65000000,
      featured: true,
      images: [],
      created_date: Date.now() - 200000
    },
    {
      id: 'prop_4',
      title: 'Modern 2-Bed Apartment in DHA Phase 8',
      location: 'DHA Phase 8',
      property_type: 'apartment',
      price: 35000000,
      featured: false,
      images: [],
      created_date: Date.now() - 300000
    },
    {
      id: 'prop_5',
      title: 'Commercial Plot in DHA Phase 1',
      location: 'DHA Phase 1',
      property_type: 'commercial',
      price: 80000000,
      featured: true,
      images: [],
      created_date: Date.now() - 400000
    },
    {
      id: 'prop_6',
      title: '10 Marla House in DHA Phase 6',
      location: 'DHA Phase 6',
      property_type: 'house',
      price: 75000000,
      featured: false,
      images: [],
      created_date: Date.now() - 500000
    },
    {
      id: 'prop_7',
      title: 'Studio Apartment in Creek Vista',
      location: 'Creek Vista',
      property_type: 'apartment',
      price: 18000000,
      featured: false,
      images: [],
      created_date: Date.now() - 600000
    },
    {
      id: 'prop_8',
      title: 'Luxury Penthouse in Emaar Crescent Bay',
      location: 'Emaar Crescent Bay',
      property_type: 'apartment',
      price: 120000000,
      featured: true,
      images: [],
      created_date: Date.now() - 700000
    },
    {
      id: 'prop_9',
      title: '4 Marla Plot in DHA Phase 2',
      location: 'DHA Phase 2',
      property_type: 'plot',
      price: 22000000,
      featured: false,
      images: [],
      created_date: Date.now() - 800000
    },
    {
      id: 'prop_10',
      title: 'Duplex House in DHA Phase 4',
      location: 'DHA Phase 4',
      property_type: 'house',
      price: 55000000,
      featured: true,
      images: [],
      created_date: Date.now() - 900000
    },
    {
      id: 'prop_11',
      title: 'Office Space in DHA Phase 8',
      location: 'DHA Phase 8',
      property_type: 'commercial',
      price: 45000000,
      featured: false,
      images: [],
      created_date: Date.now() - 1000000
    },
    {
      id: 'prop_12',
      title: '1 Kanal House in DHA Phase 5',
      location: 'DHA Phase 5',
      property_type: 'house',
      price: 95000000,
      featured: true,
      images: [],
      created_date: Date.now() - 1100000
    }
  ];

  db.data.agents = [
    { id: 'agent_1', name: 'Ali Khan', email: 'ali@example.com' }
  ];

  db.data.testimonials = [
    { id: 't1', name: 'Sana', feedback: 'Great service', rating: 5, featured: true }
  ];

  db.data.inquiries ||= [];
  db.data.reviews ||= [];
  db.data.users = [
    { id: 'user_1', email: 'admin@example.com', role: 'admin', name: 'Admin', password: 'password' }
  ];

  await db.write();
  console.log('Database seeded with initial data');
}

seed();

// Auth
app.post('/api/auth/login', async (req, res) => {
  await db.read();
  const { email, password } = req.body;
  const user = (db.data.users || []).find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  // Simple token (not secure for production)
  const token = `token-${user.id}`;
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
});

app.post('/api/auth/register', async (req, res) => {
  await db.read();
  const { full_name, email, password, phone, role = 'user' } = req.body;
  
  // Check if user already exists
  const existingUser = (db.data.users || []).find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  // Create new user
  const newUser = {
    id: `user_${Date.now()}`,
    name: full_name,
    email,
    password,
    phone,
    role,
    created_date: Date.now()
  };
  
  db.data.users = db.data.users || [];
  db.data.users.push(newUser);
  await db.write();
  
  // Create token
  const token = `token-${newUser.id}`;
  res.json({ token, user: { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name } });
});

app.get('/api/auth/me', async (req, res) => {
  await db.read();
  const auth = req.headers.authorization || '';
  if (!auth) return res.status(401).json(null);
  const id = auth.replace('Bearer token-', '');
  const user = (db.data.users || []).find(u => u.id === id);
  if (!user) return res.status(401).json(null);
  res.json({ id: user.id, email: user.email, role: user.role, name: user.name });
});

// Generic entity routes
app.get('/api/:entity', async (req, res) => {
  await db.read();
  const entity = req.params.entity;
  const list = db.data[entity] || [];

  // filter via query params
  const { _limit, ...filters } = req.query;
  let out = list;
  for (const [k,v] of Object.entries(filters)) {
    out = out.filter(item => ((''+item[k]) === (''+v)));
  }
  if (_limit) out = out.slice(0, Number(_limit));
  res.json(out);
});

app.get('/api/:entity/:id', async (req, res) => {
  await db.read();
  const entity = req.params.entity;
  const id = req.params.id;
  const item = (db.data[entity] || []).find(i => i.id === id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

app.post('/api/:entity', async (req, res) => {
  await db.read();
  const entity = req.params.entity;
  const payload = req.body;
  payload.id = payload.id || `${entity.slice(0,3)}_${uuidv4().slice(0,8)}`;
  db.data[entity] ||= [];
  db.data[entity].unshift(payload);
  await db.write();
  res.status(201).json(payload);
});

app.put('/api/:entity/:id', async (req, res) => {
  await db.read();
  const entity = req.params.entity;
  const id = req.params.id;
  const list = db.data[entity] || [];
  const idx = list.findIndex(i => i.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.data[entity][idx] = { ...db.data[entity][idx], ...req.body };
  await db.write();
  res.json(db.data[entity][idx]);
});

app.delete('/api/:entity/:id', async (req, res) => {
  await db.read();
  const entity = req.params.entity;
  const id = req.params.id;
  db.data[entity] = (db.data[entity] || []).filter(i => i.id !== id);
  await db.write();
  res.json({ success: true });
});

// Health endpoint
app.get('/', (req, res) => res.send('OK'));

// AI Assistant endpoint
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // Simple rule-based responses for common queries
    let response = '';
    
    if (prompt.toLowerCase().includes('property') || prompt.toLowerCase().includes('find')) {
      response = `I can help you find properties in DHA Karachi! Here are some options:

🏠 **Popular Areas:**
- DHA Phase 5-8: Premium residential areas
- DHA Phase 1-4: Established communities
- Creek Vista & Emaar Crescent Bay: Luxury apartments

🔍 **Property Types Available:**
- Houses: 5 Marla to 1 Kanal
- Apartments: 1-4 bedrooms
- Commercial: Shops and offices
- Plots: Various sizes

💰 **Price Ranges:**
- Apartments: PKR 1.8 Crore - 12 Crore
- Houses: PKR 2.5 Crore - 9.5 Crore
- Commercial: PKR 4.5 Crore - 8 Crore

Would you like me to help you find something specific? Just tell me your budget, preferred area, and property type!`;
    }
    else if (prompt.toLowerCase().includes('dha') || prompt.toLowerCase().includes('area')) {
      response = `**DHA Karachi Overview:**

🌟 **Premium Phases:**
- **Phase 5-8**: Modern infrastructure, wide roads, premium amenities
- **Phase 6**: Excellent schools, commercial areas, family-friendly
- **Phase 8**: Latest development, luxury projects

🏢 **Commercial Hubs:**
- **Bukhari Commercial**: High-end shopping and dining
- **Zamzama**: Fashion and lifestyle brands
- **Saba Commercial**: Daily necessities and services

🛣️ **Key Streets:**
- Khayaban-e-Ittehad: Main commercial artery
- Khayaban-e-Shahbaz: Premium residential street
- 26th Street: Popular dining area

🏗️ **Luxury Projects:**
- **Creek Vista**: Premium apartments with sea views
- **Emaar Crescent Bay**: International standard living

Each phase has its own charm and amenities. What specific area interests you most?`;
    }
    else if (prompt.toLowerCase().includes('investment') || prompt.toLowerCase().includes('invest')) {
      response = `**Real Estate Investment Tips for DHA Karachi:**

📈 **Best Investment Areas:**
- **Phase 8**: High appreciation potential
- **DHA City**: Future growth area
- **Commercial plots**: Steady rental income

💡 **Investment Strategies:**
1. **Buy & Hold**: DHA properties appreciate 15-20% annually
2. **Rental Income**: 5-7% yearly returns
3. **Development**: Plot development for maximum ROI

🏠 **Property Types:**
- **Apartments**: Lower entry point, good rental yield
- **Houses**: Capital appreciation, family demand
- **Commercial**: Higher returns, business demand

⚠️ **Important Considerations:**
- Location within phase matters greatly
- Proximity to schools, mosques, parks
- Future development plans
- Legal documentation verification

What's your budget range and investment timeline? I can provide more specific recommendations!`;
    }
    else if (prompt.toLowerCase().includes('inquiry') || prompt.toLowerCase().includes('message')) {
      response = `Here's a professional inquiry message template you can use:

---

**Subject:** Interest in Property - [Property Title]

Dear [Agent Name],

I hope this message finds you well. I came across your listing for [Property Title] in [Location] and I'm very interested in learning more.

**Property Details I'm Interested In:**
- Location: [Property Location]
- Type: [Property Type]
- Price: PKR [Property Price]

I would appreciate it if you could provide:
1. More details about the property
2. Available viewing times
3. Any additional features not mentioned

I'm genuinely interested and ready to move forward for the right property. Please let me know what information you need from my end.

Looking forward to your response.

Best regards,
[Your Name]
[Your Contact Information]

---

Feel free to customize this template based on your specific needs!`;
    }
    else {
      response = `Hello! I'm your DHA Karachi real estate assistant. I can help you with:

🏠 **Property Search**: Find your dream home or investment
📍 **Area Information**: Learn about different DHA phases and areas  
💰 **Investment Advice**: Get tips for real estate investment
📝 **Message Drafting**: Professional inquiry templates
🔍 **Market Insights**: Current trends and pricing

What specific information are you looking for today? Feel free to ask about properties, areas, or any real estate questions!`;
    }
    
    res.json({ response });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// Debug endpoint to inspect DB and confirm API is working
app.get('/api/debug', async (req, res) => {
  await db.read();
  res.json({
    ok: true,
    entities: Object.keys(db.data || {}),
    sample: {
      properties: (db.data.properties || []).slice(0, 2)
    }
  });
});

// Bind explicitly to 0.0.0.0 to listen on all interfaces (IPv4 compatible)
const server = app.listen(PORT, '0.0.0.0', () => {
  const addr = server.address();
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Bound to', addr);
});
