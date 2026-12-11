/* StitchPix app — upload, convert, edit, legend, print, save, export.
   Everything runs on this device: the photo is drawn to a local canvas and
   never uploaded anywhere. */
"use strict";
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var state = { img:null, pattern:null, view:"colour", cell:14, paintIdx:-1,
                paintCode:null, tool:"paint", patternOnly:false, undoStack:[], name:"My pattern" };
  var LS_KEY = "stitchpix-patterns-v1";

  function setStatus(msg){ var el=$("#status"); if(el) el.textContent = msg||""; }
  function fabric(){ return parseInt($("#ctl-fabric").value,10); }
  function skeinsLabel(c){
    var exact = (c.count>0 && c.skeinsExact<0.01) ? "<0.01" : String(c.skeinsExact);
    return "≈ "+c.skeins+" ("+exact+")";
  }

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
    img.onload=function(){ state.img=img; $("#src-preview").src=c.toDataURL(); clearPatternOnly(); convert(); };
    img.onerror=function(){ setStatus("That image couldn't be read — try another file."); };
    img.src=c.toDataURL();
  }

  /* ---------- conversion ---------- */
  function convert(){
    if(!state.img || state.patternOnly) return;
    var w=parseInt($("#ctl-width").value,10);
    var maxC=parseInt($("#ctl-colours").value,10);
    var iw=state.img.naturalWidth||state.img.width, ih=state.img.naturalHeight||state.img.height;
    var h=Math.max(1, Math.round(w*ih/iw));
    /* Draw the photo to a working canvas first (natural size, capped at
       2000px on the long side), then area-average down to the stitch grid
       with sampleToGrid — a single drawImage straight to grid size drops
       thin features and behaves differently per browser. */
    var scale = Math.max(iw,ih)>2000 ? 2000/Math.max(iw,ih) : 1;
    var ww=Math.max(1,Math.round(iw*scale)), wh=Math.max(1,Math.round(ih*scale));
    var off=document.createElement("canvas"); off.width=ww; off.height=wh;
    var ctx=off.getContext("2d",{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
    ctx.drawImage(state.img,0,0,ww,wh);
    var data=ctx.getImageData(0,0,ww,wh).data;
    var sampled=sampleToGrid(data, ww, wh, w, h);
    state.pattern=buildPattern(sampled, w, h, maxC, { dither: $("#ctl-dither").checked });
    if($("#ctl-cleanup").checked) cleanConfetti(state.pattern);
    state.paintIdx=-1; state.paintCode=null; state.undoStack=[];
    renderAll();
  }
  var convertTimer=null;
  function scheduleConvert(){
    if(convertTimer) clearTimeout(convertTimer);
    convertTimer=setTimeout(convert, 140);
  }

  function renderAll(){ renderChart(); renderLegend(); renderMeta(); renderPalette(); }

  function renderMeta(){
    var p=state.pattern; if(!p) return;
    var fc=fabric();
    var sw=finishedSize(p.width,fc), sh=finishedSize(p.height,fc);
    $("#meta").innerHTML = "<strong>"+p.width+" × "+p.height+" stitches</strong> · "+
      p.colours.length+" colours · on "+fc+"-count fabric the finished piece is about "+
      "<strong>"+sw.inches+" × "+sh.inches+" in</strong> ("+sw.cm+" × "+sh.cm+" cm). "+
      "Cut fabric at least 3 in (7.5 cm) larger on every side.";
  }

  /* Shared chart renderer: draws cells with top-left at (ox,oy) on ctx.
     opts: {numbers, centre}. Used on screen and for the PNG export so the
     download matches the preview. */
  function drawChart(ctx, p, ox, oy, cell, view, opts){
    opts=opts||{};
    for(var gy=0;gy<p.height;gy++){
      for(var gx=0;gx<p.width;gx++){
        var ci=p.grid[gy*p.width+gx];
        if(ci<0){ ctx.fillStyle="#fdfdf6"; ctx.fillRect(ox+gx*cell,oy+gy*cell,cell,cell); continue; }
        var c=p.colours[ci];
        if(view==="stitched"){
          /* Stitched preview: each cell drawn as a real cross of floss on
             fabric, so the maker shows the finished look, not just blocks. */
          ctx.fillStyle="#fdfdf6"; ctx.fillRect(ox+gx*cell,oy+gy*cell,cell,cell);
          var pad=Math.max(0.5,cell*0.08);
          ctx.strokeStyle=c.hex; ctx.lineWidth=Math.max(1.5,cell*0.34); ctx.lineCap="round";
          ctx.beginPath();
          ctx.moveTo(ox+gx*cell+pad,oy+gy*cell+pad);
          ctx.lineTo(ox+(gx+1)*cell-pad,oy+(gy+1)*cell-pad);
          ctx.moveTo(ox+(gx+1)*cell-pad,oy+gy*cell+pad);
          ctx.lineTo(ox+gx*cell+pad,oy+(gy+1)*cell-pad);
          ctx.stroke();
        } else
        if(view==="symbol"){
          ctx.fillStyle="#ffffff"; ctx.fillRect(ox+gx*cell,oy+gy*cell,cell,cell);
          ctx.fillStyle="#222"; ctx.font="bold "+Math.max(7,cell-3)+"px sans-serif";
          ctx.textAlign="center"; ctx.textBaseline="middle";
          ctx.fillText(c.symbol, ox+gx*cell+cell/2, oy+gy*cell+cell/2+0.5);
        } else {
          ctx.fillStyle=c.hex; ctx.fillRect(ox+gx*cell,oy+gy*cell,cell,cell);
          if(view==="both"){
            var rgb=hexToRgb(c.hex), lum=0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2];
            ctx.fillStyle=lum>150?"#222":"#fff"; ctx.font="bold "+Math.max(7,cell-3)+"px sans-serif";
            ctx.textAlign="center"; ctx.textBaseline="middle";
            ctx.fillText(c.symbol, ox+gx*cell+cell/2, oy+gy*cell+cell/2+0.5);
          }
        }
      }
    }
    ctx.strokeStyle="rgba(0,0,0,0.14)"; ctx.lineWidth=1; ctx.beginPath();
    for(var i=0;i<=p.width;i++){ ctx.moveTo(ox+i*cell+0.5,oy); ctx.lineTo(ox+i*cell+0.5,oy+p.height*cell); }
    for(var j=0;j<=p.height;j++){ ctx.moveTo(ox,oy+j*cell+0.5); ctx.lineTo(ox+p.width*cell,oy+j*cell+0.5); }
    ctx.stroke();
    ctx.strokeStyle="rgba(0,0,0,0.4)"; ctx.beginPath();
    for(var a=0;a<=p.width;a+=10){ ctx.moveTo(ox+a*cell+0.5,oy); ctx.lineTo(ox+a*cell+0.5,oy+p.height*cell); }
    for(var b=0;b<=p.height;b+=10){ ctx.moveTo(ox,oy+b*cell+0.5); ctx.lineTo(ox+p.width*cell,oy+b*cell+0.5); }
    ctx.stroke();
    if(opts.numbers){
      ctx.fillStyle="#333"; ctx.font="bold "+Math.max(10,Math.min(14,cell))+"px sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="bottom";
      for(var cx=9;cx<p.width;cx+=10) ctx.fillText(String(cx+1), ox+cx*cell+cell/2, oy-3);
      ctx.textAlign="right"; ctx.textBaseline="middle";
      for(var cy=9;cy<p.height;cy+=10) ctx.fillText(String(cy+1), ox-4, oy+cy*cell+cell/2);
    }
    if(opts.centre){
      var mx=Math.floor(p.width/2), my=Math.floor(p.height/2);
      ctx.strokeStyle="#d42a1e"; ctx.lineWidth=2; ctx.beginPath();
      ctx.moveTo(ox+mx*cell+cell/2, oy-12); ctx.lineTo(ox+mx*cell+cell/2, oy);
      ctx.moveTo(ox+mx*cell+cell/2, oy+p.height*cell); ctx.lineTo(ox+mx*cell+cell/2, oy+p.height*cell+12);
      ctx.moveTo(ox-12, oy+my*cell+cell/2); ctx.lineTo(ox, oy+my*cell+cell/2);
      ctx.moveTo(ox+p.width*cell, oy+my*cell+cell/2); ctx.lineTo(ox+p.width*cell+12, oy+my*cell+cell/2);
      ctx.stroke();
    }
  }
  function chartMargin(){ return state.cell>=10 ? 20 : 0; }

  function renderChart(){
    var p=state.pattern, cv=$("#chart"); if(!p||!cv) return;
    var cell=state.cell, m=chartMargin();
    cv.width=p.width*cell+m; cv.height=p.height*cell+m;
    var x=cv.getContext("2d");
    x.clearRect(0,0,cv.width,cv.height);
    drawChart(x, p, m, m, cell, state.view, {numbers: cell>=10});
  }

  function renderLegend(){
    var p=state.pattern, el=$("#legend"); if(!p||!el) return;
    var rows=p.colours.map(function(c,i){
      return "<tr><td class='sw' style='background:"+c.hex+"'></td><td class='sym'>"+c.symbol+"</td>"+
        "<td>DMC "+c.code+"</td><td>"+c.name+"</td><td class='num'>"+c.count+"</td>"+
        "<td class='num'>"+skeinsLabel(c)+"</td>"+
        "<td><button type='button' class='paint-btn"+(state.paintIdx===i?" active":"")+"' data-paint='"+i+"'>Paint</button></td></tr>";
    }).join("");
    var total=p.colours.reduce(function(s,c){return s+c.count;},0);
    el.innerHTML="<table class='data legend-table'><thead><tr><th></th><th>Sym</th><th>Floss</th><th>Colour name</th><th>Stitches</th><th>Skeins (est.)</th><th></th></tr></thead><tbody>"+
      rows+"</tbody></table><p class='small'>Total stitches: "+total+". Skein estimate basis: one DMC skein is 8.7 m of floss; "+
      "we estimate roughly "+STITCHES_PER_SKEIN_EST+" full cross stitches per skein stitched with 2 strands — an estimate only, so buy a little extra.</p>";
    el.querySelectorAll("[data-paint]").forEach(function(b){
      b.addEventListener("click",function(){
        state.paintIdx=parseInt(b.getAttribute("data-paint"),10);
        state.paintCode=state.pattern.colours[state.paintIdx].code;
        if(state.tool==="erase") setTool("paint");
        renderLegend(); renderPalette();
      });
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
        if(state.paintIdx<0 || !state.pattern){ $("#paint-note").textContent="Pick a colour below first (tap its Paint button), then click cells."; return; }
        var d=DMC[parseInt(b.getAttribute("data-dmc"),10)];
        pushUndo();
        var c=state.pattern.colours[state.paintIdx];
        c.code=d.code; c.name=d.name; c.hex=d.hex;
        state.paintCode=d.code;
        recountPattern(state.pattern);
        restorePaintIdx();
        renderAll();
      });
    });
  }

  /* ---------- editing: paint / drag-paint / fill / erase / undo ---------- */
  function pushUndo(){
    if(!state.pattern) return;
    state.undoStack.push(JSON.stringify({grid:state.pattern.grid, colours:state.pattern.colours, width:state.pattern.width, height:state.pattern.height}));
    if(state.undoStack.length>50) state.undoStack.shift();
  }
  function restorePaintIdx(){
    if(state.paintCode==null){ state.paintIdx=-1; return; }
    state.paintIdx = state.pattern.colours.findIndex(function(c){ return c.code===state.paintCode; });
  }
  function doUndo(){
    var s=state.undoStack.pop(); if(!s||!state.pattern) return;
    var snap=JSON.parse(s);
    state.pattern.grid=snap.grid; state.pattern.colours=snap.colours;
    if(snap.width){ state.pattern.width=snap.width; state.pattern.height=snap.height; }
    restorePaintIdx();
    renderAll();
  }
  function setTool(t){
    state.tool=t;
    document.querySelectorAll("[data-tool]").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-tool")===t);
    });
  }
  function cellFromEvent(ev){
    var p=state.pattern, cv=$("#chart"), rect=cv.getBoundingClientRect();
    var gx=Math.floor(((ev.clientX-rect.left)*cv.width/rect.width - chartMargin())/state.cell);
    var gy=Math.floor(((ev.clientY-rect.top)*cv.height/rect.height - chartMargin())/state.cell);
    if(gx<0||gy<0||gx>=p.width||gy>=p.height) return null;
    return [gx,gy];
  }
  function floodFill(sx, sy, target){
    var p=state.pattern, from=p.grid[sy*p.width+sx];
    if(from===target) return;
    var stack=[[sx,sy]];
    while(stack.length){
      var pt=stack.pop(), x=pt[0], y=pt[1];
      if(x<0||y<0||x>=p.width||y>=p.height) continue;
      var idx=y*p.width+x;
      if(p.grid[idx]!==from) continue;
      p.grid[idx]=target;
      stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
    }
  }
  var stroke=null; /* {value, last:[gx,gy]} while drag-painting */
  function applyCell(gx, gy, value){
    var p=state.pattern, idx=gy*p.width+gx;
    if(p.grid[idx]!==value){ p.grid[idx]=value; return true; }
    return false;
  }
  function paintLine(x0,y0,x1,y1,value){
    var dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1, err=dx-dy, changed=false;
    for(;;){
      if(applyCell(x0,y0,value)) changed=true;
      if(x0===x1&&y0===y1) break;
      var e2=2*err;
      if(e2>-dy){ err-=dy; x0+=sx; }
      if(e2<dx){ err+=dx; y0+=sy; }
    }
    return changed;
  }
  function finishEdit(){
    recountPattern(state.pattern);
    restorePaintIdx();
    renderChart(); renderLegend(); renderMeta(); renderPalette();
  }
  function chartPointerDown(ev){
    var p=state.pattern; if(!p) return;
    var cellPos=cellFromEvent(ev); if(!cellPos) return;
    ev.preventDefault();
    if(state.tool==="fill"){
      if(state.paintIdx<0){ $("#paint-note").textContent="Pick a colour below first (tap its Paint button), then click cells."; return; }
      pushUndo(); floodFill(cellPos[0], cellPos[1], state.paintIdx); finishEdit(); return;
    }
    var value;
    if(state.tool==="erase"){ value=-1; }
    else {
      if(state.paintIdx<0){ $("#paint-note").textContent="Pick a colour below first (tap its Paint button), then click cells."; return; }
      value=state.paintIdx;
    }
    pushUndo();
    stroke={ value:value, last:cellPos };
    $("#chart").setPointerCapture && ev.target.setPointerCapture(ev.pointerId);
    applyCell(cellPos[0], cellPos[1], value);
    renderChart();
  }
  function chartPointerMove(ev){
    if(!stroke) return;
    var cellPos=cellFromEvent(ev); if(!cellPos) return;
    if(paintLine(stroke.last[0], stroke.last[1], cellPos[0], cellPos[1], stroke.value)) renderChart();
    stroke.last=cellPos;
  }
  function chartPointerUp(){
    if(!stroke) return;
    stroke=null;
    finishEdit();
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
    var cell=20, m=26, header=52, legendTitle=34, rowH=26, pad=16;
    var c=document.createElement("canvas");
    c.width=m + p.width*cell + pad;
    c.height=header + m + p.height*cell + legendTitle + p.colours.length*rowH + pad;
    var x=c.getContext("2d");
    x.fillStyle="#ffffff"; x.fillRect(0,0,c.width,c.height);
    var fc=fabric(), sw=finishedSize(p.width,fc), sh=finishedSize(p.height,fc);
    x.fillStyle="#1c2416"; x.font="bold 22px sans-serif"; x.textAlign="left"; x.textBaseline="middle";
    x.fillText("StitchPix pattern — "+p.width+"x"+p.height+" stitches — "+sw.inches+" in × "+sh.inches+" in on "+fc+"-count", pad, 26);
    drawChart(x, p, m, header+m, cell, state.view, {numbers:true, centre:true});
    x.textAlign="left"; x.textBaseline="middle";
    var ly=header+m+p.height*cell+legendTitle;
    x.font="bold 18px sans-serif"; x.fillText("Legend", pad, ly-legendTitle/2);
    x.font="16px sans-serif";
    p.colours.forEach(function(col, i){
      var ry=ly+i*rowH;
      x.fillStyle=col.hex; x.fillRect(pad, ry-9, 18, 18);
      x.strokeStyle="rgba(0,0,0,.35)"; x.strokeRect(pad+0.5, ry-8.5, 18, 18);
      x.fillStyle="#1c2416";
      x.fillText(col.symbol+"  DMC "+col.code+" — "+col.name+"  ·  "+col.count+" stitches  ·  "+skeinsLabel(col), pad+26, ry);
    });
    c.toBlob(function(b){ download(b,"stitchpix-pattern.png"); },"image/png");
  }
  function exportJSON(){
    if(!state.pattern) return;
    download(new Blob([patternToJSON(state.pattern)],{type:"application/json"}),"stitchpix-pattern.json");
  }
  function exportSVG(){
    if(!state.pattern) return;
    var view = state.view==="stitched" ? "colour" : state.view;
    download(new Blob([patternToSVG(state.pattern, view)],{type:"image/svg+xml"}),"stitchpix-pattern.svg");
  }
  function transformPattern(fn){
    if(!state.pattern) return;
    pushUndo(); fn(state.pattern); finishEdit();
    setStatus("Chart updated — Undo steps back if that was not what you wanted.");
  }
  var pdfLoading=false;
  function exportPDF(){
    if(!state.pattern || pdfLoading) return;
    var go=function(){
      pdfLoading=false;
      try{
        var blob=window.StitchPixPDF.generate(state.pattern, fabric(), state.view==="stitched"?"colour":state.view);
        download(blob, "stitchpix-pattern.pdf");
      }catch(e){ setStatus("The PDF couldn't be built — try the PNG export instead."); }
    };
    if(window.StitchPixPDF){ go(); return; }
    pdfLoading=true; setStatus("Preparing the PDF…");
    var s=document.createElement("script");
    s.src="/assets/js/pdf.js";
    s.onload=function(){ setStatus(""); go(); };
    s.onerror=function(){ pdfLoading=false; setStatus("The PDF couldn't be loaded — try the PNG export instead."); };
    document.head.appendChild(s);
  }

  /* ---------- imported / saved patterns: protect them from the sliders ---------- */
  function setPatternOnly(pat){
    state.pattern=pat; state.img=null; state.patternOnly=true;
    state.paintIdx=-1; state.paintCode=null; state.undoStack=[];
    var w=$("#ctl-width"), col=$("#ctl-colours");
    w.value=pat.width; col.value=pat.colours.length;
    $("#ctl-width-out").textContent=pat.width;
    $("#ctl-colours-out").textContent=pat.colours.length;
    w.disabled=true; col.disabled=true;
    var note=$("#pattern-note"); if(note) note.hidden=false;
    renderAll();
  }
  function clearPatternOnly(){
    if(!state.patternOnly) return;
    state.patternOnly=false;
    $("#ctl-width").disabled=false; $("#ctl-colours").disabled=false;
    var note=$("#pattern-note"); if(note) note.hidden=true;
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
      try{ setPatternOnly(patternFromJSON(JSON.stringify(s.pattern))); state.name=s.name; }
      catch(e){ setStatus("That saved pattern couldn't be read."); }
    });});
    el.querySelectorAll("[data-del]").forEach(function(b){ b.addEventListener("click",function(){
      var l=loadSaved(); l.splice(parseInt(b.getAttribute("data-del"),10),1);
      localStorage.setItem(LS_KEY,JSON.stringify(l)); renderSaved();
    });});
  }
  function savePattern(){
    if(!state.pattern) return;
    var name=($("#save-name").value||"My pattern").trim()||"My pattern";
    var patObj=JSON.parse(patternToJSON(state.pattern));
    var patStr=JSON.stringify(patObj);
    var list=loadSaved();
    var existing=list.findIndex(function(s){
      return s.name===name && JSON.stringify(s.pattern)===patStr;
    });
    var entry={ name:name, savedAt:new Date().toISOString(), pattern:patObj };
    if(existing>=0) list[existing]=entry; else list.unshift(entry);
    localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0,30)));
    $("#save-name").value="";
    setStatus("Saved ✓");
    renderSaved();
  }

  /* ---------- wiring ---------- */
  function onFile(file){
    if(!file) return;
    if(!/^image\//.test(file.type||"")){
      setStatus("That file isn't an image — choose a JPG, PNG or WebP photo.");
      return;
    }
    var url=URL.createObjectURL(file), img=new Image();
    img.onload=function(){ state.img=img; $("#src-preview").src=url; clearPatternOnly(); setStatus(""); convert(); };
    img.onerror=function(){ setStatus("That image couldn't be read — try another file."); };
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
    dz.addEventListener("keydown",function(ev){
      if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); fi.click(); }
    });
    $("#sample-btn").addEventListener("click", sampleImage);
    ["ctl-width","ctl-colours"].forEach(function(id){
      $("#"+id).addEventListener("input",function(){
        $("#ctl-width-out").textContent=$("#ctl-width").value;
        $("#ctl-colours-out").textContent=$("#ctl-colours").value;
        scheduleConvert();
      });
    });
    $("#ctl-fabric").addEventListener("input",function(){ renderMeta(); });
    ["ctl-cleanup","ctl-dither"].forEach(function(id){
      $("#"+id).addEventListener("change",function(){ convert(); });
    });
    document.querySelectorAll("[data-view]").forEach(function(b){
      b.addEventListener("click",function(){
        state.view=b.getAttribute("data-view");
        document.querySelectorAll("[data-view]").forEach(function(o){
          o.classList.toggle("active",o===b); o.classList.toggle("ghost",o!==b);
        });
        renderChart();
      });
    });
    document.querySelectorAll("[data-tool]").forEach(function(b){
      b.addEventListener("click",function(){ setTool(b.getAttribute("data-tool")); });
    });
    $("#undo-btn").addEventListener("click", doUndo);
    document.addEventListener("keydown",function(ev){
      if((ev.ctrlKey||ev.metaKey) && (ev.key==="z"||ev.key==="Z")){
        var tag=(ev.target&&ev.target.tagName)||"";
        if(tag==="INPUT"||tag==="TEXTAREA") return;
        ev.preventDefault(); doUndo();
      }
    });
    $("#ctl-zoom").addEventListener("input",function(){ state.cell=parseInt(this.value,10); renderChart(); });
    var chart=$("#chart");
    chart.addEventListener("pointerdown", chartPointerDown);
    chart.addEventListener("pointermove", chartPointerMove);
    chart.addEventListener("pointerup", chartPointerUp);
    chart.addEventListener("pointercancel", chartPointerUp);
    $("#export-png").addEventListener("click", exportPNG);
    $("#export-pdf").addEventListener("click", exportPDF);
    $("#export-json").addEventListener("click", exportJSON);
    var svgBtn=$("#export-svg"); if(svgBtn) svgBtn.addEventListener("click", exportSVG);
    var flipBtn=$("#flip-btn"); if(flipBtn) flipBtn.addEventListener("click", function(){ transformPattern(flipPattern); });
    var rotBtn=$("#rotate-btn"); if(rotBtn) rotBtn.addEventListener("click", function(){ transformPattern(rotatePattern); });
    $("#print-btn").addEventListener("click", function(){ window.print(); });
    $("#save-btn").addEventListener("click", savePattern);
    $("#import-json").addEventListener("change", function(){
      var f=this.files[0]; if(!f) return;
      f.text().then(function(t){
        try{ setPatternOnly(patternFromJSON(t)); setStatus("Pattern loaded from file."); }
        catch(e){ setStatus("That file is not a StitchPix pattern."); alert("That file is not a StitchPix pattern."); }
      });
      this.value="";
    });
    renderSaved();
    sampleImage(); /* a stranger sees photo -> chart immediately */
  });
})();
