(() => {
  'use strict';
  const status = document.querySelector('#editor-status');
  const photoForm = document.querySelector('#add-photo');
  const productForm = document.querySelector('#add-product');
  const save = document.querySelector('#download-draft');
  const pending = new Map();
  let state;
  const say = msg => {status.textContent = msg;};
  function download(blob, name) {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href=u; a.download=name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u),3000);
  }
  function button(text, action) {
    const b=document.createElement('button'); b.type='button'; b.textContent=text; b.onclick=action; return b;
  }
  function paint() {
    for (const type of ['photos','products']) {
      const root=document.querySelector('#edit-'+type);
      root.replaceChildren(...state[type].map((item,i) => {
        const el=document.createElement('article'), img=document.createElement('img');
        const asset=pending.get(item.src);
        img.src=asset ? asset.url : item.src; img.alt=item.alt;
        function field(label, key) {
          const group=document.createElement('label'), input=document.createElement('input');
          group.textContent=label; input.value=item[key]; input.maxLength=key==='alt'?200:100;
          input.addEventListener('change',()=>{const value=input.value.trim();if(!value){input.value=item[key];say('Please use a nonempty '+label.toLowerCase()+'.');return;}item[key]=value;img.alt=item.alt;say('Draft updated.');});
          group.append(input); return group;
        }
        el.append(img);
        if (type==='products') el.append(field('Title','label'));
        el.append(field('Image description','alt'));
        if (asset) el.append(button('Download image',()=>download(asset.blob,item.src)));
        if (i>0) el.append(button('Move earlier',()=>{const list=state[type];[list[i-1], list[i]]=[list[i], list[i-1]];paint();say('Draft order updated.');}));
        el.append(button('Remove',()=>{
          state[type].splice(i,1);
          if(asset){URL.revokeObjectURL(asset.url);pending.delete(item.src);}
          paint();say('Removed from the draft only.');
        }));
        return el;
      }));
    }
  }
  photoForm.addEventListener('submit', async event => {
    event.preventDefault(); const b=photoForm.querySelector('button');b.disabled=true;
    try{
      if(state.photos.length>=18)throw Error('The homepage supports up to 18 photos.');
      const f=photoForm.querySelector('input[type=file]').files[0],alt=photoForm.elements.alt.value.trim();
      if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20*1024*1024||!alt) throw Error('Choose a JPEG, PNG, or WebP photo under 20 MB and add a description.');
      const bitmap=await createImageBitmap(f);
      try{
        const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height)), canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84));
        if(!blob||blob.type!=='image/webp')throw Error('This browser could not create WebP. Try a different browser or send the photo to Dot.');
        const src='fwwf-community-'+crypto.randomUUID()+'.webp';
        pending.set(src,{blob,url:URL.createObjectURL(blob)});
        state.photos.push({src,alt,width:canvas.width,height:canvas.height});photoForm.reset();paint();say('Photo added to the draft. Download its image file before leaving this page.');
      } finally {bitmap.close();}
    }catch(e){say(e.message);}finally{b.disabled=false;}
  });
  productForm.addEventListener('submit',event=>{
    event.preventDefault();
    const item=Object.fromEntries(Array.from(new FormData(productForm),([k,v])=>[k,v.trim()]));
    item.width=item.height=352;
    if(!FWWFHomepage.validate({photos:state.photos,products:[...state.products,item]})){
      say('Use a unique FWWF Shopify product URL and its official store image URL. Up to 12 listings.');return;
    }
    state.products.push(item);productForm.reset();paint();say('Product added to the draft only.');
  });
  save.addEventListener('click',()=>{
    if(!FWWFHomepage.validate(state)){say('Please fix invalid draft entries before downloading.');return;}
    download(new Blob([JSON.stringify(state,null,2)+'\n'],{type:'application/json'}),'homepage-content.json');
    say(pending.size?'Draft downloaded. Also download each new image separately.':'Draft downloaded.');
  });
  FWWFHomepage.read().then(data=>{
    state=data; paint(); [photoForm.querySelector('button'),productForm.querySelector('button'),save].forEach(b=>b.disabled=false);say('Ready to edit a draft.');
  }).catch(e=>say(e.message));
})();
