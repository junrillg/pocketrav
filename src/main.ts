import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { persistStorage } from './lib/storage'

// Ask iOS to keep our data once the app is installed to the Home Screen.
if (matchMedia('(display-mode: standalone)').matches) void persistStorage()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
