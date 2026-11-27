varying vec3 vColor;
varying float vTwinkle;

void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float dist = length(centered);

    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.0, dist);
    float halo = smoothstep(0.5, 0.16, dist);

    vec3 color = vColor * (0.55 + vTwinkle * 0.85);
    color += vec3(1.0) * pow(core, 5.0) * 0.55;

    float alpha = (core * 0.65 + halo * 0.2) * (0.6 + vTwinkle * 0.4);
    gl_FragColor = vec4(color, alpha);
}
