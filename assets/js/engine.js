/* StitchPix engine — real median-cut colour quantization (medoid
   representatives), CIE Lab (CIE76) assignment to real DMC floss,
   area-averaged sampling, confetti cleanup, optional Floyd–Steinberg
   dithering, finished-size maths, stitch counts and skein estimates.
   Pure functions (no DOM) so the same code runs in the browser and in tests.
   Depends on dmc.js (DMC, nearestDMC, rgbToLab) when loaded in the browser;
   in Node tests it requires ./dmc.js. */
"use strict";
var _dmc = (typeof DMC!=="undefined") ? {DMC:DMC,nearestDMC:nearestDMC,rgbToLab:rgbToLab}
  : ((typeof require!=="undefined") ? require("./dmc.js") : null);
var DMC_LIST = _dmc.DMC, nearestDMCf = _dmc.nearestDMC, rgbToLabf = _dmc.rgbToLab;

var SYMBOLS = ["●","▲","■","◆","★","✚","♥","♦","♣","♠","✖","◉","◎","△","▽","◁","▷","⬟","⬢","✿","♞","♜","✦","✧","⬣","⬤","▣","▤","▥","▦","▧","▨","▩","♢","♤","♡","♧","✜","⬒","⬓"];
/* Skein estimate basis (labelled as an estimate on the site): one DMC skein
   is 8.7 m of 6-strand floss; stitching with 2 strands, a commonly used
   planning figure is roughly 1,500 full cross stitches per skein. It varies
   with fabric count, strand count and stitcher tension — an estimate only. */
var SKEIN_LENGTH_M = 8.7;
var STITCHES_PER_SKEIN_EST = 1500;

function pxAt(pixels, i){
  if (typeof pixels[0]==="number"){
    var a = pixels[i*4+3];
    if (a!==undefined && a<128) return [255,255,255]; /* transparent -> white */
    return [pixels[i*4], pixels[i*4+1], pixels[i*4+2]];
  }
  return [pixels[i][0], pixels[i][1], pixels[i][2]];
}

/* True per-cell area (box) averaging: downsample an iw x ih RGBA image to a
   w x h grid, weighting every source pixel by the fraction of it that falls
   inside each destination cell. Thin 1-2px features survive as lightened
   cells instead of vanishing the way a single drawImage resample can drop
   them (browser-dependent). Returns a Uint8ClampedArray (w*h*4). */
function sampleToGrid(rgba, iw, ih, w, h){
  var out = new Uint8ClampedArray(w*h*4);
  for (var gy=0; gy<h; gy++){
    var fy0 = gy*ih/h, fy1 = (gy+1)*ih/h;
    var sy0 = Math.floor(fy0), sy1 = Math.min(ih, Math.ceil(fy1));
    for (var gx=0; gx<w; gx++){
      var fx0 = gx*iw/w, fx1 = (gx+1)*iw/w;
      var sx0 = Math.floor(fx0), sx1 = Math.min(iw, Math.ceil(fx1));
      var r=0,g=0,b=0,a=0,tot=0;
      for (var sy=sy0; sy<sy1; sy++){
        var wy = Math.min(fy1, sy+1) - Math.max(fy0, sy); if (wy<=0) continue;
        for (var sx=sx0; sx<sx1; sx++){
          var wx = Math.min(fx1, sx+1) - Math.max(fx0, sx); if (wx<=0) continue;
          var wgt = wx*wy, si = (sy*iw+sx)*4;
          r += rgba[si]*wgt; g += rgba[si+1]*wgt; b += rgba[si+2]*wgt; a += rgba[si+3]*wgt; tot += wgt;
        }
      }
      var oi = (gy*w+gx)*4;
      if (tot>0){ out[oi]=r/tot; out[oi+1]=g/tot; out[oi+2]=b/tot; out[oi+3]=a/tot; }
    }
  }
  return out;
}

/* pixels: Uint8ClampedArray-like RGBA (or array of [r,g,b]) at width*height.
   Returns an array of unique {r,g,b,count} sampled colours. */
