// Fragmento del túnel: bandas de energía, rejilla luminosa y fresnel de impacto
uniform float uTime;
uniform float uSpeed;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    float bands = sin(vUv.x * 36.0 - uTime * (2.0 + uSpeed * 0.05)) * 0.5 + 0.5;
    float sweep = sin(vPosition.y * 0.6 + uTime * 4.0) * 0.5 + 0.5;
    float grid = smoothstep(0.82, 1.0, sin(vUv.x * 72.0) * sin(vUv.y * 12.0));

    vec3 color = mix(uColorA, uColorB, bands * 0.65 + sweep * 0.35);
    color += vec3(1.0) * grid * 0.35;

    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    color += uColorA * fresnel * 0.9;

    gl_FragColor = vec4(color, 1.0);
}
