uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    // Ondulación suave del dosel de caramelo
    float wave = sin(position.y * 0.6 + uTime * 2.0) * 0.06;
    vec3 p = position + normal * wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
