/* Closed parametric paths used by the GPU renderer and the 2D fallback. */
(function (scope) {
  'use strict';
  const TAU = 2 * Math.PI;
  const { sin, cos } = Math;

  function center(kind, t) {
    if (kind === 1) { // The (2,3) torus knot
      return [
        68 * (sin(t) + 2 * sin(2*t)),
        64 * (cos(t) - 2 * cos(2*t)) + 23,
        -80 * sin(3*t)
      ];
    }
    if (kind === 2) { // Four turns around the tube of a torus
      const r = 169 + 55*cos(4*t);
      return [r*cos(t), .68*r*sin(t) + 53*sin(4*t), .72*r*sin(t) - 50*sin(4*t)];
    }
    return [220*sin(t), -88*sin(2*t)-28*sin(t), -103*cos(t)+18*sin(2*t)];
  }

  function radius(kind, t) {
    if (kind === 1) return 38 + 6*sin(3*t + 1);
    if (kind === 2) return 41 + 8*cos(4*t + .5);
    return 56 + 13*sin(3*t + .62) - 5*cos(t);
  }

  function frame(kind, t) {
    const point = center(kind,t);
    const l = center(kind,t-.001), r = center(kind,t+.001);
    const x = r[0]-l[0], y = r[1]-l[1], z = r[2]-l[2];
    const len = Math.hypot(x,y,z), xy = Math.hypot(x,y);
    const axis = [-y/xy, x/xy, 0];
    const other = [-x*z/(xy*len), -y*z/(xy*len), xy/len];
    return { point, axis, other, radius: radius(kind,t) };
  }

  // The fallback uses depth-sorted elliptical cross-sections, with the same
  // projection and camera angles as the three-dimensional drawing.
  function rings(kind, yaw, pitch, roll, clock, count = 166) {
    const rows = [];
    const ca = cos(yaw), sa = sin(yaw), cb = cos(pitch), sb = sin(pitch);
    const cr = cos(roll), sr = sin(roll);
    for(let i=0; i<count; i++){
      const t = (i/count + clock*.012) * TAU;
      const f = frame(kind,t);
      const p = f.point, r = f.radius*(1+.047*sin(t*4+clock));
      const pts = [];
      for(let j=0;j<36;j++) {
        const a = j*TAU/36;
        const v = p.map((n,k)=>n+r*(f.axis[k]*cos(a)+f.other[k]*sin(a)));
        const x = ca*v[0]+sa*v[2], z1 = ca*v[2]-sa*v[0];
        const y = cb*v[1]-sb*z1, z = sb*v[1]+cb*z1;
        const q = 970/(970-z);
        pts.push([(x*cr-y*sr)*q,(x*sr+y*cr)*q,z]);
      }
      const z = sb*p[1]+cb*(ca*p[2]-sa*p[0]);
      rows.push({points:pts, z, t});
    }
    return rows.sort((a,b)=>a.z-b.z);
  }
  const geometry = {frame, rings, TAU};
  if(typeof module !== 'undefined') module.exports = geometry;
  else scope.SignalGeometry = geometry;
})(globalThis);
