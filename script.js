// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        navLinks.classList.remove('active');
    }
});

const apiHeaders = () => {
    const token = localStorage.getItem('travelAuthToken');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
};

const api = {
    get: async (url) => {
        const response = await fetch(url, { headers: apiHeaders() });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },
    post: async (url, body) => {
        const response = await fetch(url, {
            method: 'POST',
            headers: apiHeaders(),
            body: JSON.stringify(body)
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error || 'API request failed');
        }
        return response.json();
    }
};

// Search functionality
const destinationCards = document.querySelectorAll('.destination-card');
const searchButton = document.querySelector('.btn-search');
const priceButton = document.getElementById('priceCheck');

function matchesBudget(price, budget) {
    const amount = Number(price);
    if (budget === 'economy') return amount <= 1000;
    if (budget === 'standard') return amount > 1000 && amount <= 1400;
    if (budget === 'luxury') return amount > 1400;
    return true;
}

searchButton.addEventListener('click', (e) => {
    e.preventDefault();

    const searchInput = document.getElementById('searchInput').value.trim().toLowerCase();
    const travelType = document.getElementById('travelType').value;
    const budget = document.getElementById('budget').value;

    let visibleCount = 0;
    destinationCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const category = card.dataset.category;
        const price = card.dataset.price;

        let visible = true;
        if (searchInput && !title.includes(searchInput)) visible = false;
        if (travelType && category !== travelType) visible = false;
        if (budget && !matchesBudget(price, budget)) visible = false;

        card.style.display = visible ? 'block' : 'none';
        if (visible) visibleCount += 1;
    });

    if (visibleCount === 0) {
        alert('No matching destinations found. Try a broader search or different filters.');
    }
});

priceButton?.addEventListener('click', async (e) => {
    e.preventDefault();

    const query = document.getElementById('searchInput').value.trim();
    const travelType = document.getElementById('travelType').value;
    const budget = document.getElementById('budget').value;

    if (!query) {
        alert('Enter a destination to get a sample flight price.');
        return;
    }

    try {
        const price = await api.get(`/api/price?destination=${encodeURIComponent(query)}&travelType=${encodeURIComponent(travelType)}&budget=${encodeURIComponent(budget)}`);
        if (price.route) {
            const routeSummary = price.route.map(segment => `${segment.cityFrom} → ${segment.cityTo}`).join(' / ');
            alert(`Price estimate: $${price.price} ${price.currency}\nProvider: ${price.provider}\nRoute: ${routeSummary}`);
        } else {
            alert(`Price estimate: $${price.price} ${price.currency}\nProvider: ${price.provider}`);
        }
    } catch (error) {
        alert(error.message || 'Unable to fetch pricing at the moment.');
    }
});

// Contact Form Submission
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = contactForm.querySelector('input[type="text"]').value;
        const email = contactForm.querySelector('input[type="email"]').value;
        const subject = contactForm.querySelector('input[type="text"]:nth-of-type(2)').value;
        const message = contactForm.querySelector('textarea').value;

        if (name && email && message) {
            console.log({ name, email, subject, message });
            alert('Thank you for your message! We will get back to you soon.');
            contactForm.reset();
        } else {
            alert('Please fill in all required fields');
        }
    });
}

// Newsletter Subscription
const newsletter = document.querySelector('.newsletter');
if (newsletter) {
    newsletter.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = newsletter.querySelector('input[type="email"]').value;
        
        if (email) {
            alert(`Successfully subscribed with ${email}!`);
            newsletter.reset();
        } else {
            alert('Please enter a valid email address');
        }
    });
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll animation for elements
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .destination-card, .team-member, .testimonial-card, .blog-post, .about-item').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
});

function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Language switcher and translation support
const translations = {
    en: {
        'nav.home': 'Home',
        'nav.services': 'Services',
        'nav.destinations': 'Destinations',
        'nav.about': 'About',
        'nav.reviews': 'Reviews',
        'nav.blog': 'Blog',
        'nav.contact': 'Contact',
        'button.login': 'Login',
        'hero.title': 'Discover Your Next Adventure',
        'hero.subtitle': "Explore the world's most beautiful destinations with RAMMYGLOBAL TRAVELS",
        'hero.searchPlaceholder': 'Search destination...',
        'hero.departDate': 'Depart date',
        'hero.returnDate': 'Return date',
        'hero.duration': 'Duration',
        'hero.travelType': 'Travel Type',
        'hero.budget': 'Budget',
        'button.searchTrips': 'Search Trips',
        'button.getPrice': 'Get Price'
    },
    sw: {
        'nav.home': 'Nyumbani',
        'nav.services': 'Huduma',
        'nav.destinations': 'Mahali',
        'nav.about': 'Kuhusu',
        'nav.reviews': 'Mapitio',
        'nav.blog': 'Blogu',
        'nav.contact': 'Mawasiliano',
        'button.login': 'Ingia',
        'hero.title': 'Gundua Safari Yako Ifuatayo',
        'hero.subtitle': 'Gundua maeneo mazuri zaidi duniani na RAMMYGLOBAL TRAVELS',
        'hero.searchPlaceholder': 'Tafuta eneo...',
        'hero.departDate': 'Tarehe ya kuondoka',
        'hero.returnDate': 'Tarehe ya kurudi',
        'hero.duration': 'Muda',
        'hero.travelType': 'Aina ya safari',
        'hero.budget': 'Bajeti',
        'button.searchTrips': 'Tafuta Safari',
        'button.getPrice': 'Pata Bei'
    }
};

