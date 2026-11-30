uniform float uTime;
uniform float uDirection;
uniform float uDistortion;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    // Ondas concéntricas y arrugas espaciales; uDirection invierte el flujo
    float wave = sin(length(position.xy) * 0.12 - uTime * 2.0 * uDirection) * uDistortion;
    float ripple = sin(position.x * 0.1 + uTime * 1.3 * uDirection)
                 * cos(position.y * 0.1 - uTime * 0.7) * uDistortion;
    vec3 p = position + normal * (wave + ripple) * 0.9;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
