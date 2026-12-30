// Миниатюра glTF
import '@google/model-viewer'
export default function mount(el){
  const viewer=document.createElement('model-viewer')
  viewer.setAttribute('camera-controls','')
  viewer.alt='Треугольный лист'
  const positions=new Float32Array([-1,-1,0,1,-1,0,0,1,0])
  const uri='data:application/octet-stream;base64,'+btoa(String.fromCharCode(...new Uint8Array(positions.buffer)))
  const model={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],
    buffers:[{byteLength:36,uri}],bufferViews:[{buffer:0,byteLength:36}],
    accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-1,-1,0],max:[1,1,0]}],
    materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[1,.11,.02,1],metallicFactor:0}}],
    meshes:[{primitives:[{attributes:{POSITION:0},material:0}]}]}
  viewer.src='data:model/gltf+json;base64,'+btoa(JSON.stringify(model))
  viewer.style.width='90%'
  viewer.addEventListener('load',()=>el.dataset.loaded='yes')
  el.append(viewer)
  return ()=>viewer.remove()
}
