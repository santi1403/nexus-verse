attribute float aSize;
attribute vec3 aColor;

uniform float uTime;
uniform float uPixelRatio;
uniform float uAudioPulse;

varying vec3 vColor;
varying float vGlow;

void main() {
    vColor = aColor;

    vec3 animated = position;
    // Respiración colectiva muy sutil: no altera la simulación, solo el brillo visual.
    animated.y += sin(uTime * 1.4 + position.x * 0.35) * 0.03;

    vec4 mvPosition = modelViewMatrix * vec4(animated, 1.0);
    float pulse = 1.0 + 0.18 * sin(uTime * 3.0 + position.z * 0.5) + uAudioPulse * 0.25;

    gl_PointSize = aSize * pulse * uPixelRatio * (190.0 / max(0.001, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 1.0, 42.0);

    vGlow = 0.55 + 0.45 * sin(uTime * 2.2 + position.y * 0.6);
    gl_Position = projectionMatrix * mvPosition;
}
