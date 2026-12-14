(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,40160,e=>{"use strict";let t=(0,e.i(75254).default)("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);e.s(["Download",0,t],40160)},16715,e=>{"use strict";let t=(0,e.i(75254).default)("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);e.s(["RefreshCw",0,t],16715)},69074,e=>{"use strict";let t=(0,e.i(75254).default)("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);e.s(["Upload",0,t],69074)},61237,e=>{"use strict";var t=e.i(43476),o=e.i(71645),r=e.i(17761),n=e.i(69074),a=e.i(40160),i=e.i(74886),l=e.i(43531),s=e.i(16715);function c(e){return e.replace(/[<>&'"]/g,e=>{switch(e){case"<":return"&lt;";case">":return"&gt;";case"&":return"&amp;";case"'":return"&apos;";case'"':return"&quot;";default:return e}})}e.s(["FormatConverterView",0,function({initialMode:e="geojson_to_kml"}){let[p,d]=(0,o.useState)(e),[m,u]=(0,o.useState)(""),[x,g]=(0,o.useState)(""),[y,h]=(0,o.useState)(null),[f,k]=(0,o.useState)(!1);return(0,t.jsxs)("div",{className:"space-y-6",children:[(0,t.jsxs)("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-2 bg-navy-50 p-1.5 rounded-2xl border border-navy-200",children:[(0,t.jsx)("button",{onClick:()=>{d("geojson_to_kml"),g(""),h(null)},className:`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${"geojson_to_kml"===p?"bg-brand-600 text-white shadow-xs":"text-navy-700 hover:bg-white"}`,children:"GeoJSON → KML"}),(0,t.jsx)("button",{onClick:()=>{d("kml_to_gpx"),g(""),h(null)},className:`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${"kml_to_gpx"===p?"bg-brand-600 text-white shadow-xs":"text-navy-700 hover:bg-white"}`,children:"KML → GPX"}),(0,t.jsx)("button",{onClick:()=>{d("kml_to_csv"),g(""),h(null)},className:`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${"kml_to_csv"===p?"bg-brand-600 text-white shadow-xs":"text-navy-700 hover:bg-white"}`,children:"KML → CSV"}),(0,t.jsx)("button",{onClick:()=>{d("kml_to_geojson"),g(""),h(null)},className:`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${"kml_to_geojson"===p?"bg-brand-600 text-white shadow-xs":"text-navy-700 hover:bg-white"}`,children:"KML → GeoJSON"}),(0,t.jsx)("button",{onClick:()=>{d("gpx_to_kml"),g(""),h(null)},className:`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${"gpx_to_kml"===p?"bg-brand-600 text-white shadow-xs":"text-navy-700 hover:bg-white"}`,children:"GPX → KML"})]}),(0,t.jsxs)("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-4",children:[(0,t.jsxs)("div",{className:"bg-white p-4 rounded-2xl border border-navy-200 shadow-xs space-y-3",children:[(0,t.jsxs)("div",{className:"flex justify-between items-center",children:[(0,t.jsxs)("span",{className:"text-xs font-bold uppercase tracking-wider text-navy-800",children:["Input ","geojson_to_kml"===p?"GeoJSON":"kml_to_geojson"===p||"kml_to_csv"===p||"kml_to_gpx"===p?"KML / KMZ XML":"GPX"]}),(0,t.jsxs)("label",{className:"cursor-pointer text-[11px] font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200 flex items-center gap-1",children:[(0,t.jsx)(n.Upload,{className:"h-3 w-3"})," Upload File",(0,t.jsx)("input",{type:"file",onChange:e=>{let t=e.target.files?.[0];if(!t)return;let o=new FileReader;o.onload=e=>{u(e.target?.result)},o.readAsText(t)},className:"hidden",accept:".json,.geojson,.kml,.gpx"})]})]}),(0,t.jsx)("textarea",{value:m,onChange:e=>u(e.target.value),placeholder:`Paste raw ${"geojson_to_kml"===p?"GeoJSON":"kml_to_geojson"===p||"kml_to_csv"===p||"kml_to_gpx"===p?"KML XML":"GPX"} code here...`,"aria-label":`Paste raw ${"geojson_to_kml"===p?"GeoJSON":"kml_to_geojson"===p||"kml_to_csv"===p||"kml_to_gpx"===p?"KML XML":"GPX"} code here...`,rows:12,className:"w-full text-xs font-mono bg-navy-950 text-navy-200 p-3 rounded-xl border border-navy-800 focus:outline-none focus:ring-2 focus:ring-brand-500 scrollbar-thin"}),(0,t.jsxs)("button",{onClick:()=>{h(null),g("");let e=m.trim();if(!e)return void h("Please paste or upload input file content.");try{var t,o;if("geojson_to_kml"===p){let t=JSON.parse(e),o=function(e){let t="";for(let o of"FeatureCollection"===e.type?e.features:[e]){let e=o.properties?.name||"Feature",r=o.properties?.description||"",n=o.geometry;if(n){if("Point"===n.type)t+=`
    <Placemark>
      <name>${c(e)}</name>
      <description>${c(r)}</description>
      <Point>
        <coordinates>${n.coordinates[0]},${n.coordinates[1]},0</coordinates>
      </Point>
    </Placemark>`;else if("LineString"===n.type){let o=n.coordinates.map(e=>`${e[0]},${e[1]},0`).join(" ");t+=`
    <Placemark>
      <name>${c(e)}</name>
      <LineString>
        <coordinates>${o}</coordinates>
      </LineString>
    </Placemark>`}else if("Polygon"===n.type){let o=n.coordinates[0].map(e=>`${e[0]},${e[1]},0`).join(" ");t+=`
    <Placemark>
      <name>${c(e)}</name>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>${o}</coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>`}}}return`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Converted GeoJSON</name>${t}
  </Document>
</kml>`}(t);g(o)}else if("kml_to_geojson"===p){let o,r,n=(t=e,o=new DOMParser().parseFromString(t,"text/xml"),r=[],o.querySelectorAll("Placemark").forEach(e=>{let t=e.querySelector("name")?.textContent||"Placemark",o=e.querySelector("description")?.textContent||"",n=e.querySelector("Point coordinates");if(n?.textContent){let[e,a]=n.textContent.trim().split(",").map(Number);isNaN(a)||isNaN(e)||r.push({type:"Feature",properties:{name:t,description:o},geometry:{type:"Point",coordinates:[e,a]}})}let a=e.querySelector("LineString coordinates");if(a?.textContent){let e=a.textContent.trim().split(/\s+/).map(e=>{let[t,o]=e.split(",").map(Number);return[t,o]}).filter(e=>!isNaN(e[0])&&!isNaN(e[1]));e.length>0&&r.push({type:"Feature",properties:{name:t,description:o},geometry:{type:"LineString",coordinates:e}})}let i=e.querySelector("Polygon coordinates");if(i?.textContent){let e=i.textContent.trim().split(/\s+/).map(e=>{let[t,o]=e.split(",").map(Number);return[t,o]}).filter(e=>!isNaN(e[0])&&!isNaN(e[1]));e.length>0&&r.push({type:"Feature",properties:{name:t,description:o},geometry:{type:"Polygon",coordinates:[e]}})}}),{type:"FeatureCollection",features:r});g(JSON.stringify(n,null,2))}else if("gpx_to_kml"===p){let t,r,n=(o=e,t=new DOMParser().parseFromString(o,"text/xml").querySelectorAll("trkpt"),r=[],t.forEach(e=>{let t=e.getAttribute("lat"),o=e.getAttribute("lon"),n=e.querySelector("ele")?.textContent||"0";t&&o&&r.push(`${o},${t},${n}`)}),`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Converted GPX Track</name>
    <Placemark>
      <name>Track</name>
      <LineString>
        <coordinates>${r.join(" ")}</coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`);g(n)}else"kml_to_csv"===p?g(function(e){let t=new DOMParser().parseFromString(e,"text/xml");if(t.querySelector("parsererror"))throw Error("The KML is not valid XML.");let o=[["name","geometry_type","longitude","latitude","altitude","description","coordinates"]];return t.querySelectorAll("Placemark").forEach(e=>{let t=e.querySelector("name")?.textContent?.trim()||"Placemark",r=e.querySelector("description")?.textContent?.trim()||"",n=e.querySelector("Point, LineString, Polygon");if(!n)return;let a=n.tagName,i=n.querySelector("coordinates")?.textContent?.trim().replace(/\s+/g," ")||"",l=i.split(/\s+/)[0]?.split(",").map(Number)||[];o.push([t,a,String(l[0]??""),String(l[1]??""),String(l[2]??""),r,i])}),o.map(e=>e.map(e=>`"${String(e).replace(/"/g,'""')}"`).join(",")).join("\n")}(e)):"kml_to_gpx"===p&&g(function(e){let t=new DOMParser().parseFromString(e,"text/xml");if(t.querySelector("parsererror"))throw Error("The KML is not valid XML.");let o=[],r=[];return t.querySelectorAll("Placemark").forEach((e,t)=>{let n=c(e.querySelector("name")?.textContent?.trim()||`KML feature ${t+1}`),a=e.querySelector("Point coordinates")?.textContent?.trim();if(a){let[e,t,r]=a.split(",").map(Number);Number.isFinite(t)&&Number.isFinite(e)&&o.push(`  <wpt lat="${t}" lon="${e}"><ele>${Number.isFinite(r)?r:0}</ele><name>${n}</name></wpt>`)}let i=e.querySelector("LineString coordinates")?.textContent?.trim();if(i){let e=i.split(/\s+/).map(e=>e.split(",").map(Number)).filter(e=>Number.isFinite(e[0])&&Number.isFinite(e[1]));e.length&&r.push(`    <trk><name>${n}</name><trkseg>${e.map(([e,t,o])=>`<trkpt lat="${t}" lon="${e}"><ele>${Number.isFinite(o)?o:0}</ele></trkpt>`).join("")}</trkseg></trk>`)}}),`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GeoMap Suite" xmlns="http://www.topografix.com/GPX/1/1">
${o.join("\n")}
${r.join("\n")}
</gpx>`}(e))}catch(e){h(`Conversion failed: ${e.message||"Invalid syntax"}`)}},className:"w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2",children:[(0,t.jsx)(s.RefreshCw,{className:"h-4 w-4"})," Convert to ","kml_to_geojson"===p?"GeoJSON":"kml_to_csv"===p?"CSV":"kml_to_gpx"===p?"GPX":"KML"]})]}),(0,t.jsxs)("div",{className:"bg-white p-4 rounded-2xl border border-navy-200 shadow-xs space-y-3",children:[(0,t.jsxs)("div",{className:"flex justify-between items-center",children:[(0,t.jsxs)("span",{className:"text-xs font-bold uppercase tracking-wider text-navy-800",children:["Output ","kml_to_geojson"===p?"GeoJSON":"kml_to_csv"===p?"CSV":"kml_to_gpx"===p?"GPX":"KML"]}),x&&(0,t.jsxs)("div",{className:"flex gap-2",children:[(0,t.jsxs)("button",{onClick:()=>{navigator.clipboard.writeText(x),k(!0),setTimeout(()=>k(!1),2e3)},className:"text-[11px] font-bold text-navy-700 bg-navy-100 hover:bg-navy-200 px-2.5 py-1 rounded-lg flex items-center gap-1",children:[f?(0,t.jsx)(l.Check,{className:"h-3 w-3 text-emerald-600"}):(0,t.jsx)(i.Copy,{className:"h-3 w-3"}),f?"Copied":"Copy"]}),(0,t.jsxs)("button",{onClick:()=>{x&&(0,r.downloadFile)(x,`converted_${Date.now()}.${"kml_to_geojson"===p?"geojson":"kml_to_csv"===p?"csv":"kml_to_gpx"===p?"gpx":"kml"}`,"kml_to_geojson"===p?"application/geo+json":"kml_to_csv"===p?"text/csv;charset=utf-8":"kml_to_gpx"===p?"application/gpx+xml":"application/vnd.google-earth.kml+xml")},className:"text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded-lg flex items-center gap-1",children:[(0,t.jsx)(a.Download,{className:"h-3 w-3"})," Download"]})]})]}),(0,t.jsx)("textarea",{"aria-label":"Converted output",readOnly:!0,value:x||y||"Converted output will appear here after clicking Convert...",rows:12,className:`w-full text-xs font-mono p-3 rounded-xl border focus:outline-none scrollbar-thin ${y?"bg-rose-950/40 text-rose-300 border-rose-800":"bg-navy-950 text-navy-200 border-navy-800"}`}),(0,t.jsx)("div",{className:"text-[11px] text-navy-500 text-center py-1",children:"Processed 100% locally in your browser. Zero data transmission."})]})]})]})}])},72068,function(e){e.n(e.i(61237))},17761,e=>{"use strict";function t(e){return e.replace(/[<>&'"]/g,e=>{switch(e){case"<":return"&lt;";case">":return"&gt;";case"&":return"&amp;";case"'":return"&apos;";case'"':return"&quot;";default:return e}})}e.s(["downloadFile",0,function(e,t,o="text/plain"){let r=t.includes(".")?t.split(".").pop().toLowerCase():"file";window.gtag?.("event","download",{format:r});let n=new Blob([e],{type:o}),a=URL.createObjectURL(n),i=document.createElement("a");i.href=a,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(a)},"exportToCSV",0,function(e){let t=["name,latitude,longitude,description,category"];return e.forEach((e,o)=>{let r=`"${(e.properties?.name||`Point ${o+1}`).replace(/"/g,'""')}"`,n=`"${(e.properties?.description||"").replace(/"/g,'""')}"`,a=`"${(e.properties?.category||"").replace(/"/g,'""')}"`;if("Point"===e.type){let[o,i]=e.coordinates;t.push(`${r},${i},${o},${n},${a}`)}}),t.join("\n")},"exportToGPX",0,function(e,o="GeoMap Suite Track"){let r="",n="";return e.forEach((e,o)=>{let a=e.properties?.name||`Point ${o+1}`;if("Point"===e.type){let[o,n]=e.coordinates;r+=`  <wpt lat="${n}" lon="${o}"><name>${t(a)}</name></wpt>
`}else if("LineString"===e.type){let t=e.coordinates.map(e=>`      <trkpt lat="${e[1]}" lon="${e[0]}"></trkpt>`).join("\n");n+=`    <trkseg>
${t}
    </trkseg>
`}}),`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GeoMap Suite" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${t(o)}</name>
    <time>${new Date().toISOString()}</time>
  </metadata>
${r}  <trk>
    <name>${t(o)}</name>
${n}  </trk>
</gpx>`},"exportToGeoJSON",0,function(e){return JSON.stringify({type:"FeatureCollection",features:e.map(e=>{let t={type:"Circle"===e.type?"Polygon":e.type,coordinates:e.coordinates};return{type:"Feature",properties:e.properties||{},geometry:t}})},null,2)},"exportToKML",0,function(e,o="GeoMap Suite Map Export"){let r=e.map((e,o)=>{let r=e.properties?.name||`Geometry ${o+1}`,n=e.properties?.description||"";if("Point"===e.type){let[o,a]=e.coordinates;return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(n)}</description>
      <Point>
        <coordinates>${o},${a},0</coordinates>
      </Point>
    </Placemark>`}if("LineString"===e.type){let o=e.coordinates.map(e=>`${e[0]},${e[1]},0`).join(" ");return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(n)}</description>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>${o}</coordinates>
      </LineString>
    </Placemark>`}if("Polygon"===e.type||"Circle"===e.type){let o=(Array.isArray(e.coordinates[0])&&Array.isArray(e.coordinates[0][0])?e.coordinates[0]:e.coordinates).map(e=>`${e[0]},${e[1]},0`).join(" ");return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(n)}</description>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>${o}</coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>`}return""}).join("\n");return`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${t(o)}</name>
    <description>Generated by GeoMap Suite Geographic Tools</description>
    ${r}
  </Document>
</kml>`}])}]);