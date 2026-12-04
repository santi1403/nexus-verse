uniform float uTime;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    vec3 color = vec3(0.0, 0.85, 1.0) + vec3(0.5, 0.0, 0.5) * sin(uTime * 2.0);
    float alpha = 0.8;

    gl_FragColor = vec4(color, alpha);
}