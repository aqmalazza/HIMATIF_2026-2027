import type { Ink } from '../../marquee/ink'
import type { StageTheme } from '../config'
import { TABLE_WIDTH, type Mesh } from '../mesh/build-mesh'
import { createProgram, type Uniform } from '@/components/webgl/program'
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
  | 'uDrift'
  | 'uTime'
  | 'uInk',
  Uniform
>

/** Menggambar kepingan dan rangka garis logo. */
export function createRenderer(gl: WebGL2RenderingContext) {
  // Extension diminta di sini, karena ikut hilang bersama kartu grafisnya.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const shards = createProgram(gl, shardVertex, shardFragment)
  const frame = createProgram(gl, frameVertex, frameFragment)
  const all = [shards, frame]
  const letters = gl.createTexture()
  let count = { shards: 0, frame: 0 }
  let inkVersion = 0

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
      frame.upload([
        { name: 'aPlace', values: mesh.frame, size: 4, type: f32 },
        { name: 'aTint', values: mesh.frameTints, size: 4, type: u8, normalized: true },
      ])
      count = { shards: mesh.triangles.length, frame: mesh.frame.length / 4 }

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

    /** Mengirim huruf teks berjalan, hanya setelah gambarnya dibuat ulang. */
    setInk({ image, version }: Ink) {
      if (version === inkVersion) return
      inkVersion = version
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, letters)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.activeTexture(gl.TEXTURE0)
      shards.useSampler('uLetters', 1)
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
      // Rangka garis yang tertinggal digambar terakhir, di belakang kepingan yang terbang.
      gl.depthMask(false)
      frame.use({ ...scene, uFrame: frameStrength })
      gl.drawArrays(gl.LINES, 0, count.frame)
      gl.depthMask(true)
    },
  }
}

export type Renderer = ReturnType<typeof createRenderer>
