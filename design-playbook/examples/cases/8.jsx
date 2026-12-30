// Кадр векторной анимации
import { DotLottie } from '@lottiefiles/dotlottie-web'
import wasm from '@lottiefiles/dotlottie-web/dotlottie-player.wasm'
export default function mount(root,reduce){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=240
  root.append(canvas)
  DotLottie.setWasmUrl(wasm)
  const data={v:'5.7.4',w:240,h:240,fr:30,ip:0,op:30,assets:[],layers:[
    {ty:1,ind:1,sw:112,sh:112,sc:'#d63c17',ip:0,op:30,st:0,sr:1,
     ks:{a:{a:0,k:[56,56,0]},p:{a:0,k:[120,120,0]},s:{a:0,k:[100,100,100]},
         o:{a:0,k:100},r:{a:1,k:[{t:0,s:[0],i:{x:[.4],y:[1]},o:{x:[.2],y:[0]}},{t:29,s:[135]}]}}}
  ]}
  const player=new DotLottie({canvas,data:JSON.stringify(data),autoplay:!reduce,loop:false})
  player.addEventListener('load',()=>{root.dataset.loaded='yes';if(reduce)player.setFrame(29)})
  return ()=>player.destroy()
}
