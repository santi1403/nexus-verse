attribute float aSize;
attribute vec3 aColor;

uniform float uTime;
uniform float uBass;
uniform float uTreble;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vTwinkle;

void main() {
    vColor = aColor;

    vec3 transformed = position;
    float breathe = 1.0 + 0.018 * sin(uTime * 0.7 + transformed.y * 0.12) + uBass * 0.05;
    transformed *= breathe;

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);

    vTwinkle = 0.45 + 0.55 * abs(sin(uTime * 1.8 + position.x * 0.9 + position.z * 0.6));

    float size = aSize * (1.0 + uTreble * 0.35) * uPixelRatio * (250.0 / max(0.001, -mvPosition.z));
    gl_PointSize = clamp(size, 1.0, 30.0);

    gl_Position = projectionMatrix * mvPosition;
}
