// Theme Management System

const theme = {
    current: 'dark',
    
    init() {
        // Check for saved theme preference or default to dark
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.setTheme(savedTheme);
        
        // Add theme toggle button to nav if not exists
        this.createThemeToggle();
    },
    
    setTheme(themeName) {
        this.current = themeName;
        document.documentElement.setAttribute('data-theme', themeName);
        localStorage.setItem('theme', themeName);
        
        // Update toggle button icon
        const toggle = document.getElementById('themeToggle');
        if (toggle) {
            const icon = toggle.querySelector('svg');
            if (themeName === 'dark') {
                icon.innerHTML = `
                    <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                `;
                toggle.setAttribute('aria-label', 'Switch to light mode');
            } else {
                icon.innerHTML = `
                    <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                `;
                toggle.setAttribute('aria-label', 'Switch to dark mode');
            }
        }
    },
    
    toggle() {
        const newTheme = this.current === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    },
    
    createThemeToggle() {
        // Check if toggle already exists
        if (document.getElementById('themeToggle')) return;
        
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;
        
        const toggle = document.createElement('button');
        toggle.id = 'themeToggle';
        toggle.className = 'theme-toggle';
        toggle.setAttribute('aria-label', 'Toggle theme');
        toggle.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
        `;
        
        toggle.addEventListener('click', () => this.toggle());
        
        // Insert before the last nav link (Profile)
        const profileLink = navLinks.querySelector('#userProfile');
        if (profileLink && profileLink.parentNode) {
            navLinks.insertBefore(toggle, profileLink);
        } else {
            navLinks.appendChild(toggle);
        }
        
        // Update icon based on current theme
        this.setTheme(this.current);
    }
};

// Initialize theme on load
document.addEventListener('DOMContentLoaded', () => {
    theme.init();
});

// Export for use in other files
window.theme = theme;
