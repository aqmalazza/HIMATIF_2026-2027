import type { StageTheme } from '../config'
import { TABLE_WIDTH, type Mesh } from '../mesh/build-mesh'
import { createProgram, type Uniform } from './program'
import { dustFragment, dustVertex } from './shaders/dust'
import { frameFragment, frameVertex } from './shaders/frame'
import { shardFragment, shardVertex } from './shaders/shard'

/** Keadaan panggung yang digambar pada satu frame. Artinya dijelaskan di shaders/common.ts. */
export type Scene = Record<
  | 'uView'
  | 'uRatio'
  | 'uFocal'
  | 'uHome'
  | 'uTurn'
  | 'uQuiet'
  | 'uPassing'
  | 'uSpread'
  | 'uBlast'
  | 'uCharge'
  | 'uTime',
  Uniform
>

/** Menggambar kepingan, debu, dan rangka garis logo. */
export function createRenderer(gl: WebGL2RenderingContext) {
  // Extension diminta di sini, karena ikut hilang bersama kartu grafisnya.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const shards = createProgram(gl, shardVertex, shardFragment)
  const dust = createProgram(gl, dustVertex, dustFragment)
  const frame = createProgram(gl, frameVertex, frameFragment)
  const all = [shards, dust, frame]
  let count = { shards: 0, dust: 0, frame: 0 }

  return {
    /** Benar setelah program selesai disusun di latar belakang, supaya halaman tidak tersendat. */
    isCompiled: () =>
      !parallel ||
      all.every(({ program }) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)),

    /** Mengirim bentuknya ke kartu grafis. Mengembalikan false jika programnya ditolak. */
    load(mesh: Mesh) {
      if (!all.every(({ program }) => gl.getProgramParameter(program, gl.LINK_STATUS))) return false
      const [f32, u8] = [gl.FLOAT, gl.UNSIGNED_BYTE]
      shards.upload(
        [
          { name: 'aPosition', values: mesh.positions, size: 3, type: f32 },
          { name: 'aNormal', values: mesh.normals, size: 4, type: gl.BYTE, normalized: true },
          { name: 'aColor', values: mesh.colors, size: 4, type: u8, normalized: true },
          { name: 'aOwner', values: mesh.owners, size: 1, type: gl.UNSIGNED_SHORT },
        ],
        mesh.triangles,
      )
      dust.upload([
        { name: 'aPlace', values: mesh.dust.places, size: 4, type: f32 },
        { name: 'aColor', values: mesh.dust.colors, size: 4, type: u8, normalized: true },
        { name: 'aSeed', values: mesh.dust.seeds, size: 4, type: u8, normalized: true },
      ])
      frame.upload([{ name: 'aPlace', values: mesh.frame, size: 4, type: f32 }])
      count = {
        shards: mesh.triangles.length,
        dust: mesh.dust.count,
        frame: mesh.frame.length / 4,
      }

      const rows = mesh.table.length / 4 / TABLE_WIDTH
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA32F,
        TABLE_WIDTH,
        rows,
        0,
        gl.RGBA,
        gl.FLOAT,
        mesh.table,
      )
      for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST)

      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      // Sisi yang membelakangi layar dilewati. Sumbu y ke bawah membalik urutan titiknya.
      gl.enable(gl.CULL_FACE)
      gl.frontFace(gl.CW)
      return true
    },

    setTheme(theme: StageTheme) {
      for (const program of all) program.use(theme)
    },

    draw(scene: Scene, frameStrength: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      shards.use(scene)
      gl.drawElements(gl.TRIANGLES, count.shards, gl.UNSIGNED_INT, 0)
      if (!scene.uSpread) return
      // Rangka dan debu digambar terakhir tanpa saling menutupi.
      gl.depthMask(false)
      frame.use({ ...scene, uFrame: frameStrength })
      gl.drawArrays(gl.LINES, 0, count.frame)
      dust.use(scene)
      gl.drawArrays(gl.POINTS, 0, count.dust)
      gl.depthMask(true)
    },
  }
}

export type Renderer = ReturnType<typeof createRenderer>
