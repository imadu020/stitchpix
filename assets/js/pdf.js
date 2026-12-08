/* StitchPix PDF export — hand-rolled PDF (no external library), lazy-loaded
   by app.js on the first "Download PDF" click only. Each page is rendered
   entirely as one canvas image (chart + header + legend where applicable)
   and embedded as a JPEG (DCTDecode XObject) on an A4 page.
   Page 1: overview chart fitted to the page, with grid numbers + full legend.
   Following pages: chart tiles at 20px/cell with "Rows a–b · Cols c–d"
   headers and page numbers. */
"use strict";
window.StitchPixPDF = (function(){
  var PW = 1240, PH = 1754; /* A4 at ~150 dpi */
  var A4W = 595.28, A4H = 841.89;

  function lumOf(hex){
    var r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    return 0.299*r+0.587*g+0.114*b;
  }
  /* Draw chart cells with top-left at (ox,oy). opts: {numbers, centre} */
  function drawChart(x, pat, ox, oy, cell, view, opts){
    opts = opts || {};
    for(var gy=0; gy<pat.height; gy++){
      for(var gx=0; gx<pat.width; gx++){
        var ci = pat.grid[gy*pat.width+gx];
        if(ci<0){ x.fillStyle="#fdfdf6"; x.fillRect(ox+gx*cell, oy+gy*cell, cell, cell); continue; }
        var c = pat.colours[ci];
        if(view==="symbol"){
          x.fillStyle="#ffffff"; x.fillRect(ox+gx*cell, oy+gy*cell, cell, cell);
          x.fillStyle="#222"; x.font="bold "+Math.max(7,cell-3)+"px sans-serif";
          x.textAlign="center"; x.textBaseline="middle";
          x.fillText(c.symbol, ox+gx*cell+cell/2, oy+gy*cell+cell/2+0.5);
        } else {
          x.fillStyle=c.hex; x.fillRect(ox+gx*cell, oy+gy*cell, cell, cell);
          if(view==="both"){
            x.fillStyle = lumOf(c.hex)>150 ? "#222" : "#fff";
            x.font="bold "+Math.max(7,cell-3)+"px sans-serif";
            x.textAlign="center"; x.textBaseline="middle";
            x.fillText(c.symbol, ox+gx*cell+cell/2, oy+gy*cell+cell/2+0.5);
          }
        }
      }
    }
    x.strokeStyle="rgba(0,0,0,0.16)"; x.lineWidth=1; x.beginPath();
    for(var i=0;i<=pat.width;i++){ x.moveTo(ox+i*cell+0.5, oy); x.lineTo(ox+i*cell+0.5, oy+pat.height*cell); }
    for(var j=0;j<=pat.height;j++){ x.moveTo(ox, oy+j*cell+0.5); x.lineTo(ox+pat.width*cell, oy+j*cell+0.5); }
    x.stroke();
    x.strokeStyle="rgba(0,0,0,0.45)"; x.beginPath();
    for(var a=0;a<=pat.width;a+=10){ x.moveTo(ox+a*cell+0.5, oy); x.lineTo(ox+a*cell+0.5, oy+pat.height*cell); }
    for(var b=0;b<=pat.height;b+=10){ x.moveTo(ox, oy+b*cell+0.5); x.lineTo(ox+pat.width*cell, oy+b*cell+0.5); }
    x.stroke();
    if(opts.numbers){
      x.fillStyle="#333"; x.font="bold 13px sans-serif"; x.textAlign="center"; x.textBaseline="bottom";
      for(var cx=9; cx<pat.width; cx+=10) x.fillText(String(cx+1), ox+cx*cell+cell/2, oy-4);
      x.textAlign="right"; x.textBaseline="middle";
      for(var cy=9; cy<pat.height; cy+=10) x.fillText(String(cy+1), ox-6, oy+cy*cell+cell/2);
    }
    if(opts.centre){
      var mx = Math.floor(pat.width/2), my = Math.floor(pat.height/2);
      x.strokeStyle="#d42a1e"; x.lineWidth=2; x.beginPath();
      x.moveTo(ox+mx*cell+cell/2, oy-14); x.lineTo(ox+mx*cell+cell/2, oy);
      x.moveTo(ox+mx*cell+cell/2, oy+pat.height*cell); x.lineTo(ox+mx*cell+cell/2, oy+pat.height*cell+14);
      x.moveTo(ox-14, oy+my*cell+cell/2); x.lineTo(ox, oy+my*cell+cell/2);
      x.moveTo(ox+pat.width*cell, oy+my*cell+cell/2); x.lineTo(ox+pat.width*cell+14, oy+my*cell+cell/2);
      x.stroke();
    }
  }
  function drawLegend(x, pat, ox, oy, width){
    var rowH = 30, cols = pat.colours.length>14 ? 2 : 1;
    var colW = width/cols, perCol = Math.ceil(pat.colours.length/cols);
    x.font="16px sans-serif"; x.textAlign="left"; x.textBaseline="middle";
    pat.colours.forEach(function(c, i){
      var col = Math.floor(i/perCol), row = i%perCol;
      var rx = ox+col*colW, ry = oy+row*rowH;
      x.fillStyle=c.hex; x.fillRect(rx, ry-11, 22, 22);
      x.strokeStyle="rgba(0,0,0,.35)"; x.strokeRect(rx+0.5, ry-10.5, 22, 22);
      x.fillStyle="#1c2416";
      var exact = (c.count>0 && c.skeinsExact<0.01) ? "<0.01" : c.skeinsExact;
      x.fillText(c.symbol+"  DMC "+c.code+" — "+c.name+"  ·  "+c.count+" st  ·  ≈"+c.skeins+" skeins ("+exact+")", rx+30, ry);
    });
    return Math.ceil(pat.colours.length/cols)*rowH;
  }
  function pageCanvas(){
    var c=document.createElement("canvas"); c.width=PW; c.height=PH;
    var x=c.getContext("2d");
    x.fillStyle="#ffffff"; x.fillRect(0,0,PW,PH);
    x.fillStyle="#1c2416";
    return [c,x];
  }
  function header(x, pat, fabric, title, sub){
    var sw=finishedSize(pat.width,fabric), sh=finishedSize(pat.height,fabric);
    x.fillStyle="#33691E"; x.fillRect(0,0,PW,10);
    x.fillStyle="#1c2416"; x.font="bold 34px sans-serif"; x.textAlign="left"; x.textBaseline="alphabetic";
    x.fillText(title, 60, 64);
    x.font="20px sans-serif"; x.fillStyle="#44513a";
    x.fillText(pat.width+" × "+pat.height+" stitches · "+pat.colours.length+" colours · finished "+
      sw.inches+" × "+sh.inches+" in ("+sw.cm+" × "+sh.cm+" cm) on "+fabric+"-count fabric", 60, 98);
    if(sub){ x.font="18px sans-serif"; x.fillText(sub, 60, 128); }
  }
  function jpegBytes(canvas){
    var url = canvas.toDataURL("image/jpeg", 0.92);
    var bin = atob(url.slice(url.indexOf(",")+1));
    var bytes = new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    return bytes;
  }
  function buildPDF(images){
    var parts = [], offset = 0;
    function push(data){
      if(typeof data==="string"){
        var b=new Uint8Array(data.length);
        for(var i=0;i<data.length;i++) b[i]=data.charCodeAt(i)&0xff;
        data=b;
      }
      parts.push(data); offset += data.length;
    }
    var n = images.length;
    var pageObj = function(i){ return 3+i*3; };
    var offsets = {};
    push("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
    offsets[1]=offset; push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    var kids = images.map(function(_,i){ return pageObj(i)+" 0 R"; }).join(" ");
    offsets[2]=offset; push("2 0 obj\n<< /Type /Pages /Kids ["+kids+"] /Count "+n+" >>\nendobj\n");
    images.forEach(function(img, i){
      var po=pageObj(i), co=po+1, io=po+2;
      offsets[po]=offset;
      push(po+" 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+A4W+" "+A4H+"] "+
        "/Resources << /XObject << /Im"+i+" "+io+" 0 R >> >> /Contents "+co+" 0 R >>\nendobj\n");
      var content = "q "+A4W+" 0 0 "+A4H+" 0 0 cm /Im"+i+" Do Q\n";
      offsets[co]=offset;
      push(co+" 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"endstream\nendobj\n");
      offsets[io]=offset;
      push(io+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+PW+" /Height "+PH+
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+img.length+" >>\nstream\n");
      push(img); push("\nendstream\nendobj\n");
    });
    var xrefPos = offset;
    var total = 3 + n*3;
    var xref = "xref\n0 "+total+"\n0000000000 65535 f \n";
    for(var o=1;o<total;o++){
      var off = String(offsets[o]).padStart(10,"0");
      xref += off+" 00000 n \n";
    }
    push(xref);
    push("trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+xrefPos+"\n%%EOF\n");
    return new Blob(parts, {type:"application/pdf"});
  }
  function generate(pat, fabric, view){
    var pages = [];
    /* Page 1: overview + legend */
    var made = pageCanvas(), c1 = made[0], x1 = made[1];
    header(x1, pat, fabric, "StitchPix pattern", "");
    var margin = 56, top = 190;
    var availW = PW - margin*2 - 30, availH = 980;
    var cell = Math.max(3, Math.min(26, Math.floor(Math.min(availW/pat.width, availH/pat.height))));
    var ox = margin + 26, oy = top + 26;
    drawChart(x1, pat, ox, oy, cell, view, {numbers:true, centre:true});
    var ly = oy + pat.height*cell + 44;
    x1.fillStyle="#1c2416"; x1.font="bold 24px sans-serif"; x1.textAlign="left";
    x1.fillText("Legend — floss, stitches, skeins (estimate)", margin, ly);
    drawLegend(x1, pat, margin, ly+34, PW-margin*2);
    pages.push(jpegBytes(c1));
    /* Tiles at 20px/cell */
    var tCell = 20, tMargin = 56;
    var colsPer = Math.max(1, Math.floor((PW - tMargin*2 - 30)/tCell));
    var rowsPer = Math.max(1, Math.floor((PH - 260 - 30)/tCell));
    var tiles = [];
    for(var ty=0; ty<pat.height; ty+=rowsPer) for(var tx=0; tx<pat.width; tx+=colsPer)
      tiles.push([tx, ty, Math.min(pat.width, tx+colsPer), Math.min(pat.height, ty+rowsPer)]);
    tiles.forEach(function(t, ti){
      var made2 = pageCanvas(), c = made2[0], x = made2[1];
      var sub = "Rows "+(t[1]+1)+"–"+t[3]+" · Cols "+(t[0]+1)+"–"+t[2]+" — page "+(ti+2)+" of "+(tiles.length+1);
      header(x, pat, fabric, "StitchPix pattern", sub);
      var subPat = { width:t[2]-t[0], height:t[3]-t[1], colours:pat.colours,
        grid:[] };
      for(var gy=t[1]; gy<t[3]; gy++) for(var gx=t[0]; gx<t[2]; gx++)
        subPat.grid.push(pat.grid[gy*pat.width+gx]);
      drawChart(x, subPat, tMargin+26, 190+26, tCell, view, {numbers:false, centre:false});
      /* tile coordinates: label the tile's own 10-grid with absolute numbers */
      x.fillStyle="#333"; x.font="bold 13px sans-serif"; x.textAlign="center"; x.textBaseline="bottom";
      for(var cx=9; cx<subPat.width; cx+=10)
        x.fillText(String(t[0]+cx+1), tMargin+26+cx*tCell+tCell/2, 190+26-4);
      x.textAlign="right"; x.textBaseline="middle";
      for(var cy=9; cy<subPat.height; cy+=10)
        x.fillText(String(t[1]+cy+1), tMargin+26-6, 190+26+cy*tCell+tCell/2);
      pages.push(jpegBytes(c));
    });
    return buildPDF(pages);
  }
  return { generate: generate };
})();