function collectColours(pixels, count){
  var map = new Map();
  for (var i=0;i<count;i++){
    var p = pxAt(pixels, i);
    var key=(p[0]<<16)|(p[1]<<8)|p[2];
    var e=map.get(key);
    if(e) e.count++; else map.set(key,{r:p[0],g:p[1],b:p[2],count:1});
  }
  return Array.from(map.values());
}

/* Median-cut quantization: split the colour box with the largest channel
   range at its weighted median, repeat until maxColours boxes (or no box
   can split). Each box's representative is its MEDOID — the actual source
   colour in the box nearest the box mean — not the box average, so a
   representative is always a real colour from the photo. */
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
    var mr=r/t, mg=g/t, mb=b/t, best=null, bd=Infinity;
    box.forEach(function(c){
      var dr=c.r-mr, dg=c.g-mg, db=c.b-mb, d=dr*dr+dg*dg+db*db;
      if(d<bd){ bd=d; best=c; }
    });
    return {r:best.r, g:best.g, b:best.b, count:t};
  });
}

function quantize(pixels, count, maxColours){
  var colours = collectColours(pixels, count);
  if(colours.length<=maxColours) return colours.map(function(c){return {r:c.r,g:c.g,b:c.b,count:c.count};});
  return medianCut(colours, maxColours);
}

function labDist2(labA, labB){
  var dl=labA[0]-labB[0], da=labA[1]-labB[1], db=labA[2]-labB[2];
  return dl*dl+da*da+db*db;
}

/* Choose the DMC set (indices into DMC_LIST, at most maxColours):
   seed with the medoid representatives mapped to their nearest DMC colours,
   fill any budget freed by merged duplicates with the palette colour that
   most reduces the total Lab ΔE over the image's unique colours, then run
   swap-refinement passes (replace a chosen colour with an unused one while
   the total error keeps falling). Distances use a precomputed
   unique-colour x palette ΔE matrix, so this stays fast. */
