uniform float uTime;
uniform float uDirection;
uniform vec2 uResolution;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 center = vUv - 0.5;
    center.x *= aspect;
    float r = length(center);
    float angle = atan(center.y, center.x);

    // Espiral temporal y líneas de barrido que avanzan o retroceden
    float spiral = sin(angle * 6.0 + r * 22.0 - uTime * 2.5 * uDirection) * 0.5 + 0.5;
    float scan = sin((vUv.y + uTime * 0.08 * uDirection) * 90.0 + sin(vUv.x * 8.0)) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, spiral);
    color = mix(color, uColorC, scan * 0.28);
    float glow = (1.0 - smoothstep(0.0, 0.55, r)) * 0.8;
    color += uColorA * glow;
    float alpha = clamp(0.28 + spiral * 0.35 + glow * 0.25, 0.0, 0.95);
    gl_FragColor = vec4(color, alpha);
}
