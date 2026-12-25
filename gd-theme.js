(function(){function hsl(h,s,l){return"hsl("+Math.round(((h%360)+360)%360)+","+s+"%,"+l+"%)"}
function parse(x){var m=/^#?([0-9a-f]{6})$/i.exec(String(x||"").trim());if(!m)return null;var n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,M=Math.max(r,g,b),d=M-Math.min(r,g,b),h=0;if(d){h=M==r?((g-b)/d)%6:M==g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h:(h+360)%360,s:M?d/M:0}}
var K=["flag","sprout","talk","test","music","play","medal","book","game","target","trophy"];
window.applyTheme=function(hex){var o=document.getElementById("theme-css");if(o)o.remove();var c=parse(hex);if(!c)return;var h=c.h,sat=c.s<.12?0:Math.max(55,Math.min(90,Math.round(c.s*100)));
var css=":root,#stage{--coral:"+hsl(h,sat?85:0,62)+";--blue:"+hsl(h+25,sat?70:0,60)+";--sky:"+hsl(h+10,sat?80:0,94)+"}";
K.forEach(function(k,i){var d=(i*23)%60-30,a=hsl(h+d,sat?75:0,93),b=hsl(h+d+32,sat?70:0,93),e=hsl(h+d-32,sat?70:0,94);css+="#stage[data-bg="+k+"],body:has(#stage[data-bg="+k+"]){--a:"+a+";--b:"+b+";--c:"+e+"}"});
var s=document.createElement("style");s.id="theme-css";s.textContent=css;document.head.appendChild(s)};
var m=window.BRAND&&window.BRAND.mau;if(!m)try{m=(JSON.parse(localStorage.getItem("hsk1-brand"))||{}).mau}catch(e){}
window.applyTheme(m)})();