function selectChosenSet(pixels, count, reps, maxColours){
  var seed = [], inSeed = new Set();
  reps.forEach(function(rp){
    var di = DMC_LIST.indexOf(nearestDMCf(rp.r, rp.g, rp.b));
    if(!inSeed.has(di)){ inSeed.add(di); seed.push(di); }
  });
  var uniques = collectColours(pixels, count);
  if(uniques.length <= maxColours) return seed;
  var sample = uniques;
  if(sample.length > 3500){
    var step = sample.length/3500, s = [];
    for(var i=0;i<sample.length;i+=step) s.push(sample[Math.floor(i)]);
    sample = s;
  }
  var U = sample.length, P = DMC_LIST.length;
  var dist = new Float32Array(U*P);
  for(var u=0;u<U;u++){
    var lab = rgbToLabf(sample[u].r, sample[u].g, sample[u].b);
    for(var p=0;p<P;p++) dist[u*P+p] = Math.sqrt(labDist2(lab, DMC_LIST[p].lab));
  }
  var wts = sample.map(function(c){ return c.count; });
  var chosen = seed.slice(), inCh = new Set(chosen);
  /* Greedy fill, using an incremental best-distance array: O(U) per candidate. */
  var bestDist = new Float32Array(U).fill(Infinity);
  function refreshBest(){
    bestDist.fill(Infinity);
    for(var u=0;u<U;u++) for(var k=0;k<chosen.length;k++){
      var d = dist[u*P+chosen[k]]; if(d<bestDist[u]) bestDist[u]=d;
    }
  }
  refreshBest();
  while(chosen.length < maxColours){
    var bestC = -1, bestCost = Infinity;
    for(var c=0;c<P;c++){
      if(inCh.has(c)) continue;
      var cost = 0;
      for(var u2=0;u2<U;u2++){ var dc = dist[u2*P+c]; cost += wts[u2]*(dc<bestDist[u2]?dc:bestDist[u2]); }
      if(cost < bestCost){ bestCost = cost; bestC = c; }
    }
    if(bestC<0) break;
    chosen.push(bestC); inCh.add(bestC);
    for(var u3=0;u3<U;u3++){ var dn = dist[u3*P+bestC]; if(dn<bestDist[u3]) bestDist[u3]=dn; }
  }
  /* Swap refinement: per pass, precompute each unique colour's best and
     second-best chosen distances so a trial swap costs O(U) per candidate. */
  for(var pass=0; pass<2; pass++){
    var b1 = new Float32Array(U).fill(Infinity), b2 = new Float32Array(U).fill(Infinity), bIdx = new Int32Array(U);
    for(var u4=0;u4<U;u4++){
      for(var k2=0;k2<chosen.length;k2++){
        var dd = dist[u4*P+chosen[k2]];
        if(dd<b1[u4]){ b2[u4]=b1[u4]; b1[u4]=dd; bIdx[u4]=k2; }
        else if(dd<b2[u4]){ b2[u4]=dd; }
      }
    }
    var improved = false;
    for(var ci=0; ci<chosen.length; ci++){
      var curCost = 0;
      for(var u5=0;u5<U;u5++) curCost += wts[u5]*b1[u5];
      var bSwap = -1, bCost = curCost;
      for(var c2=0;c2<P;c2++){
        if(inCh.has(c2)) continue;
        var tc = 0;
        for(var u6=0;u6<U;u6++){
          var without = (bIdx[u6]===ci) ? b2[u6] : b1[u6];
          var dc2 = dist[u6*P+c2];
          tc += wts[u6]*(dc2<without?dc2:without);
        }
        if(tc < bCost - 0.5){ bCost = tc; bSwap = c2; }
      }
      if(bSwap>=0){
        inCh.delete(chosen[ci]); chosen[ci]=bSwap; inCh.add(bSwap); improved = true;
        for(var u7=0;u7<U;u7++){
          var dNew = dist[u7*P+bSwap];
          if(bIdx[u7]===ci){ /* removed colour was the best: rebuild this row */
            var nb1=Infinity, nb2=Infinity, nIdx=0;
            for(var k3=0;k3<chosen.length;k3++){ var d3=dist[u7*P+chosen[k3]];
              if(d3<nb1){ nb2=nb1; nb1=d3; nIdx=k3; } else if(d3<nb2){ nb2=d3; } }
            b1[u7]=nb1; b2[u7]=nb2; bIdx[u7]=nIdx;
          } else if(dNew<b1[u7]){ b2[u7]=b1[u7]; b1[u7]=dNew; bIdx[u7]=ci; }
          else if(dNew<b2[u7]){ b2[u7]=dNew; }
        }
      }
    }
    if(!improved) break;
  }
  return chosen;
}

/* Build a stitch pattern from RGBA pixels at gridW x gridH.
   Assignment stage: representatives map to their nearest DMC colours (the
   chosen set, colour limit never exceeded), then EVERY pixel is assigned to
   its nearest chosen-DMC colour by CIE Lab ΔE — so no cell is stuck with a
   wrong-hue representative when a chosen floss matches it far better.
   opts.dither: Floyd–Steinberg error diffusion in RGB space (nearest chosen
   DMC still picked by Lab ΔE per pixel).
   Returns {width,height,grid:[colourIndex...], colours:[{...}]} */
