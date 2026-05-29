// Force Dark Theme
(function() {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
})();

function toggleSocialsDropdown() {
    // Dropdown is now handled by CSS hover, but we keep this for the click trigger if needed
    document.getElementById('socialsDropdown').classList.toggle('show');
}

function closeSocialsDropdown() {
    document.getElementById('socialsDropdown').classList.remove('show');
}

// Close dropdown when clicking outside
window.onclick = function(event) {
    if (!event.target.closest('.socials-dropdown')) {
        const dropdown = document.getElementById('socialsDropdown');
        if (dropdown) dropdown.classList.remove('show');
    }
}


// Force Dark Theme
(function() {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
})();

// Mobile Menu
function toggleMenu() {
    document.getElementById('navLinks').classList.toggle('active');
}

// Appointment Modal
function openAppointmentModal() {
    document.getElementById('book').classList.add('show');
    document.body.style.overflow = 'hidden';
}
function closeAppointmentModal() {
    document.getElementById('book').classList.remove('show');
    document.body.style.overflow = '';
}
document.getElementById('book').addEventListener('click', function(e) {
    if (e.target === this) closeAppointmentModal();
});
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeAppointmentModal();
});

// Appointment Form Validation
(function() {
    const form = document.getElementById('appointmentForm');
    const fields = {
        fullName: {
            el: document.getElementById('fullName'),
            error: document.getElementById('error-fullName'),
            validate: (v) => /^[A-Za-z\s]{3,}$/.test(v.trim())
        },
        phone: {
            el: document.getElementById('phone'),
            error: document.getElementById('error-phone'),
            validate: (v) => /^[6-9]\d{9}$/.test(v.trim())
        },
        email: {
            el: document.getElementById('email'),
            error: document.getElementById('error-email'),
            validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        },
        appDate: {
            el: document.getElementById('appDate'),
            error: document.getElementById('error-appDate'),
            validate: (v) => {
                if (!v) return false;
                const selected = new Date(v + 'T00:00');
                const today = new Date();
                today.setHours(0,0,0,0);
                return selected >= today;
            }
        },
        appTime: {
            el: document.getElementById('appTime'),
            error: document.getElementById('error-appTime'),
            validate: (v) => {
                if (!v) return false;
                const dateVal = document.getElementById('appDate').value;
                if (!dateVal) return false;
                const now = new Date();
                const slot = new Date(dateVal + 'T' + v);
                return slot > now;
            }
        },
        symptoms: {
            el: document.getElementById('symptoms'),
            error: document.getElementById('error-symptoms'),
            validate: (v) => v.trim().length >= 10 && v.trim().length <= 500
        }
    };

    function showError(key, show) {
        const f = fields[key];
        if (show) {
            f.error.classList.add('show');
            f.el.classList.add('input-error');
        } else {
            f.error.classList.remove('show');
            f.el.classList.remove('input-error');
        }
    }

    Object.keys(fields).forEach(key => {
        const f = fields[key];
        f.el.addEventListener('input', () => showError(key, false));
        f.el.addEventListener('blur', () => {
            if (f.el.value.trim() && !f.validate(f.el.value)) showError(key, true);
        });
    });

    // Character counter for symptoms
    const symptomsEl = document.getElementById('symptoms');
    const symptomsCount = document.getElementById('symptoms-count');
    symptomsEl.addEventListener('input', function() {
        symptomsCount.textContent = this.value.length;
    });

    // Time slot generation based on date
    const appDateEl = document.getElementById('appDate');
    const appTimeEl = document.getElementById('appTime');
    const timeNote = document.getElementById('timeNote');

    // Set minimum date to today so past dates cannot be selected
    if (appDateEl) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        appDateEl.min = `${yyyy}-${mm}-${dd}`;
    }

    function formatLocalDate(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function formatToLocalTime(h, m) {
        const date = new Date(2000, 0, 1, h, m);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function updateTimeSlots() {
        const dateStr = appDateEl.value;
        appTimeEl.innerHTML = '<option value="" disabled selected>Select a time slot</option>';
        
        const labelSpan = document.querySelector('label[for="appTime"] .hours-label');

        if (!dateStr) {
            timeNote.textContent = 'Choose a date to see available 30-minute time slots.';
            appTimeEl.disabled = true;
            const h9 = formatToLocalTime(9, 0);
            const h20 = formatToLocalTime(20, 0);
            const h10 = formatToLocalTime(10, 0);
            const h14 = formatToLocalTime(14, 0);
            if (labelSpan) labelSpan.textContent = `(${h9}-${h20} \u00A0|\u00A0 Sun: ${h10}-${h14})`;
            return;
        }

        appTimeEl.disabled = false;

        const dateObj = new Date(dateStr + 'T00:00');
        const day = dateObj.getDay();
        const isSunday = day === 0;
        const now = new Date();
        const isToday = dateStr === formatLocalDate(now);

        const startHour = isSunday ? 10 : 9;
        const endHour = isSunday ? 14 : 20; // exclusive

        if (isSunday) {
            timeNote.textContent = `Working hours on Sunday: ${formatToLocalTime(10,0)} - ${formatToLocalTime(14,0)}`;
            if (labelSpan) labelSpan.textContent = `(Sun: ${formatToLocalTime(10,0)}-${formatToLocalTime(14,0)})`;
        } else {
            const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
            timeNote.textContent = `Working hours on ${weekdays[day]}: ${formatToLocalTime(9,0)} - ${formatToLocalTime(20,0)}`;
            if (labelSpan) labelSpan.textContent = `(Mon-Sat: ${formatToLocalTime(9,0)}-${formatToLocalTime(20,0)})`;
        }

        for (let h = startHour; h < endHour; h++) {
            [0, 30].forEach(m => {
                const slotStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                if (isToday) {
                    const slotDate = new Date(dateStr + 'T' + slotStr);
                    if (slotDate <= now) return;
                }
                const opt = document.createElement('option');
                opt.value = slotStr;
                opt.textContent = formatToLocalTime(h, m);
                appTimeEl.appendChild(opt);
            });
        }
    }

    if (appDateEl && appTimeEl) {
        appDateEl.addEventListener('change', updateTimeSlots);
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        let valid = true;
        Object.keys(fields).forEach(key => {
            const f = fields[key];
            if (!f.validate(f.el.value)) {
                showError(key, true);
                valid = false;
            }
        });

        if (valid) {
            document.getElementById('successBanner').classList.add('show');
            form.reset();
            appTimeEl.innerHTML = '<option value="" disabled selected>Select date first to view slots</option>';
            appTimeEl.disabled = true;
            if (timeNote) timeNote.textContent = 'Choose a date to see available 30-minute time slots.';
            const labelSpan = document.querySelector('label[for="appTime"] .hours-label');
            if (labelSpan) labelSpan.textContent = '(Mon-Sat: 9AM-8PM \u00A0|\u00A0 Sun: 10AM-2PM)';
            symptomsCount.textContent = '0';
            setTimeout(() => {
                document.getElementById('successBanner').classList.remove('show');
            }, 5000);
        }
    });
})();