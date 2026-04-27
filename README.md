# RAMMYGLOBAL TRAVELS - Professional Travel Agency Website

A modern, responsive travel agency website for RAMMYGLOBAL TRAVELS with a professional blue & white theme.

## 🌟 Features

### Sections Included
- **Navigation Bar**: Sticky navigation with mobile-responsive hamburger menu
- **Hero Section**: Eye-catching banner with search functionality for destinations, dates, and duration
- **Services**: 6 service cards showcasing flights, accommodation, tours, transportation, visas, and insurance
- **Featured Destinations**: 6 destination cards with pricing and exploration options
- **Why Choose Us**: 6 reasons why clients should pick RAMMYGLOBAL TRAVELS
- **Team Members**: Showcase of company team members with profiles
- **Client Testimonials**: 6 five-star customer reviews and feedback
- **Travel Blog**: Latest travel tips and destination guides
- **Gallery**: Visual showcase of travel destinations
- **Contact Form**: Interactive contact section with info and message form
- **Newsletter Signup**: Email subscription for exclusive deals
- **Footer**: Comprehensive footer with links and social media

## 📁 File Structure

```
/workspaces/RAMMY-GLOBAL-TRAVELS/
├── index.html          # Main website file with HTML structure
├── styles.css          # Complete CSS styling with blue & white theme
├── script.js           # JavaScript for interactivity and features
└── README.md           # This file
```

## 🎨 Design Features

### Color Scheme
- **Primary Blue**: `#005eb8`
- **Secondary Blue**: `#0073e6`
- **Light Blue Background**: `#e6f2ff`
- **White**: `#ffffff`
- **Dark Text**: `#333333`
- **Light Text**: `#666666`

### Responsive Design
- Mobile-first approach
- Fully responsive on all screen sizes (480px, 768px, 1200px+)
- Touch-friendly navigation
- Optimized for mobile, tablet, and desktop

### Interactive Elements
- Smooth scrolling navigation
- Hamburger menu for mobile devices
- Hover animations on cards and buttons
- Search functionality
- Contact form validation
- Newsletter subscription
- Ripple effects on buttons
- Intersection Observer animations

## 🚀 Getting Started

### Option 1: Open in Browser
Simply open `index.html` in your web browser. No server required!

```bash
# Linux/Mac
open index.html

# Windows
start index.html
```

### Option 2: Local Development Server
For best experience, use a local development server:

**Using Python:**
```bash
# Python 3.x
python -m http.server 8000

# Python 2.x
python -m SimpleHTTPServer 8000
```

**Using Node.js:**
```bash
npx http-server
```

Then visit `http://localhost:8000` in your browser.

## 🛠️ Customization Guide

### Update Company Information
Edit `index.html` to update:
- Company phone: Search for `+1 (555) 123-4567`
- Email: `info@rammyglobal.com`
- Address: `123 Travel Lane, Adventure City, AC 12345`
- Business hours: `Mon - Sun: 9:00 AM - 6:00 PM`
- Team member names and bios
- Testimonials with real customer reviews

### Change Destination Cards
Each destination card in the Destinations section can be customized:
```html
<div class="destination-card">
    <div class="destination-image" style="background: linear-gradient(...)"></div>
    <h3>Paris, France</h3>
    <p>Your description here</p>
    <div class="price">$1,299</div>
    <button class="btn btn-primary">Explore</button>
</div>
```

### Update Colors
To change the color scheme, modify the CSS variables in `styles.css`:
```css
:root {
    --primary-color: #005eb8;      /* Change primary blue */
    --secondary-color: #0073e6;    /* Change secondary blue */
    --light-blue: #e6f2ff;         /* Change light background */
    /* ... other variables ... */
}
```

### Add Real Images
Replace gradient backgrounds with real images:
```css
.destination-image {
    background: url('path/to/image.jpg') center/cover;
}
```

## 📱 JavaScript Features

### Search Functionality
- Users can search destinations, select departure dates, and trip duration
- Currently shows an alert (can be connected to a backend)

### Contact Form
- Validates name, email, and message
- Shows confirmation message on submission
- Can be connected to email service (e.g., EmailJS, Formspree)

### Mobile Menu
- Hamburger menu appears on screens < 768px
- Auto-closes when a link is clicked
- Closes when clicking outside

### Scroll Animations
- Cards animate in as they come into view
- Navbar shadow updates on scroll
- Active navigation indicator shows current section

### Interactive Elements
- Button ripple effects
- Hover animations on all cards
- Gallery item click handlers
- Auto-rotating testimonials (optional)

## 🔗 Connecting to Services

### Email Contact Form
To make the contact form work, you can use:

**Option 1: EmailJS**
```javascript
emailjs.init("YOUR_PUBLIC_KEY");
emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
    to_email: "info@rammyglobal.com",
    from_name: name,
    from_email: email,
    subject: subject,
    message: message
});
```

**Option 2: Formspree**
Change the form action:
```html
<form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
```

**Option 3: Backend API**
Submit to your own backend endpoint.

### Payment Integration
For booking functionality, integrate:
- Stripe
- PayPal
- Razorpay
- Other payment gateways

## 🚀 Backend Setup
This project now includes a Node.js backend with API routes for login, bookings, reviews, blog posts, and external booking price lookup.

1. Install dependencies:
```bash
npm install
```
2. Copy the example environment file:
```bash
cp .env.example .env
```
3. Add your Kiwi Tequila API key to `.env` if you want real booking price lookup.
4. Start the server:
```bash
npm start
```
5. Open the website at:
```bash
http://localhost:3000
```

If `KIWI_API_KEY` is not provided, the site still works and uses a mock price estimator for booking search.

## 🎯 Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📊 Performance

- Clean, optimized CSS
- Vanilla JavaScript (no frameworks required)
- Lightweight font icons (Font Awesome CDN)
- No heavy dependencies
- Fast loading time

## 🔐 Security Notes

- Contact form inputs should be validated on the backend
- Never expose API keys in frontend code
- Use HTTPS when deploying
- Implement CSRF protection for forms

## 📈 Future Enhancements

Ideas for expanding the website:
- [ ] Add real destination images with lightbox gallery
- [ ] Integrate booking system
- [ ] Add multi-language support
- [ ] Implement user login/account
- [ ] Real-time chat support
- [ ] Blog backend with CMS
- [ ] Advanced search filters
- [ ] Flight prices API integration
- [ ] Customer review system
- [ ] Social media integration

## 📞 Support & Customization

For additional features or customization needs:
- Email: info@rammyglobal.com
- Phone: +1 (555) 123-4567
- Customize any section to match your branding

## 📄 License

This website template is created for RAMMYGLOBAL TRAVELS. Feel free to modify and use for your travel business.

---

**Created**: April 2026
**Last Updated**: April 27, 2026
**Version**: 1.0

Enjoy your new professional travel agency website! ✈️🌍