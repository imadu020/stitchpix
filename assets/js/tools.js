/* StitchPix tools — cross-stitch calculator, DMC colour chart + nearest
   floss finder, and text-to-cross-stitch generator. Pure helpers are
   exported for Node tests; DOM wiring only runs in the browser.
   Everything runs on-device; nothing typed here is uploaded. */
"use strict";

/* ---------- calculator maths (pure) ---------- */
/* Finished size: stitches / fabric count = inches. Fabric to cut adds the
   margin on EVERY side. Skein estimate basis matches the maker: roughly
   1,500 full cross stitches per skein at 2 strands, scaled by strand count
   (more strands = more floss per stitch). An estimate, never a guarantee. */
var STITCHES_PER_SKEIN_2STRAND = 1500;
function calcProject(w, h, count, marginIn, strands, colourStitches){
  w = Math.max(1, Math.round(w||0)); h = Math.max(1, Math.round(h||0));
  count = Math.max(1, count||14); marginIn = Math.max(0, marginIn||0);
  strands = Math.max(1, strands||2);
  var finW = w/count, finH = h/count;
  var cutW = finW + 2*marginIn, cutH = finH + 2*marginIn;
  var perSkein = STITCHES_PER_SKEIN_2STRAND * 2 / strands;
  var cs = Math.max(0, Math.round(colourStitches||0));
  return {
    width:w, height:h, count:count, marginIn:marginIn, strands:strands,
    totalStitches:w*h,
    finishedIn:[round2(finW), round2(finH)],
    finishedCm:[round2(finW*2.54), round2(finH*2.54)],
    cutIn:[round2(cutW), round2(cutH)],
    cutCm:[round2(cutW*2.54), round2(cutH*2.54)],
    stitchesPerSkein:Math.round(perSkein),
    colourStitches:cs,
    skeinsExact: cs ? Math.round(cs/perSkein*100)/100 : 0,
    skeinsToBuy: cs ? Math.max(1, Math.ceil(cs/perSkein)) : 0
  };
}
function round2(n){ return Math.round(n*100)/100; }

/* ---------- 5x7 counted alphabet (pure) ---------- */
/* Hand-drawn bitmap letters: 5 stitches wide, 7 tall — the classic sampler
   cell. Capitals, digits and common punctuation; unknown characters become
   a space so nothing silently vanishes into a wrong letter. */
var FONT5X7 = {
"A":["01110","10001","10001","11111","10001","10001","10001"],
"B":["11110","10001","10001","11110","10001","10001","11110"],
"C":["01110","10001","10000","10000","10000","10001","01110"],
"D":["11100","10010","10001","10001","10001","10010","11100"],
"E":["11111","10000","10000","11110","10000","10000","11111"],
"F":["11111","10000","10000","11110","10000","10000","10000"],
"G":["01110","10001","10000","10111","10001","10001","01111"],
"H":["10001","10001","10001","11111","10001","10001","10001"],
"I":["01110","00100","00100","00100","00100","00100","01110"],
"J":["00111","00010","00010","00010","00010","10010","01100"],
"K":["10001","10010","10100","11000","10100","10010","10001"],
"L":["10000","10000","10000","10000","10000","10000","11111"],
"M":["10001","11011","10101","10101","10001","10001","10001"],
"N":["10001","11001","10101","10011","10001","10001","10001"],
"O":["01110","10001","10001","10001","10001","10001","01110"],
"P":["11110","10001","10001","11110","10000","10000","10000"],
"Q":["01110","10001","10001","10001","10101","10010","01101"],
"R":["11110","10001","10001","11110","10100","10010","10001"],
"S":["01111","10000","10000","01110","00001","00001","11110"],
"T":["11111","00100","00100","00100","00100","00100","00100"],
"U":["10001","10001","10001","10001","10001","10001","01110"],
"V":["10001","10001","10001","10001","10001","01010","00100"],
"W":["10001","10001","10001","10101","10101","11011","10001"],
"X":["10001","01010","00100","00100","00100","01010","10001"],
"Y":["10001","01010","00100","00100","00100","00100","00100"],
"Z":["11111","00001","00010","00100","01000","10000","11111"],
"0":["01110","10001","10011","10101","11001","10001","01110"],
"1":["00100","01100","00100","00100","00100","00100","01110"],
"2":["01110","10001","00001","00010","00100","01000","11111"],
"3":["11111","00010","00100","00010","00001","10001","01110"],
"4":["00010","00110","01010","10010","11111","00010","00010"],
"5":["11111","10000","11110","00001","00001","10001","01110"],
"6":["00110","01000","10000","11110","10001","10001","01110"],
"7":["11111","00001","00010","00100","01000","01000","01000"],
"8":["01110","10001","10001","01110","10001","10001","01110"],
"9":["01110","10001","10001","01111","00001","00010","01100"],
" ":["00000","00000","00000","00000","00000","00000","00000"],
".":["00000","00000","00000","00000","00000","01100","01100"],
",":["00000","00000","00000","00000","01100","00100","01000"],
"!":["00100","00100","00100","00100","00100","00000","00100"],
"?":["01110","10001","00001","00110","00100","00000","00100"],
"'":["00100","00100","01000","00000","00000","00000","00000"],
"-":["00000","00000","00000","01110","00000","00000","00000"],
"&":["01100","10010","10100","01000","10101","10010","01101"],
"+":["00000","00100","00100","01110","00100","00100","00000"],
"*":["00000","10101","01110","10101","00000","00000","00000"],
"/":["00001","00010","00010","00100","01000","01000","10000"],
":":["00000","01100","01100","00000","01100","01100","00000"],
"(":["00010","00100","01000","01000","01000","00100","00010"],
")":["01000","00100","00010","00010","00010","00100","01000"],
"♥":["01010","11111","11111","11111","01110","00100","00000"]
};

