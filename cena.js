// Vaso com planta em 3D, em WebGL puro (sem bibliotecas).
(() => {
const tela = document.getElementById("cena");
const gl = tela.getContext("webgl", { antialias: true, alpha: true });
if (!gl) { tela.parentElement.hidden = true; return; }

const vs = `attribute vec3 p,n,c;uniform float g,a;varying vec3 vn,vc;
void main(){float s=sin(g),k=cos(g);mat3 r=mat3(k,0,-s,0,1,0,s,0,k);
mat3 t=mat3(1,0,0,0,.95,.31,0,-.31,.95);vec3 q=t*(r*p);vn=t*(r*n);vc=c;
float d=6.-q.z;gl_Position=vec4(q.x*2.7/a,q.y*2.7,-q.z*.2*d,d);}`;
const fs = `precision mediump float;varying vec3 vn,vc;
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;
float l=.45+.65*max(dot(n,normalize(vec3(-.5,.8,.7))),0.);gl_FragColor=vec4(vc*l,1);}`;

const prog = gl.createProgram();
for (const [tipo, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
}
gl.linkProgram(prog); gl.useProgram(prog);

const dados = [];
const sub = (a, b) => a.map((v, i) => v - b[i]);
function tri(a, b, c, cor) {
  const u = sub(b, a), v = sub(c, a);
  const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
  for (const p of [a, b, c]) dados.push(...p, ...n, ...cor);
}
// Sólido de revolução: perfil = lista de [raio, altura]
function torno(perfil, cor, lados = 48) {
  const ponto = ([r, y], i) => {
    const g = i / lados * Math.PI * 2;
    return [r * Math.sin(g), y, r * Math.cos(g)];
  };
  for (let j = 0; j < perfil.length - 1; j++)
    for (let i = 0; i < lados; i++) {
      const tom = cor.map(v => v + Math.sin(i * 91 + j * 47) * .018); // textura do cimento
      const a = ponto(perfil[j], i), b = ponto(perfil[j], i + 1),
            c = ponto(perfil[j + 1], i + 1), d = ponto(perfil[j + 1], i);
      tri(a, b, c, tom); tri(a, c, d, tom);
    }
}
torno([[0,-1.35],[.55,-1.35],[.85,-.25],[.95,-.25],[.95,-.05],[.82,-.05],[.78,-.18]], [.66,.65,.62]);
torno([[.79,-.18],[0,-.12]], [.27,.18,.11]);

for (let i = 0; i < 26; i++) {
  const g = i * 2.4, f = i / 26;
  const alcance = 1.25 - f * .8, altura = .35 + f * 1.3;
  const ponto = (t, lado) => {
    const r = alcance * t, w = Math.sin(t * Math.PI) * .2 * lado;
    return [Math.sin(g) * r + Math.cos(g) * w,
            -.15 + altura * Math.sin(t * 2) - (lado ? 0 : .04),
            Math.cos(g) * r - Math.sin(g) * w];
  };
  const cor = [.2 + f * .2, .42 + f * .22, .2];
  for (let s = 0; s < 8; s++)
    for (const lado of [-1, 1]) {
      const a = ponto(s/8, 0), b = ponto((s+1)/8, 0),
            c = ponto((s+1)/8, lado), d = ponto(s/8, lado);
      tri(a, b, c, cor); tri(a, c, d, cor);
    }
}

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
["p", "n", "c"].forEach((nome, i) => {
  const loc = gl.getAttribLocation(prog, nome);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 36, i * 12);
});
gl.enable(gl.DEPTH_TEST);
const uG = gl.getUniformLocation(prog, "g"), uA = gl.getUniformLocation(prog, "a");

let giro = 0, x = null;
const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
tela.onpointerdown = e => { x = e.clientX; };
addEventListener("pointerup", () => x = null);
addEventListener("pointercancel", () => x = null);
addEventListener("pointermove", e => {
  if (x !== null) { giro += (e.clientX - x) * .01; x = e.clientX; }
});
(function desenhar() {
  const d = Math.min(devicePixelRatio, 2), w = tela.clientWidth * d | 0, h = tela.clientHeight * d | 0;
  if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
  if (x === null && !parado) giro += .004;
  gl.uniform1f(uG, giro); gl.uniform1f(uA, w / h);
  gl.drawArrays(gl.TRIANGLES, 0, dados.length / 9);
  requestAnimationFrame(desenhar);
})();
})();
