/* StitchPix app — upload, convert, edit, legend, print, save, export.
   Everything runs on this device: the photo is drawn to a local canvas and
   never uploaded anywhere. */
"use strict";
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var state = { img:null, pattern:null, view:"colour", cell:14, paintIdx:-1, name:"My pattern" };
  var LS_KEY = "stitchpix-patterns-v1";

  /* ---------- sample picture (drawn locally, no file needed) ---------- */
  function sampleImage(){
    var c=document.createElement("canvas"); c.width=240; c.height=180;
    var x=c.getContext("2d");
    var sky=x.createLinearGradient(0,0,0,120);
    sky.addColorStop(0,"#3a7bd5"); sky.addColorStop(0.7,"#a8d0f0"); sky.addColorStop(1,"#f7d774");
    x.fillStyle=sky; x.fillRect(0,0,240,120);
    x.fillStyle="#f5d90a"; x.beginPath(); x.arc(196,38,20,0,7); x.fill();
    x.fillStyle="#e06756"; x.beginPath(); x.arc(196,38,14,0,7); x.fill();
    x.fillStyle="#2e7d4f"; x.beginPath(); x.ellipse(50,150,90,42,0,0,7); x.fill();
    x.fillStyle="#1f5c3d"; x.beginPath(); x.ellipse(195,158,100,38,0,0,7); x.fill();
    x.fillStyle="#7b5a4b"; x.fillRect(34,96,7,34);
    x.fillStyle="#3fa34d"; x.beginPath(); x.ellipse(37,88,24,18,0,0,7); x.fill();
    var petals=["#c1272d","#e57e8d","#f5d90a","#ffffff","#bf68a5"];
    for(var i=0;i<26;i++){
      var px=12+((i*53)%216), py=128+((i*29)%44);
      x.fillStyle=petals[i%petals.length];
      x.beginPath(); x.arc(px,py,3.4,0,7); x.fill();
      x.fillStyle="#f09c2e"; x.beginPath(); x.arc(px,py,1.3,0,7); x.fill();
    }
    var img=new Image();
    img.onload=function(){ state.img=img; $("#src-preview").src=c.toDataURL(); convert(); };
    img.src=c.toDataURL();
  }

  /* ---------- conversion ---------- */
  function convert(){
    if(!state.img) return;
    var w=parseInt($("#ctl-width").value,10);
    var maxC=parseInt($("#ctl-colours").value,10);
    var iw=state.img.naturalWidth||state.img.width, ih=state.img.naturalHeight||state.img.height;
    var h=Math.max(1, Math.round(w*ih/iw));
    var off=document.createElement("canvas"); off.width=w; off.height=h;
    var ctx=off.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(state.img,0,0,w,h);
    var data=ctx.getImageData(0,0,w,h).data;
    state.pattern=buildPattern(data,w,h,maxC);
    state.paintIdx=-1;
    renderAll();
  }

  function renderAll(){ renderChart(); renderLegend(); renderMeta(); renderPalette(); }

  function renderMeta(){
    var p=state.pattern; if(!p) return;
    var fc=parseInt($("#ctl-fabric").value,10);
    var sw=finishedSize(p.width,fc), sh=finishedSize(p.height,fc);
    $("#meta").innerHTML = "<strong>"+p.width+" × "+p.height+" stitches</strong> · "+
      p.colours.length+" colours · on "+fc+"-count fabric the finished piece is about "+
      "<strong>"+sw.inches+" × "+sh.inches+" in</strong> ("+sw.cm+" × "+sh.cm+" cm). "+
      "Cut fabric at least 3 in (7.5 cm) larger on every side.";
  }

  function renderChart(){
    var p=state.pattern, cv=$("#chart"); if(!p||!cv) return;
    var cell=state.cell;
    cv.width=p.width*cell; cv.height=p.height*cell;
    var x=cv.getContext("2d");
    x.clearRect(0,0,cv.width,cv.height);
    for(var gy=0;gy<p.height;gy++){
      for(var gx=0;gx<p.width;gx++){
        var c=p.colours[p.grid[gy*p.width+gx]];
        if(state.view==="symbol"){
          x.fillStyle="#ffffff"; x.fillRect(gx*cell,gy*cell,cell,cell);
          x.fillStyle="#222"; x.font="bold "+Math.max(7,cell-3)+"px sans-serif";
          x.textAlign="center"; x.textBaseline="middle";
          x.fillText(c.symbol, gx*cell+cell/2, gy*cell+cell/2+0.5);
        } else {
          x.fillStyle=c.hex; x.fillRect(gx*cell,gy*cell,cell,cell);
          if(state.view==="both" && cell>=11){
            var rgb=hexToRgb(c.hex), lum=0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2];
            x.fillStyle=lum>150?"#222":"#fff"; x.font="bold "+(cell-4)+"px sans-serif";
            x.textAlign="center"; x.textBaseline="middle";
            x.fillText(c.symbol, gx*cell+cell/2, gy*cell+cell/2+0.5);
          }
        }
      }
    }
    x.strokeStyle="rgba(0,0,0,0.14)"; x.lineWidth=1; x.beginPath();
    for(var i=0;i<=p.width;i+= (i%10===0?10:1)){ if(i%1===0){ x.moveTo(i*cell+0.5,0); x.lineTo(i*cell+0.5,cv.height);} }
    for(var j=0;j<=p.height;j++){ x.moveTo(0,j*cell+0.5); x.lineTo(cv.width,j*cell+0.5); }
    x.stroke();
    x.strokeStyle="rgba(0,0,0,0.4)"; x.beginPath();
    for(var a=0;a<=p.width;a+=10){ x.moveTo(a*cell+0.5,0); x.lineTo(a*cell+0.5,cv.height); }
    for(var b=0;b<=p.height;b+=10){ x.moveTo(0,b*cell+0.5); x.lineTo(cv.width,b*cell+0.5); }
    x.stroke();
  }

  function renderLegend(){
    var p=state.pattern, el=$("#legend"); if(!p||!el) return;
    var rows=p.colours.map(function(c,i){
      return "<tr><td class='sw' style='background:"+c.hex+"'></td><td class='sym'>"+c.symbol+"</td>"+
        "<td>DMC "+c.code+"</td><td>"+c.name+"</td><td class='num'>"+c.count+"</td>"+
        "<td class='num'>≈ "+c.skeins+" ("+c.skeinsExact+")</td>"+
        "<td><button type='button' class='paint-btn"+(state.paintIdx===i?" active":"")+"' data-paint='"+i+"'>Paint</button></td></tr>";
    }).join("");
    var total=p.colours.reduce(function(s,c){return s+c.count;},0);
    el.innerHTML="<table class='data legend-table'><thead><tr><th></th><th>Sym</th><th>Floss</th><th>Colour name</th><th>Stitches</th><th>Skeins (est.)</th><th></th></tr></thead><tbody>"+
      rows+"</tbody></table><p class='small'>Total stitches: "+total+". Skein estimate basis: one DMC skein is 8.7 m of floss; "+
      "we estimate roughly "+STITCHES_PER_SKEIN_EST+" full cross stitches per skein stitched with 2 strands — an estimate only, so buy a little extra.</p>";
    el.querySelectorAll("[data-paint]").forEach(function(b){
      b.addEventListener("click",function(){ state.paintIdx=parseInt(b.getAttribute("data-paint"),10); renderLegend(); renderPalette(); });
    });
  }

  function renderPalette(){
    var el=$("#palette"); if(!el) return;
    el.innerHTML = DMC.map(function(d,i){
      var sel = state.paintIdx>=0 && state.pattern && state.pattern.colours[state.paintIdx] &&
        state.pattern.colours[state.paintIdx].code===d.code;
      return "<button type='button' class='pal-swatch"+(sel?" sel":"")+"' data-dmc='"+i+"' title='DMC "+d.code+" — "+d.name+"' style='background:"+d.hex+"'></button>";
    }).join("");
    el.querySelectorAll("[data-dmc]").forEach(function(b){
      b.addEventListener("click",function(){
        if(state.paintIdx<0){ $("#paint-note").textContent="Pick a colour in the legend first (Paint button), then click a floss colour here to swap it in — or click Paint, then click cells on the chart to repaint them with the legend colour."; return; }
        var d=DMC[parseInt(b.getAttribute("data-dmc"),10)];
        var c=state.pattern.colours[state.paintIdx];
        c.code=d.code; c.name=d.name; c.hex=d.hex;
        renderAll();
      });
    });
  }

  /* ---------- editing: click a chart cell to repaint it ---------- */
  function chartClick(ev){
    var p=state.pattern; if(!p||state.paintIdx<0) return;
    var cv=$("#chart"), rect=cv.getBoundingClientRect();
    var gx=Math.floor((ev.clientX-rect.left)*cv.width/rect.width/state.cell);
    var gy=Math.floor((ev.clientY-rect.top)*cv.height/rect.height/state.cell);
    if(gx<0||gy<0||gx>=p.width||gy>=p.height) return;
    var idx=gy*p.width+gx, old=p.grid[idx];
    if(old===state.paintIdx) return;
    p.grid[idx]=state.paintIdx;
    p.colours[old].count--; p.colours[state.paintIdx].count++;
    [old,state.paintIdx].forEach(function(i){ var c=p.colours[i];
      c.skeins=Math.max(1,Math.ceil(c.count/STITCHES_PER_SKEIN_EST));
      c.skeinsExact=Math.round((c.count/STITCHES_PER_SKEIN_EST)*100)/100; });
    renderChart(); renderLegend();
  }

  /* ---------- downloads ---------- */
  function download(blob, filename){
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob); a.download=filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    if(window.noteGenuineDownload) window.noteGenuineDownload();
  }
  function exportPNG(){
    var p=state.pattern; if(!p) return;
    var cell=20, c=document.createElement("canvas");
    c.width=p.width*cell; c.height=p.height*cell;
    var x=c.getContext("2d");
    for(var gy=0;gy<p.height;gy++) for(var gx=0;gx<p.width;gx++){
      var col=p.colours[p.grid[gy*p.width+gx]];
      x.fillStyle=col.hex; x.fillRect(gx*cell,gy*cell,cell,cell);
      var rgb=hexToRgb(col.hex), lum=0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2];
      x.fillStyle=lum>150?"#222":"#fff"; x.font="bold 13px sans-serif";
      x.textAlign="center"; x.textBaseline="middle";
      x.fillText(col.symbol, gx*cell+cell/2, gy*cell+cell/2);
    }
    x.strokeStyle="rgba(0,0,0,0.25)"; x.beginPath();
    for(var i=0;i<=p.width;i++){ x.moveTo(i*cell+0.5,0); x.lineTo(i*cell+0.5,c.height); }
    for(var j=0;j<=p.height;j++){ x.moveTo(0,j*cell+0.5); x.lineTo(c.width,j*cell+0.5); }
    x.stroke();
    c.toBlob(function(b){ download(b,"stitchpix-pattern.png"); },"image/png");
  }
  function exportJSON(){
    if(!state.pattern) return;
    download(new Blob([patternToJSON(state.pattern)],{type:"application/json"}),"stitchpix-pattern.json");
  }

  /* ---------- saved patterns (localStorage) ---------- */
  function loadSaved(){ try{ return JSON.parse(localStorage.getItem(LS_KEY)||"[]"); }catch(e){ return []; } }
  function renderSaved(){
    var list=loadSaved(), el=$("#saved-list"); if(!el) return;
    el.innerHTML = list.length ? list.map(function(s,i){
      return "<li><strong>"+s.name.replace(/</g,"&lt;")+"</strong> — "+s.pattern.width+"×"+s.pattern.height+
        " <button type='button' data-load='"+i+"'>Load</button> <button type='button' data-del='"+i+"'>Delete</button></li>";
    }).join("") : "<li class='small'>No saved patterns yet. Make one above and press “Save pattern”.</li>";
    el.querySelectorAll("[data-load]").forEach(function(b){ b.addEventListener("click",function(){
      var s=loadSaved()[parseInt(b.getAttribute("data-load"),10)];
      state.pattern=patternFromJSON(JSON.stringify(s.pattern)); state.name=s.name; renderAll();
    });});
    el.querySelectorAll("[data-del]").forEach(function(b){ b.addEventListener("click",function(){
      var l=loadSaved(); l.splice(parseInt(b.getAttribute("data-del"),10),1);
      localStorage.setItem(LS_KEY,JSON.stringify(l)); renderSaved();
    });});
  }
  function savePattern(){
    if(!state.pattern) return;
    var name=($("#save-name").value||"My pattern").trim();
    var list=loadSaved();
    list.unshift({ name:name, savedAt:new Date().toISOString(),
      pattern: JSON.parse(patternToJSON(state.pattern)) });
    localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0,30)));
    renderSaved();
  }

  /* ---------- wiring ---------- */
  function onFile(file){
    if(!file || !/^image\//.test(file.type)) return;
    var url=URL.createObjectURL(file), img=new Image();
    img.onload=function(){ state.img=img; $("#src-preview").src=url; convert(); };
    img.src=url;
  }
  document.addEventListener("DOMContentLoaded", function(){
    var loader=$("#loader"); if(loader) loader.remove();
    var fi=$("#file-input"), dz=$("#dropzone");
    fi.addEventListener("change",function(){ onFile(fi.files[0]); });
    ["dragover","dragenter"].forEach(function(e){ dz.addEventListener(e,function(ev){ ev.preventDefault(); dz.classList.add("over"); }); });
    ["dragleave","drop"].forEach(function(e){ dz.addEventListener(e,function(ev){ ev.preventDefault(); dz.classList.remove("over"); }); });
    dz.addEventListener("drop",function(ev){ onFile(ev.dataTransfer.files[0]); });
    dz.addEventListener("click",function(){ fi.click(); });
    $("#sample-btn").addEventListener("click", sampleImage);
    ["ctl-width","ctl-colours","ctl-fabric"].forEach(function(id){
      $("#"+id).addEventListener("input",function(){
        $("#ctl-width-out").textContent=$("#ctl-width").value;
        $("#ctl-colours-out").textContent=$("#ctl-colours").value;
        if(id!=="ctl-fabric") convert(); else renderMeta();
      });
    });
    document.querySelectorAll("[data-view]").forEach(function(b){
      b.addEventListener("click",function(){
        state.view=b.getAttribute("data-view");
        document.querySelectorAll("[data-view]").forEach(function(o){ o.classList.toggle("active",o===b); });
        renderChart();
      });
    });
    $("#ctl-zoom").addEventListener("input",function(){ state.cell=parseInt(this.value,10); renderChart(); });
    $("#chart").addEventListener("click", chartClick);
    $("#export-png").addEventListener("click", exportPNG);
    $("#export-json").addEventListener("click", exportJSON);
    $("#print-btn").addEventListener("click", function(){ window.print(); });
    $("#save-btn").addEventListener("click", savePattern);
    $("#import-json").addEventListener("change", function(){
      var f=this.files[0]; if(!f) return;
      f.text().then(function(t){ try{ state.pattern=patternFromJSON(t); renderAll(); }catch(e){ alert("That file is not a StitchPix pattern."); } });
    });
    renderSaved();
    sampleImage(); /* a stranger sees photo -> chart immediately */
  });
})();
