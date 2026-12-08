/* StitchPix — DMC stranded-cotton palette (subset shipped with this site).
   Floss numbers and colour names are the real DMC stranded-cotton range;
   hex values are SCREEN APPROXIMATIONS for display/matching only — always
   check against a physical DMC shade card before buying floss.
   This is a curated subset (see DMC_PALETTE.length), NOT the full DMC range.
   Hex corrections (8 Dec 2026): DMC 554 = #DBB3CB and DMC 3033 = #E3D8CC,
   sourced from the published DMC-to-RGB conversion chart at
   https://dmc.crazyartzone.com/ (554: RGB 219,179,203; 3033: RGB 227,216,204).
   The previous values duplicated 210 (#C4A8D8) and 842 (#D8C8B4) exactly, so
   554 and 3033 could never be matched, not even by their own colour. */
"use strict";
var DMC_PALETTE = [
["Blanc","White","#FFFFFF"],["B5200","Snow White","#FAFAF5"],["ECRU","Ecru","#D8CBB0"],
["208","Very Dark Lavender","#835EA8"],["209","Dark Lavender","#A583C7"],["210","Medium Lavender","#C4A8D8"],["211","Light Lavender","#DCCCE8"],
["221","Very Dark Shell Pink","#8A2F3B"],["223","Medium Shell Pink","#A35D68"],["224","Very Light Shell Pink","#E3B7B0"],["225","Ultra Very Light Shell Pink","#F2D7D0"],
["300","Very Dark Mahogany","#63300F"],["301","Medium Mahogany","#A85B32"],["304","Medium Christmas Red","#9E2A3C"],["310","Black","#000000"],
["311","Medium Navy Blue","#2E4A73"],["312","Very Dark Baby Blue","#2F5D8A"],["315","Medium Dark Antique Mauve","#81495E"],["316","Medium Antique Mauve","#B06A80"],
["317","Pewter Gray","#767676"],["318","Light Steel Gray","#8E8E8E"],["319","Very Dark Pistachio Green","#1F5C3D"],["320","Medium Pistachio Green","#629460"],
["321","Christmas Red","#BA2740"],["322","Dark Baby Blue","#5C84AE"],["326","Very Dark Rose","#A62B45"],["327","Dark Violet","#5E3A96"],
["333","Very Dark Blue Violet","#463A70"],["334","Medium Baby Blue","#7396C0"],["335","Rose","#D85C70"],["336","Navy Blue","#2B3A67"],
["340","Medium Blue Violet","#8B7EC8"],["341","Light Blue Violet","#B7B3E0"],["347","Very Dark Salmon","#B03A48"],["349","Dark Coral","#C12A30"],
["350","Medium Coral","#D94F4F"],["351","Coral","#E88B7D"],["352","Light Coral","#F2A49A"],["353","Peach","#F6C6B3"],
["355","Dark Terra Cotta","#A85A41"],["356","Medium Terra Cotta","#C07B5E"],["367","Dark Pistachio Green","#3F6F57"],["368","Light Pistachio Green","#A8C3A0"],
["369","Very Light Pistachio Green","#D3E4C5"],["370","Medium Mustard","#A98A3F"],["371","Mustard","#C0A062"],["372","Light Mustard","#D6BE8A"],
["400","Dark Mahogany","#8A4A22"],["402","Very Light Mahogany","#DDA07A"],["407","Dark Desert Sand","#A97A5B"],["413","Dark Pewter Gray","#565656"],
["414","Dark Steel Gray","#6E6E6E"],["415","Pearl Gray","#C8C8C8"],["420","Dark Hazelnut Brown","#8A6A42"],["422","Light Hazelnut Brown","#C19A6B"],
["433","Medium Brown","#7A4A21"],["434","Light Brown","#A9743F"],["435","Very Light Brown","#C08A5A"],["436","Tan","#D2A679"],["437","Light Tan","#E3C09A"],
["444","Dark Lemon","#EFC20E"],["445","Light Lemon","#F7E98A"],["469","Avocado Green","#5F7247"],["470","Light Avocado Green","#7A8F5A"],
["471","Very Light Avocado Green","#A3B18A"],["472","Ultra Light Avocado Green","#D8E2B8"],["498","Dark Christmas Red","#9E1B32"],
["500","Very Dark Blue Green","#18453B"],["501","Dark Blue Green","#2E6B5E"],["502","Medium Blue Green","#4E8577"],["504","Very Light Blue Green","#A8C8BC"],
["517","Dark Wedgwood","#2F5468"],["518","Light Wedgwood","#4E7A94"],["519","Sky Blue","#7EA8BE"],["520","Dark Fern Green","#4E6636"],
["522","Fern Green","#7A8B6F"],["523","Light Fern Green","#A8B39A"],["524","Very Light Fern Green","#C4CDB8"],["535","Ash Gray","#636363"],
["543","Ultra Very Light Beige Brown","#E8DCC8"],["550","Very Dark Violet","#5B2A6E"],["552","Medium Violet","#7E4A90"],["553","Violet","#9B6BB5"],["554","Light Violet","#DBB3CB"],
["561","Very Dark Jade","#25604F"],["562","Medium Jade","#4C8A73"],["563","Light Jade","#7FB3A0"],["564","Very Light Jade","#A8D0BE"],
["580","Dark Moss Green","#5C6B35"],["581","Moss Green","#7A8B4F"],["597","Turquoise","#4595A8"],["598","Light Turquoise","#7FB8C4"],
["600","Very Dark Cranberry","#A82C50"],["601","Dark Cranberry","#C04070"],["602","Medium Cranberry","#D87093"],["603","Cranberry","#E89BB4"],
["604","Light Cranberry","#F2C4D0"],["605","Very Light Cranberry","#F8DCE4"],["606","Bright Orange-Red","#D93A2B"],["608","Bright Orange","#E67A2E"],
["610","Dark Drab Brown","#6B5138"],["612","Light Drab Brown","#B09A7E"],["632","Ultra Very Dark Desert Sand","#8A5A44"],
["640","Very Dark Beige Gray","#6B6257"],["644","Medium Beige Gray","#B5AEA6"],["645","Very Dark Beaver Gray","#585850"],["647","Medium Beaver Gray","#8E8E86"],["648","Light Beaver Gray","#B8B8B0"],
["666","Bright Christmas Red","#B81F2D"],["676","Light Old Gold","#E3C878"],["677","Very Light Old Gold","#F0E2B6"],["680","Dark Old Gold","#AD8B3F"],
["699","Christmas Green","#0A6C2F"],["700","Bright Christmas Green","#0E7A3A"],["701","Light Christmas Green","#2E9E5B"],["702","Kelly Green","#2FA44F"],
["703","Chartreuse","#7DBE5A"],["704","Bright Chartreuse","#9BD189"],["712","Cream","#F5EFE0"],["720","Dark Orange Spice","#C05A2E"],
["721","Medium Orange Spice","#D97B3F"],["722","Light Orange Spice","#E89B5E"],["725","Medium Light Topaz","#EFC65C"],["726","Light Topaz","#F7DC7A"],
["727","Very Light Topaz","#F9EDB8"],["728","Topaz","#DFAF37"],["729","Medium Old Gold","#C9A227"],["730","Very Dark Olive Green","#4C602E"],
["731","Dark Olive Green","#6B7F3A"],["732","Olive Green","#7A8B45"],["733","Medium Olive Green","#A3A86B"],["734","Light Olive Green","#C4C98F"],
["738","Very Light Tan","#E8CFA8"],["739","Ultra Very Light Tan","#F2E4C8"],["740","Tangerine","#EE8726"],["741","Medium Tangerine","#F09C2E"],
["742","Light Tangerine","#F7BE5A"],["743","Medium Yellow","#F7D774"],["744","Pale Yellow","#FAE588"],["745","Light Pale Yellow","#FCF0B3"],
["746","Off White","#F7F3E8"],["747","Very Light Sky Blue","#CDE7F0"],["754","Light Peach","#EFC3A4"],["758","Very Light Terra Cotta","#E8B4A0"],
["760","Salmon","#E59A8D"],["761","Light Salmon","#F2B8A8"],["762","Very Light Pearl Gray","#E8E8E8"],["772","Very Light Yellow Green","#DCE8BB"],
["775","Very Light Baby Blue","#D6EAF8"],["776","Medium Pink","#E79FB6"],["777","Very Dark Raspberry","#8A2A43"],["778","Very Light Antique Mauve","#D8A8B8"],
["780","Ultra Very Dark Topaz","#7A5C14"],["782","Dark Topaz","#A67C1A"],["783","Medium Topaz","#C99700"],["791","Very Dark Cornflower Blue","#303E6B"],
["792","Dark Cornflower Blue","#5B6FA6"],["793","Medium Cornflower Blue","#8A9CC4"],["794","Light Cornflower Blue","#B8C4E0"],["796","Dark Royal Blue","#1B365D"],
["797","Royal Blue","#24457E"],["798","Dark Delft Blue","#35618E"],["799","Medium Delft Blue","#5B84AE"],["800","Pale Delft Blue","#A8C4E0"],
["801","Dark Coffee Brown","#4A2F23"],["803","Ultra Very Dark Baby Blue","#1D4A73"],["806","Ultra Very Dark Turquoise","#256573"],["807","Peacock Blue","#2F7FA3"],
["809","Delft Blue","#7A9CC4"],["813","Light Blue","#A8C8E0"],["814","Dark Garnet","#701E2B"],["815","Medium Garnet","#8E2434"],["816","Garnet","#A62B3A"],
["817","Very Dark Coral Red","#A52A2A"],["818","Baby Pink","#F6DCE2"],["819","Light Baby Pink","#FAEEF0"],["820","Very Dark Royal Blue","#14264A"],
["822","Light Beige Gray","#EDE8DC"],["823","Dark Navy Blue","#1E2E52"],["824","Very Dark Teal Blue","#17555F"],["825","Dark Blue","#2A5A84"],
["826","Medium Blue","#4E7CA8"],["827","Very Light Blue","#C4DCE8"],["828","Ultra Very Light Blue","#E1F0F2"],["829","Very Dark Golden Brown","#6E4B1E"],
["832","Golden Brown","#C09A5A"],["838","Very Dark Beech Brown","#3A2A20"],["839","Dark Beech Brown","#5D4037"],["840","Medium Beech Brown","#8A6A52"],
["841","Light Beech Brown","#B09A84"],["842","Very Light Beech Brown","#D8C8B4"],["844","Ultra Dark Beaver Gray","#3A3A36"],["869","Very Dark Hazelnut Brown","#593F2E"],
["890","Ultra Dark Pistachio Green","#10402F"],["891","Dark Carnation","#CE4453"],["892","Medium Carnation","#E87A85"],["893","Light Carnation","#F2A8B0"],
["895","Very Dark Hunter Green","#1C4A2C"],["898","Very Dark Coffee Brown","#36251F"],["899","Medium Rose","#E87A90"],["900","Dark Burnt Orange","#B85A28"],
["904","Very Dark Parrot Green","#2B7A43"],["905","Dark Parrot Green","#3FA34D"],["907","Light Parrot Green","#A8D08D"],["909","Very Dark Emerald Green","#0B6B48"],
["910","Dark Emerald Green","#1E8A5A"],["912","Emerald Green","#3CB08A"],["927","Light Gray Green","#AFC0B4"],["930","Dark Antique Blue","#33546B"],
["932","Light Antique Blue","#8AA4B8"],["934","Black Avocado Green","#273B2B"],["938","Ultra Dark Coffee Brown","#2A1D16"],["939","Very Dark Navy Blue","#13233F"],
["943","Medium Aquamarine","#3FA08C"],["945","Tawny","#EFC39B"],["946","Medium Burnt Orange","#D96C2C"],["947","Red Orange","#E4653F"],
["948","Very Light Peach","#FCE8D5"],["950","Light Desert Sand","#DEC0A6"],["951","Light Tawny","#F6D7B8"],["954","Nile Green","#A8D8C0"],
["956","Geranium","#E57E8D"],["958","Dark Seagreen","#2A7F74"],["961","Dark Dusty Rose","#A85E6E"],["963","Ultra Very Light Dusty Rose","#F2DCE0"],
["964","Light Seagreen","#A8D8CE"],["967","Very Light Apricot","#FBE3D3"],["971","Pumpkin","#F28C28"],["972","Deep Canary","#EFB607"],["973","Bright Canary","#F5D90A"],
["986","Very Dark Forest Green","#1D3B27"],["988","Medium Forest Green","#4E7A52"],["991","Dark Aquamarine","#245E68"],["995","Dark Electric Blue","#26579B"],
["3031","Very Dark Mocha Brown","#3B2D20"],["3033","Very Light Mocha Brown","#E3D8CC"],["3051","Dark Green Gray","#44503F"],["3064","Desert Sand","#BE9978"],
["3072","Very Light Beaver Gray","#E4E4DE"],["3325","Light Baby Blue","#AECBEB"],["3326","Light Rose","#EFA9B8"],["3345","Dark Hunter Green","#1F5C3A"],
["3346","Hunter Green","#2E7D4F"],["3348","Light Yellow Green","#B8C98A"],["3364","Pine Green","#6B8A6B"],["3371","Black Brown","#1E1A16"],
["3607","Light Plum","#BF68A5"],["3687","Mauve","#A85A6E"],["3705","Dark Melon","#E06756"],["3712","Medium Salmon","#E68B79"],
["3721","Dark Shell Pink","#8C3742"],["3750","Very Dark Antique Blue","#22394E"],["3755","Baby Blue","#7CA6D0"],["3756","Ultra Very Light Baby Blue","#EEF6FA"],
["3770","Very Light Tawny","#FBEEDC"],["3774","Light Desert Sand","#EFD9C4"],["3777","Very Dark Terra Cotta","#8C3A2B"],["3782","Light Mocha Brown","#C4A88E"],
["3799","Very Dark Pewter Gray","#383838"],["3801","Very Dark Melon","#C6493B"],["3804","Dark Turquoise","#2C7A89"],["3807","Cornflower Blue","#6B84B8"],
["3810","Dark Turquoise","#3590A0"],["3812","Seagreen","#35957F"],["3818","Ultra Very Dark Emerald Green","#0A4A32"],["3820","Dark Straw","#D8A23E"],
["3823","Ultra Pale Yellow","#FCF8DC"],["3824","Light Apricot","#F7C6A5"],["3831","Dark Raspberry","#A42A43"],["3834","Dark Grape","#472A5C"],
["3837","Ultra Dark Lavender","#3B2A6B"],["3843","Electric Blue","#2F8FD0"],["3846","Light Bright Turquoise","#8AD8E0"],["3850","Dark Bright Green","#1D7A49"],
["3853","Dark Autumn Gold","#D7892C"],["3857","Dark Rosewood","#5D2A1D"],["3860","Cocoa","#7B5A4B"],["3865","Winter White","#F8F6F0"]
];
function hexToRgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}
function rgbToLab(r,g,b){
  function f(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
  var R=f(r),G=f(g),B=f(b);
  var X=(R*0.4124+G*0.3576+B*0.1805)/0.95047, Y=R*0.2126+G*0.7152+B*0.0722, Z=(R*0.0193+G*0.1192+B*0.9505)/1.08883;
  function g2(t){return t>0.008856?Math.cbrt(t):7.787*t+16/116;}
  var fx=g2(X),fy=g2(Y),fz=g2(Z);
  return [116*fy-16,500*(fx-fy),200*(fy-fz)];
}
var DMC = DMC_PALETTE.map(function(e){
  var rgb=hexToRgb(e[2]);
  return {code:e[0],name:e[1],hex:e[2],rgb:rgb,lab:rgbToLab(rgb[0],rgb[1],rgb[2])};
});
function nearestDMC(r,g,b){
  var lab=rgbToLab(r,g,b), best=null, bd=Infinity;
  for(var i=0;i<DMC.length;i++){
    var d=DMC[i].lab, dl=lab[0]-d[0], da=lab[1]-d[1], db=lab[2]-d[2];
    var dist=dl*dl+da*da+db*db;
    if(dist<bd){bd=dist;best=DMC[i];}
  }
  return best;
}
if (typeof module!=="undefined" && module.exports){ module.exports={DMC_PALETTE:DMC_PALETTE,DMC:DMC,hexToRgb:hexToRgb,rgbToLab:rgbToLab,nearestDMC:nearestDMC}; }
