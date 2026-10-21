(() => {
  const jump = document.querySelector('#page-jump');
  const sheets = [...document.querySelectorAll('.sheet')];
  if (jump) jump.addEventListener('change', () => document.getElementById(jump.value)?.scrollIntoView({behavior:'smooth',block:'start'}));
  if (jump && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if(entry.isIntersecting) jump.value = entry.target.id;
    }, {rootMargin:'-12% 0px -65% 0px',threshold:0});
    sheets.forEach(sheet => observer.observe(sheet));
  }
  const dialog = document.querySelector('#zoom-dialog');
  const image = document.querySelector('#zoom-image');
  const slider = document.querySelector('#zoom-range');
  const output = document.querySelector('#zoom-output');
  const scroll = document.querySelector('.zoom-scroll');
  const label = document.querySelector('#zoom-label');
  let fitWidth = 0;
  const applyZoom = () => {
    const value=Number(slider.value);
    image.style.width = Math.round(fitWidth * value / 100) + 'px';
    output.value = value + '%';
  };
  document.querySelectorAll('.sheet-button').forEach(button => button.addEventListener('click', () => {
    image.src=button.dataset.full;
    image.alt=button.querySelector('img').alt;
    label.textContent=button.dataset.label;
    dialog.showModal();
    document.body.style.overflow='hidden';
    const padding=parseFloat(getComputedStyle(scroll).paddingLeft)*2;
    fitWidth=scroll.clientWidth-padding;
    slider.value='100';applyZoom();scroll.scrollTo(0,0);
  }));
  if(dialog){
    slider.addEventListener('input',applyZoom);
    document.querySelector('#close-zoom').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>document.body.style.overflow='');
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  }
  const copy=document.querySelector('#copy-link');
  const toast=document.querySelector('#toast');
  if(copy) copy.addEventListener('click',async()=>{
    const url=location.origin+location.pathname;
    try{
      await navigator.clipboard.writeText(url);
      toast.textContent='Link copied';toast.hidden=false;
      setTimeout(()=>toast.hidden=true,2400);
    }catch{
      window.prompt('Copy this portfolio link',url);
    }
  });
})();
