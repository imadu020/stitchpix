/* StitchPix engine — real median-cut colour quantization, DMC matching,
   finished-size maths, stitch counts and skein estimates.
   Pure functions (no DOM) so the same code runs in the browser and in tests.
   Depends on dmc.js (DMC, nearestDMC) when loaded in the browser; in Node
   tests it requires ./dmc.js. */
"use strict";
var _dmc = (typeof DMC!=="undefined") ? {DMC:DMC,nearestDMC:nearestDMC}
  : ((typeof require!=="undefined") ? require("./dmc.js") : null);
var DMC_LIST = _dmc.DMC, nearestDMCf = _dmc.nearestDMC;

var SYMBOLS = ["●","▲","■","◆","★","✚","♥","♦","♣","♠","✖","◉","◎","△","▽","◁","▷","⬟","⬢","✿","♞","♜","✦","✧","⬣","⬤","▣","▤","▥","▦","▧","▨","▩","♢","♤","♡","♧","✜","⬒","⬓"];
/* Skein estimate basis (labelled as an estimate on the site): one DMC skein
   is 8.7 m of 6-strand floss; stitching with 2 strands, a commonly used
   planning figure is roughly 1,500 full cross stitches per skein. It varies
   with fabric count, strand count and stitcher tension — an estimate only. */
var SKEIN_LENGTH_M = 8.7;
var STITCHES_PER_SKEIN_EST = 1500;

/* pixels: Uint8ClampedArray-like RGBA (or array of [r,g,b]) at width*height.
   Returns an array of unique {r,g,b,count} sampled colours. */
function collectColours(pixels, count){
  var map = new Map();
  for (var i=0;i<count;i++){
    var r,g,b;
    if (pixels instanceof Uint8ClampedArray || Array.isArray(pixels[0])===false && typeof pixels[0]==="number"){
      r=pixels[i*4]; g=pixels[i*4+1]; b=pixels[i*4+2];
      var a = pixels.length>=count*4 ? pixels[i*4+3] : 255;
      if (a!==undefined && a<128){ r=255; g=255; b=255; } /* transparent -> white */
    } else { var p=pixels[i]; r=p[0]; g=p[1]; b=p[2]; }
    var key=(r<<16)|(g<<8)|b;
    var e=map.get(key);
    if(e) e.count++; else map.set(key,{r:r,g:g,b:b,count:1});
  }
  return Array.from(map.values());
}

/* Median-cut quantization: split the colour box with the largest channel
   range at its weighted median, repeat until maxColours boxes (or no box
   can split). Returns representative colours [{r,g,b,count}] — count is the
   number of source pixels each representative stands for. */
function medianCut(colours, maxColours){
  function boxRange(box){
    var mn=[255,255,255], mx=[0,0,0];
    box.forEach(function(c){ var v=[c.r,c.g,c.b];
      for(var k=0;k<3;k++){ if(v[k]<mn[k])mn[k]=v[k]; if(v[k]>mx[k])mx[k]=v[k]; }});
    return [mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]];
  }
  var boxes=[colours.slice()];
  while(boxes.length<maxColours){
    var bi=-1, bch=0, brange=-1;
    for(var i=0;i<boxes.length;i++){
      if(boxes[i].length<2) continue;
      var rg=boxRange(boxes[i]), m=Math.max(rg[0],rg[1],rg[2]);
      if(m>brange){ brange=m; bi=i; bch=rg.indexOf(m); }
    }
    if(bi<0 || brange===0) break;
    var box=boxes.splice(bi,1)[0];
    var key=["r","g","b"][bch];
    box.sort(function(a,b){ return a[key]-b[key]; });
    var total=box.reduce(function(s,c){return s+c.count;},0), acc=0, split=box.length-1;
    for(var j=0;j<box.length;j++){ acc+=box[j].count; if(acc>=total/2){ split=j; break; } }
    if(split>=box.length-1) split=box.length-2;
    boxes.push(box.slice(0,split+1), box.slice(split+1));
  }
  return boxes.map(function(box){
    var t=0,r=0,g=0,b=0;
    box.forEach(function(c){ t+=c.count; r+=c.r*c.count; g+=c.g*c.count; b+=c.b*c.count; });
    return {r:Math.round(r/t), g:Math.round(g/t), b:Math.round(b/t), count:t};
  });
}

