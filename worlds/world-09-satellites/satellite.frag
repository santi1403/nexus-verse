uniform vec3 uColor;
uniform float uTime;
uniform float uIntensity;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec3 vWorldPosition;

void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Fresnel atmosférico: el borde del globo brilla más que el centro
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.4);
    float pulse = 0.82 + 0.18 * sin(uTime * 1.4);

    // Barrido de escaneo vertical lento
    float scan = smoothstep(0.97, 1.0, fract(vWorldPosition.y * 0.09 - uTime * 0.08));
    float alpha = clamp(fresnel * 0.9 + scan * 0.16, 0.0, 1.0);
    vec3 color = uColor * (fresnel * 2.1 + scan * 0.45) * uIntensity * pulse;

    gl_FragColor = vec4(color, alpha);
}
