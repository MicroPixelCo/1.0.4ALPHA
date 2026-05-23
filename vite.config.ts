// 3D Voxel Game Engine with WebGL

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BlockType {
  id: number;
  name: string;
  solid: boolean;
  transparent: boolean;
  hardness: number;
  colors: {
    top: string;
    side: string;
    bottom: string;
  };
  dropItem: string | null;
}

export interface Chunk {
  x: number;
  z: number;
  blocks: Uint8Array;
  mesh: {
    positions: Float32Array;
    normals: Float32Array;
    colors: Float32Array;
    indices: Uint32Array;
  } | null;
  dirty: boolean;
}

export interface Player {
  position: Vec3;
  velocity: Vec3;
  rotation: { pitch: number; yaw: number };
  onGround: boolean;
  health: number;
  maxHealth: number;
  selectedSlot: number;
  invincible: number;
}

export const CHUNK_SIZE = 16;
export const WORLD_HEIGHT = 64;
export const RENDER_DISTANCE = 4;

// Block type definitions with colors
export const BLOCK_TYPES: Record<number, BlockType> = {
  0: { id: 0, name: 'Air', solid: false, transparent: true, hardness: 0, colors: { top: '#87CEEB', side: '#87CEEB', bottom: '#87CEEB' }, dropItem: null },
  1: { id: 1, name: 'Grass', solid: true, transparent: false, hardness: 0.5, colors: { top: '#228B22', side: '#8B4513', bottom: '#654321' }, dropItem: 'dirt' },
  2: { id: 2, name: 'Dirt', solid: true, transparent: false, hardness: 0.5, colors: { top: '#8B4513', side: '#8B4513', bottom: '#8B4513' }, dropItem: 'dirt' },
  3: { id: 3, name: 'Stone', solid: true, transparent: false, hardness: 1.5, colors: { top: '#808080', side: '#808080', bottom: '#808080' }, dropItem: 'stone' },
  4: { id: 4, name: 'Wood', solid: true, transparent: false, hardness: 1.0, colors: { top: '#8B7355', side: '#654321', bottom: '#8B7355' }, dropItem: 'wood' },
  5: { id: 5, name: 'Leaves', solid: true, transparent: true, hardness: 0.2, colors: { top: '#228B22', side: '#228B22', bottom: '#228B22' }, dropItem: null },
  6: { id: 6, name: 'Sand', solid: true, transparent: false, hardness: 0.5, colors: { top: '#F4A460', side: '#F4A460', bottom: '#F4A460' }, dropItem: 'sand' },
  7: { id: 7, name: 'Coal Ore', solid: true, transparent: false, hardness: 2.0, colors: { top: '#333333', side: '#333333', bottom: '#333333' }, dropItem: 'coal' },
  8: { id: 8, name: 'Iron Ore', solid: true, transparent: false, hardness: 3.0, colors: { top: '#CD853F', side: '#CD853F', bottom: '#CD853F' }, dropItem: 'iron_ore' },
  9: { id: 9, name: 'Gold Ore', solid: true, transparent: false, hardness: 3.5, colors: { top: '#DAA520', side: '#DAA520', bottom: '#DAA520' }, dropItem: 'gold_ore' },
  10: { id: 10, name: 'Diamond Ore', solid: true, transparent: false, hardness: 4.0, colors: { top: '#00CED1', side: '#00CED1', bottom: '#00CED1' }, dropItem: 'diamond' },
  11: { id: 11, name: 'Bedrock', solid: true, transparent: false, hardness: -1, colors: { top: '#1a1a1a', side: '#1a1a1a', bottom: '#1a1a1a' }, dropItem: null },
  12: { id: 12, name: 'Water', solid: false, transparent: true, hardness: -1, colors: { top: '#4169E180', side: '#4169E180', bottom: '#4169E180' }, dropItem: null },
  13: { id: 13, name: 'Planks', solid: true, transparent: false, hardness: 1.0, colors: { top: '#DEB887', side: '#DEB887', bottom: '#DEB887' }, dropItem: 'planks' },
  14: { id: 14, name: 'Gravel', solid: true, transparent: false, hardness: 0.6, colors: { top: '#A9A9A9', side: '#A9A9A9', bottom: '#A9A9A9' }, dropItem: 'gravel' },
  15: { id: 15, name: 'Crafting Table', solid: true, transparent: false, hardness: 1.0, colors: { top: '#CD853F', side: '#8B4513', bottom: '#8B4513' }, dropItem: 'crafting_table' },
  16: { id: 16, name: 'Furnace', solid: true, transparent: false, hardness: 2.0, colors: { top: '#696969', side: '#696969', bottom: '#696969' }, dropItem: 'furnace' },
};

