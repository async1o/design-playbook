// Выбор с клавиатуры
import {Dialog} from '@base-ui/react/dialog'
import {createRoot} from 'react-dom/client'
export default function mount(el){
  const r=createRoot(el)
  r.render(<Dialog.Root><Dialog.Trigger>Параметры</Dialog.Trigger>
    <Dialog.Portal><Dialog.Backdrop className="shade"/><Dialog.Popup className="popup">
      <Dialog.Title>Плотность</Dialog.Title><Dialog.Description>Бумага 180 г/м²</Dialog.Description>
      <Dialog.Close>Закрыть</Dialog.Close>
    </Dialog.Popup></Dialog.Portal></Dialog.Root>)
  return ()=>r.unmount()
}
