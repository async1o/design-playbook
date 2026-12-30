// Очерёдность набора
import { gsap } from 'gsap'
export default function mount(root, reduce) {
  root.innerHTML = '<div class="type"><b>ШУМ</b><i>и поле</i></div>'
  if (reduce) return
  const scene = gsap.context(() => {
    gsap.timeline().from('b', { y: 26, opacity: 0, duration: .44 })
      .from('i', { x: -18, opacity: 0, duration: .4 }, '-=.16')
  }, root)
  return () => scene.revert()
}
