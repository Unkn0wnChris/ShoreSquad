/**
 * ShoreSquad - Interactive Beach Cleanup App
 * Features: Weather integration, crew management, map interactions
 * Performance: Event delegation, lazy loading, debouncing
 */

// ============================================
// State Management
// ============================================

const appState = {
    crew: [],
    cleanups: [],
    weather: null,
    initialized: false
};

// ============================================
// DOM Elements Cache
// ============================================

const DOM = {
    menuToggle: document.getElementById('menuToggle'),
    navMenu: document.querySelector('.nav-menu'),
    getStartedBtn: document.getElementById('getStartedBtn'),
    cleanupsList: document.getElementById('cleanupsList'),
    weatherContainer: document.getElementById('weatherContainer'),
    crewForm: document.getElementById('crewForm'),
    crewContainer: document.getElementById('crewContainer'),
    mapContainer: document.getElementById('mapContainer')
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🏄 ShoreSquad App Initialized');
    initializeApp();
});

function initializeApp() {
    if (appState.initialized) return;

    setupEventListeners();
    loadMockData();
    renderCleanups();
    renderWeather();
    appState.initialized = true;
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners() {
    // Mobile menu toggle
    if (DOM.menuToggle) {
        DOM.menuToggle.addEventListener('click', toggleMobileMenu);
    }

    // Get started button
    if (DOM.getStartedBtn) {
        DOM.getStartedBtn.addEventListener('click', scrollToSection);
    }

    // Crew form submission
    if (DOM.crewForm) {
        DOM.crewForm.addEventListener('submit', handleCrewSubmission);
    }

    // Navigation links with event delegation
    document.addEventListener('click', handleNavigation);

    // Smooth scroll for hash links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const element = document.querySelector(href);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    if (DOM.navMenu.style.display === 'flex') {
                        toggleMobileMenu();
                    }
                }
            }
        });
    });

    // Window resize listener with debouncing
    window.addEventListener('resize', debounce(handleWindowResize, 250));
}

// ============================================
// Event Handlers
// ============================================

function toggleMobileMenu() {
    const isOpen = DOM.navMenu.style.display === 'flex';
    DOM.navMenu.style.display = isOpen ? 'none' : 'flex';
}

function handleNavigation(e) {
    const navLink = e.target.closest('.nav-link');
    if (navLink) {
        const href = navLink.getAttribute('href');
        if (href && href !== '#') {
            const element = document.querySelector(href);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
                if (DOM.navMenu.style.display === 'flex') {
                    toggleMobileMenu();
                }
            }
        }
    }
}

function scrollToSection(e) {
    e.preventDefault();
    const mapSection = document.getElementById('map');
    if (mapSection) {
        mapSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function handleCrewSubmission(e) {
    e.preventDefault();

    const name = document.getElementById('crewName').value.trim();
    const email = document.getElementById('crewEmail').value.trim();
    const bio = document.getElementById('crewBio').value.trim();

    if (!name || !email) {
        showNotification('Please fill in your name and email!', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address!', 'error');
        return;
    }

    const crewMember = {
        id: Date.now(),
        name,
        email,
        bio,
        joinedAt: new Date().toLocaleDateString()
    };

    appState.crew.push(crewMember);
    showNotification(`Welcome to ShoreSquad, ${name}! 🎉`, 'success');

    // Reset form
    DOM.crewForm.reset();

    // Save to localStorage
    saveCrewToStorage();

    console.log('New crew member:', crewMember);
}

function handleWindowResize() {
    if (window.innerWidth > 768) {
        DOM.navMenu.style.display = 'flex';
    }
}

// ============================================
// Data Loading & Rendering
// ============================================

function loadMockData() {
    appState.cleanups = [
        {
            id: 1,
            name: 'Sunset Beach',
            time: 'Tomorrow, 9:00 AM',
            participants: 5,
            difficulty: 'Easy'
        },
        {
            id: 2,
            name: 'Coral Cove',
            time: 'Saturday, 10:00 AM',
            participants: 3,
            difficulty: 'Moderate'
        },
        {
            id: 3,
            name: 'Pier Point',
            time: 'Sunday, 2:00 PM',
            participants: 8,
            difficulty: 'Hard'
        }
    ];

    appState.weather = {
        temp: '72°F',
        condition: 'Sunny',
        humidity: '65%',
        windSpeed: '8 mph',
        uvIndex: 'High'
    };

    // Load crew from localStorage
    loadCrewFromStorage();
}

function renderCleanups() {
    if (!DOM.cleanupsList) return;

    DOM.cleanupsList.innerHTML = appState.cleanups
        .map(cleanup => `
            <li class="cleanup-item">
                <div>
                    <strong>${cleanup.name}</strong> - ${cleanup.time}
                    <span class="participants">${cleanup.participants} crew members</span>
                </div>
            </li>
        `)
        .join('');
}

function renderWeather() {
    if (!DOM.weatherContainer) return;

    const weather = appState.weather;
    DOM.weatherContainer.innerHTML = `
        <div class="weather-card">
            <h3>☀️ Current Conditions</h3>
            <p><strong>Temperature:</strong> ${weather.temp}</p>
            <p><strong>Condition:</strong> ${weather.condition}</p>
            <p><strong>Humidity:</strong> ${weather.humidity}</p>
        </div>
        <div class="weather-card">
            <h3>💨 Wind & UV</h3>
            <p><strong>Wind Speed:</strong> ${weather.windSpeed}</p>
            <p><strong>UV Index:</strong> ${weather.uvIndex}</p>
            <p style="margin-top: 1rem; font-size: 0.9rem;">💧 Bring water and sunscreen!</p>
        </div>
    `;
}

// ============================================
// LocalStorage Management
// ============================================

function saveCrewToStorage() {
    try {
        localStorage.setItem('shoresquad_crew', JSON.stringify(appState.crew));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

function loadCrewFromStorage() {
    try {
        const stored = localStorage.getItem('shoresquad_crew');
        if (stored) {
            appState.crew = JSON.parse(stored);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

// ============================================
// Utility Functions
// ============================================

/**
 * Debounce function to limit function call frequency
 * Improves performance on resize/scroll events
 */
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Show notification messages
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: ${type === 'success' ? '#00D4AA' : type === 'error' ? '#FF6B6B' : '#00A8CC'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    // Add animation
    const style = document.createElement('style');
    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// Performance Monitoring (Optional)
// ============================================

if (window.performance && window.performance.timing) {
    window.addEventListener('load', () => {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`⚡ Page load time: ${pageLoadTime}ms`);
    });
}

console.log('✅ ShoreSquad app loaded successfully!');
