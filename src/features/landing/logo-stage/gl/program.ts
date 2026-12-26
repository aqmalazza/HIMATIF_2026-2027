export type Uniform = number | readonly number[]

type Attribute = {
  name: string
  values: ArrayBufferView<ArrayBuffer>
  size: number
  type: number
  normalized?: boolean
}

/** Satu program kartu grafis beserta data bentuknya. */
export function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  const places = new Map<string, WebGLUniformLocation | null>()
  const shape = gl.createVertexArray()

  return {
    program,
    /** Menunjuk tempat gambar yang dibaca program. */
    useSampler(name: string, unit: number) {
      gl.useProgram(program)
      gl.uniform1i(gl.getUniformLocation(program, name), unit)
    },
    /** Mengirim data tiap titik ke kartu grafis, sekali saja. */
    upload(attributes: Attribute[], triangles?: Uint32Array<ArrayBuffer>) {
      gl.bindVertexArray(shape)
      for (const { name, values, size, type, normalized = false } of attributes) {
        const location = gl.getAttribLocation(program, name)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(location)
        gl.vertexAttribPointer(location, size, type, normalized, 0, 0)
      }
      if (triangles) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW)
      }
      gl.bindVertexArray(null)
    },
    /** Memakai program ini dan mengisi angkanya. Nama yang tidak dipakai program dilewati. */
    use(uniforms: Record<string, Uniform>) {
      gl.useProgram(program)
      gl.bindVertexArray(shape)
      for (const [name, value] of Object.entries(uniforms)) {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
        const place = places.get(name)!
        if (!place) continue
        if (typeof value === 'number') gl.uniform1f(place, value)
        else if (value.length === 2) gl.uniform2fv(place, value)
        else if (value.length === 4) gl.uniform4fv(place, value)
        else if (value.length === 18) gl.uniformMatrix3fv(place, false, value)
        else gl.uniform3fv(place, value)
      }
    },
  }
}
