import { FULLSCREEN_VERTEX } from "./glsl";
import { COMPOSITE, DOWN, UP } from "./post";

export type Uniforms = Record<string, number | readonly number[]>;

type Program = { program: WebGLProgram; uniforms: Map<string, { location: WebGLUniformLocation; type: number }> };
type Target = { framebuffer: WebGLFramebuffer; texture: WebGLTexture; width: number; height: number };

/** Nuage de points ajouté par-dessus la scène, en lumière additive, avant le halo. */
export type PointsLayer = {
  vertex: string;
  fragment: string;
  count: number;
  /** Données par point, entrelacées ; `layout` donne le nombre de composantes de chaque attribut (location 0, 1, …). */
  data: Float32Array;
  layout: readonly number[];
  /** À augmenter après avoir modifié `data` : le nuage est renvoyé à la carte graphique à l'image suivante. */
  revision?: number;
};

export type EngineOptions = {
  fragment: string;
  points?: PointsLayer;
  /** Intensité du halo lumineux (0 pour le couper). */
  bloom?: number;
  exposure?: number;
};

const BLOOM_LEVELS = 6;
const MAX_CANVAS_PIXELS = 4.2e6;

let support: boolean | null = null;

/** Vrai si une vraie carte graphique est disponible : le calcul rayon par rayon est trop lourd pour un rendu logiciel. */
export function canRayTrace(): boolean {
  if (support !== null) return support;
  if (typeof document === "undefined") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return (support = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    support = !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    support = false;
  }
  return support;
}

/** Moteur de rendu plein écran en WebGL 2, sans dépendance : scène HDR, halo, courbe filmique. */
export class RayEngine {
  private gl: WebGL2RenderingContext;
  private vao: WebGLVertexArrayObject;
  private scene: Program | null = null;
  private down: Program | null = null;
  private up: Program | null = null;
  private composite: Program | null = null;
  private dots: Program | null = null;
  private dotsVao: WebGLVertexArrayObject | null = null;
  private dotsBuffer: WebGLBuffer | null = null;
  private dotsCount = 0;
  private points: PointsLayer | null = null;
  private revision = 0;
  private pending: { programs: WebGLProgram[]; shaders: WebGLShader[] };
  private parallel: { COMPLETION_STATUS_KHR: number } | null;
  private float: boolean;
  private target: Target | null = null;
  private chain: Target[] = [];
  private chainUp: Target[] = [];
  private bloom: number;
  private exposure: number;

