const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'db.json');

const defaultData = {
  bookings: [],
  reviews: [],
  posts: [
    {
      id: 1,
      title: '10 Hidden Gems in Europe You Must Visit',
      date: 'April 20, 2026',
      excerpt: 'Discover lesser-known destinations that offer authentic experiences away from the typical tourist crowds...',
      content: 'Explore hidden villages, off-the-beaten-path cities, and unique travel experiences across Europe.'
    },
    {
      id: 2,
      title: 'Budget Travel Guide: How to Save 50% on Your Next Trip',
      date: 'April 18, 2026',
      excerpt: 'Learn practical tips and tricks for traveling on a budget without compromising on experience...',
      content: 'Use smart booking, local transport, and insider travel hacks to keep expenses low and experience high.'
    },
    {
      id: 3,
      title: 'Best Time to Visit Popular Destinations',
      date: 'April 15, 2026',
      excerpt: 'Planning matters! Find out the best seasons to visit different destinations for optimal experiences...',
      content: 'Choose the right month for weather, events, and crowds so every trip arrives at its peak.'
    }
  ],
  users: [],
  sessions: []
};

async function ensureDatabase() {
  try {
    await fs.access(dbFile);
  } catch (error) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(dbFile, JSON.stringify(defaultData, null, 2), 'utf8');
  }
}

async function readDatabase() {
  await ensureDatabase();
  const content = await fs.readFile(dbFile, 'utf8');
  return JSON.parse(content);
}

async function writeDatabase(data) {
  await fs.writeFile(dbFile, JSON.stringify(data, null, 2), 'utf8');
}

function createToken() {
  return Buffer.from(`${Date.now()}-${Math.random()}`).toString('base64');
}

function mapDestinationToIata(destination) {
  const normalized = destination.toLowerCase();
  const map = {
    paris: 'PAR',
    tokyo: 'TYO',
    bali: 'DPS',
    dubai: 'DXB',
    maldives: 'MLE',
    'new york': 'NYC',
    santorini: 'JTR',
    safari: 'JNB'
  };
  return Object.entries(map).find(([key]) => normalized.includes(key))?.[1] || null;
}

async function fetchExternalPrice(destination, travelType, budget) {
  const apiKey = process.env.KIWI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const iata = mapDestinationToIata(destination);
  if (!iata) {
    return null;
  }

  const params = new URLSearchParams({
    fly_from: 'JFK',
    fly_to: iata,
    date_from: '01/05/2026',
    date_to: '10/05/2026',
    return_from: '11/05/2026',
    return_to: '20/05/2026',
    adults: '1',
    curr: 'USD',
    limit: '1'
  });

  const url = `https://api.tequila.kiwi.com/v2/search?${params.toString()}`;
  const response = await fetch(url, {
    headers: {
      apikey: apiKey
    }
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const firstOffer = data.data?.[0];
  if (!firstOffer) {
    return null;
  }

  return {
    provider: 'kiwi',
    price: firstOffer.price,
    currency: firstOffer.currency,
    route: firstOffer.route?.map((segment) => ({
      cityFrom: segment.cityFrom,
      cityTo: segment.cityTo,
      airline: segment.airline,
      flightNo: segment.flight_no
    }))
  };
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/reviews', async (req, res) => {
  const data = await readDatabase();
  res.json(data.reviews);
});

app.post('/api/reviews', async (req, res) => {
  const { name, rating, message } = req.body;
  if (!name || !rating || !message) {
    return res.status(400).json({ error: 'Name, rating, and message are required.' });
  }

  const data = await readDatabase();
  const review = { id: Date.now(), name, rating, message, created: new Date().toISOString() };
  data.reviews.push(review);
  await writeDatabase(data);
  res.status(201).json(review);
});

app.get('/api/posts', async (req, res) => {
  const data = await readDatabase();
  res.json(data.posts);
});

app.post('/api/posts', async (req, res) => {
  const { title, date, excerpt, content } = req.body;
  if (!title || !date || !excerpt || !content) {
    return res.status(400).json({ error: 'Title, date, excerpt, and content are required.' });
  }

  const data = await readDatabase();
  const post = { id: Date.now(), title, date, excerpt, content };
  data.posts.push(post);
  await writeDatabase(data);
  res.status(201).json(post);
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const data = await readDatabase();
  let user = data.users.find((item) => item.email === email.toLowerCase());
  if (!user) {
    user = { id: Date.now(), email: email.toLowerCase(), name: email.split('@')[0] };
    data.users.push(user);
  }

  const token = createToken();
  data.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  await writeDatabase(data);
  res.json({ token, user: { email: user.email, name: user.name } });
});

app.get('/api/auth/me', async (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Authorization token missing.' });
  }

  const data = await readDatabase();
  const session = data.sessions.find((item) => item.token === token);
  if (!session) {
    return res.status(401).json({ error: 'Invalid token.' });
  }

  const user = data.users.find((item) => item.id === session.userId);
  res.json({ email: user.email, name: user.name });
});

