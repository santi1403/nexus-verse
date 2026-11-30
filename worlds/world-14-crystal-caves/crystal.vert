uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    // Micro-vibración de la red cristalina.
    float tremor = sin(position.y * 5.0 + uTime * 2.2) * 0.02;
    vec3 p = position + normal * tremor;
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vViewPosition = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
}