  constructor(private canvas: HTMLCanvasElement, { fragment, points, bloom = 0.5, exposure = 1 }: EngineOptions) {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL 2 indisponible");
    this.gl = gl;
    this.bloom = bloom;
    this.exposure = exposure;
    this.float = Boolean(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"));
    this.parallel = gl.getExtension("KHR_parallel_shader_compile");
    this.vao = gl.createVertexArray()!;

    // Compilation en arrière-plan : le fil principal reste libre pendant que le pilote travaille.
    const shaders: WebGLShader[] = [];
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      shaders.push(shader);
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, FULLSCREEN_VERTEX);
    const programs = [fragment, DOWN, UP, COMPOSITE].map((source) => {
      const program = gl.createProgram()!;
      gl.attachShader(program, vertex);
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, source));
      gl.linkProgram(program);
      return program;
    });
    if (points) {
      const program = gl.createProgram()!;
      gl.attachShader(program, compile(gl.VERTEX_SHADER, points.vertex));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, points.fragment));
      gl.linkProgram(program);
      programs.push(program);
      this.dotsCount = points.count;
      this.points = points;
      this.revision = points.revision ?? 0;
      this.dotsVao = gl.createVertexArray();
      this.dotsBuffer = gl.createBuffer();
      gl.bindVertexArray(this.dotsVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dotsBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, points.data, gl.STATIC_DRAW);
      const stride = points.layout.reduce((sum, n) => sum + n, 0) * 4;
      let offset = 0;
      points.layout.forEach((n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, offset);
        offset += n * 4;
      });
      gl.bindVertexArray(null);
    }
    this.pending = { programs, shaders };
  }

  /** À appeler à chaque image tant que la réponse est fausse. Lève une erreur si un shader ne compile pas. */
  ready(): boolean {
    if (this.scene) return true;
    const { gl, parallel } = this;
    const { programs, shaders } = this.pending;
    if (parallel && !programs.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) return false;
    for (const program of programs) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        const log = shaders.map((s) => gl.getShaderInfoLog(s)).filter(Boolean).join("\n");
        throw new Error(`Shader : ${gl.getProgramInfoLog(program)}\n${log}`);
      }
    }
    const inspect = (program: WebGLProgram): Program => {
      const uniforms: Program["uniforms"] = new Map();
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        const location = info && gl.getUniformLocation(program, info.name);
        if (info && location) uniforms.set(info.name, { location, type: info.type });
      }
      return { program, uniforms };
    };
    const [scene, down, up, composite, dots] = programs.map(inspect);
    Object.assign(this, { scene, down, up, composite, dots: dots ?? null });
    shaders.forEach((s) => gl.deleteShader(s));
    return true;
  }

  private createTarget(width: number, height: number): Target {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (this.float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { framebuffer, texture, width, height };
  }

  private freeTargets() {
    const { gl } = this;
    for (const t of [this.target, ...this.chain, ...this.chainUp]) {
      if (!t) continue;
      gl.deleteFramebuffer(t.framebuffer);
      gl.deleteTexture(t.texture);
    }
    this.target = null;
    this.chain = [];
    this.chainUp = [];
  }

  /** width et height en pixels CSS ; scale = pixels calculés par pixel CSS. */
  resize(width: number, height: number, scale: number, devicePixelRatio = 1) {
    const area = Math.max(width * height, 1);
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(MAX_CANVAS_PIXELS / area));
    const cw = Math.max(1, Math.round(width * dpr));
    const ch = Math.max(1, Math.round(height * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    const tw = Math.max(1, Math.round(width * Math.min(scale, dpr)));
    const th = Math.max(1, Math.round(height * Math.min(scale, dpr)));
    if (this.target?.width === tw && this.target.height === th) return;
    this.freeTargets();
    this.target = this.createTarget(tw, th);
    if (!this.float || this.bloom <= 0) return;
    let w = tw;
    let h = th;
    for (let i = 0; i < BLOOM_LEVELS && Math.min(w, h) > 12; i++) {
      w = Math.max(1, w >> 1);
      h = Math.max(1, h >> 1);
      this.chain.push(this.createTarget(w, h));
      this.chainUp.push(this.createTarget(w, h));
    }
  }

  private use(program: Program, uniforms: Uniforms) {
    const { gl } = this;
    gl.useProgram(program.program);
    for (const name in uniforms) {
      const info = program.uniforms.get(name);
      if (!info) continue;
      const value = uniforms[name];
      if (typeof value === "number") {
        if (info.type === gl.INT || info.type === gl.SAMPLER_2D) gl.uniform1i(info.location, value);
        else gl.uniform1f(info.location, value);
      } else if (value.length === 2) gl.uniform2f(info.location, value[0], value[1]);
      else if (value.length === 3) gl.uniform3f(info.location, value[0], value[1], value[2]);
      else if (value.length === 4) gl.uniform4f(info.location, value[0], value[1], value[2], value[3]);
    }
  }

  private draw(target: Target | null, textures: WebGLTexture[] = []) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, target?.width ?? this.canvas.width, target?.height ?? this.canvas.height);
    textures.forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawScene(uniforms: Uniforms, jitter: readonly number[], weight: number) {
    const target = this.target!;
    const all = {
      ...uniforms,
      uAspect: target.width / target.height,
      uPixels: target.height,
      uJitter: jitter,
      uWeight: weight,
      uEncode: this.float ? 0 : 1,
    };
    this.use(this.scene!, all);
    this.draw(target);
    if (!this.dots || !this.dotsVao) return;
    const { gl } = this;
    const blending = gl.isEnabled(gl.BLEND);
    if (this.points && (this.points.revision ?? 0) !== this.revision) {
      this.revision = this.points.revision ?? 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dotsBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.points.data);
    }
    this.use(this.dots, all);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.dotsVao);
    gl.drawArrays(gl.POINTS, 0, this.dotsCount);
    if (!blending) gl.disable(gl.BLEND);
  }

  private present(sharpen: number, seed: number) {
    const { gl } = this;
    const target = this.target!;
    const decode = this.float ? 0 : 1;
    let source = target;
    this.chain.forEach((t, i) => {
      this.use(this.down!, { uTex: 0, uTexel: [1 / source.width, 1 / source.height], uFirst: i === 0 ? 1 : 0, uDecode: decode });
      this.draw(t, [source.texture]);
      source = t;
    });
    let halo = this.chain[this.chain.length - 1];
    for (let i = this.chain.length - 2; i >= 0; i--) {
      this.use(this.up!, { uTex: 0, uBase: 1, uTexel: [1 / halo.width, 1 / halo.height], uSpread: 0.85 });
      this.draw(this.chainUp[i], [halo.texture, this.chain[i].texture]);
      halo = this.chainUp[i];
    }
    this.use(this.composite!, {
      uTex: 0,
      uBloom: 1,
      uTexel: [1 / target.width, 1 / target.height],
      uBloomAmount: halo ? this.bloom : 0,
      uExposure: this.exposure,
      uDecode: decode,
      uSharpen: sharpen,
      uSeed: seed,
    });
    this.draw(null, [target.texture, (halo ?? target).texture]);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  render(uniforms: Uniforms) {
    if (!this.ready() || !this.target || this.gl.isContextLost()) return false;
    this.drawScene(uniforms, [0, 0], 1);
    this.present(0.14, 0);
    return true;
  }

  /** Image fixe de haute qualité : plusieurs échantillons par pixel, par bandes pour ne pas bloquer la carte graphique. */
  async still(uniforms: Uniforms, width: number, height: number, samples = 4, onProgress?: (ratio: number) => void) {
    while (!this.ready()) await new Promise((r) => setTimeout(r, 30));
    const { gl } = this;
    this.canvas.width = width;
    this.canvas.height = height;
    this.freeTargets();
    this.resize(width, height, 1, 1);
    const target = this.target!;
    const count = this.float ? samples : 1;
    const bands = Math.ceil(height / 160);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (let s = 0; s < count; s++) {
      // Grille tournée : bon compromis entre bords lisses et nombre d'échantillons.
      const jx = ((s + 0.5) / count - 0.5) * 2;
      const jy = ((((s * 7) % count) + 0.5) / count - 0.5) * 2;
      for (let b = 0; b < bands; b++) {
        gl.enable(gl.SCISSOR_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.scissor(0, b * 160, width, 160);
        this.drawScene(uniforms, [jx / width, jy / height], 1 / count);
        gl.disable(gl.SCISSOR_TEST);
        gl.disable(gl.BLEND);
        gl.flush();
        onProgress?.((s * bands + b + 1) / (count * bands));
        await new Promise((r) => setTimeout(r, 8));
      }
    }
    this.present(0, 1.3);
  }

  dispose() {
    const { gl, canvas } = this;
    this.freeTargets();
    this.pending.programs.forEach((p) => gl.deleteProgram(p));
    gl.deleteVertexArray(this.vao);
    if (this.dotsVao) gl.deleteVertexArray(this.dotsVao);
    if (this.dotsBuffer) gl.deleteBuffer(this.dotsBuffer);
    // Une toile encore affichée garde son contexte (React peut la réutiliser) ; sinon on le rend au navigateur.
    setTimeout(() => {
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    }, 0);
  }
}
