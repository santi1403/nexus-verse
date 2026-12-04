uniform float uTime;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    vec3 matrixGreen = vec3(0.0, 1.0, 0.4);
    vec3 cyanGlow = vec3(0.0, 0.85, 1.0);
    
    vec3 color = mix(matrixGreen, cyanGlow, sin(uTime + vUv.y * 10.0) * 0.5 + 0.5);
    float alpha = 0.85;

    gl_FragColor = vec4(color, alpha);
}