function quantize(pixels, count, maxColours){
  var colours = collectColours(pixels, count);
  if(colours.length<=maxColours) return colours.map(function(c){return {r:c.r,g:c.g,b:c.b,count:c.count};});
  return medianCut(colours, maxColours);
}

function nearestRep(reps, r, g, b, cache){
  var key=(r<<16)|(g<<8)|b;
  var hit=cache.get(key); if(hit!==undefined) return hit;
  var bi=0, bd=Infinity;
  for(var i=0;i<reps.length;i++){
    var dr=r-reps[i].r, dg=g-reps[i].g, db=b-reps[i].b;
    /* weighted RGB distance (human eye is most sensitive to green) */
    var d=0.30*dr*dr+0.59*dg*dg+0.11*db*db;
    if(d<bd){bd=d;bi=i;}
  }
  cache.set(key,bi); return bi;
}

/* Build a stitch pattern from RGBA pixels at gridW x gridH.
   Returns {width,height,grid:[dmcIndex...], colours:[{dmc,count,symbol}]} */
function buildPattern(pixels, gridW, gridH, maxColours){
  var reps = quantize(pixels, gridW*gridH, maxColours);
  /* Map each representative to its nearest DMC colour; merge reps that land
     on the same DMC colour. */
  var dmcByRep = reps.map(function(rp){ return nearestDMCf(rp.r,rp.g,rp.b); });
  var cache = new Map(), grid = new Array(gridW*gridH);
  var usedOrder = [], usedIdx = new Map();
  for(var i=0;i<gridW*gridH;i++){
    var r,g,b;
    if(typeof pixels[0]==="number"){ r=pixels[i*4]; g=pixels[i*4+1]; b=pixels[i*4+2];
      if(pixels[i*4+3]!==undefined && pixels[i*4+3]<128){ r=255;g=255;b=255; } }
    else { r=pixels[i][0]; g=pixels[i][1]; b=pixels[i][2]; }
    var rep = nearestRep(reps, r, g, b, cache);
    var dmc = dmcByRep[rep];
    var di = DMC_LIST.indexOf(dmc);
    if(!usedIdx.has(di)){ usedIdx.set(di, usedOrder.length); usedOrder.push(di); }
    grid[i]=usedIdx.get(di);
  }
  var counts = new Array(usedOrder.length).fill(0);
  grid.forEach(function(ci){ counts[ci]++; });
  var colours = usedOrder.map(function(di, i){
    var d = DMC_LIST[di];
    return { code:d.code, name:d.name, hex:d.hex, count:counts[i], symbol:SYMBOLS[i%SYMBOLS.length],
             skeins: Math.max(1, Math.ceil(counts[i]/STITCHES_PER_SKEIN_EST)),
             skeinsExact: Math.round((counts[i]/STITCHES_PER_SKEIN_EST)*100)/100 };
  });
  return { width:gridW, height:gridH, grid:grid, colours:colours };
}

/* Finished size: stitches / fabric count = inches; cm = inches * 2.54. */
function finishedSize(stitches, fabricCount){
  var inches = stitches/fabricCount;
  return { inches: Math.round(inches*100)/100, cm: Math.round(inches*2.54*100)/100 };
}

function patternToJSON(p){
  return JSON.stringify({ app:"StitchPix", version:1, width:p.width, height:p.height,
    colours:p.colours.map(function(c){return {code:c.code,name:c.name,hex:c.hex,count:c.count,symbol:c.symbol};}),
    grid:p.grid });
}
function patternFromJSON(text){
  var o = JSON.parse(text);
  if(!o || o.app!=="StitchPix" || !Array.isArray(o.grid) || o.grid.length!==o.width*o.height) throw new Error("Not a StitchPix pattern");
  o.colours.forEach(function(c,i){ if(!c.symbol) c.symbol=SYMBOLS[i%SYMBOLS.length];
    c.skeins=Math.max(1,Math.ceil(c.count/STITCHES_PER_SKEIN_EST)); });
  return { width:o.width, height:o.height, grid:o.grid, colours:o.colours };
}

if (typeof module!=="undefined" && module.exports){
  module.exports={SYMBOLS:SYMBOLS,STITCHES_PER_SKEIN_EST:STITCHES_PER_SKEIN_EST,SKEIN_LENGTH_M:SKEIN_LENGTH_M,
    collectColours:collectColours,medianCut:medianCut,quantize:quantize,buildPattern:buildPattern,
    finishedSize:finishedSize,patternToJSON:patternToJSON,patternFromJSON:patternFromJSON};
}
