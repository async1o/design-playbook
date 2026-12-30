// Полосы интерференции
export default function mount(root){
  const c=document.createElement('canvas');c.width=480;c.height=340;root.append(c)
  const gl=c.getContext('webgl2',{preserveDrawingBuffer:true})
  if(!gl){root.textContent='Статичная версия • Поле волн';return}
  const p=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,
    'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'],
    [gl.FRAGMENT_SHADER,'precision highp float;out vec4 color;void main(){vec2 q=(gl_FragCoord.xy-vec2(240,170))/170.;float f=sin(65.*length(q+vec2(.4,0)))+cos(60.*length(q-vec2(.4,0)));color=vec4(mix(vec3(.03,.13,.36),vec3(.99,.48,.21),smoothstep(-.2,.2,f)),1.);}']]){
    const shader=gl.createShader(kind);gl.shaderSource(shader,'#version 300 es\n'+src);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  gl.useProgram(p);gl.drawArrays(gl.TRIANGLES,0,3)
  return ()=>gl.deleteProgram(p)
}