app.get('/api/bookings', async (req, res) => {
  const data = await readDatabase();
  res.json(data.bookings);
});

app.post('/api/bookings', async (req, res) => {
  const { destination, departDate, returnDate, travelType, passengers, email } = req.body;
  if (!destination || !departDate || !returnDate || !travelType || !passengers || !email) {
    return res.status(400).json({ error: 'All booking fields are required.' });
  }

  const data = await readDatabase();
  const booking = { id: Date.now(), destination, departDate, returnDate, travelType, passengers, email, createdAt: new Date().toISOString() };
  data.bookings.push(booking);
  await writeDatabase(data);
  res.status(201).json(booking);
});

app.post('/api/payment/create-intent', async (req, res) => {
  const { amount, bookingId, email } = req.body;
  if (!amount || !bookingId || !email) {
    return res.status(400).json({ error: 'Amount, bookingId, and email are required.' });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(500).json({ error: 'Stripe is not configured on this server.' });
  }

  try {
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      metadata: { bookingId, email },
      receipt_email: email
    });
    res.json({ clientSecret: intent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/payment/confirm', async (req, res) => {
  const { paymentIntentId, bookingId } = req.body;
  if (!paymentIntentId || !bookingId) {
    return res.status(400).json({ error: 'Payment intent ID and booking ID are required.' });
  }

  try {
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status === 'succeeded') {
      const data = await readDatabase();
      const booking = data.bookings.find((b) => b.id.toString() === bookingId);
      if (booking) {
        booking.paymentStatus = 'completed';
        booking.stripePaymentId = paymentIntentId;
        await writeDatabase(data);
      }
      res.json({ status: 'success', booking });
    } else {
      res.status(400).json({ error: 'Payment not completed.' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/config', (req, res) => {
  res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '' });
});

app.get('/api/price', async (req, res) => {
  const { destination = '', travelType = '', budget = '' } = req.query;
  if (!destination) {
    return res.status(400).json({ error: 'Destination is required.' });
  }

  const external = await fetchExternalPrice(destination, travelType, budget);
  if (external) {
    return res.json(external);
  }

  const mockBase = {
    paris: 1299,
    tokyo: 1599,
    bali: 899,
    dubai: 1199,
    maldives: 1499,
    'new york': 999
  };

  const normalized = destination.toLowerCase();
  const base = Object.entries(mockBase).find(([key]) => normalized.includes(key))?.[1] || 1099;
  let price = base;
  if (travelType === 'luxury') price *= 1.3;
  if (travelType === 'beach') price *= 1.1;
  if (travelType === 'wildlife') price *= 1.2;
  if (budget === 'economy') price *= 0.95;
  if (budget === 'luxury') price *= 1.15;

  res.json({
    provider: process.env.KIWI_API_KEY ? 'kiwi-fallback' : 'mock',
    price: Math.round(price),
    currency: 'USD',
    note: process.env.KIWI_API_KEY ? 'Kiwi API did not return a rate for that route; using fallback estimate.' : 'No external booking API key configured; using mock price estimate.'
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`RAMMYGLOBAL backend running at http://localhost:${PORT}`);
});