function buildPattern(pixels, gridW, gridH, maxColours, opts){
  opts = opts || {};
  var reps = quantize(pixels, gridW*gridH, maxColours);
  var chosenIdx = selectChosenSet(pixels, gridW*gridH, reps, maxColours);
  var chosen = chosenIdx.map(function(di){ return DMC_LIST[di]; });
  var n = gridW*gridH, grid = new Array(n);
  var cache = new Map();
  function nearestChosen(r, g, b){
    var key=((r&255)<<16)|((g&255)<<8)|(b&255);
    var hit = cache.get(key); if(hit!==undefined) return hit;
    var lab = rgbToLabf(r, g, b), bi=0, bd=Infinity;
    for(var i=0;i<chosen.length;i++){
      var d = labDist2(lab, chosen[i].lab);
      if(d<bd){ bd=d; bi=i; }
    }
    cache.set(key, bi); return bi;
  }
  if(opts.dither){
    var work = new Float32Array(n*3);
    for(var i=0;i<n;i++){ var p0=pxAt(pixels,i); work[i*3]=p0[0]; work[i*3+1]=p0[1]; work[i*3+2]=p0[2]; }
    for(var y=0;y<gridH;y++){
      for(var x=0;x<gridW;x++){
        var idx=y*gridW+x;
        var r=Math.max(0,Math.min(255,Math.round(work[idx*3]))),
            g=Math.max(0,Math.min(255,Math.round(work[idx*3+1]))),
            b=Math.max(0,Math.min(255,Math.round(work[idx*3+2])));
        var ci = nearestChosen(r,g,b);
        grid[idx]=ci;
        var cRgb = chosen[ci].rgb;
        var er=work[idx*3]-cRgb[0], eg=work[idx*3+1]-cRgb[1], eb=work[idx*3+2]-cRgb[2];
        var nb=[[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]];
        for(var k=0;k<nb.length;k++){
          var nx=x+nb[k][0], ny=y+nb[k][1];
          if(nx<0||nx>=gridW||ny>=gridH) continue;
          var ni=(ny*gridW+nx)*3, f=nb[k][2];
          work[ni]+=er*f; work[ni+1]+=eg*f; work[ni+2]+=eb*f;
        }
      }
    }
  } else {
    for(var j=0;j<n;j++){
      var p = pxAt(pixels, j);
      grid[j] = nearestChosen(p[0], p[1], p[2]);
    }
  }
  var colours = chosen.map(function(d, i){
    return { code:d.code, name:d.name, hex:d.hex, count:0, symbol:SYMBOLS[i%SYMBOLS.length],
             skeins:1, skeinsExact:0 };
  });
  var pat = { width:gridW, height:gridH, grid:grid, colours:colours };
  recountPattern(pat);
  return pat;
}

/* Single source of truth for counts: recount every colour from the grid,
   recompute skein figures, drop colours with 0 stitches (their grid cells
   cannot exist, so dropping is safe) and remap grid indices. Cells holding
   -1 are "no stitch" (erased) and are never counted. Remaining colours keep
   their stored symbols. Mutates and returns the pattern. */
function recountPattern(pat){
  var counts = new Array(pat.colours.length).fill(0);
  pat.grid.forEach(function(ci){ if(ci>=0 && ci<counts.length) counts[ci]++; });
  var remap = new Array(pat.colours.length).fill(-1), kept = [];
  pat.colours.forEach(function(c, i){
    if(counts[i]>0){
      remap[i]=kept.length;
      c.count=counts[i];
      c.skeins=Math.max(1, Math.ceil(counts[i]/STITCHES_PER_SKEIN_EST));
      c.skeinsExact=Math.round((counts[i]/STITCHES_PER_SKEIN_EST)*100)/100;
      kept.push(c);
    }
  });
  pat.grid = pat.grid.map(function(ci){ return ci<0 ? -1 : remap[ci]; });
  pat.colours = kept;
  return pat;
}

/* Confetti cleanup: a cell flips to a neighbour colour only if, in its 3x3
   neighbourhood, its own colour occurs exactly once AND one other colour
   holds at least 6 of the other 8 cells. Max 2 passes. By construction this
   cannot alter a 2-colour checkerboard (own colour occurs 4-5 times) or a
   1px line (own colour occurs at least 3 times along the line). */
