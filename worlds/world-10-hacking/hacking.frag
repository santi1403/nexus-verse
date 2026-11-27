uniform vec3 uColor;
uniform float uTime;
uniform float uAlert;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec3 vLocalPosition;

void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.0);
    float scan = smoothstep(0.9, 1.0, fract(vLocalPosition.y * 2.2 - uTime * 0.9));
    float flicker = 0.9 + 0.1 * sin(uTime * 18.0 + vLocalPosition.x * 9.0);

    vec3 base = uColor * (0.34 + fresnel * 2.0 + scan * 0.85) * flicker;
    vec3 alarm = vec3(1.0, 0.05, 0.22) * (0.8 + 0.2 * sin(uTime * 16.0));
    vec3 color = mix(base, alarm, uAlert * 0.82);

    gl_FragColor = vec4(color, 1.0);
}
