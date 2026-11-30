uniform float uTime;
uniform float uFlash;
uniform float uNoiseScale;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

// Ruido de valor 3D y fBm para dar volumen a las nubes
float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
            mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
        mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
            mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}

float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.02;
        a *= 0.5;
    }
    return v;
}

void main() {
    vec3 q = vPosition * uNoiseScale + vec3(uTime * 0.12, uTime * 0.05, 0.0);
    float dens = fbm(q);
    float edge = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 1.6);
    vec3 color = mix(uColorA, uColorB, smoothstep(0.28, 0.78, dens));
    color += uColorB * edge * 0.5;
    color += uColorC * uFlash * (0.35 + dens * 0.9);
    float alpha = clamp(0.18 + dens * 0.75 + uFlash * 0.25, 0.0, 0.96);
    gl_FragColor = vec4(color, alpha);
}