function cleanConfetti(pat, passes){
  var maxPasses = (passes===undefined ? 2 : passes);
  for(var pass=0; pass<maxPasses; pass++){
    var src = pat.grid.slice(), changed = false;
    for(var y=0;y<pat.height;y++){
      for(var x=0;x<pat.width;x++){
        var idx=y*pat.width+x, own=src[idx];
        if(own<0) continue;
        var tally = new Map(), others=0;
        for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){
          if(dx===0&&dy===0) continue;
          var nx=x+dx, ny=y+dy;
          if(nx<0||ny<0||nx>=pat.width||ny>=pat.height) continue;
          var v=src[ny*pat.width+nx]; others++;
          tally.set(v,(tally.get(v)||0)+1);
        }
        if((tally.get(own)||0)>0) continue; /* own colour appears again nearby */
        var bestC=-1, bestN=0;
        tally.forEach(function(cnt, col){ if(col>=0 && cnt>bestN){ bestN=cnt; bestC=col; } });
        if(bestC>=0 && bestN>=6 && others>=6){
          pat.grid[idx]=bestC; changed=true;
        }
      }
    }
    if(!changed) break;
  }
  recountPattern(pat);
  return pat;
}

/* Finished size: stitches / fabric count = inches; cm = inches * 2.54. */
function finishedSize(stitches, fabricCount){
  var inches = stitches/fabricCount;
  return { inches: Math.round(inches*100)/100, cm: Math.round(inches*2.54*100)/100 };
}

/* Mirror the chart left-right (for iron-on transfers / facing pairs).
   Colours and counts are untouched; only cell positions move. */
function flipPattern(pat){
  var g = new Array(pat.grid.length);
  for (var y=0; y<pat.height; y++)
    for (var x=0; x<pat.width; x++)
      g[y*pat.width + (pat.width-1-x)] = pat.grid[y*pat.width + x];
  pat.grid = g;
  return pat;
}

/* Rotate the chart 90 degrees clockwise: width and height swap. */
function rotatePattern(pat){
  var w = pat.width, h = pat.height, g = new Array(pat.grid.length);
  for (var y=0; y<h; y++)
    for (var x=0; x<w; x++)
      g[x*h + (h-1-y)] = pat.grid[y*w + x];
  pat.width = h; pat.height = w; pat.grid = g;
  return pat;
}

/* Vector chart export: one rect per stitch plus a text legend, so the SVG
   scales cleanly for print. view: "colour" | "symbol" | "both". */
function patternToSVG(pat, view){
  var cell = 20, pad = 16, head = 56, rowH = 26;
  var W = pad*2 + pat.width*cell;
  var H = head + pat.height*cell + 34 + pat.colours.length*rowH + pad;
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
  var out = ['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+
             '" viewBox="0 0 '+W+' '+H+'" font-family="sans-serif">',
             '<rect width="'+W+'" height="'+H+'" fill="#ffffff"/>',
             '<text x="'+pad+'" y="26" font-size="20" font-weight="bold" fill="#1c2416">StitchPix pattern — '+
               pat.width+'x'+pat.height+' stitches</text>',
             '<text x="'+pad+'" y="46" font-size="13" fill="#44513a">One square = one full cross stitch. Floss shades are screen approximations.</text>'];
  for (var y=0; y<pat.height; y++){
    for (var x=0; x<pat.width; x++){
      var ci = pat.grid[y*pat.width+x];
      var rx = pad + x*cell, ry = head + y*cell;
      if (ci < 0){
        out.push('<rect x="'+rx+'" y="'+ry+'" width="'+cell+'" height="'+cell+'" fill="#fdfdf6"/>');
        continue;
      }
      var c = pat.colours[ci];
      out.push('<rect x="'+rx+'" y="'+ry+'" width="'+cell+'" height="'+cell+'" fill="'+
               (view==="symbol" ? "#ffffff" : c.hex)+'"/>');
      if (view==="symbol" || view==="both"){
        var fill = "#222222";
        if (view==="both"){
          var rgb = [parseInt(c.hex.slice(1,3),16), parseInt(c.hex.slice(3,5),16), parseInt(c.hex.slice(5,7),16)];
          fill = (0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2]) > 150 ? "#222222" : "#ffffff";
        }
        out.push('<text x="'+(rx+cell/2)+'" y="'+(ry+cell/2+5)+'" font-size="14" font-weight="bold" text-anchor="middle" fill="'+fill+'">'+esc(c.symbol)+'</text>');
      }
    }
  }
  /* grid lines: light every stitch, stronger every 10 */
  var d = "", d10 = "";
  for (var i=0; i<=pat.width; i++){
    var lx = pad + i*cell;
    (i%10===0 ? d10 += "M"+lx+" "+head+"V"+(head+pat.height*cell) : d += "M"+lx+" "+head+"V"+(head+pat.height*cell));
  }
  for (var j=0; j<=pat.height; j++){
    var ly = head + j*cell;
    (j%10===0 ? d10 += "M"+pad+" "+ly+"H"+(pad+pat.width*cell) : d += "M"+pad+" "+ly+"H"+(pad+pat.width*cell));
  }
  out.push('<path d="'+d+'" stroke="rgba(0,0,0,0.14)" stroke-width="1" fill="none"/>');
  out.push('<path d="'+d10+'" stroke="rgba(0,0,0,0.4)" stroke-width="1" fill="none"/>');
  var ly0 = head + pat.height*cell + 30;
  out.push('<text x="'+pad+'" y="'+ly0+'" font-size="17" font-weight="bold" fill="#1c2416">Legend</text>');
  pat.colours.forEach(function(c, i){
    var ry = ly0 + 14 + i*rowH;
    out.push('<rect x="'+pad+'" y="'+(ry-13)+'" width="18" height="18" fill="'+c.hex+'" stroke="rgba(0,0,0,0.35)"/>');
    out.push('<text x="'+(pad+26)+'" y="'+ry+'" font-size="15" fill="#1c2416">'+
      esc(c.symbol)+"  DMC "+esc(c.code)+" — "+esc(c.name)+"  ·  "+c.count+" stitches</text>");
  });
  out.push("</svg>");
  return out.join("\n");
}

