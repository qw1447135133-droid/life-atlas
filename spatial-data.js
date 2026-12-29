// Group corresponding bytes of neighbouring vertices/indices and store
// differences. This helps HTTP compression without quantizing the mesh.
// Keep the header layout in sync with prepare_brain.py and brain.js.
export function spatialBytes(input,decode){
 const out=new Uint8Array(input.length);
 const view=new DataView(input.buffer,input.byteOffset,input.byteLength);
 let offset=0;
 for(let section=0;section<10;section++){
  const n=view.getUint32(offset+12,true),faces=view.getUint32(offset+16,true);
  out.set(input.subarray(offset,offset+20),offset);
  offset+=20;
  for(const [count,stride] of [[n,6],[n,3],[n,1],[faces*3,2],[248*120,1]]){
   for(let field=0;field<stride;field++){
    let previous=0;
    for(let i=0;i<count;i++){
     const row=offset+i*stride+field,column=offset+field*count+i;
     if(decode)previous=out[row]=(previous+input[column])&255;
     else{
      out[column]=input[row]-previous;
      previous=input[row];
     }
    }
   }
   offset+=count*stride;
  }
 }
 if(offset!==input.length)throw new Error('Incorrect spatial data length');
 return out;
}

export function installBrain(text,unpack){
 const raw=atob(text),data=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
 window.lifeAtlasBrain=unpack(data,true);
}
