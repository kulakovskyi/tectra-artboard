export const DUST_VERTEX = `
  attribute float aSeed;
  uniform float uTime;
  uniform float uScatter;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float wind = uTime * (0.18 + aSeed * 0.25) + aSeed * 40.0;
    p.x += sin(wind) * (0.6 + uScatter * 2.4) + uScatter * aSeed * 9.0;
    p.y += cos(wind * 1.3) * (0.5 + uScatter * 1.6);
    p.z += sin(wind * 0.7) * 0.8;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (0.9 + aSeed * 2.1) * uPixelRatio * (60.0 / -mv.z);
    vAlpha = (0.25 + 0.75 * aSeed) * mix(0.35, 1.0, uScatter);
  }
`;

export const DUST_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(uColor, vAlpha * uOpacity);
  }
`;
