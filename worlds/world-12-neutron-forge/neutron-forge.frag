uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
    // Plasma pulsante con vetas y rejilla de contención.
    float pulse = sin(uTime * 2.4 + vPosition.y * 0.45) * 0.5 + 0.5;
    float veins = sin(vUv.x * 34.0 + vUv.y * 22.0 - uTime * 4.0) * 0.5 + 0.5;
    float grid = sin(vPosition.x * 1.6 + uTime) * sin(vPosition.z * 1.6 - uTime * 0.7);
    vec3 color = mix(uColorA, uColorB, pulse * 0.62 + veins * 0.38);
    color = mix(color, uColorC, max(grid, 0.0) * 0.42);

    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.2);
    color += uColorB * fresnel * 1.15;

    gl_FragColor = vec4(color, 1.0);
}
