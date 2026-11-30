// Vértice del túnel: ondulación energética sincronizada con el tiempo y la velocidad
uniform float uTime;
uniform float uSpeed;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;

    float pulse = sin(position.x * 0.5 + position.y * 0.5 + uTime * 3.0);
    float ripple = pulse * (0.08 + uSpeed * 0.002);
    vec3 p = position + normal * ripple;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
