uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    // Onda de energía que recorre la superficie del núcleo.
    float ripple = sin(position.y * 0.38 + uTime * 2.6) * 0.22
                 + sin(position.x * 0.6 - uTime * 1.7) * 0.1;
    vec3 p = position + normal * ripple;
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vViewPosition = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
}