/* Build a stitch grid from text. opts: {letterSpacing, lineSpacing, scale,
   border: 0 none | 1 single | 2 double}. Returns {width,height,grid,stitches}
   where grid holds 1 = stitch, 0 = plain fabric. Lines are centre-aligned. */
function textToGrid(text, opts){
  opts = opts || {};
  var ls = opts.letterSpacing==null ? 1 : Math.max(0, opts.letterSpacing|0);
  var gap = opts.lineSpacing==null ? 2 : Math.max(0, opts.lineSpacing|0);
  var scale = opts.scale===2 ? 2 : 1;
  var border = opts.border|0;
  var lines = String(text==null?"":text).toUpperCase().split("\n").slice(0,4)
    .map(function(l){ return l.replace(/\s+$/,"").slice(0,40); });
  while (lines.length && lines[lines.length-1]==="") lines.pop();
  if (!lines.length) lines = [""];
  var lineW = lines.map(function(l){
    return l.length ? l.length*5 + (l.length-1)*ls : 0;
  });
  var innerW = Math.max.apply(null, lineW.concat([1]));
  var innerH = lines.length*7 + (lines.length-1)*gap;
  var pad = border ? 2 : 0;
  var ring = border===2 ? 3 : border===1 ? 1 : 0; /* double = ring,gap,ring */
  var W = (innerW + 2*pad + 2*ring) * scale;
  var H = (innerH + 2*pad + 2*ring) * scale;
  var grid = new Array(W*H).fill(0);
  function set(x, y){
    for (var dy=0; dy<scale; dy++) for (var dx=0; dx<scale; dx++)
      grid[(y*scale+dy)*W + x*scale+dx] = 1;
  }
  lines.forEach(function(line, li){
    var x0 = ring + pad + Math.floor((innerW - lineW[li])/2);
    var y0 = ring + pad + li*(7+gap);
    for (var ci=0; ci<line.length; ci++){
      var glyph = FONT5X7[line[ci]] || FONT5X7[" "];
      for (var gy=0; gy<7; gy++) for (var gx=0; gx<5; gx++)
        if (glyph[gy][gx]==="1") set(x0 + ci*(5+ls) + gx, y0 + gy);
    }
  });
  if (border){
    var bw = innerW + 2*pad + 2*ring, bh = innerH + 2*pad + 2*ring;
    [0, border===2 ? 2 : -1].forEach(function(off){
      if (off<0) return;
      for (var x=off; x<bw-off; x++){ set(x, off); set(x, bh-1-off); }
      for (var y=off; y<bh-off; y++){ set(off, y); set(bw-1-off, y); }
    });
  }
  var stitches = grid.reduce(function(s,v){ return s+v; }, 0);
  return { width:W, height:H, grid:grid, stitches:stitches, lines:lines };
}