function patternToJSON(p){
  return JSON.stringify({ app:"StitchPix", version:1, width:p.width, height:p.height,
    colours:p.colours.map(function(c){return {code:c.code,name:c.name,hex:c.hex,count:c.count,symbol:c.symbol,skeins:c.skeins,skeinsExact:c.skeinsExact};}),
    grid:p.grid });
}
function patternFromJSON(text){
  var o = (typeof text==="string") ? JSON.parse(text) : text;
  if(!o || o.app!=="StitchPix" || !Array.isArray(o.grid) || !Array.isArray(o.colours) ||
     o.grid.length!==o.width*o.height) throw new Error("Not a StitchPix pattern");
  o.grid.forEach(function(v){
    if(!Number.isInteger(v) || v<-1 || v>=o.colours.length) throw new Error("Pattern grid index out of range");
  });
  var colours = o.colours.map(function(c, i){
    if(!c || typeof c.code!=="string" || typeof c.hex!=="string") throw new Error("Bad colour entry");
    return { code:c.code, name:(typeof c.name==="string"?c.name:""), hex:c.hex,
             count:0, symbol:c.symbol||SYMBOLS[i%SYMBOLS.length], skeins:1, skeinsExact:0 };
  });
  /* Never trust stored counts: recount everything from the grid. */
  var pat = { width:o.width, height:o.height, grid:o.grid.slice(), colours:colours };
  recountPattern(pat);
  return pat;
}

if (typeof module!=="undefined" && module.exports){
  module.exports={SYMBOLS:SYMBOLS,STITCHES_PER_SKEIN_EST:STITCHES_PER_SKEIN_EST,SKEIN_LENGTH_M:SKEIN_LENGTH_M,
    collectColours:collectColours,medianCut:medianCut,quantize:quantize,buildPattern:buildPattern,selectChosenSet:selectChosenSet,
    sampleToGrid:sampleToGrid,cleanConfetti:cleanConfetti,recountPattern:recountPattern,
    finishedSize:finishedSize,patternToJSON:patternToJSON,patternFromJSON:patternFromJSON,
    flipPattern:flipPattern,rotatePattern:rotatePattern,patternToSVG:patternToSVG};
}