export const ITEM_DATA: Record<string, { name: string; stackable: boolean; maxStack: number; placeBlock?: number; tool?: string; damage?: number }> = {
  'dirt': { name: 'Dirt', stackable: true, maxStack: 64, placeBlock: 2 },
  'stone': { name: 'Stone', stackable: true, maxStack: 64, placeBlock: 3 },
  'wood': { name: 'Wood', stackable: true, maxStack: 64, placeBlock: 4 },
  'planks': { name: 'Planks', stackable: true, maxStack: 64, placeBlock: 13 },
  'sand': { name: 'Sand', stackable: true, maxStack: 64, placeBlock: 6 },
  'gravel': { name: 'Gravel', stackable: true, maxStack: 64, placeBlock: 14 },
  'coal': { name: 'Coal', stackable: true, maxStack: 64 },
  'iron_ore': { name: 'Iron Ore', stackable: true, maxStack: 64 },
  'gold_ore': { name: 'Gold Ore', stackable: true, maxStack: 64 },
  'diamond': { name: 'Diamond', stackable: true, maxStack: 64 },
  'iron_ingot': { name: 'Iron Ingot', stackable: true, maxStack: 64 },
  'gold_ingot': { name: 'Gold Ingot', stackable: true, maxStack: 64 },
  'stick': { name: 'Stick', stackable: true, maxStack: 64 },
  'crafting_table': { name: 'Crafting Table', stackable: true, maxStack: 64, placeBlock: 15 },
  'furnace': { name: 'Furnace', stackable: true, maxStack: 64, placeBlock: 16 },
  'wooden_pickaxe': { name: 'Wooden Pickaxe', stackable: false, maxStack: 1, tool: 'pickaxe', damage: 2 },
  'stone_pickaxe': { name: 'Stone Pickaxe', stackable: false, maxStack: 1, tool: 'pickaxe', damage: 3 },
  'iron_pickaxe': { name: 'Iron Pickaxe', stackable: false, maxStack: 1, tool: 'pickaxe', damage: 4 },
  'diamond_pickaxe': { name: 'Diamond Pickaxe', stackable: false, maxStack: 1, tool: 'pickaxe', damage: 5 },
  'wooden_sword': { name: 'Wooden Sword', stackable: false, maxStack: 1, tool: 'sword', damage: 4 },
  'stone_sword': { name: 'Stone Sword', stackable: false, maxStack: 1, tool: 'sword', damage: 5 },
  'iron_sword': { name: 'Iron Sword', stackable: false, maxStack: 1, tool: 'sword', damage: 6 },
  'diamond_sword': { name: 'Diamond Sword', stackable: false, maxStack: 1, tool: 'sword', damage: 7 },
};

// Shader sources
const VERTEX_SHADER = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aColor;

uniform mat4 uProjection;
uniform mat4 uView;

varying vec3 vColor;
varying vec3 vNormal;
varying float vFogDepth;