function setLanguage(lang) {
    document.querySelectorAll('[data-i18n-key]').forEach(el => {
        const key = el.dataset.i18nKey;
        if (translations[lang] && translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.dataset.i18nPlaceholder;
        if (translations[lang] && translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });
}

const languageSwitcher = document.getElementById('languageSwitcher');
languageSwitcher?.addEventListener('change', (e) => {
    setLanguage(e.target.value);
    updateLoginButton();
});
setLanguage('en');

// Login modal and account state
const loginButton = document.getElementById('loginButton');
const loginModal = document.getElementById('loginModal');
const loginClose = document.getElementById('loginClose');
const loginForm = document.getElementById('loginForm');

function getSavedUser() {
    return {
        token: localStorage.getItem('travelAuthToken'),
        email: localStorage.getItem('travelUserEmail')
    };
}

function setSavedUser(token, email) {
    localStorage.setItem('travelAuthToken', token);
    localStorage.setItem('travelUserEmail', email);
}

function clearSavedUser() {
    localStorage.removeItem('travelAuthToken');
    localStorage.removeItem('travelUserEmail');
}

async function updateLoginButton() {
    const user = getSavedUser();
    const lang = languageSwitcher?.value || 'en';
    const loginLabel = translations[lang]?.['button.login'] || 'Login';
    if (user.token && user.email) {
        loginButton.textContent = `Account (${user.email})`;
    } else {
        loginButton.textContent = loginLabel;
    }
}

loginButton?.addEventListener('click', async () => {
    const user = getSavedUser();
    if (user.token && user.email) {
        if (confirm('You are logged in. Would you like to log out?')) {
            clearSavedUser();
            updateLoginButton();
        }
        return;
    }
    loginModal?.classList.add('active');
});

loginClose?.addEventListener('click', () => {
    loginModal?.classList.remove('active');
});

loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    if (!email || !password) {
        alert('Please enter both email and password.');
        return;
    }

    try {
        const result = await api.post('/api/auth/login', { email, password });
        setSavedUser(result.token, result.user.email);
        alert('Login successful. Welcome!');
        loginModal?.classList.remove('active');
        updateLoginButton();
    } catch (error) {
        alert(error.message);
    }
});

updateLoginButton();

// Chat widget
const chatToggle = document.getElementById('chatToggle');
const chatWidget = document.getElementById('chatWidget');
const chatClose = document.getElementById('chatClose');
const chatForm = document.getElementById('chatForm');
const chatMessages = document.getElementById('chatMessages');

function addChatMessage(text, sender) {
    const message = document.createElement('div');
    message.className = `chat-message ${sender}`;
    message.textContent = text;
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatToggle?.addEventListener('click', () => {
    chatWidget?.classList.toggle('active');
});

chatClose?.addEventListener('click', () => {
    chatWidget?.classList.remove('active');
});

chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const chatInput = document.getElementById('chatInput');
    const value = chatInput.value.trim();
    if (!value) return;
    addChatMessage(value, 'user');
    chatInput.value = '';
    setTimeout(() => {
        addChatMessage('Thanks for your message! Our team will reply soon on WhatsApp or email.', 'bot');
    }, 800);
});

// Reviews system
const reviewForm = document.getElementById('reviewForm');
const reviewsList = document.getElementById('reviewsList');

