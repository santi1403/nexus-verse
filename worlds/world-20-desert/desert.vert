// Vértice del desierto: dunas animadas y onda de eco (uMode=1 para el espejismo)
uniform float uTime;
uniform float uPulse;
uniform float uMode;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vHeight;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    float dune = sin(position.x * 0.09 + uTime * 0.12) * cos(position.z * 0.07 - uTime * 0.08) * 0.9;
    dune += sin(position.x * 0.24 + position.z * 0.11 + uTime * 0.3) * 0.22;
    float echo = sin(length(position.xz) * 0.35 - uTime * 2.0 + uPulse * 6.0) * uPulse * 1.8;
    float shimmer = sin(position.x * 0.5 + uTime * 2.2) * 0.6;

    float displacement = mix(dune + echo, shimmer, uMode);
    vec3 p = position + normal * displacement;

    vHeight = p.y;
    vPosition = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
