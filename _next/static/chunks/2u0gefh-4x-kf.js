(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,40160,e=>{"use strict";let t=(0,e.i(75254).default)("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);e.s(["Download",0,t],40160)},69074,e=>{"use strict";let t=(0,e.i(75254).default)("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);e.s(["Upload",0,t],69074)},61223,e=>{"use strict";var t=e.i(43476),o=e.i(71645),r=e.i(40160);let a=(0,e.i(75254).default)("FileCode2",[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4",key:"1pf5j1"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"m5 12-3 3 3 3",key:"oke12k"}],["path",{d:"m9 18 3-3-3-3",key:"112psh"}]]);var n=e.i(69074),i=e.i(17761);let l=[{name:"Sample placemark",type:"Point",coordinates:"-122.4194,37.7749,0",visible:!0,color:"#2a6e4e"}];function s(e){let t=e.replace("#","");return`ff${t.slice(4,6)}${t.slice(2,4)}${t.slice(0,2)}`}e.s(["KmlEditorView",0,function(){let[e,c]=(0,o.useState)(l),[d,p]=(0,o.useState)("edited-map.kml"),[m,u]=(0,o.useState)("Load a KML file to edit placemark names, visibility, and basic colors."),y=(e,t)=>c(o=>o.map((o,r)=>r===e?{...o,...t}:o));return(0,t.jsxs)("div",{className:"space-y-5",children:[(0,t.jsxs)("div",{className:"rounded-2xl border-2 border-dashed border-navy-200 bg-navy-50/50 p-6 text-center space-y-3",children:[(0,t.jsx)(a,{className:"mx-auto h-8 w-8 text-brand-600"}),(0,t.jsxs)("label",{htmlFor:"kml-editor-upload",className:"cursor-pointer font-bold text-brand-600",children:[(0,t.jsx)(n.Upload,{className:"mr-1 inline h-4 w-4"}),"Upload KML file"]}),(0,t.jsx)("input",{id:"kml-editor-upload",type:"file",accept:".kml",onChange:e=>{let t=e.target.files?.[0];if(!t)return;p(t.name.replace(/\.(kmz|kml)$/i,"")+"-edited.kml");let o=new FileReader;o.onload=()=>{try{var e=String(o.result||"");let t=new DOMParser().parseFromString(e,"text/xml");if(t.querySelector("parsererror"))throw Error("Invalid KML XML.");let r=[];if(t.querySelectorAll("Placemark").forEach(e=>{let t=e.querySelector("Point, LineString, Polygon"),o=t?.querySelector("coordinates")?.textContent?.trim().replace(/\s+/g," ")||"";t&&o&&r.push({name:e.querySelector("name")?.textContent?.trim()||"Untitled placemark",type:t.tagName,coordinates:o,visible:!0,color:"#2a6e4e"})}),!r.length)throw Error("No supported Point, LineString, or Polygon placemarks found.");c(r),u(`${r.length} placemark${1===r.length?"":"s"} ready to edit.`)}catch(e){u(e instanceof Error?e.message:"Could not read this KML file.")}},o.readAsText(t)},className:"hidden"}),(0,t.jsx)("p",{className:"text-xs text-navy-500",children:"Edit locally in your browser. Files are never uploaded."})]}),(0,t.jsxs)("div",{className:"rounded-2xl border border-navy-200 bg-white p-4 shadow-xs",children:[(0,t.jsxs)("div",{className:"mb-3 flex items-center justify-between",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("h3",{className:"font-bold text-navy-900",children:"Placemark editor"}),(0,t.jsx)("p",{className:"text-xs text-navy-500",children:m})]}),(0,t.jsxs)("button",{onClick:()=>{let t=e.filter(e=>e.visible).map(e=>{var t;return`<Placemark><name>${e.name.replace(/[<>&'\"]/g,e=>({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"})[e]||e)}</name><Style><LineStyle><color>${s(e.color)}</color><width>3</width></LineStyle><PolyStyle><color>${s(e.color)}</color></PolyStyle></Style>${"Polygon"===(t=e).type?`<Polygon><outerBoundaryIs><LinearRing><coordinates>${t.coordinates}</coordinates></LinearRing></outerBoundaryIs></Polygon>`:`<${t.type}><coordinates>${t.coordinates}</coordinates></${t.type}>`}</Placemark>`}).join(""),o=`<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Edited KML</name>${t}</Document></kml>`;(0,i.downloadFile)(o,d,"application/vnd.google-earth.kml+xml"),u("Edited KML downloaded.")},className:"rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white",children:[(0,t.jsx)(r.Download,{className:"mr-1 inline h-3.5 w-3.5"}),"Download KML"]})]}),(0,t.jsx)("div",{className:"space-y-3",children:e.map((e,o)=>(0,t.jsxs)("div",{className:"grid gap-2 rounded-xl border border-navy-100 p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center",children:[(0,t.jsx)("input",{value:e.name,onChange:e=>y(o,{name:e.target.value}),"aria-label":`Placemark ${o+1} name`,className:"rounded-lg border border-navy-200 px-3 py-2 text-sm"}),(0,t.jsxs)("label",{className:"flex items-center gap-2 text-xs",children:[(0,t.jsx)("input",{type:"checkbox",checked:e.visible,onChange:e=>y(o,{visible:e.target.checked})}),"Visible"]}),(0,t.jsx)("input",{type:"color",value:e.color,onChange:e=>y(o,{color:e.target.value}),"aria-label":`Placemark ${o+1} color`,className:"h-9 w-12 rounded border border-navy-200"}),(0,t.jsxs)("p",{className:"text-[11px] text-navy-500 sm:col-span-3",children:[e.type," · ",e.coordinates.slice(0,90),e.coordinates.length>90?"…":""]})]},o))})]})]})}],61223)},94396,function(e){e.n(e.i(61223))},17761,e=>{"use strict";function t(e){return e.replace(/[<>&'"]/g,e=>{switch(e){case"<":return"&lt;";case">":return"&gt;";case"&":return"&amp;";case"'":return"&apos;";case'"':return"&quot;";default:return e}})}e.s(["downloadFile",0,function(e,t,o="text/plain"){let r=t.includes(".")?t.split(".").pop().toLowerCase():"file";window.gtag?.("event","download",{format:r});let a=new Blob([e],{type:o}),n=URL.createObjectURL(a),i=document.createElement("a");i.href=n,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(n)},"exportToCSV",0,function(e){let t=["name,latitude,longitude,description,category"];return e.forEach((e,o)=>{let r=`"${(e.properties?.name||`Point ${o+1}`).replace(/"/g,'""')}"`,a=`"${(e.properties?.description||"").replace(/"/g,'""')}"`,n=`"${(e.properties?.category||"").replace(/"/g,'""')}"`;if("Point"===e.type){let[o,i]=e.coordinates;t.push(`${r},${i},${o},${a},${n}`)}}),t.join("\n")},"exportToGPX",0,function(e,o="GeoMap Suite Track"){let r="",a="";return e.forEach((e,o)=>{let n=e.properties?.name||`Point ${o+1}`;if("Point"===e.type){let[o,a]=e.coordinates;r+=`  <wpt lat="${a}" lon="${o}"><name>${t(n)}</name></wpt>
`}else if("LineString"===e.type){let t=e.coordinates.map(e=>`      <trkpt lat="${e[1]}" lon="${e[0]}"></trkpt>`).join("\n");a+=`    <trkseg>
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
${a}  </trk>
</gpx>`},"exportToGeoJSON",0,function(e){return JSON.stringify({type:"FeatureCollection",features:e.map(e=>{let t={type:"Circle"===e.type?"Polygon":e.type,coordinates:e.coordinates};return{type:"Feature",properties:e.properties||{},geometry:t}})},null,2)},"exportToKML",0,function(e,o="GeoMap Suite Map Export"){let r=e.map((e,o)=>{let r=e.properties?.name||`Geometry ${o+1}`,a=e.properties?.description||"";if("Point"===e.type){let[o,n]=e.coordinates;return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(a)}</description>
      <Point>
        <coordinates>${o},${n},0</coordinates>
      </Point>
    </Placemark>`}if("LineString"===e.type){let o=e.coordinates.map(e=>`${e[0]},${e[1]},0`).join(" ");return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(a)}</description>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>${o}</coordinates>
      </LineString>
    </Placemark>`}if("Polygon"===e.type||"Circle"===e.type){let o=(Array.isArray(e.coordinates[0])&&Array.isArray(e.coordinates[0][0])?e.coordinates[0]:e.coordinates).map(e=>`${e[0]},${e[1]},0`).join(" ");return`
    <Placemark>
      <name>${t(r)}</name>
      <description>${t(a)}</description>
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