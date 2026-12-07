export function createFullscreen({root=document,screen,button,status}) {
  let expanded=false,busy=false;
  function update(active) {
    expanded=active;
    screen.classList.toggle('is-expanded',active);
    root.documentElement.classList.toggle('fight-expanded',active);
    button.setAttribute('aria-pressed',String(active));
    const label=active?'Salir de pantalla completa':'Pantalla completa';
    button.setAttribute('aria-label',label);button.title=label;
  }
  async function exit() {
    if(root.fullscreenElement) {
      try {await root.exitFullscreen();}
      catch {status.textContent='Pulsa Esc para salir de pantalla completa.';return;}
    }
    update(false);status.textContent='';
  }
  button.addEventListener('click',async()=>{
    if(busy)return;
    busy=true;
    try {
      if(expanded){await exit();return;}
      status.textContent='';
      // Fill the viewport immediately, even when the browser denies native fullscreen.
      update(true);
      const target=root.documentElement;
      if(root.fullscreenEnabled&&target.requestFullscreen) {
        try {
          await target.requestFullscreen({navigationUI:'hide'});
          if(!expanded&&root.fullscreenElement===target)await root.exitFullscreen();
        }
        catch(error) {
          if(expanded){
            status.textContent='Vista ampliada activa. El navegador no permitió ocultar sus barras.';
            status.dataset.reason=error.message;
          }
        }
      } else status.textContent='Vista ampliada activa en esta ventana.';
    } finally {busy=false;}
  });
  root.addEventListener('fullscreenchange',()=>{
    if(!root.fullscreenElement&&expanded){update(false);status.textContent='';}
  });
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&expanded&&!root.fullscreenElement){update(false);status.textContent='';}
  });
  return {exit};
}
