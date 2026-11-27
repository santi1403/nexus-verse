uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    float ripple = sin(position.y * 0.32 + uTime * 1.6) * 0.16;
    vec3 p = position + normal * ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