async function loadReviews() {
    try {
        const reviews = await api.get('/api/reviews');
        reviewsList.innerHTML = '';
        reviews.slice().reverse().forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <p class="review-author">${review.name} — ${'★'.repeat(review.rating)}</p>
                <p>${review.message}</p>
            `;
            reviewsList.appendChild(card);
        });
    } catch (error) {
        reviewsList.innerHTML = '<p>Unable to load reviews at this time.</p>';
    }
}

reviewForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const rating = document.getElementById('reviewRating').value;
    const message = document.getElementById('reviewMessage').value.trim();
    if (!name || !rating || !message) {
        alert('Please fill in all review fields.');
        return;
    }

    try {
        await api.post('/api/reviews', { name, rating, message });
        await loadReviews();
        reviewForm.reset();
        alert('Thank you for submitting your review!');
    } catch (error) {
        alert(error.message);
    }
});

// Blog CMS and dynamic posts
const blogForm = document.getElementById('blogForm');
const blogCmsOverlay = document.getElementById('blogCmsOverlay');
const closeCms = document.getElementById('closeCms');
const cmsPosts = document.getElementById('cmsPosts');
const blogPostsContainer = document.getElementById('blogPostsContainer');
const openCms = document.getElementById('openCms');

async function loadBlogPosts() {
    try {
        const posts = await api.get('/api/posts');
        cmsPosts.innerHTML = '';
        blogPostsContainer.innerHTML = '';

        if (!posts.length) {
            blogPostsContainer.innerHTML = '<p>No blog posts yet. Use the Blog CMS to add one.</p>';
        }

        posts.slice().reverse().forEach(post => {
            const card = document.createElement('article');
            card.className = 'blog-post';
            card.innerHTML = `
                <div class="blog-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>
                <div class="blog-content">
                    <h3>${post.title}</h3>
                    <p class="blog-date">Posted on ${post.date}</p>
                    <p>${post.excerpt}</p>
                    <a href="#" class="read-more">Read More →</a>
                </div>
            `;
            blogPostsContainer.appendChild(card);

            const cmsCard = document.createElement('div');
            cmsCard.className = 'cms-post-card';
            cmsCard.innerHTML = `<h4>${post.title}</h4><p>${post.date}</p><p>${post.excerpt}</p>`;
            cmsPosts.appendChild(cmsCard);
        });
    } catch (error) {
        blogPostsContainer.innerHTML = '<p>Unable to load blog posts at this time.</p>';
    }
}

blogForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('blogTitle').value.trim();
    const date = document.getElementById('blogDate').value;
    const excerpt = document.getElementById('blogExcerpt').value.trim();
    const content = document.getElementById('blogContent').value.trim();
    if (!title || !date || !excerpt || !content) {
        alert('Please complete all blog fields.');
        return;
    }

    try {
        await api.post('/api/posts', { title, date, excerpt, content });
        await loadBlogPosts();
        blogForm.reset();
        alert('Blog post saved. It will appear in the blog feed.');
    } catch (error) {
        alert(error.message);
    }
});

openCms?.addEventListener('click', () => {
    blogCmsOverlay?.classList.add('active');
});

closeCms?.addEventListener('click', () => {
    blogCmsOverlay?.classList.remove('active');
});

// Booking modal and backend booking storage
const exploreButtons = document.querySelectorAll('.btn-explore');
const bookButtons = document.querySelectorAll('.btn-book');
const bookingModal = document.getElementById('bookingModal');
const bookingClose = document.getElementById('bookingClose');
const bookingForm = document.getElementById('bookingForm');
const bookingsList = document.getElementById('bookingsList');

function openBookingModal(destination) {
    const bookingDestination = document.getElementById('bookingDestination');
    bookingDestination.value = destination;
    bookingModal?.classList.add('active');
}

exploreButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const destinationName = this.closest('.destination-card').querySelector('h3').textContent;
        alert(`You selected: ${destinationName}\n\nRedirecting to destination details page...`);
    });
});

bookButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const destinationName = this.closest('.destination-card').querySelector('h3').textContent;
        openBookingModal(destinationName);
    });
});

bookingClose?.addEventListener('click', () => {
    bookingModal?.classList.remove('active');
});

async function loadBookings() {
    try {
        const bookings = await api.get('/api/bookings');
        bookingsList.innerHTML = '';
        if (!bookings.length) {
            bookingsList.innerHTML = '<p>No bookings yet. Confirm a trip to save it here.</p>';
            return;
        }
        bookings.slice().reverse().forEach(booking => {
            const card = document.createElement('div');
            card.className = 'booking-card';
            card.innerHTML = `
                <h4>${booking.destination}</h4>
                <p><strong>Dates:</strong> ${booking.departDate} - ${booking.returnDate}</p>
                <p><strong>Travel type:</strong> ${booking.travelType}</p>
                <p><strong>Passengers:</strong> ${booking.passengers}</p>
                <p><strong>Email:</strong> ${booking.email}</p>
            `;
            bookingsList.appendChild(card);
        });
    } catch (error) {
        bookingsList.innerHTML = '<p>Unable to load bookings at this time.</p>';
    }
}

// Stripe integration for bookings
let stripe = null;
let elements = null;
let cardElement = null;

async function initializeStripe() {
    try {
        const config = await api.get('/api/config');
        if (!config.publishableKey) {
            console.log('Stripe not configured. Booking will work without payment gateway.');
            return false;
        }
        stripe = Stripe(config.publishableKey);
        elements = stripe.elements();
        cardElement = elements.create('card');
        return true;
    } catch (error) {
        console.log('Stripe initialization failed:', error.message);
        return false;
    }
}

async function mountCard() {
    if (cardElement) {
        const cardErrorElement = document.getElementById('card-errors');
        cardElement.mount('#card-element');
        
        cardElement.addEventListener('change', (e) => {
            if (e.error) {
                cardErrorElement.textContent = e.error.message;
            } else {
                cardErrorElement.textContent = '';
            }
        });
    }
}

bookingForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const destination = document.getElementById('bookingDestination').value;
    const departDate = document.getElementById('bookingDepart').value;
    const returnDate = document.getElementById('bookingReturn').value;
    const travelType = document.getElementById('bookingTravelType').value;
    const passengers = document.getElementById('bookingPassengers').value;
    const email = document.getElementById('bookingEmail').value.trim();
    
    if (!destination || !departDate || !returnDate || !travelType || !passengers || !email) {
        alert('Please fill in all booking fields.');
        return;
    }

    const submitButton = document.getElementById('submitBooking');
    submitButton.disabled = true;
    submitButton.textContent = 'Processing...';

    try {
        const booking = await api.post('/api/bookings', { destination, departDate, returnDate, travelType, passengers, email });
        
        if (!stripe || !cardElement) {
            await loadBookings();
            bookingForm.reset();
            bookingModal?.classList.remove('active');
            alert(`Booking confirmed for ${destination}! A confirmation email will be sent to ${email}.`);
            submitButton.disabled = false;
            submitButton.textContent = 'Confirm Booking';
            return;
        }

        const basePrice = parseFloat(document.getElementById('bookingDestination').closest('.destination-card')?.dataset.price || '1200');
        const totalPrice = basePrice * passengers;
        
        const intentResponse = await api.post('/api/payment/create-intent', {
            amount: totalPrice,
            bookingId: booking.id,
            email: email
        });

        const { error, paymentIntent } = await stripe.confirmCardPayment(intentResponse.clientSecret, {
            payment_method: { card: cardElement, billing_details: { email } }
        });

        if (error) {
            alert(`Payment failed: ${error.message}`);
        } else if (paymentIntent && (paymentIntent.status === 'succeeded' || paymentIntent.status === 'processing')) {
            await api.post('/api/payment/confirm', {
                paymentIntentId: paymentIntent.id,
                bookingId: booking.id
            });
            
            await loadBookings();
            bookingForm.reset();
            cardElement.clear();
            bookingModal?.classList.remove('active');
            alert(`Booking confirmed and payment processed for ${destination}! Confirmation email sent to ${email}.`);
        }
    } catch (error) {
        alert(`Error: ${error.message}`);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Confirm Booking';
    }
});

// Lightbox functionality
const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        if (!lightboxOverlay || !lightboxImg || !lightboxCaption) return;

        lightboxImg.src = this.dataset.full || this.href;
        lightboxImg.alt = this.dataset.caption || 'Gallery preview';
        lightboxCaption.textContent = this.dataset.caption || 'Travel destination';
        lightboxOverlay.classList.add('active');
    });
});

if (lightboxOverlay) {
    lightboxClose?.addEventListener('click', () => {
        lightboxOverlay.classList.remove('active');
    });

    lightboxOverlay.addEventListener('click', (e) => {
        if (e.target === lightboxOverlay) {
            lightboxOverlay.classList.remove('active');
        }
    });
}

// Add scroll position indicator (navbar opacity on scroll)
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Testimonial carousel (if only showing one at a time)
let currentTestimonial = 0;
const testimonialCards = document.querySelectorAll('.testimonial-card');

function showTestimonial(index) {
    testimonialCards.forEach((card, i) => {
        card.style.display = i === index ? 'block' : 'none';
    });
}

if (testimonialCards.length > 1) {
    setInterval(() => {
        currentTestimonial = (currentTestimonial + 1) % testimonialCards.length;
        showTestimonial(currentTestimonial);
    }, 5000);
}

window.addEventListener('load', () => {
    document.body.style.opacity = '1';
    initializeStripe().then((stripeReady) => {
        if (stripeReady) {
            mountCard();
            document.getElementById('paymentSection').style.display = 'block';
        }
    });
});

loadReviews();
loadBlogPosts();
loadBookings();
