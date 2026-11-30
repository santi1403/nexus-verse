uniform float uTime;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    float pulse = sin(position.y * 0.4 + uTime * 2.0) * 0.12;
    vec3 p = position + normal * pulse;
    vPosition = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