/* ---------- DMC chart helpers (pure) ---------- */
function colourFamily(rgb){
  var r=rgb[0]/255, g=rgb[1]/255, b=rgb[2]/255;
  var mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn;
  if (mx<0.12) return "Black & grey";
  if (d<0.08) return mx>0.9 ? "White & cream" : "Black & grey";
  var hue;
  if (mx===r) hue=((g-b)/d)%6; else if (mx===g) hue=(b-r)/d+2; else hue=(r-g)/d+4;
  hue*=60; if (hue<0) hue+=360;
  if (hue<15||hue>=345) return "Reds & pinks";
  if (hue<45) return (mx<0.55 && d<0.45) ? "Browns & neutrals" : "Oranges";
  if (hue<70) return "Yellows";
  if (hue<165) return "Greens";
  if (hue<200) return "Turquoise & teal";
  if (hue<255) return "Blues";
  if (hue<290) return "Purples";
  return "Reds & pinks";
}

if (typeof module!=="undefined" && module.exports){
  module.exports = { calcProject:calcProject, textToGrid:textToGrid,
                     FONT5X7:FONT5X7, colourFamily:colourFamily,
                     STITCHES_PER_SKEIN_2STRAND:STITCHES_PER_SKEIN_2STRAND };
}

/* ---------- browser wiring ---------- */
if (typeof document!=="undefined"){
  var $ = function(s){ return document.querySelector(s); };
  var esc = function(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); };
  function downloadBlob(blob, name){
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    if (window.noteGenuineDownload) window.noteGenuineDownload();
  }
  function fabricOptions(sel){
    [11,14,16,18,20,22,25,28].forEach(function(c){
      var o=document.createElement("option");
      o.value=c; o.textContent=c+"-count Aida"; if (c===14) o.selected=true;
      sel.appendChild(o);
    });
  }

  /* ----- calculator ----- */
  function initCalc(){
    var root=$("#calc"); if (!root) return;
    fabricOptions($("#calc-count"));
    function run(){
      var r=calcProject(+$("#calc-w").value, +$("#calc-h").value,
        +$("#calc-count").value, +$("#calc-margin").value,
        +$("#calc-strands").value, +$("#calc-colour-stitches").value);
      $("#calc-out").innerHTML =
        "<div class='stat'><strong>"+r.finishedIn[0]+" × "+r.finishedIn[1]+" in</strong><span>finished size ("+r.finishedCm[0]+" × "+r.finishedCm[1]+" cm)</span></div>"+
        "<div class='stat'><strong>"+r.cutIn[0]+" × "+r.cutIn[1]+" in</strong><span>fabric to cut ("+r.cutCm[0]+" × "+r.cutCm[1]+" cm, incl. "+r.marginIn+" in margin each side)</span></div>"+
        "<div class='stat'><strong>"+r.totalStitches.toLocaleString("en")+"</strong><span>stitches in the whole design ("+r.width+" × "+r.height+")</span></div>"+
        (r.colourStitches ?
          "<div class='stat'><strong>"+r.skeinsToBuy+" skein"+(r.skeinsToBuy>1?"s":"")+"</strong><span>for "+r.colourStitches.toLocaleString("en")+" stitches of one colour (≈"+r.skeinsExact+" skeins at ~"+r.stitchesPerSkein.toLocaleString("en")+" stitches/skein, "+r.strands+" strands — estimate)</span></div>"
          : "<div class='stat'><strong>~"+r.stitchesPerSkein.toLocaleString("en")+"</strong><span>full stitches per skein at "+r.strands+" strands (planning estimate)</span></div>");
      var rows=[11,14,16,18,20,22,25,28].map(function(c){
        var x=calcProject(r.width, r.height, c, r.marginIn, r.strands, 0);
        return "<tr"+(c===r.count?" class='hl'":"")+"><td>"+c+"-count</td><td class='num'>"+
          x.finishedIn[0]+" × "+x.finishedIn[1]+" in</td><td class='num'>"+
          x.finishedCm[0]+" × "+x.finishedCm[1]+" cm</td><td class='num'>"+
          x.cutIn[0]+" × "+x.cutIn[1]+" in</td></tr>";
      }).join("");
      $("#calc-table").innerHTML="<table class='data'><thead><tr><th>Fabric</th><th>Finished</th><th>Finished (cm)</th><th>Cut (with margin)</th></tr></thead><tbody>"+rows+"</tbody></table>";
    }
    root.querySelectorAll("input,select").forEach(function(el){
      el.addEventListener("input", run); el.addEventListener("change", run);
    });
    run();
  }

  /* ----- DMC colour chart + nearest finder ----- */
  function initDmc(){
    var grid=$("#dmc-grid"); if (!grid || typeof DMC==="undefined") return;
    var famSel=$("#dmc-family");
    var families=["All colours"];
    DMC.forEach(function(d){ var f=colourFamily(d.rgb); if (families.indexOf(f)<0) families.push(f); });
    families.forEach(function(f){
      var o=document.createElement("option"); o.value=f; o.textContent=f; famSel.appendChild(o);
    });
    function render(){
      var q=($("#dmc-search").value||"").trim().toLowerCase();
      var fam=famSel.value;
      var shown=DMC.filter(function(d){
        if (fam!=="All colours" && colourFamily(d.rgb)!==fam) return false;
        if (!q) return true;
        return d.code.toLowerCase().indexOf(q)>=0 || d.name.toLowerCase().indexOf(q)>=0 ||
               d.hex.toLowerCase().indexOf(q)>=0;
      });
      $("#dmc-count").textContent="Showing "+shown.length+" of the "+DMC.length+
        " DMC colours shipped with StitchPix (a curated subset of the full DMC range). Click a card to copy its hex.";
      grid.innerHTML=shown.map(function(d){
        return "<button type='button' class='dmc-card' data-hex='"+d.hex+"' title='Copy "+d.hex+"'>"+
          "<span class='dmc-sw' style='background:"+d.hex+"'></span>"+
          "<strong>DMC "+esc(d.code)+"</strong><span>"+esc(d.name)+"</span><span class='small'>"+d.hex+"</span></button>";
      }).join("") || "<p>No colour in the shipped palette matches that search.</p>";
      grid.querySelectorAll(".dmc-card").forEach(function(b){
        b.addEventListener("click", function(){
          var hex=b.getAttribute("data-hex");
          if (navigator.clipboard) navigator.clipboard.writeText(hex);
          $("#dmc-count").textContent="Copied "+hex+" — paste it anywhere. (Screen approximation: check a physical shade card before buying.)";
        });
      });
    }
    $("#dmc-search").addEventListener("input", render);
    famSel.addEventListener("change", render);
    render();

    function nearest(){
      var hex=$("#dmc-pick").value; /* #rrggbb from colour input */
      var rgb=hexToRgb(hex), lab=rgbToLab(rgb[0],rgb[1],rgb[2]);
      var ranked=DMC.map(function(d){
        var dl=lab[0]-d.lab[0], da=lab[1]-d.lab[1], db=lab[2]-d.lab[2];
        return { d:d, dist:Math.sqrt(dl*dl+da*da+db*db) };
      }).sort(function(a,b){ return a.dist-b.dist; }).slice(0,5);
      $("#dmc-nearest").innerHTML="<p>Closest matches in the shipped palette to <strong>"+hex.toUpperCase()+
        "</strong> (perceptual CIE Lab distance — smaller is closer):</p>"+
        "<div class='dmc-grid'>"+ranked.map(function(r){
          return "<div class='dmc-card static'><span class='dmc-sw' style='background:"+r.d.hex+"'></span>"+
            "<strong>DMC "+esc(r.d.code)+"</strong><span>"+esc(r.d.name)+"</span>"+
            "<span class='small'>"+r.d.hex+" · ΔE "+r.dist.toFixed(1)+"</span></div>";
        }).join("")+"</div>";
    }
    $("#dmc-pick").addEventListener("input", nearest);
    nearest();
  }

  /* ----- text to cross stitch ----- */
  function initText(){
    var root=$("#text-tool"); if (!root || typeof DMC==="undefined") return;
    fabricOptions($("#txt-fabric"));
    var colSel=$("#txt-colour");
    DMC.forEach(function(d){
      var o=document.createElement("option");
      o.value=d.code; o.textContent="DMC "+d.code+" — "+d.name;
      if (d.code==="321") o.selected=true;
      colSel.appendChild(o);
    });
    var current=null, currentFloss=null;
    function draw(ctx, g, cell, hex, ox, oy){
      ctx.fillStyle="#fdfdf6"; ctx.fillRect(ox,oy,g.width*cell,g.height*cell);
      ctx.fillStyle=hex;
      for (var y=0;y<g.height;y++) for (var x=0;x<g.width;x++)
        if (g.grid[y*g.width+x]) ctx.fillRect(ox+x*cell, oy+y*cell, cell, cell);
      ctx.strokeStyle="rgba(0,0,0,0.14)"; ctx.lineWidth=1; ctx.beginPath();
      for (var i=0;i<=g.width;i++){ ctx.moveTo(ox+i*cell+0.5,oy); ctx.lineTo(ox+i*cell+0.5,oy+g.height*cell); }
      for (var j=0;j<=g.height;j++){ ctx.moveTo(ox,oy+j*cell+0.5); ctx.lineTo(ox+g.width*cell,oy+j*cell+0.5); }
      ctx.stroke();
      ctx.strokeStyle="rgba(0,0,0,0.4)"; ctx.beginPath();
      for (var a=0;a<=g.width;a+=10){ ctx.moveTo(ox+a*cell+0.5,oy); ctx.lineTo(ox+a*cell+0.5,oy+g.height*cell); }
      for (var b=0;b<=g.height;b+=10){ ctx.moveTo(ox,oy+b*cell+0.5); ctx.lineTo(ox+g.width*cell,oy+b*cell+0.5); }
      ctx.stroke();
    }
    function run(){
      var g=textToGrid($("#txt-input").value, {
        letterSpacing:+$("#txt-spacing").value,
        scale:+$("#txt-scale").value,
        border:+$("#txt-border").value
      });
      current=g;
      currentFloss=DMC.filter(function(d){ return d.code===colSel.value; })[0] || DMC[0];
      var cell=Math.max(6, Math.min(18, Math.floor(880/Math.max(g.width,1))));
      var cv=$("#txt-chart");
      cv.width=g.width*cell; cv.height=g.height*cell;
      draw(cv.getContext("2d"), g, cell, currentFloss.hex, 0, 0);
      var fc=+$("#txt-fabric").value;
      var finW=round2(g.width/fc), finH=round2(g.height/fc);
      var skeins=Math.max(1, Math.ceil(g.stitches/STITCHES_PER_SKEIN_2STRAND));
      $("#txt-meta").innerHTML="<strong>"+g.width+" × "+g.height+" stitches</strong> · "+
        g.stitches.toLocaleString("en")+" cross stitches in DMC "+esc(currentFloss.code)+
        " ("+esc(currentFloss.name)+") · finished about <strong>"+finW+" × "+finH+" in</strong> ("+
        round2(finW*2.54)+" × "+round2(finH*2.54)+" cm) on "+fc+"-count · cut fabric at least "+
        round2(finW+6)+" × "+round2(finH+6)+" in · floss ≈ "+skeins+" skein"+(skeins>1?"s":"")+
        " (estimate, 2 strands).";
    }
    root.querySelectorAll("input,select,textarea").forEach(function(el){
      el.addEventListener("input", run); el.addEventListener("change", run);
    });
    $("#txt-png").addEventListener("click", function(){
      if (!current) return;
      var cell=20, pad=16, head=64;
      var c=document.createElement("canvas");
      c.width=current.width*cell+pad*2; c.height=head+current.height*cell+pad;
      var x=c.getContext("2d");
      x.fillStyle="#ffffff"; x.fillRect(0,0,c.width,c.height);
      x.fillStyle="#1c2416"; x.font="bold 20px sans-serif"; x.textBaseline="middle";
      x.fillText("StitchPix text chart — "+current.width+"x"+current.height+" stitches", pad, 22);
      x.font="16px sans-serif";
      x.fillText("DMC "+currentFloss.code+" — "+currentFloss.name+" · "+current.stitches+" stitches · one filled square = one cross stitch", pad, 46);
      draw(x, current, cell, currentFloss.hex, pad, head);
      c.toBlob(function(b){ downloadBlob(b, "stitchpix-text-chart.png"); }, "image/png");
    });
    $("#txt-print").addEventListener("click", function(){ window.print(); });
    run();
  }

  document.addEventListener("DOMContentLoaded", function(){
    var loader=document.getElementById("loader"); if (loader) loader.remove();
    initCalc(); initDmc(); initText();
  });
}
