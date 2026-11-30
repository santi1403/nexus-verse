uniform float uTime;
uniform float uNoiseScale;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    // Pequeña respiración de la superficie de la nube
    float n = sin(position.x * uNoiseScale + uTime * 0.9)
            * sin(position.y * uNoiseScale * 1.3 - uTime * 0.6)
            * sin(position.z * uNoiseScale + uTime * 0.4);
    vec3 p = position + normal * n * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
