// Centro de notificaciones flotante con estado rutinario
export class NotificationsCenter {
    constructor() {
        this.bell = null;
        this.dot = null;
        this.lastPeek = 0;
        this.timers = [];
    }

    init() {
        this.bell = document.getElementById('notification-center');
        if (!this.bell) {
            this.bell = document.createElement('button');
            this.bell.id = 'notification-center';
            this.bell.className = 'os-button';
            this.bell.innerHTML = '🔔';
            this.dot = document.createElement('span');
            this.dot.className = 'notify-dot';
            this.dot.style.display = 'none';
            this.bell.appendChild(this.dot);
            document.body.appendChild(this.bell);
        }
        this.bell.onclick = () => this.peek();
        this.schedulePeek();
    }

    peek() {
        const now = performance.now();
        if (now - this.lastPeek < 400) return;
        this.lastPeek = now;
        if (this.dot) {
            this.dot.style.display = 'none';
            this.bell.classList.toggle('shaking', false);
        }
    }

    schedulePeek() {
        const timer = setTimeout(() => {
            if (this.dot && Math.random() < 0.15) {
                this.dot.style.display = 'inline-block';
                this.bell.classList.add('shaking');
            }
        }, 8000 + Math.random() * 6000);
        this.timers.push(timer);
    }

    dispose() {
        this.timers.forEach(t => clearTimeout(t));
        this.timers = [];
        this.bell?.remove();
        this.bell = null;
        this.dot = null;
    }
}
