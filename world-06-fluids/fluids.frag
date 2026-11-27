varying vec3 vColor;
varying float vGlow;

void main() {
    // Sprite circular suave para cada gota de fluido
    vec2 centered = gl_PointCoord - 0.5;
    float dist = length(centered);

    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.0, dist);
    float rim = smoothstep(0.5, 0.34, dist) - smoothstep(0.34, 0.18, dist);

    vec3 color = vColor * (0.75 + vGlow * 0.45);
    color += vec3(1.0) * pow(core, 3.0) * 0.45;
    color += vColor * rim * 0.8;

    float alpha = core * 0.82;
    gl_FragColor = vec4(color, alpha);
}
