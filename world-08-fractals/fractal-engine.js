/**
 * Motor generativo de nubes de puntos fractales.
 * No usa texturas ni dependencias externas: todo se calcula en CPU al vuelo.
 */
export class FractalEngine {
    constructor(config, particleConfig, palette) {
        this.config = config;
        this.particleConfig = particleConfig;
        this.palette = (palette || ['#00f3ff', '#ff0055', '#f3e600', '#00ff66']).map(hex => new THREE.Color(hex));
        this.tempColor = new THREE.Color();
    }

    generate(type) {
        const count = this.config.pointCount;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);

        switch (type) {
            case 'lorenz':
                this.generateLorenz(count, positions, colors, sizes);
                break;
            case 'galaxy':
                this.generateGalaxy(count, positions, colors, sizes);
                break;
            case 'sierpinski':
            default:
                this.generateSierpinski(count, positions, colors, sizes);
                break;
        }

        return { positions, colors, sizes, count, type };
    }

    randomSize() {
        const min = this.particleConfig.minSize;
        const max = this.particleConfig.maxSize;
        return min + Math.random() * (max - min);
    }

    writeColor(colors, index, color, shade) {
        const i3 = index * 3;
        colors[i3] = color.r * shade;
        colors[i3 + 1] = color.g * shade;
        colors[i3 + 2] = color.b * shade;
    }

    generateSierpinski(count, positions, colors, sizes) {
        const scale = this.config.scale * 0.5;
        const vertices = [
            new THREE.Vector3(1, 1, 1).multiplyScalar(scale),
            new THREE.Vector3(-1, -1, 1).multiplyScalar(scale),
            new THREE.Vector3(-1, 1, -1).multiplyScalar(scale),
            new THREE.Vector3(1, -1, -1).multiplyScalar(scale)
        ];

        const point = new THREE.Vector3(0, 0, 0);
        const warmup = this.config.warmup || 30;
        const palette = this.palette;
        const vertexColors = [
            palette[0 % palette.length],
            palette[1 % palette.length],
            palette[2 % palette.length],
            palette[3 % palette.length]
        ];

        for (let i = 0; i < count + warmup; i++) {
            const vertexIndex = Math.floor(Math.random() * 4);
            const vertex = vertices[vertexIndex];

            point.x = (point.x + vertex.x) * 0.5;
            point.y = (point.y + vertex.y) * 0.5;
            point.z = (point.z + vertex.z) * 0.5;

            if (i < warmup) continue;
            const index = i - warmup;
            const i3 = index * 3;

            const jitter = 0.35;
            positions[i3] = point.x + (Math.random() - 0.5) * jitter;
            positions[i3 + 1] = point.y + (Math.random() - 0.5) * jitter;
            positions[i3 + 2] = point.z + (Math.random() - 0.5) * jitter;

            const shade = 0.55 + Math.random() * 0.6;
            this.writeColor(colors, index, vertexColors[vertexIndex], shade);
            sizes[index] = this.randomSize();
        }
    }

    generateLorenz(count, positions, colors, sizes) {
        const dt = 0.004;
        const scale = this.config.scale * 0.022;
        const palette = this.palette;
        let x = 0.1;
        let y = 0;
        let z = 0;
        const warmup = 1500;

        for (let i = 0; i < count + warmup; i++) {
            const dx = 10 * (y - x);
            const dy = x * (28 - z) - y;
            const dz = x * y - (8 / 3) * z;

            x += dx * dt;
            y += dy * dt;
            z += dz * dt;

            if (i < warmup) continue;
            const index = i - warmup;
            const i3 = index * 3;

            positions[i3] = x * scale;
            positions[i3 + 1] = (z - 25) * scale;
            positions[i3 + 2] = y * scale;

            this.tempColor.copy(palette[0]).lerp(palette[1], THREE.MathUtils.clamp(z / 48, 0, 1));
            this.writeColor(colors, index, this.tempColor, 0.5 + Math.random() * 0.65);
            sizes[index] = this.randomSize() * 0.85;
        }
    }

    generateGalaxy(count, positions, colors, sizes) {
        const arms = 4;
        const twist = 4.4;
        const radiusMax = this.config.scale * 0.92;
        const palette = this.palette;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const arm = i % arms;
            const radial = Math.pow(Math.random(), 0.62);
            const radius = radial * radiusMax;

            const angle = (arm / arms) * Math.PI * 2
                + radial * twist
                + (Math.random() - 0.5) * 0.6;

            const spread = 1.2 + radial * 4.0;
            const noiseX = (Math.random() - 0.5) * spread;
            const noiseZ = (Math.random() - 0.5) * spread;
            const thickness = (1 - radial) * 8 + 1.4;

            positions[i3] = Math.cos(angle) * radius + noiseX;
            positions[i3 + 1] = (Math.random() - 0.5) * thickness;
            positions[i3 + 2] = Math.sin(angle) * radius + noiseZ;

            const colorIndex = Math.floor(radial * (palette.length - 1));
            this.tempColor.copy(palette[Math.min(palette.length - 1, colorIndex)]);
            this.writeColor(colors, i, this.tempColor, 0.55 + Math.random() * 0.7);
            sizes[i] = this.randomSize() * (0.7 + (1 - radial) * 0.6);
        }
    }
}
