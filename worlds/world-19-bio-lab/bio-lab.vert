// Vértice biológico: respiración de la membrana y ondas en la doble hélice
uniform float uTime;
uniform float uPhase;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;

    float breathe = sin(position.y * 0.75 + uTime * 2.0 + uPhase) * 0.09;
    float micro = sin(position.x * 2.0 + uTime * 3.4 + uPhase) * 0.025;
    vec3 p = position + normal * (breathe + micro);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
