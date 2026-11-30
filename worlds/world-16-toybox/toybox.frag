uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    // Rayas pastel que giran lentamente alrededor del cono
    float stripes = step(0.5, fract(vUv.x * 12.0 + vUv.y * 0.5));
    vec3 color = mix(uColorA, uColorB, stripes);
    float shimmer = 0.5 + 0.5 * sin(vUv.y * 18.0 - uTime * 3.0);
    color = mix(color, uColorC, shimmer * 0.25);
    float rim = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 2.0);
    color += uColorC * rim * 0.3;
    gl_FragColor = vec4(color, 1.0);
}
