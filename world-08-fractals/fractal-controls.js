export class FractalControls {
    constructor() {
        this.zoomLevel = 1.0;
        this.iterationDepth = 64;
    }

    init() {
        this.onWheel = (e) => {
            this.zoomLevel += e.deltaY * -0.001;
            this.zoomLevel = Math.max(0.1, Math.min(10.0, this.zoomLevel));
        };

        window.addEventListener('wheel', this.onWheel);
    }

    getZoom() {
        return this.zoomLevel;
    }

    dispose() {
        window.removeEventListener('wheel', this.onWheel);
    }
}