uniform float uTime;
uniform float uAlert;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec3 vLocalPosition;

void main() {
    vLocalPosition = position;

    // Pulso de tensión: los nodos "vibran" cuando están comprometidos
    float vibration = 0.035 * sin(uTime * 2.0 + position.y * 3.0)
        + uAlert * 0.14 * sin(uTime * 14.0 + position.x * 5.0);

    vec3 transformed = position * (1.0 + vibration);

    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
}