void main() {
  vec4 viewPos = uView * vec4(aPosition, 1.0);
  gl_Position = uProjection * viewPos;
  vColor = aColor;
  vNormal = aNormal;
  vFogDepth = length(viewPos.xyz);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

varying vec3 vColor;
varying vec3 vNormal;
varying float vFogDepth;

uniform vec3 uSunDirection;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

void main() {
  float light = max(dot(vNormal, uSunDirection), 0.3);
  vec3 lit = vColor * light;

  float fogFactor = smoothstep(uFogNear, uFogFar, vFogDepth);
  vec3 finalColor = mix(lit, uFogColor, fogFactor);

  gl_FragColor = vec4(finalColor, 1.0);
}
`;

// Math utilities
function createMat4(): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ]);
}

function perspective(fov: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.t(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ]);
}

function lookAt(eye: Vec3, center: Vec3, up: Vec3): Float32Array {
  const zx = eye.x - center.x, zy = eye.y - center.y, zz = eye.z - center.z;
  let len = Math.sqrt(zx * zx + zy * zy + zz * zz);
  const zxx = zx / len, zyy = zy / len, zzz = zz / len;

  const xx = up.y * zzz - up.z * zyy;
  const xy = up.z * zxx - up.x * zzz;
  const xz = up.x * zyy - up.y * zxx;
  len = Math.sqrt(xx * xx + xy * xy + xz * xz);
  const xxx = xx / len, xyy = xy / len, xzz = xz / len;

  const yx = zyy * xzz - zzz * xyy;
  const yy = zzz * xxx - zxx * xzz;
  const yz = zxx * xyy - zyy * xxx;

  return new Float32Array([
    xxx, yx, zxx, 0,
    xyy, yy, zyy, 0,
    xzz, yz, zzz, 0,
    -(xxx * eye.x + xyy * eye.y + xzz * eye.z),
    -(yx * eye.x + yy * eye.y + yz * eye.z),
    -(zxx * eye.x + zyy * eye.y + zzz * eye.z),
    1
  ]);
}

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    return [
      parseInt(result[1], 16) / 255,
      parseInt(result[2], 16) / 255,
      parseInt(result[3], 16) / 255
    ];
  }
  return [0.5, 0.5, 0.5];
}

export class GameEngine {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private chunks: Map<string, Chunk> = new Map();
  private seed: number;
  private player: Player;
  private canvas: HTMLCanvasElement;
  private pressedKeys: Set<string> = new Set();
  private mouseDelta: { x: number; y: number } = { x: 0, y: 0 };
  private isPointerLocked = false;
  private breakingBlock: { x: number; y: number; z: number; progress: number } | null = null;
  private targetBlock: { x: number; y: number; z: number; face: Vec3 } | null = null;
  private dayTime = 0;

  // WebGL locations
  private aPosition: number;
  private aNormal: number;
  private aColor: number;
  private uProjection: WebGLUniformLocation;
  private uView: WebGLUniformLocation;
  private uSunDirection: WebGLUniformLocation;
  private uFogColor: WebGLUniformLocation;
  private uFogNear: WebGLUniformLocation;
  private uFogFar: WebGLUniformLocation;

  constructor(canvas: HTMLCanvasElement, seed: string) {
    this.canvas = canvas;
    this.seed = this.hashString(seed);

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    // Create shader program
    this.program = this.createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    gl.useProgram(this.program);

    // Get locations
    this.aPosition = gl.getAttribLocation(this.program, 'aPosition');
    this.aNormal = gl.getAttribLocation(this.program, 'aNormal');
    this.aColor = gl.getAttribLocation(this.program, 'aColor');
    this.uProjection = gl.getUniformLocation(this.program, 'uProjection')!;
    this.uView = gl.getUniformLocation(this.program, 'uView')!;
    this.uSunDirection = gl.getUniformLocation(this.program, 'uSunDirection')!;
    this.uFogColor = gl.getUniformLocation(this.program, 'uFogColor')!;
    this.uFogNear = gl.getUniformLocation(this.program, 'uFogNear')!;
    this.uFogFar = gl.getUniformLocation(this.program, 'uFogFar')!;

    // Enable features
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    // Initialize player
    this.player = {
      position: { x: CHUNK_SIZE * 2, y: 40, z: CHUNK_SIZE * 2 },
      velocity: { x: 0, y: 0, z: 0 },
      rotation: { pitch: 0, yaw: 0 },
      onGround: false,
      health: 20,
      maxHealth: 20,
      selectedSlot: 0,
      invincible: 0,
    };

    // Generate initial chunks
    this.generateChunksAroundPlayer();

    // Find spawn point
    this.findSpawnPoint();
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private seededRandom(x: number, y: number = 0, z: number = 0): number {
    const n = Math.sin(this.seed + x * 12.9898 + y * 78.233 + z * 45.164) * 43758.5453;
    return n - Math.floor(n);
  }

  private noise2D(x: number, z: number): number {
    const floorX = Math.floor(x);
    const floorZ = Math.floor(z);
    const t = x - floorX;
    const s = z - floorZ;

    const smoothT = t * t * (3 - 2 * t);
    const smoothS = s * s * (3 - 2 * s);

    const v00 = this.seededRandom(floorX, floorZ);
    const v10 = this.seededRandom(floorX + 1, floorZ);
    const v01 = this.seededRandom(floorX, floorZ + 1);
    const v11 = this.seededRandom(floorX + 1, floorZ + 1);

    return v00 + smoothT * (v10 - v00) + smoothS * (v01 + smoothT * (v11 - v01) - v00 - smoothT * (v10 - v00));
  }

  private octaveNoise(x: number, z: number, octaves: number): number {
    let result = 0;
    let amplitude = 1;
    let frequency = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      result += this.noise2D(x * frequency, z * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= 0.5;
      frequency *= 2;
    }

    return result / maxValue;
  }

  private getTerrainHeight(worldX: number, worldZ: number): number {
    const scale = 0.01;
    const baseHeight = 32;
    const heightVariation = 16;
    return Math.floor(baseHeight + this.octaveNoise(worldX * scale, worldZ * scale, 4) * heightVariation);
  }

  private createProgram(gl: WebGLRenderingContext, vsSource: string, fsSource: string): WebGLProgram {
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      throw new Error('Vertex shader: ' + gl.getShaderInfoLog(vs));
    }

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      throw new Error('Fragment shader: ' + gl.getShaderInfoLog(fs));
    }

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error('Program: ' + gl.getProgramInfoLog(program));
    }

    return program;
  }

  private generateChunk(chunkX: number, chunkZ: number): Chunk {
    const blocks = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const worldX = chunkX * CHUNK_SIZE + lx;
        const worldZ = chunkZ * CHUNK_SIZE + lz;
        const surfaceY = this.getTerrainHeight(worldX, worldZ);

        // Biome determination
        const biomeNoise = this.seededRandom(worldX * 7, worldZ * 7);
        const isDesert = biomeNoise > 0.8;

        for (let y = 0; y < WORLD_HEIGHT; y++) {
          const index = lx + y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE;

          if (y === 0) {
            blocks[index] = 11; // Bedrock
          } else if (y < surfaceY - 4) {
            // Underground with ores
            const oreNoise = this.seededRandom(worldX + y * 31, worldZ + y * 17);
            if (oreNoise > 0.99 && y < 16) {
              blocks[index] = 10; // Diamond
            } else if (oreNoise > 0.97 && y < 24) {
              blocks[index] = 9; // Gold
            } else if (oreNoise > 0.94 && y < 40) {
              blocks[index] = 8; // Iron
            } else if (oreNoise > 0.90 && y < 48) {
              blocks[index] = 7; // Coal
            } else {
              blocks[index] = 3; // Stone
            }
          } else if (y < surfaceY) {
            if (isDesert) {
              blocks[index] = 6; // Sand
            } else {
              blocks[index] = 2; // Dirt
            }
          } else if (y === surfaceY) {
            if (isDesert) {
              blocks[index] = 6; // Sand surface
            } else {
              blocks[index] = 1; // Grass
            }
          } else {
            blocks[index] = 0; // Air
          }
        }

        // Generate trees
        if (!isDesert && surfaceY > 28 && surfaceY < 45) {
          const treeNoise = this.seededRandom(worldX * 13, worldZ * 13);
          if (treeNoise > 0.96) {
            const treeHeight = 5 + Math.floor(this.seededRandom(worldX) * 3);

            // Trunk
            for (let ty = surfaceY + 1; ty <= surfaceY + treeHeight && ty < WORLD_HEIGHT; ty++) {
              blocks[lx + ty * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE] = 4;
            }

            // Leaves
            for (let lx2 = -2; lx2 <= 2; lx2++) {
              for (let lz2 = -2; lz2 <= 2; lz2++) {
                for (let ly = surfaceY + treeHeight; ly <= surfaceY + treeHeight + 2; ly++) {
                  if (lx + lx2 >= 0 && lx + lx2 < CHUNK_SIZE && lz + lz2 >= 0 && lz + lz2 < CHUNK_SIZE && ly < WORLD_HEIGHT) {
                    const idx = (lx + lx2) + ly * CHUNK_SIZE * CHUNK_SIZE + (lz + lz2) * CHUNK_SIZE;
                    if (blocks[idx] === 0) {
                      blocks[idx] = 5;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    return {
      x: chunkX,
      z: chunkZ,
      blocks,
      mesh: null,
      dirty: true
    };
  }

  private generateChunksAroundPlayer(): void {
    const playerChunkX = Math.floor(this.player.position.x / CHUNK_SIZE);
    const playerChunkZ = Math.floor(this.player.position.z / CHUNK_SIZE);

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
      for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
        const cx = playerChunkX + dx;
        const cz = playerChunkZ + dz;
        const key = `${cx},${cz}`;

        if (!this.chunks.has(key)) {
          const chunk = this.generateChunk(cx, cz);
          this.chunks.set(key, chunk);
        }
      }
    }
  }

  private findSpawnPoint(): void {
    const x = Math.floor(this.player.position.x);
    const z = Math.floor(this.player.position.z);

    for (let y = WORLD_HEIGHT - 1; y >= 0; y--) {
      if (this.getBlock(x, y, z) !== 0 && this.getBlock(x, y + 1, z) === 0) {
        this.player.position.y = y + 2;
        break;
      }
    }
  }

  getBlock(x: number, y: number, z: number): number {
    if (y < 0 || y >= WORLD_HEIGHT) return 0;
    if (y === 0) return 11; // Bedrock

    const chunkX = Math.floor(x / CHUNK_SIZE);
    const chunkZ = Math.floor(z / CHUNK_SIZE);
    const key = `${chunkX},${chunkZ}`;

    const chunk = this.chunks.get(key);
    if (!chunk) return 0;

    const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const index = lx + y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE;

    return chunk.blocks[index];
  }

  setBlock(x: number, y: number, z: number, block: number): void {
    if (y <= 0 || y >= WORLD_HEIGHT) return;

    const chunkX = Math.floor(x / CHUNK_SIZE);
    const chunkZ = Math.floor(z / CHUNK_SIZE);
    const key = `${chunkX},${chunkZ}`;

    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = this.generateChunk(chunkX, chunkZ);
      this.chunks.set(key, chunk);
    }

    const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const index = lx + y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE;

    chunk.blocks[index] = block;
    chunk.dirty = true;

    // Mark neighboring chunks dirty if on edge
    if (lx === 0) this.markChunkDirty(chunkX - 1, chunkZ);
    if (lx === CHUNK_SIZE - 1) this.markChunkDirty(chunkX + 1, chunkZ);
    if (lz === 0) this.markChunkDirty(chunkX, chunkZ - 1);
    if (lz === CHUNK_SIZE - 1) this.markChunkDirty(chunkX, chunkZ + 1);
  }

  private markChunkDirty(cx: number, cz: number): void {
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (chunk) chunk.dirty = true;
  }

  private buildChunkMesh(chunk: Chunk): void {
    const positions: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const { blocks, x: cx, z: cz } = chunk;

    for (let y = 0; y < WORLD_HEIGHT; y++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          const index = lx + y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE;
          const block = blocks[index];
          if (block === 0) continue;

          const blockType = BLOCK_TYPES[block];
          if (!blockType || !blockType.solid) continue;

          const wx = cx * CHUNK_SIZE + lx;
          const wz = cz * CHUNK_SIZE + lz;

          // Check each face
          const faces: Array<{ dir: Vec3; color: string }> = [
            { dir: { x: 0, y: 1, z: 0 }, color: blockType.colors.top }, // Top
            { dir: { x: 0, y: -1, z: 0 }, color: blockType.colors.bottom }, // Bottom
            { dir: { x: 0, y: 0, z: 1 }, color: blockType.colors.side }, // Front
            { dir: { x: 0, y: 0, z: -1 }, color: blockType.colors.side }, // Back
            { dir: { x: 1, y: 0, z: 0 }, color: blockType.colors.side }, // Right
            { dir: { x: -1, y: 0, z: 0 }, color: blockType.colors.side }, // Left
          ];

          for (let f = 0; f < faces.length; f++) {
            const face = faces[f];
            const nx = wx + face.dir.x;
            const ny = y + face.dir.y;
            const nz = wz + face.dir.z;
            const neighborBlock = this.getBlock(nx, ny, nz);
            const neighborType = BLOCK_TYPES[neighborBlock];

            if (!neighborType || neighborType.transparent || !neighborType.solid) {
              // Add face
              this.addFace(
                positions, normals, colors, indices,
                wx, y, wz,
                face.dir,
                face.color
              );
            }
          }
        }
      }
    }

    chunk.mesh = {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      colors: new Float32Array(colors),
      indices: new Uint32Array(indices)
    };
    chunk.dirty = false;
  }

  private addFace(
    positions: number[],
    normals: number[],
    colors: number[],
    indices: number[],
    x: number, y: number, z: number,
    normal: Vec3,
    color: string
  ): void {
    const baseIndex = positions.length / 3;
    const rgb = hexToRgb(color);

    // Define face vertices based on normal
    let verts: Array<[number, number, number]>;

    if (normal.y === 1) { // Top
      verts = [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]];
    } else if (normal.y === -1) { // Bottom
      verts = [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x, y, z]];
    } else if (normal.z === 1) { // Front
      verts = [[x, y, z + 1], [x, y + 1, z + 1], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]];
    } else if (normal.z === -1) { // Back
      verts = [[x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z], [x, y, z]];
    } else if (normal.x === 1) { // Right
      verts = [[x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x + 1, y, z]];
    } else { // Left
      verts = [[x, y, z], [x, y + 1, z], [x, y + 1, z + 1], [x, y, z + 1]];
    }

    for (const v of verts) {
      positions.push(v[0], v[1], v[2]);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }

    indices.push(
      baseIndex, baseIndex + 1, baseIndex + 2,
      baseIndex, baseIndex + 2, baseIndex + 3
    );
  }

  private isSolid(x: number, y: number, z: number): boolean {
    const block = this.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
    return BLOCK_TYPES[block]?.solid ?? false;
  }

  private castRay(origin: Vec3, direction: Vec3, maxDist: number): { hit: boolean; x: number; y: number; z: number; face: Vec3 } | null {
    const step = 0.05;
    let px = origin.x, py = origin.y, pz = origin.z;
    let prevX = px, prevY = py, prevZ = pz;

    for (let d = 0; d < maxDist; d += step) {
      px = origin.x + direction.x * d;
      py = origin.y + direction.y * d;
      pz = origin.z + direction.z * d;

      const bx = Math.floor(px);
      const by = Math.floor(py);
      const bz = Math.floor(pz);

      const block = this.getBlock(bx, by, bz);
      if (block !== 0 && BLOCK_TYPES[block]?.solid) {
        // Calculate face
        const faceX = Math.floor(prevX) - bx;
        const faceY = Math.floor(prevY) - by;
        const faceZ = Math.floor(prevZ) - bz;

        return { hit: true, x: bx, y: by, z: bz, face: { x: faceX, y: faceY, z: faceZ } };
      }

      prevX = px;
      prevY = py;
      prevZ = pz;
    }

    return null;
  }

  getTargetBlock(): { x: number; y: number; z: number; face: Vec3 } | null {
    const { pitch, yaw } = this.player.rotation;
    const dir: Vec3 = {
      x: -Math.sin(yaw) * Math.cos(pitch),
      y: Math.sin(pitch),
      z: -Math.cos(yaw) * Math.cos(pitch)
    };

    const eye: Vec3 = {
      x: this.player.position.x,
      y: this.player.position.y + 1.6,
      z: this.player.position.z
    };

    const result = this.castRay(eye, dir, 5);
    this.targetBlock = result;
    return result;
  }

  breakBlock(toolType?: string): { success: boolean; drop: string | null; x: number; y: number; z: number } | null {
    const target = this.getTargetBlock();
    if (!target) return null;

    const block = this.getBlock(target.x, target.y, target.z);
    const blockType = BLOCK_TYPES[block];

    if (!blockType || blockType.hardness < 0) return null;

    this.setBlock(target.x, target.y, target.z, 0);

    return {
      success: true,
      drop: blockType.dropItem,
      x: target.x,
      y: target.y,
      z: target.z
    };
  }

  placeBlock(blockType: number): { success: boolean; x: number; y: number; z: number } | null {
    if (!this.targetBlock) return null;

    const px = this.targetBlock.x + this.targetBlock.face.x;
    const py = this.targetBlock.y + this.targetBlock.face.y;
    const pz = this.targetBlock.z + this.targetBlock.face.z;

    // Don't place inside player
    const playerBox = {
      minX: this.player.position.x - 0.3,
      maxX: this.player.position.x + 0.3,
      minY: this.player.position.y,
      maxY: this.player.position.y + 1.8,
      minZ: this.player.position.z - 0.3,
      maxZ: this.player.position.z + 0.3
    };

    const blockBox = {
      minX: px,
      maxX: px + 1,
      minY: py,
      maxY: py + 1,
      minZ: pz,
      maxZ: pz + 1
    };

    const collides = !(
      playerBox.maxX < blockBox.minX || playerBox.minX > blockBox.maxX ||
      playerBox.maxY < blockBox.minY || playerBox.minY > blockBox.maxY ||
      playerBox.maxZ < blockBox.minZ || playerBox.minZ > blockBox.maxZ
    );

    if (collides) return null;

    this.setBlock(px, py, pz, blockType);
    return { success: true, x: px, y: py, z: pz };
  }

  handleKeyDown(key: string): void {
    this.pressedKeys.add(key.toLowerCase());
  }

  handleKeyUp(key: string): void {
    this.pressedKeys.delete(key.toLowerCase());
  }

  handleMouseMove(dx: number, dy: number): void {
    if (this.isPointerLocked) {
      this.player.rotation.yaw += dx * 0.002;
      this.player.rotation.pitch -= dy * 0.002;

      // Clamp pitch
      if (this.player.rotation.pitch > Math.PI / 2 - 0.01) {
        this.player.rotation.pitch = Math.PI / 2 - 0.01;
      }
      if (this.player.rotation.pitch < -Math.PI / 2 + 0.01) {
        this.player.rotation.pitch = -Math.PI / 2 + 0.01;
      }
    }
  }

  setPointerLocked(locked: boolean): void {
    this.isPointerLocked = locked;
  }

  update(dt: number): void {
    const MOVE_SPEED = 5;
    const JUMP_FORCE = 8;
    const GRAVITY = 20;

    // Get movement direction
    let moveX = 0, moveZ = 0;

    if (this.pressedKeys.has('w') || this.pressedKeys.has('arrowup')) moveZ -= 1;
    if (this.pressedKeys.has('s') || this.pressedKeys.has('arrowdown')) moveZ += 1;
    if (this.pressedKeys.has('a') || this.pressedKeys.has('arrowleft')) moveX -= 1;
    if (this.pressedKeys.has('d') || this.pressedKeys.has('arrowright')) moveX += 1;

    // Rotate movement by yaw
    const sin = Math.sin(this.player.rotation.yaw);
    const cos = Math.cos(this.player.rotation.yaw);
    const worldMoveX = moveX * cos - moveZ * sin;
    const worldMoveZ = moveX * sin + moveZ * cos;

    // Apply horizontal velocity
    const speed = MOVE_SPEED * (this.pressedKeys.has('shift') ? 1.5 : 1);
    this.player.velocity.x = worldMoveX * speed;
    this.player.velocity.z = worldMoveZ * speed;

    // Gravity
    this.player.velocity.y -= GRAVITY * dt;

    // Jump
    if ((this.pressedKeys.has(' ') || this.pressedKeys.has('space')) && this.player.onGround) {
      this.player.velocity.y = JUMP_FORCE;
      this.player.onGround = false;
    }

    // Apply velocity with collision
    const newX = this.player.position.x + this.player.velocity.x * dt;
    const newY = this.player.position.y + this.player.velocity.y * dt;
    const newZ = this.player.position.z + this.player.velocity.z * dt;

    // Collision detection
    const playerWidth = 0.3;
    const playerHeight = 1.8;

    // Check X collision
    let canMoveX = true;
    for (let yOff = 0; yOff < playerHeight; yOff += 0.5) {
      if (this.isSolid(newX - playerWidth, this.player.position.y + yOff, this.player.position.z) ||
          this.isSolid(newX + playerWidth, this.player.position.y + yOff, this.player.position.z)) {
        canMoveX = false;
        break;
      }
    }
    if (canMoveX) this.player.position.x = newX;

    // Check Z collision
    let canMoveZ = true;
    for (let yOff = 0; yOff < playerHeight; yOff += 0.5) {
      if (this.isSolid(this.player.position.x, this.player.position.y + yOff, newZ - playerWidth) ||
          this.isSolid(this.player.position.x, this.player.position.y + yOff, newZ + playerWidth)) {
        canMoveZ = false;
        break;
      }
    }
    if (canMoveZ) this.player.position.z = newZ;

    // Check Y collision
    let canMoveY = true;
    if (this.player.velocity.y < 0) {
      // Falling - check below
      for (let xOff = -playerWidth; xOff <= playerWidth; xOff += playerWidth) {
        for (let zOff = -playerWidth; zOff <= playerWidth; zOff += playerWidth) {
          if (this.isSolid(this.player.position.x + xOff, newY, this.player.position.z + zOff)) {
            canMoveY = false;
            this.player.position.y = Math.floor(newY) + 1;
            this.player.velocity.y = 0;
            this.player.onGround = true;
            break;
          }
        }
      }
    } else {
      // Rising - check above
      for (let xOff = -playerWidth; xOff <= playerWidth; xOff += playerWidth) {
        if (this.isSolid(this.player.position.x + xOff, newY + playerHeight, this.player.position.z)) {
          canMoveY = false;
          this.player.velocity.y = 0;
          break;
        }
      }
    }
    if (canMoveY && this.player.velocity.y < 0) {
      this.player.onGround = false;
    }
    if (canMoveY) {
      this.player.position.y = newY;
    }

    // Update chunks
    this.generateChunksAroundPlayer();

    // Update day time
    this.dayTime += dt * 0.01;

    // Invincibility
    if (this.player.invincible > 0) {
      this.player.invincible -= dt;
    }
  }

  render(): void {
    const gl = this.gl;
    const canvas = this.canvas;

    // Resize canvas if needed
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // Sky color based on time
    const dayProgress = (Math.sin(this.dayTime * 0.5) + 1) / 2;
    const skyR = 0.4 * dayProgress + 0.05;
    const skyG = 0.6 * dayProgress + 0.05;
    const skyB = 0.9 * dayProgress + 0.1;
    gl.clearColor(skyR, skyG, skyB, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Set up matrices
    const aspect = canvas.width / canvas.height;
    const projection = perspective(Math.PI / 3, aspect, 0.1, 200);
    gl.uniformMatrix4fv(this.uProjection, false, projection);

    // Camera position (player eyes)
    const eyeX = this.player.position.x;
    const eyeY = this.player.position.y + 1.6;
    const eyeZ = this.player.position.z;

    // Look direction
    const lookX = eyeX - Math.sin(this.player.rotation.yaw) * Math.cos(this.player.rotation.pitch);
    const lookY = eyeY + Math.sin(this.player.rotation.pitch);
    const lookZ = eyeZ - Math.cos(this.player.rotation.yaw) * Math.cos(this.player.rotation.pitch);

    const view = lookAt(
      { x: eyeX, y: eyeY, z: eyeZ },
      { x: lookX, y: lookY, z: lookZ },
      { x: 0, y: 1, z: 0 }
    );
    gl.uniformMatrix4fv(this.uView, false, view);

    // Sun direction
    const sunAngle = this.dayTime;
    gl.uniform3f(this.uSunDirection, Math.sin(sunAngle) * 0.5, Math.cos(sunAngle) * 0.5 + 0.5, 0.3);

    // Fog
    gl.uniform3f(this.uFogColor, skyR, skyG, skyB);
    gl.uniform1f(this.uFogNear, RENDER_DISTANCE * CHUNK_SIZE * 0.5);
    gl.uniform1f(this.uFogFar, RENDER_DISTANCE * CHUNK_SIZE);

    // Render chunks
    for (const chunk of this.chunks.values()) {
      if (chunk.dirty || !chunk.mesh) {
        this.buildChunkMesh(chunk);
      }

      if (chunk.mesh && chunk.mesh.indices.length > 0) {
        this.renderMesh(chunk.mesh);
      }
    }

    // Render target block highlight
    this.renderTargetBlock();
  }

  private renderMesh(mesh: Chunk['mesh']): void {
    if (!mesh) return;
    const gl = this.gl;

    // Position buffer
    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aPosition);
    gl.vertexAttribPointer(this.aPosition, 3, gl.FLOAT, false, 0, 0);

    // Normal buffer
    const normBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aNormal);
    gl.vertexAttribPointer(this.aNormal, 3, gl.FLOAT, false, 0, 0);

    // Color buffer
    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aColor);
    gl.vertexAttribPointer(this.aColor, 3, gl.FLOAT, false, 0, 0);

    // Index buffer
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    // Draw
    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_INT, 0);

    // Cleanup
    gl.deleteBuffer(posBuffer);
    gl.deleteBuffer(normBuffer);
    gl.deleteBuffer(colorBuffer);
    gl.deleteBuffer(indexBuffer);
  }

  private renderTargetBlock(): void {
    if (!this.targetBlock) return;

    const gl = this.gl;

    // Disable depth test for wireframe
    gl.disable(gl.CULL_FACE);

    // Create wireframe cube
    const { x, y, z } = this.targetBlock;
    const positions: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    // Draw edges as lines
    const edges: Array<[number, number, number, number, number, number]> = [
      [x, y, z, x + 1, y, z],
      [x + 1, y, z, x + 1, y, z + 1],
      [x + 1, y, z + 1, x, y, z + 1],
      [x, y, z + 1, x, y, z],
      [x, y + 1, z, x + 1, y + 1, z],
      [x + 1, y + 1, z, x + 1, y + 1, z + 1],
      [x + 1, y + 1, z + 1, x, y + 1, z + 1],
      [x, y + 1, z + 1, x, y + 1, z],
      [x, y, z, x, y + 1, z],
      [x + 1, y, z, x + 1, y + 1, z],
      [x + 1, y, z + 1, x + 1, y + 1, z + 1],
      [x, y, z + 1, x, y + 1, z + 1],
    ];

    for (const edge of edges) {
      positions.push(edge[0], edge[1], edge[2], edge[3], edge[4], edge[5]);
      normals.push(0, 0, 0, 0, 0, 0);
      colors.push(0, 0, 0, 0, 0, 0);
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aPosition);
    gl.vertexAttribPointer(this.aPosition, 3, gl.FLOAT, false, 0, 0);

    const normBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aNormal);
    gl.vertexAttribPointer(this.aNormal, 3, gl.FLOAT, false, 0, 0);

    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aColor);
    gl.vertexAttribPointer(this.aColor, 3, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.LINES, 0, 24);

    gl.deleteBuffer(posBuffer);
    gl.deleteBuffer(normBuffer);
    gl.deleteBuffer(colorBuffer);
    gl.enable(gl.CULL_FACE);
  }

  getPlayer(): Player {
    return this.player;
  }

  getBreakingBlock(): { x: number; y: number; z: number; progress: number } | null {
    return this.breakingBlock;
  }

  setBreakingBlock(value: { x: number; y: number; z: number; progress: number } | null): void {
    this.breakingBlock = value;
  }

  serialize(): Record<string, unknown> {
    const chunkData: Record<string, number[]> = {};
    this.chunks.forEach((chunk, key) => {
      chunkData[key] = Array.from(chunk.blocks);
    });

    return {
      chunks: chunkData,
      player: {
        x: this.player.position.x,
        y: this.player.position.y,
        z: this.player.position.z,
        yaw: this.player.rotation.yaw,
        pitch: this.player.rotation.pitch,
        health: this.player.health,
      },
      dayTime: this.dayTime,
    };
  }

  static deserialize(data: Record<string, unknown>, canvas: HTMLCanvasElement): GameEngine {
    const engine = new GameEngine('temp', canvas);

    if (data.chunks) {
      const chunks = data.chunks as Record<string, number[]>;
      Object.entries(chunks).forEach(([key, blocks]) => {
        const [x, z] = key.split(',').map(Number);
        engine.chunks.set(key, {
          x,
          z,
          blocks: new Uint8Array(blocks),
          mesh: null,
          dirty: true
        });
      });
    }

    if (data.player) {
      const p = data.player as { x: number; y: number; z: number; yaw: number; pitch: number; health: number };
      engine.player.position = { x: p.x, y: p.y, z: p.z };
      engine.player.rotation = { yaw: p.yaw, pitch: p.pitch };
      engine.player.health = p.health;
    }

    if (data.dayTime !== undefined) {
      engine.dayTime = data.dayTime as number;
    }

    return engine;
  }
}
