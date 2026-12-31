"use strict";(()=>{var nt=(...e)=>({enum:e}),hr=(e,t)=>({type:"integer",minimum:e,maximum:t}),jt=e=>({type:"string",maxLength:e}),zt=(e,t=Object.keys(e))=>({type:"object",properties:e,required:t,additionalProperties:!1}),pr=["address","title","items","period","subject","thanks","payment","note"],mi=["address","title","items"],Ds=["customer","project","reference","bank","bic","tax","register","contact"],Ts=e=>zt({size:hr(10,{logo:36,title:44,items:15}[e]||19),gap:hr(0,60),align:nt("left","right","center"),show:mi.includes(e)||["footer","logo"].includes(e)?nt("always"):nt("always","normal","reverse")}),gr=zt({name:{...jt(36),pattern:"\\S"},title:nt("Rechnung"),layout:nt("Pur","Klar","Edition","Kontur","Nordlicht"),color:{...jt(7),pattern:"^#[0-9a-fA-F]{6}$"},font:nt("Inter, Arial, sans-serif","Georgia, serif","Verdana, sans-serif"),logoX:hr(0,100),note:jt(300),payment:jt(300),thanks:jt(300),fields:zt(Object.fromEntries(Ds.map(e=>[e,{type:"boolean"}])),[]),order:{type:"array",items:nt(...pr),uniqueItems:!0,maxItems:pr.length,allOf:mi.map(e=>({contains:{const:e}}))},format:zt(Object.fromEntries([...pr,"logo","footer"].map(e=>[e,Ts(e)])))});gr.properties.language=nt("de","en","company");var yi={$schema:"https://json-schema.org/draft/2020-12/schema",...zt({schema:{const:1},renderer:{const:1},document:{const:"invoice"},mode:nt("neutral","full"),design:gr})};function On(e,t){if(e.enum)return e.enum.includes(t);if("const"in e)return t===e.const;switch(e.type){case"string":return typeof t=="string"&&[...t].length<=e.maxLength&&(!e.pattern||new RegExp(e.pattern).test(t));case"integer":return Number.isInteger(t)&&t>=e.minimum&&t<=e.maximum;case"boolean":return typeof t=="boolean";case"object":return t!==null&&typeof t=="object"&&!Array.isArray(t)&&e.required.every(n=>Object.hasOwn(t,n))&&Object.keys(t).every(n=>Object.hasOwn(e.properties,n)&&On(e.properties[n],t[n]));case"array":return Array.isArray(t)&&t.length<=e.maxItems&&new Set(t).size===t.length&&t.every(n=>On(e.items,n))&&e.allOf.every(n=>t.includes(n.contains.const));default:return!1}}function Kt(e){if(typeof e!="string"||new TextEncoder().encode(e).length>32768)throw Error("Size");let t=JSON.parse(e);if(!On(yi,t))throw Error("Invalid template");return t.design}function Wt(e,t,n){let r=Object.fromEntries(Object.keys(yi.properties.design.properties).map(o=>[o,e[o]]));if(n==="neutral"){for(let o of["note","thanks","payment"])r[o]=t[o];r.name=r.layout}let i=JSON.stringify({schema:1,renderer:1,document:"invoice",mode:n,design:r},null,2);return Kt(i),i}function vi(e,t){let n=JSON.parse(e);if(!Array.isArray(n?.templates)||!Number.isInteger(n.index)||!n.templates[n.index])throw Error("Workspace");for(let r of n.templates){if(!Array.isArray(r.versions)||!r.versions.length)throw Error("History");let i=1/0;for(let o of r.versions){if(!Number.isSafeInteger(o.n)||o.n<1||o.n>=i)throw Error("Revision");i=o.n}for(let o of[r.draft,...r.versions.map(s=>s.doc)]){if(o.fields??={...t.fields},o.layout??="Nordlicht",o.format.subject??={...t.format.subject},typeof o.title!="string"||typeof o.name!="string")throw Error("Document");o.title!=="Rechnung"&&(o.legacyTitle=o.title,o.title="Rechnung");let s={...o,name:"Entwurf"};for(let a of["symbol","logo","legacyTitle"])delete s[a];if(!On(gr,s))throw Error("Design")}}return n}var Cn=e=>typeof e=="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(e);function bi(e,t,n){let r=new WeakMap,i="/api/v1/template-editor/drafts/"+t.id,o=()=>{if(n?.aborted||String(t.id)!==localStorage.getItem("selectedCompany"))throw Error("Company changed")};async function s(a,l,g,p=i){o();let{data:y}=await(a==="get"?e.get(p+l,{signal:n,timeout:15e3}):e.post(p+l,g,{signal:n,timeout:15e3,headers:{"Content-Type":"application/json"}}));if(o(),y.company!==t.id)throw Error("Wrong company");return y}return{async release(a,l,g,p){if(!Cn(l.draft_id)||!Number.isSafeInteger(l.revision))throw Error();let y="/api/v1/template-editor/releases/"+t.id,N="/"+l.draft_id+"/"+l.revision;if(a==="targets")return s("get","/"+l.draft_id+"/targets",null,y);if(a==="review")return s("post",N+"/review",{},y);if(a==="publish"&&g?.ticket)return s("post",N+"/publish",{ticket:g.ticket,confirm:!0,acknowledged:g.snapshot.warnings},y);if(a==="bind"&&Number.isSafeInteger(g?.release)&&["invoice","series"].includes(p?.kind)&&Number.isSafeInteger(p.id))return s("post","/"+g.release+"/bind/"+p.kind+"/"+p.id,{previous:p.previous,confirm:!0},y);throw Error()},async preview(a,l,g){o();let p=await e.post("/api/v1/template-editor/preview/"+t.id+"/"+encodeURIComponent(g),Wt(a,l,"full"),{signal:n,timeout:3e4,responseType:"blob",headers:{"Content-Type":"application/json",Accept:"application/pdf, application/json"}}),y=p.data;if(p.headers["x-studio-company"]!==String(t.id)||!(y instanceof Blob)||y.type!=="application/pdf"||await y.slice(0,5).text()!=="%PDF-")throw Error("Invalid preview");return o(),y},async list(){let{drafts:a}=await s("get","");if(!Array.isArray(a)||a.some(l=>!Cn(l.draft_id)||!Number.isSafeInteger(l.revision)||l.revision<1))throw Error("Invalid list");return a},async load(a,l){if(!Cn(a)||!Number.isSafeInteger(l)||l<1)throw Error();let g=await s("get","/"+a+"/"+l);if(g.draft!==a||g.revision!==l)throw Error();return Kt(JSON.stringify(g.package))},async append(a,l,g){!a&&!r.has(l)&&r.set(l,crypto.randomUUID());let{id:p,revision:y}=a||{id:r.get(l),revision:0};if(!t.canEditDrafts||!Cn(p)||!Number.isSafeInteger(y)||y<0)throw Error();let N=Wt(l,g,"full"),A;try{A=await s("post","/"+p+"/"+y,N)}catch(R){if(R.response&&R.response.status<500||(A=await s("get","/"+p+"/"+(y+1)),JSON.stringify(A.package)!==JSON.stringify(JSON.parse(N))))throw R}if(A.draft!==p||A.revision!==y+1)throw Error();return{id:p,revision:A.revision}}}}function Ei(e){if(typeof e!="string")return!1;let t=e.replace(/\s/g,"").toUpperCase();if(!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(t)||t.startsWith("DE")&&!/^DE\d{20}$/.test(t))return!1;let n=0;for(let r of t.slice(4)+t.slice(0,4)){let i=parseInt(r,36);n=(n*(i<10?10:100)+i)%97}return n===1}function Dt(e){let t=Object.create(null);for(let n of e.split(","))t[n]=1;return n=>n in t}var W={},ut=[],be=()=>{},yr=()=>!1,Tt=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),Vt=e=>e.startsWith("onUpdate:"),ie=Object.assign,Gt=(e,t)=>{let n=e.indexOf(t);n>-1&&e.splice(n,1)},Vs=Object.prototype.hasOwnProperty,B=(e,t)=>Vs.call(e,t),M=Array.isArray,rt=e=>At(e)==="[object Map]",Pe=e=>At(e)==="[object Set]",wi=e=>At(e)==="[object Date]";var L=e=>typeof e=="function",te=e=>typeof e=="string",_e=e=>typeof e=="symbol",j=e=>e!==null&&typeof e=="object",vr=e=>(j(e)||L(e))&&L(e.then)&&L(e.catch),Ci=Object.prototype.toString,At=e=>Ci.call(e),br=e=>At(e).slice(8,-1),Sn=e=>At(e)==="[object Object]",Dn=e=>te(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,Rt=Dt(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted");var As=1e4,Tn=e=>{let t=Object.create(null),n=0;return(r=>{let i=t[r];return i!==void 0?i:(++n>As&&(t=Object.create(null),n=1),t[r]=e(r))})},Rs=/-\w/g,le=Tn(e=>e.replace(Rs,t=>t.slice(1).toUpperCase())),xs=/\B([A-Z])/g,Ke=Tn(e=>e.replace(xs,"-$1").toLowerCase()),yt=Tn(e=>e.charAt(0).toUpperCase()+e.slice(1)),qt=Tn(e=>e?`on${yt(e)}`:""),Me=(e,t)=>!Object.is(e,t),xt=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},Vn=(e,t,n,r=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:r,value:n})},vt=e=>{let t=parseFloat(e);return isNaN(t)?e:t};var Ni,Xt=()=>Ni||(Ni=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function pe(e){if(M(e)){let t={};for(let n=0;n<e.length;n++){let r=e[n],i=te(r)?$s(r):pe(r);if(i)for(let o in i)t[o]=i[o]}return t}else if(te(e)||j(e))return e}var Ps=/;(?![^(]*\))/g,Ms=/:([^]+)/,Is=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function $s(e){let t={};return e.replace(Is,n=>n.startsWith("/*")?"":n).split(Ps).forEach(n=>{if(n){let r=n.split(Ms);r.length>1&&(t[r[0].trim()]=r[1].trim())}}),t}function Ee(e){let t="";if(te(e))t=e;else if(M(e))for(let n=0;n<e.length;n++){let r=Ee(e[n]);r&&(t+=r+" ")}else if(j(e))for(let n in e)e[n]&&(t+=n+" ");return t.trim()}var Si="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",Di=Dt(Si),Ls=Dt(Si+",async,autofocus,autoplay,controls,default,defer,disabled,inert,loop,open,required,reversed,scoped,seamless,checked,muted,multiple,selected,webkitdirectory");function An(e){return!!e||e===""}function Fs(e,t,n){if(e.length!==t.length)return!1;let r=!0;for(let i=0;r&&i<e.length;i++)r=Ie(e[i],t[i],n);return r}function ki(e,t,n){if(e.size!==t.size)return!1;let r=Array.from(t),i=new Uint8Array(r.length);for(let o of e){let s=-1;for(let a=0;a<r.length;a++)if(!i[a]&&Ie(o,r[a],n)){s=a;break}if(s<0)return!1;i[s]=1}return!0}function Us(e,t,n){let r=rt(e),i=rt(t);if(r||i||(r=Pe(e),i=Pe(t),r||i))return r&&i?ki(e,t,n):!1;let o=Object.keys(e).length,s=Object.keys(t).length;if(o!==s)return!1;for(let a in e){let l=B(e,a),g=B(t,a);if(l&&!g||!l&&g||!Ie(e[a],t[a],n))return!1}return Oi(e)===Oi(t)}function _i(e,t,n,r){n||(n=[new Map,new Map]);let[i,o]=n;if(i.has(e)||o.has(t))return i.get(e)===t&&o.get(t)===e;i.set(e,t),o.set(t,e);let s=r(e,t,n);return i.delete(e),o.delete(t),s}function Ie(e,t,n){if(e===t)return!0;let r=wi(e),i=wi(t);return r||i?r&&i?e.getTime()===t.getTime():!1:(r=_e(e),i=_e(t),r||i?e===t:(r=M(e),i=M(t),r||i?r&&i?_i(e,t,n,Fs):!1:(r=j(e),i=j(t),r||i?!r||!i?!1:_i(e,t,n,Us):String(e)===String(t))))}function Rn(e,t){return e.findIndex(n=>Ie(n,t))}function Oi(e){return Object.getPrototypeOf(e)===null&&e[Symbol.toPrimitive]==null&&typeof e.toString!="function"&&typeof e.valueOf!="function"?At(e):String(e)}var Ti=e=>!!(e&&e.__v_isRef===!0),m=e=>te(e)?e:e==null?"":M(e)||j(e)&&(e.toString===Ci||!L(e.toString))?Ti(e)?m(e.value):JSON.stringify(e,Vi,2):String(e),Vi=(e,t)=>Ti(t)?Vi(e,t.value):rt(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[r,i],o)=>(n[mr(r,o)+" =>"]=i,n),{})}:Pe(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>mr(n))}:_e(t)?mr(t):j(t)&&!M(t)&&!Sn(t)?String(t):t,mr=(e,t="")=>{var n;return _e(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};function Bs(e,...t){console.warn(`[Vue warn] ${e}`,...t)}var se,Qt=class{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&se&&(se.active?(this.parent=se,this.index=(se.scopes||(se.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){let r=this.scopes.slice();for(t=0,n=r.length;t<n;t++)r[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){let i=this.scopes.slice();for(t=0,n=i.length;t<n;t++)i[t].resume()}let r=this.effects.slice();for(t=0,n=r.length;t<n;t++)r[t].resume()}}run(t){if(this._active){let n=se;try{return se=this,t()}finally{se=n}}}on(){++this._on===1&&(this.prevScope=se,se=this)}off(){if(this._on>0&&--this._on===0){if(se===this)se=this.prevScope;else{let t=se;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,r;for(n=0,r=this.effects.length;n<r;n++)this.effects[n].stop();for(this.effects.length=0,n=0,r=this.cleanups.length;n<r;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){let i=this.scopes.slice();for(n=0,r=i.length;n<r;n++)i[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){let i=this.parent.scopes.pop();i&&i!==this&&(this.parent.scopes[this.index]=i,i.index=this.index)}this.parent=void 0}}};function Ar(){return se}function Rr(e,t=!1){se&&(se.active?se.cleanups.push(e):e())}var Q;var Er=new WeakSet,en=class{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,se&&(se.active?se.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,Er.has(this)&&(Er.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||Mi(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Ai(this),Ii(this);let t=Q,n=Le;Q=this,Le=!0;try{return this.fn()}finally{$i(this),Q=t,Le=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)Mr(t);this.deps=this.depsTail=void 0,Ai(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?Er.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){kr(this)&&this.run()}get dirty(){return kr(this)}},Pi=0,Jt,Zt;function Mi(e,t=!1){if(e.flags|=8,t){e.next=Zt,Zt=e;return}e.next=Jt,Jt=e}function xr(){Pi++}function Pr(){if(--Pi>0)return;if(Zt){let t=Zt;for(Zt=void 0;t;){let n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;Jt;){let t=Jt;for(Jt=void 0;t;){let n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(r){e||(e=r)}t=n}}if(e)throw e}function Ii(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function $i(e){let t,n=e.depsTail,r=n;for(;r;){let i=r.prevDep;r.version===-1?(r===n&&(n=i),Mr(r),Hs(r)):t=r,r.dep.activeLink=r.prevActiveLink,r.prevActiveLink=void 0,r=i}e.deps=t,e.depsTail=n}function kr(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(Li(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function Li(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===tn)||(e.globalVersion=tn,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!kr(e))))return;e.flags|=2;let t=e.dep,n=Q,r=Le;Q=e,Le=!0;try{Ii(e);let i=e.fn(e._value);(t.version===0||Me(i,e._value))&&(e.flags|=128,e._value=i,t.version++)}catch(i){throw t.version++,i}finally{Q=n,Le=r,$i(e),e.flags&=-3}}function Mr(e,t=!1){let{dep:n,prevSub:r,nextSub:i}=e;if(r&&(r.nextSub=i,e.prevSub=void 0),i&&(i.prevSub=r,e.nextSub=void 0),n.subs===e&&(n.subs=r,!r&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)Mr(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function Hs(e){let{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}var Le=!0,Fi=[];function Fe(){Fi.push(Le),Le=!1}function Ue(){let e=Fi.pop();Le=e===void 0?!0:e}function Ai(e){let{cleanup:t}=e;if(e.cleanup=void 0,t){let n=Q;Q=void 0;try{t()}finally{Q=n}}}var tn=0,_r=class{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}},In=class{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!Q||!Le||Q===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==Q)n=this.activeLink=new _r(Q,this),Q.deps?(n.prevDep=Q.depsTail,Q.depsTail.nextDep=n,Q.depsTail=n):Q.deps=Q.depsTail=n,Ui(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){let r=n.nextDep;r.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=r),n.prevDep=Q.depsTail,n.nextDep=void 0,Q.depsTail.nextDep=n,Q.depsTail=n,Q.deps===n&&(Q.deps=r)}return n}trigger(t){this.version++,tn++,this.notify(t)}notify(t){xr();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{Pr()}}};function Ui(e){if(e.dep.sc++,e.sub.flags&4){let t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let r=t.deps;r;r=r.nextDep)Ui(r)}let n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}var Or=new WeakMap,Et=Symbol(""),Cr=Symbol(""),Mt=Symbol("");function ue(e,t,n){if(Le&&Q){let r=Or.get(e);r||Or.set(e,r=new Map);let i=r.get(n);i||(r.set(n,i=new In),i.map=r,i.key=n),i.track()}}function We(e,t,n,r,i,o){let s=Or.get(e);if(!s){tn++;return}let a=l=>{l&&l.trigger()};if(xr(),t==="clear")s.forEach(a);else{let l=M(e),g=l&&Dn(n);if(l&&n==="length"){let p=Number(r);s.forEach((y,N)=>{(N==="length"||N===Mt||!_e(N)&&N>=p)&&a(y)})}else switch((n!==void 0||s.has(void 0))&&a(s.get(n)),g&&a(s.get(Mt)),t){case"add":l?g&&a(s.get("length")):(a(s.get(Et)),rt(e)&&a(s.get(Cr)));break;case"delete":l||(a(s.get(Et)),rt(e)&&a(s.get(Cr)));break;case"set":rt(e)&&a(s.get(Et));break}}Pr()}function Pt(e){let t=z(e);return t===e||(ue(t,"iterate",Mt),Oe(e))?t:Be(e)?Ge(e)?t.map(n=>st(Ve(n))):t.map(st):t.map(Ve)}function nn(e){return ue(e=z(e),"iterate",Mt),e}var js=e=>st(Ve(e));function ot(e){return Be(e)?Ge(e)?js:st:Ve}var zs={__proto__:null,[Symbol.iterator](){return wr(this,Symbol.iterator,ot(this))},concat(...e){return Pt(this).concat(...e.map(t=>M(t)?Pt(t):t))},entries(){let e=ot(this);return wr(this,"entries",t=>(t[1]=e(t[1]),t))},every(e,t){return it(this,"every",e,t,void 0,arguments)},filter(e,t){return it(this,"filter",e,t,n=>n.map(ot(this)),arguments)},find(e,t){return it(this,"find",e,t,n=>ot(this)(n),arguments)},findIndex(e,t){return it(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return it(this,"findLast",e,t,n=>ot(this)(n),arguments)},findLastIndex(e,t){return it(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return it(this,"forEach",e,t,void 0,arguments)},includes(...e){return Nr(this,"includes",e)},indexOf(...e){return Nr(this,"indexOf",e)},join(e){return Pt(this).join(e)},lastIndexOf(...e){return Nr(this,"lastIndexOf",e)},map(e,t){return it(this,"map",e,t,void 0,arguments)},pop(){return Yt(this,"pop")},push(...e){return Yt(this,"push",e)},reduce(e,...t){return xi(this,"reduce",e,t)},reduceRight(e,...t){return xi(this,"reduceRight",e,t)},shift(){return Yt(this,"shift")},some(e,t){return it(this,"some",e,t,void 0,arguments)},splice(...e){return Yt(this,"splice",e)},toReversed(){return Pt(this).toReversed()},toSorted(e){return Pt(this).toSorted(e)},toSpliced(...e){return Pt(this).toSpliced(...e)},unshift(...e){return Yt(this,"unshift",e)},values(){return wr(this,"values",ot(this))}};function wr(e,t,n){let r=nn(e),i=r[t],o=i.call(r);if(r!==e&&!Oe(e)){if(o[Symbol.toStringTag]==="Array Iterator"){let s=Object.create(Object.getPrototypeOf(o));return s.next=()=>Ri(o.next(),n),i!==Bi[t]&&Object.defineProperties(s,{return:{get(){let a=o.return;return typeof a=="function"?a.bind(o):a}},throw:{get(){let a=o.throw;return typeof a=="function"?a.bind(o):a}}}),s}o._next=o.next,o.next=()=>Ri(o._next(),n)}return o}function Ri(e,t){return e.done||(e.value=t(e.value)),e}var Bi=Array.prototype;function it(e,t,n,r,i,o){let s=nn(e),a=s!==e&&!Oe(e),l=s[t];if(l!==Bi[t]){let y=l.apply(e,o);return a?Ve(y):y}let g=n;if(s!==e)if(a){let y=ot(e);g=function(N,A){return n.call(this,y(N),A,e)}}else n.length>2&&(g=function(y,N){return n.call(this,y,N,e)});let p=l.call(s,g,r);return a&&i?i(p):p}function xi(e,t,n,r){let i=nn(e),o=i!==e&&!Oe(e),s=n,a=!1;if(i!==e)if(o){let g=ot(e);a=r.length===0,s=function(p,y,N){return a&&(a=!1,p=g(p)),n.call(this,p,g(y),N,e)}}else n.length>3&&(s=function(g,p,y){return n.call(this,g,p,y,e)});let l=i[t](s,...r);return a?ot(e)(l):l}function Nr(e,t,n){let r=z(e);ue(r,"iterate",Mt);let i=r[t](...n);return(i===-1||i===!1)&&Bn(n[0])?(n[0]=z(n[0]),r[t](...n)):i}function Yt(e,t,n=[]){Fe(),xr();let r=z(e)[t].apply(e,n);return Pr(),Ue(),r}var Ks=Dt("__proto__,__v_isRef,__isVue"),Hi=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(_e));function Ws(e){_e(e)||(e=String(e));let t=z(this);return ue(t,"has",e),t.hasOwnProperty(e)}var $n=class{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,r){if(n==="__v_skip")return t.__v_skip;let i=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!i;if(n==="__v_isReadonly")return i;if(n==="__v_isShallow")return o;if(n==="__v_raw")return r===(i?o?ta:Ki:o?zi:ji).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(r)?t:void 0;let s=M(t);if(!i){let l;if(s&&(l=zs[n]))return l;if(n==="hasOwnProperty")return Ws}let a=Reflect.get(t,n,de(t)?t:r);if((_e(n)?Hi.has(n):Ks(n))||(i||ue(t,"get",n),o))return a;if(de(a)){let l=s&&Dn(n)?a:a.value;return i&&j(l)?Tr(l):l}return j(a)?i?Tr(a):Un(a):a}},Ln=class extends $n{constructor(t=!1){super(!1,t)}set(t,n,r,i){let o=t[n],s=M(t)&&Dn(n);if(!this._isShallow){let g=Be(o);if(!Oe(r)&&!Be(r)&&(o=z(o),r=z(r)),!s&&de(o)&&!de(r))return g||(o.value=r),!0}let a=s?Number(n)<t.length:B(t,n),l=Reflect.set(t,n,r,de(t)?t:i);return t===z(i)&&l&&(a?Me(r,o)&&We(t,"set",n,r,o):We(t,"add",n,r)),l}deleteProperty(t,n){let r=B(t,n),i=t[n],o=Reflect.deleteProperty(t,n);return o&&r&&We(t,"delete",n,void 0,i),o}has(t,n){let r=Reflect.has(t,n);return(!_e(n)||!Hi.has(n))&&ue(t,"has",n),r}ownKeys(t){return ue(t,"iterate",M(t)?"length":Et),Reflect.ownKeys(t)}},Sr=class extends $n{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}},Gs=new Ln,qs=new Sr,Xs=new Ln(!0);var Dr=e=>e,xn=e=>Reflect.getPrototypeOf(e);function Ys(e,t,n){return function(...r){let i=this.__v_raw,o=z(i),s=rt(o),a=e==="entries"||e===Symbol.iterator&&s,l=e==="keys"&&s,g=i[e](...r),p=n?Dr:t?st:Ve;return!t&&ue(o,"iterate",l?Cr:Et),ie(Object.create(g),{next(){let{value:y,done:N}=g.next();return N?{value:y,done:N}:{value:a?[p(y[0]),p(y[1])]:p(y),done:N}}})}}function Pn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function Js(e,t){let n={get(i){let o=this.__v_raw,s=z(o),a=z(i);e||(Me(i,a)&&ue(s,"get",i),ue(s,"get",a));let{has:l}=xn(s),g=t?Dr:e?st:Ve;if(l.call(s,i))return g(o.get(i));if(l.call(s,a))return g(o.get(a));o!==s&&o.get(i)},get size(){let i=this.__v_raw;return!e&&ue(z(i),"iterate",Et),i.size},has(i){let o=this.__v_raw,s=z(o),a=z(i);return e||(Me(i,a)&&ue(s,"has",i),ue(s,"has",a)),i===a?o.has(i):o.has(i)||o.has(a)},forEach(i,o){let s=this,a=s.__v_raw,l=z(a),g=t?Dr:e?st:Ve;return!e&&ue(l,"iterate",Et),a.forEach((p,y)=>i.call(o,g(p),g(y),s))}};return ie(n,e?{add:Pn("add"),set:Pn("set"),delete:Pn("delete"),clear:Pn("clear")}:{add(i){let o=z(this),s=xn(o),a=z(i),l=!t&&!Oe(i)&&!Be(i)?a:i;return s.has.call(o,l)||Me(i,l)&&s.has.call(o,i)||Me(a,l)&&s.has.call(o,a)||(o.add(l),We(o,"add",l,l)),this},set(i,o){!t&&!Oe(o)&&!Be(o)&&(o=z(o));let s=z(this),{has:a,get:l}=xn(s),g=a.call(s,i);g||(i=z(i),g=a.call(s,i));let p=l.call(s,i);return s.set(i,o),g?Me(o,p)&&We(s,"set",i,o,p):We(s,"add",i,o),this},delete(i){let o=z(this),{has:s,get:a}=xn(o),l=s.call(o,i);l||(i=z(i),l=s.call(o,i));let g=a?a.call(o,i):void 0,p=o.delete(i);return l&&We(o,"delete",i,void 0,g),p},clear(){let i=z(this),o=i.size!==0,s=void 0,a=i.clear();return o&&We(i,"clear",void 0,void 0,s),a}}),["keys","values","entries",Symbol.iterator].forEach(i=>{n[i]=Ys(i,e,t)}),n}function Ir(e,t){let n=Js(e,t);return(r,i,o)=>i==="__v_isReactive"?!e:i==="__v_isReadonly"?e:i==="__v_isShallow"?t:i==="__v_raw"?r:Reflect.get(B(n,i)&&i in r?n:r,i,o)}var Zs={get:Ir(!1,!1)},Qs={get:Ir(!1,!0)},ea={get:Ir(!0,!1)};var ji=new WeakMap,zi=new WeakMap,Ki=new WeakMap,ta=new WeakMap;function na(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function Un(e){return Be(e)?e:$r(e,!1,Gs,Zs,ji)}function Wi(e){return $r(e,!1,Xs,Qs,zi)}function Tr(e){return $r(e,!0,qs,ea,Ki)}function $r(e,t,n,r,i){if(!j(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;let o=i.get(e);if(o)return o;let s=na(br(e));if(s===0)return e;let a=new Proxy(e,s===2?r:n);return i.set(e,a),a}function Ge(e){return Be(e)?Ge(e.__v_raw):!!(e&&e.__v_isReactive)}function Be(e){return!!(e&&e.__v_isReadonly)}function Oe(e){return!!(e&&e.__v_isShallow)}function Bn(e){return e?!!e.__v_raw:!1}function z(e){let t=e&&e.__v_raw;return t?z(t):e}function Gi(e){return!B(e,"__v_skip")&&Object.isExtensible(e)&&Vn(e,"__v_skip",!0),e}var Ve=e=>j(e)?Un(e):e,st=e=>j(e)?Tr(e):e;function de(e){return e?e.__v_isRef===!0:!1}function qi(e){return de(e)?e.value:e}var ra={get:(e,t,n)=>t==="__v_raw"?e:qi(Reflect.get(e,t,n)),set:(e,t,n,r)=>{let i=e[t];return de(i)&&!de(n)?(i.value=n,!0):Reflect.set(e,t,n,r)}};function Lr(e){return Ge(e)?e:new Proxy(e,ra)}var Vr=class{constructor(t,n,r){this.fn=t,this.setter=n,this._value=void 0,this.dep=new In(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=tn-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=r}notify(){if(this.flags|=16,!(this.flags&8)&&Q!==this)return Mi(this,!0),!0}get value(){let t=this.dep.track();return Li(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}};function Xi(e,t,n=!1){let r,i;return L(e)?r=e:(r=e.get,i=e.set),new Vr(r,i,n)}var Mn={},Fn=new WeakMap,bt;function ia(e,t=!1,n=bt){if(n){let r=Fn.get(n);r||Fn.set(n,r=[]),r.push(e)}}function Yi(e,t,n=W){let{immediate:r,deep:i,once:o,scheduler:s,augmentJob:a,call:l,onStop:g}=n,p=U=>{(n.onWarn||Bs)("Invalid watch source: ",U,"A watch source can only be a getter/effect function, a ref, a reactive object, or an array of these types.")},y=U=>i?U:Oe(U)||i===!1||i===0?$e(U,1):$e(U),N,A,R,I,ee=!1,J=!1;if(de(e)?(A=()=>e.value,ee=Oe(e)):Ge(e)?(A=()=>y(e),ee=!0):M(e)?(J=!0,ee=e.some(U=>Ge(U)||Oe(U)),A=()=>e.map(U=>{if(de(U))return U.value;if(Ge(U))return y(U);if(L(U))return l?l(U,2):U()})):L(e)?t?A=l?()=>l(e,2):e:A=()=>{if(R){Fe();try{R()}finally{Ue()}}let U=bt;bt=N;try{return l?l(e,3,[I]):e(I)}finally{bt=U}}:A=be,t&&i){let U=A,ce=i===!0?1/0:i;A=()=>$e(U(),J?ce+1:ce)}let K=Ar(),q=()=>{N.stop(),K&&K.active&&Gt(K.effects,N)},gt=!1;if(o&&t){let U=t;t=(...ce)=>{gt=!0;try{return U(...ce)}finally{q()}}}let Z=J?new Array(e.length).fill(Mn):Mn,we=U=>{if(!(gt||!(N.flags&1)||!N.dirty&&!U))if(t){let ce=N.run();if(U||i||ee||(J?ce.some((ye,xe)=>Me(ye,Z[xe])):Me(ce,Z))){let ye=bt;Fe();try{R&&R(),bt=N;let xe=[ce,Z===Mn?void 0:J&&Z[0]===Mn?[]:Z,I];Z=ce,l?l(t,3,xe):t(...xe)}finally{bt=ye,Ue()}}}else N.run()};return a&&a(we),N=new en(A),N.scheduler=s?()=>s(we,!1):we,I=U=>ia(U,!1,N),R=N.onStop=()=>{let U=Fn.get(N);if(U){if(l)l(U,4);else for(let ce of U)ce();Fn.delete(N)}},g&&(N.onStop=()=>{R(),g()}),t?r?we(!0):Z=N.run():s?s(we.bind(null,!0),!0):N.run(),q.pause=N.pause.bind(N),q.resume=N.resume.bind(N),q.stop=q,q}function $e(e,t=1/0,n){if(t<=0||!j(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,de(e))$e(e.value,t,n);else if(M(e))if(Ge(e)&&!Be(e)&&!Oe(e)){let r=z(e);ue(r,"iterate",Mt);for(let i=0;i<r.length;i++){let o=r[i];$e(de(o)?o:Ve(o),t,n)}}else for(let r=0;r<e.length;r++)$e(e[r],t,n);else if(Pe(e)||rt(e))e.forEach(r=>{$e(r,t,n)});else if(Sn(e)){for(let i in e)$e(e[i],t,n);let r=z(e);for(let i of Object.getOwnPropertySymbols(r))Object.prototype.propertyIsEnumerable.call(r,i)&&$e(e[i],t,n)}return e}function yn(e,t,n,r){try{return r?e(...r):e()}catch(i){Zn(i,t,n)}}function Ae(e,t,n,r){if(L(e)){let i=yn(e,t,n,r);return i&&vr(i)&&i.catch(o=>{Zn(o,t,n,void 0,!0)}),i}if(M(e)){let i=[];for(let o=0;o<e.length;o++)i.push(Ae(e[o],t,n,r));return i}}function Zn(e,t,n,r=!0,i=!1){let o=t?t.vnode:null,{errorHandler:s,throwUnhandledErrorInProduction:a}=t&&t.appContext.config||W;if(t){let l=t.parent,g=t.proxy,p=`https://vuejs.org/error-reference/#runtime-${n}`;for(;l;){let y=l.ec;if(y&&!l.isUnmounted&&(!i||l.scope.active)){for(let N=0;N<y.length;N++)if(y[N](e,g,p)===!1)return}l=l.parent}if(s){Fe(),yn(s,null,10,[e,g,p]),Ue();return}}aa(e,n,o,r,a)}function aa(e,t,n,r=!0,i=!1){if(i)throw e;console.error(e)}var me=[],He=-1,Xe=[],dt=null,It=0,fo=Promise.resolve(),Kn=null;function Xr(e){let t=Kn||fo;return e?t.then(this?e.bind(this):e):t}function la(e){let t=He+1,n=me.length;for(;t<n;){let r=t+n>>>1,i=me[r],o=dn(i);o<e||o===e&&i.flags&2?t=r+1:n=r}return t}function Yr(e){if(!(e.flags&1)){let t=dn(e),n=me[me.length-1];!n||!(e.flags&2)&&t>=dn(n)?me.push(e):me.splice(la(t),0,e),e.flags|=1,po()}}function po(){Kn||(Kn=fo.then(yo))}function ho(e){if(!M(e))dt&&e.id===-1?dt.splice(It+1,0,e):e.flags&1||(Xe.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)Xe.push(e[t]);po()}function go(e,t,n,r=He+1){for(;r<me.length;r++){let i=me[r];if(i&&i.flags&2){if(e&&i.id!==e.uid||t!==void 0&&!(i.id>=t))continue;me.splice(r,1),r=e?r-1:He,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function mo(e,t,n=0){if(Xe.length){let r=Xe,i=0;if(t){r=[];for(let s=0;s<Xe.length;s++){let a=Xe[s];(a.i!==void 0?!a.i||a.i.uid<n:t.has(a))?Xe[i++]=a:r.push(a)}}let o=[...new Set(r)].sort((s,a)=>dn(s)-dn(a));if(Xe.length=i,dt){for(let s=0;s<o.length;s++)dt.push(o[s]);return}for(dt=o,It=0;It<dt.length;It++){let s=dt[It];s.flags&4&&(s.flags&=-2),s.flags&8||s(),s.flags&=-2}dt=null,It=0}}var Fr=!1;function ca(e,t){if(Fr){e();return}let n=t===void 0?void 0:new Set(Xe);e(),Fr=!0;try{go(void 0,t),mo(void 0,n,t)}finally{Fr=!1}}var dn=e=>e.id==null?e.flags&2?-1:1/0:e.id;function yo(e){let t=be;try{for(He=0;He<me.length;He++){let n=me[He];n&&!(n.flags&8)&&(n.flags&4&&(n.flags&=-2),yn(n,n.i,n.i?15:14),n.flags&4||(n.flags&=-2))}}finally{for(;He<me.length;He++){let n=me[He];n&&(n.flags&=-2)}He=-1,me.length=0,mo(e),Kn=null,(me.length||Xe.length)&&yo(e)}}var Ce=null,vo=null;function Wn(e){let t=Ce;return Ce=e,vo=e&&e.type.__scopeId||null,t}function Jr(e,t=Ce,n){if(!t||e._n)return e;let r=(...i)=>{r._d&&Xn(-1);let o=Wn(t),s=kt.length,a;try{a=e(...i)}finally{for(let l=kt.length;l>s;l--)Xo();Wn(o),r._d&&Xn(1)}return a};return r._n=!0,r._c=!0,r._d=!0,r}function _t(e,t){if(Ce===null)return e;let n=rr(Ce),r=e.dirs||(e.dirs=[]);for(let i=0;i<t.length;i++){let o=t[i],s=o[0],a=o[1],l=o[2],g=o[3]===void 0?W:o[3];s&&(L(s)&&(s={mounted:s,updated:s}),s.deep&&$e(a),r.push({dir:s,instance:n,value:a,oldValue:void 0,arg:l,modifiers:g}))}return e}function wt(e,t,n,r){let i=e;if(r==="beforeMount")e._mount=e;else if(r==="beforeUpdate"){let a=t&&t._mount;a&&(a._latest=e,e._mount=a)}else if(r==="mounted"){let a=e._latest;e._mount=e._latest=void 0,a&&(i=a,a._mount=void 0)}let o=i.dirs,s=t&&t.dirs;for(let a=0;a<o.length;a++){let l=o[a];s?l.oldValue=s[a].value:r==="mounted"&&l.oldValue!==void 0&&(l=ie({},l,{oldValue:void 0}));let g=l.dir[r];g&&(Fe(),Ae(g,n,8,[e.el,l,i,t]),Ue())}}function ua(e,t){if(fe){let n=fe.provides,r=fe.parent&&fe.parent.provides;r===n&&(n=fe.provides=Object.create(r)),n[e]=t}}function Hn(e,t,n=!1){let r=Qo();if(r||Lt){let i=Lt?Lt._context.provides:r?r.parent==null||r.ce?r.vnode.appContext&&r.vnode.appContext.provides:r.parent.provides:void 0;if(i&&e in i)return i[e];if(arguments.length>1)return n&&L(t)?t.call(r&&r.proxy):t}}var da=Symbol.for("v-scx"),fa=()=>{{let e=Hn(da);return e}};function jn(e,t,n){return bo(e,t,n)}function bo(e,t,n=W){let{immediate:r,deep:i,flush:o,once:s}=n,a=ie({},n),l=t&&r||!t&&o!=="post",g;if(mn){if(o==="sync"){let R=fa();g=R.__watcherHandles||(R.__watcherHandles=[])}else if(!l){let R=()=>{};return R.stop=be,R.resume=be,R.pause=be,R}}let p=fe,y;if(p&&Ar()!==p.scope)if(p.scope.active){let R=p.scope.run(()=>new Qt);R.run(()=>Rr(()=>Promise.resolve().then(()=>{p=null,y&&(y.i=null)}))),a.onStop=()=>R.stop()}else p=null;a.call=(R,I,ee)=>Ae(R,p,I,ee);let N=!1;o==="post"?a.scheduler=R=>{R.i=p,ge(R,p&&p.suspense)}:o!=="sync"&&(N=!0,a.scheduler=(R,I)=>{I?R():Yr(R)}),a.augmentJob=R=>{y=R,t&&(R.flags|=4),N&&(R.flags|=2,p&&(R.id=p.uid,R.i=p))};let A=Yi(e,t,a);return mn&&(g?g.push(A):l&&A()),A}function pa(e,t,n){let r=this.proxy,i=te(e)?e.includes(".")?Eo(r,e):()=>r[e]:e.bind(r,r),o;L(t)?o=t:(o=t.handler,n=t);let s=vn(this),a=bo(i,o.bind(r),n);return s(),a}function Eo(e,t){let n=t.split(".");return()=>{let r=e;for(let i=0;i<n.length&&r;i++)r=r[n[i]];return r}}var ha=Symbol("_vte"),Qn=e=>e.__isTeleport;var Ur=Symbol("_leaveCb");function ga(e){let t=e[0];if(e.length>1){let n=!1;for(let r of e)if(r.type!==je){t=r,n=!0;break}}return t}function wo(e){if(!Zr(e))return Qn(e.type)&&e.children?ga(e.children):e;if(e.component)return e.component.subTree;let{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&L(n.default))return n.default()}}function $t(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;let n=e.component.subTree;$t(Qn(n.type)&&wo(n)||n,t)}else if(e.shapeFlag&128){let n=e.suspense;if(n){let r=n.isHydrating?n.pendingBranch:n.activeBranch;r&&$t(r,t.clone(r))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===O&&M(e.children)){let n=Mo(e.children,!1);n&&$t(n,t)}}function zr(e){if(e.component)return zr(e.component.subTree);if(e.type===O){let t=M(e.children)&&Mo(e.children,!1);return t?zr(t):void 0}if(e.type!==je)return e}function No(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function Ji(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}var Gn=new WeakMap;function sn(e,t,n,r,i=!1){if(M(e)){e.forEach((I,ee)=>sn(I,t&&(M(t)?t[ee]:t),n,r,i));return}if(an(r)&&!i){r.shapeFlag&512&&r.type.__asyncResolved&&r.component.subTree.component&&sn(e,t,n,r.component.subTree);return}let o=r.shapeFlag&4?rr(r.component):r.el,s=i?null:o,{i:a,r:l}=e,g=t&&t.r,p=a.refs===W?a.refs={}:a.refs,y=a.setupState,N=z(y),A=y===W?yr:I=>Ji(p,I)?!1:B(N,I),R=(I,ee)=>!(ee&&Ji(p,ee));if(g!=null&&g!==l){if(Zi(t),te(g))p[g]=null,A(g)&&(y[g]=null);else if(de(g)){let I=t;R(g,I.k)&&(g.value=null),I.k&&(p[I.k]=null)}}if(L(l))yn(l,a,12,[s,p]);else{let I=te(l),ee=de(l);if(I||ee){let J=()=>{if(e.f){let K=I?A(l)?y[l]:p[l]:R(l)||!e.k?l.value:p[e.k];if(i)M(K)&&Gt(K,o);else if(M(K))K.includes(o)||K.push(o);else if(I)p[l]=[o],A(l)&&(y[l]=p[l]);else{let q=[o];R(l,e.k)&&(l.value=q),e.k&&(p[e.k]=q)}}else I?(p[l]=s,A(l)&&(y[l]=s)):ee&&(R(l,e.k)&&(l.value=s),e.k&&(p[e.k]=s))};if(s){let K=()=>{J(),Gn.delete(e)};K.id=-1,Gn.set(e,K),ge(K,n)}else Zi(e),J()}}}function Zi(e){let t=Gn.get(e);t&&(t.flags|=8,Gn.delete(e))}var _c=Xt().requestIdleCallback||(e=>setTimeout(e,1)),Oc=Xt().cancelIdleCallback||(e=>clearTimeout(e));var an=e=>!!e.type.__asyncLoader;var Zr=e=>e.type.__isKeepAlive;function ma(e,t){ko(e,"a",t)}function ya(e,t){ko(e,"da",t)}function ko(e,t,n=fe){let r=e.__wdc||(e.__wdc=()=>{let i=n;for(;i;){if(i.isDeactivated)return;i=i.parent}return e()});if(fn(t,r,n),n){let i=n.parent;for(;i&&i.parent;)Zr(i.parent.vnode)&&va(r,t,n,i),i=i.parent}}function va(e,t,n,r){let i=fn(t,e,r,!0),o=fn("um",()=>Gt(r[t],i),n);o.flags=16}function fn(e,t,n=fe,r=!1){if(n){let i=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...s)=>{Fe();let a=vn(n),l=Ae(t,n,e,s);return a(),Ue(),l});return r?i.unshift(o):i.push(o),o}}var at=e=>(t,n=fe)=>{(!mn||e==="sp")&&fn(e,(...r)=>t(...r),n)},ba=at("bm"),_o=at("m"),Oo=at("bu"),Co=at("u"),Ea=at("bum"),So=at("um"),wa=at("sp"),Na=at("rtg"),ka=at("rtc");function _a(e,t=fe){fn("ec",e,t)}var Qr="components";function Do(e,t){return Ao(Qr,e,!0,t)||e}var To=Symbol.for("v-ndc");function Vo(e){return te(e)?Ao(Qr,e,!1)||e:e||To}function Ao(e,t,n=!0,r=!1){let i=Ce||fe;if(i){let o=i.type;if(e===Qr){let a=ll(o,!1);if(a&&(a===t||a===le(t)||a===yt(le(t))))return o}let s=Qi(i[e]||o[e],t)||Qi(i.appContext[e],t);return!s&&r?o:s}}function Qi(e,t){return e&&(e[t]||e[le(t)]||e[yt(le(t))])}function ne(e,t,n,r){let i,o=n&&n[r],s=M(e);if(s||te(e)){let a=s&&Ge(e),l=!1,g=!1;a&&(l=!Oe(e),g=Be(e),e=nn(e)),i=new Array(e.length);for(let p=0,y=e.length;p<y;p++)i[p]=t(l?g?st(Ve(e[p])):Ve(e[p]):e[p],p,void 0,o&&o[p])}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)i=[];else{i=new Array(e);for(let a=0;a<e;a++)i[a]=t(a+1,a,void 0,o&&o[a])}else if(j(e))if(e[Symbol.iterator])i=Array.from(e,(a,l)=>t(a,l,void 0,o&&o[l]));else{let a=Object.keys(e);i=new Array(a.length);for(let l=0,g=a.length;l<g;l++){let p=a[l];i[l]=t(e[p],p,l,o&&o[l])}}else i=[];return n&&(n[r]=i),i}var Kr=e=>e?es(e)?rr(e):Kr(e.parent):null;var ln=ie(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Kr(e.parent),$root:e=>Kr(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>ei(e),$forceUpdate:e=>e.f||(e.f=()=>{Yr(e.update)}),$nextTick:e=>e.n||(e.n=Xr.bind(e.proxy)),$watch:e=>pa.bind(e)});var Br=(e,t)=>e!==W&&!e.__isScriptSetup&&B(e,t),Oa={get({_:e},t){if(t==="__v_skip")return!0;let{ctx:n,setupState:r,data:i,props:o,accessCache:s,type:a,appContext:l}=e;if(t[0]!=="$"){let N=s[t];if(N!==void 0)switch(N){case 1:return r[t];case 2:return i[t];case 4:return n[t];case 3:return o[t]}else{if(Br(r,t))return s[t]=1,r[t];if(i!==W&&B(i,t))return s[t]=2,i[t];if(B(o,t))return s[t]=3,o[t];if(n!==W&&B(n,t))return s[t]=4,n[t];Wr&&(s[t]=0)}}let g=ln[t],p,y;if(g)return t==="$attrs"&&ue(e.attrs,"get",""),g(e);if((p=a.__cssModules)&&(p=p[t]))return p;if(n!==W&&B(n,t))return s[t]=4,n[t];if(y=l.config.globalProperties,B(y,t))return y[t]},set({_:e},t,n){let{data:r,setupState:i,ctx:o}=e;return Br(i,t)?(i[t]=n,!0):r!==W&&B(r,t)?(r[t]=n,!0):B(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:r,appContext:i,props:o,type:s}},a){let l;return!!(n[a]||e!==W&&a[0]!=="$"&&B(e,a)||Br(t,a)||B(o,a)||B(r,a)||B(ln,a)||B(i.config.globalProperties,a)||(l=s.__cssModules)&&l[a])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:B(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function eo(e){return M(e)?e.reduce((t,n)=>(t[n]=null,t),{}):e}var Wr=!0;function Ca(e){let t=ei(e),n=e.proxy,r=e.ctx;Wr=!1,t.beforeCreate&&to(t.beforeCreate,e,"bc");let{data:i,computed:o,methods:s,watch:a,provide:l,inject:g,created:p,beforeMount:y,mounted:N,beforeUpdate:A,updated:R,activated:I,deactivated:ee,beforeDestroy:J,beforeUnmount:K,destroyed:q,unmounted:gt,render:Z,renderTracked:we,renderTriggered:U,errorCaptured:ce,serverPrefetch:ye,expose:xe,inheritAttrs:mt,components:Ot,directives:kn,filters:ci}=t;if(g&&Sa(g,r,null),s)for(let re in s){let X=s[re];L(X)&&(r[re]=X.bind(n))}if(i){let re=i.call(n,n);j(re)&&(e.data=Un(re))}if(Wr=!0,o)for(let re in o){let X=o[re],Qe=L(X)?X.bind(n,n):L(X.get)?X.get.bind(n,n):be,ur=!L(X)&&L(X.set)?X.set.bind(n):be,Bt=ul({get:Qe,set:ur});Object.defineProperty(r,re,{enumerable:!0,configurable:!0,get:()=>Bt.value,set:Ct=>Bt.value=Ct})}if(a)for(let re in a)Ro(a[re],r,n,re);if(l){let re=L(l)?l.call(n):l;Reflect.ownKeys(re).forEach(X=>{ua(X,re[X])})}p&&to(p,e,"c");function ve(re,X){M(X)?X.forEach(Qe=>re(Qe.bind(n))):X&&re(X.bind(n))}if(ve(ba,y),ve(_o,N),ve(Oo,A),ve(Co,R),ve(ma,I),ve(ya,ee),ve(_a,ce),ve(ka,we),ve(Na,U),ve(Ea,K),ve(So,gt),ve(wa,ye),M(xe))if(xe.length){let re=e.exposed||(e.exposed={});xe.forEach(X=>{Object.defineProperty(re,X,{get:()=>n[X],set:Qe=>n[X]=Qe,enumerable:!0})})}else e.exposed||(e.exposed={});Z&&e.render===be&&(e.render=Z),mt!=null&&(e.inheritAttrs=mt),Ot&&(e.components=Ot),kn&&(e.directives=kn),ye&&No(e)}function Sa(e,t,n=be){M(e)&&(e=Gr(e));for(let r in e){let i=e[r],o;j(i)?"default"in i?o=Hn(i.from||r,i.default,!0):o=Hn(i.from||r):o=Hn(i),de(o)?Object.defineProperty(t,r,{enumerable:!0,configurable:!0,get:()=>o.value,set:s=>o.value=s}):t[r]=o}}function to(e,t,n){Ae(M(e)?e.map(r=>r.bind(t.proxy)):e.bind(t.proxy),t,n)}function Ro(e,t,n,r){let i=r.includes(".")?Eo(n,r):()=>n[r];if(te(e)){let o=t[e];L(o)&&jn(i,o)}else if(L(e))jn(i,e.bind(n));else if(j(e))if(M(e))e.forEach(o=>Ro(o,t,n,r));else{let o=L(e.handler)?e.handler.bind(n):t[e.handler];L(o)&&jn(i,o,e)}}function ei(e){let t=e.type,{mixins:n,extends:r}=t,{mixins:i,optionsCache:o,config:{optionMergeStrategies:s}}=e.appContext,a=o.get(t),l;return a?l=a:!i.length&&!n&&!r?l=t:(l={},i.length&&i.forEach(g=>qn(l,g,s,!0)),qn(l,t,s)),j(t)&&o.set(t,l),l}function qn(e,t,n,r=!1){let{mixins:i,extends:o}=t;o&&qn(e,o,n,!0),i&&i.forEach(s=>qn(e,s,n,!0));for(let s in t)if(!(r&&s==="expose")){let a=Da[s]||n&&n[s];e[s]=a?a(e[s],t[s]):t[s]}return e}var Da={data:no,props:ro,emits:ro,methods:on,computed:on,beforeCreate:he,created:he,beforeMount:he,mounted:he,beforeUpdate:he,updated:he,beforeDestroy:he,beforeUnmount:he,destroyed:he,unmounted:he,activated:he,deactivated:he,errorCaptured:he,serverPrefetch:he,components:on,directives:on,watch:Va,provide:no,inject:Ta};function no(e,t){return t?e?function(){return ie(L(e)?e.call(this,this):e,L(t)?t.call(this,this):t)}:t:e}function Ta(e,t){return on(Gr(e),Gr(t))}function Gr(e){if(M(e)){let t={};for(let n=0;n<e.length;n++)t[e[n]]=e[n];return t}return e}function he(e,t){return e?[...new Set([].concat(e,t))]:t}function on(e,t){return e?ie(Object.create(null),e,t):t}function ro(e,t){return e?M(e)&&M(t)?[...new Set([...e,...t])]:ie(Object.create(null),eo(e),eo(t??{})):t}function Va(e,t){if(!e)return t;if(!t)return e;let n=ie(Object.create(null),e);for(let r in t)n[r]=he(e[r],t[r]);return n}function xo(){return{app:null,config:{isNativeTag:yr,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}var Aa=0;function Ra(e,t){return function(r,i=null){L(r)||(r=ie({},r)),i!=null&&!j(i)&&(i=null);let o=xo(),s=new WeakSet,a=[],l=!1,g=o.app={_uid:Aa++,_component:r,_props:i,_container:null,_context:o,_instance:null,version:dl,get config(){return o.config},set config(p){},use(p,...y){return s.has(p)||(p&&L(p.install)?(s.add(p),p.install(g,...y)):L(p)&&(s.add(p),p(g,...y))),g},mixin(p){return o.mixins.includes(p)||o.mixins.push(p),g},component(p,y){return y?(o.components[p]=y,g):o.components[p]},directive(p,y){return y?(o.directives[p]=y,g):o.directives[p]},mount(p,y,N){if(!l){let A=g._ceVNode||F(r,i);return A.appContext=o,N===!0?N="svg":N===!1&&(N=void 0),y&&t?t(A,p):e(A,p,N),l=!0,g._container=p,p.__vue_app__=g,rr(A.component)}},onUnmount(p){a.push(p)},unmount(){l&&(Ae(a,g._instance,16),e(null,g._container),delete g._container.__vue_app__)},provide(p,y){return o.provides[p]=y,g},runWithContext(p){let y=Lt;Lt=g;try{return p()}finally{Lt=y}}};return g}}var Lt=null;var xa=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${le(t)}Modifiers`]||e[`${Ke(t)}Modifiers`];function Pa(e,t,...n){if(e.isUnmounted)return;let r=e.vnode.props||W,i=n,o=t.startsWith("update:"),s=o&&xa(r,t.slice(7));s&&(s.trim&&(i=n.map(p=>te(p)?p.trim():p)),s.number&&(i=i.map(vt)));let a,l=r[a=qt(t)]||r[a=qt(le(t))];!l&&o&&(l=r[a=qt(Ke(t))]),l&&Ae(l,e,6,i);let g=r[a+"Once"];if(g){if(!e.emitted)e.emitted={};else if(e.emitted[a])return;e.emitted[a]=!0,Ae(g,e,6,i)}}var Ma=new WeakMap;function Po(e,t,n=!1){let r=n?Ma:t.emitsCache,i=r.get(e);if(i!==void 0)return i;let o=e.emits,s={},a=!1;if(!L(e)){let l=g=>{let p=Po(g,t,!0);p&&(a=!0,ie(s,p))};!n&&t.mixins.length&&t.mixins.forEach(l),e.extends&&l(e.extends),e.mixins&&e.mixins.forEach(l)}return!o&&!a?(j(e)&&r.set(e,null),null):(M(o)?o.forEach(l=>s[l]=null):ie(s,o),j(e)&&r.set(e,s),s)}function er(e,t){return!e||!Tt(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),B(e,t[0].toLowerCase()+t.slice(1))||B(e,Ke(t))||B(e,t))}function Hr(e){let{type:t,vnode:n,proxy:r,withProxy:i,propsOptions:[o],slots:s,attrs:a,emit:l,render:g,renderCache:p,props:y,data:N,setupState:A,ctx:R,inheritAttrs:I}=e,ee=Wn(e),J,K;try{if(n.shapeFlag&4){let Z=i||r,we=Z;J=Ye(g.call(we,Z,p,y,A,N,R)),K=a}else{let Z=t;J=Ye(Z.length>1?Z(y,{attrs:a,slots:s,emit:l}):Z(y,null)),K=t.props?a:Ia(a)}}catch(Z){kt.length=0,Zn(Z,e,1),J=F(je)}let q=J,gt;if(K&&I!==!1){let Z=Object.keys(K),{shapeFlag:we}=q;Z.length&&we&7&&(o&&Z.some(Vt)&&(K=$a(K,o)),q=Ft(q,K,!1,!0))}if(n.dirs&&(q=Ft(q,null,!1,!0),q.dirs=q.dirs?q.dirs.concat(n.dirs):n.dirs),n.transition){let Z=Qn(q.type)&&wo(q)||q;$t(Z,n.transition)}return J=q,Wn(ee),J}function Mo(e,t=!0){let n;for(let r=0;r<e.length;r++){let i=e[r];if(hn(i)){if(i.type!==je||i.children==="v-if"){if(n)return;n=i}}else return}return n}var Ia=e=>{let t;for(let n in e)(n==="class"||n==="style"||Tt(n))&&((t||(t={}))[n]=e[n]);return t},$a=(e,t)=>{let n={};for(let r in e)(!Vt(r)||!(r.slice(9)in t))&&(n[r]=e[r]);return n};function La(e,t,n){let{props:r,children:i,component:o}=e,{props:s,children:a,patchFlag:l}=t,g=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&l>=0){if(l&1024)return!0;if(l&16)return r?io(r,s,g):!!s;if(l&8){let p=t.dynamicProps;for(let y=0;y<p.length;y++){let N=p[y];if(Io(s,r,N)&&!er(g,N))return!0}}}else return(i||a)&&(!a||!a.$stable)?!0:r===s?!1:r?s?io(r,s,g):!0:!!s;return!1}function io(e,t,n){let r=Object.keys(t);if(r.length!==Object.keys(e).length)return!0;for(let i=0;i<r.length;i++){let o=r[i];if(!B(e,o)||Io(t,e,o)&&!er(n,o))return!0}return!1}function Io(e,t,n){let r=e[n],i=t[n];return n==="style"&&j(r)&&j(i)?!Ie(r,i):r!==i}function Fa({vnode:e,parent:t,suspense:n},r){for(;t;){let i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.suspense.vnode.el=i.el=r,e=i),i===e)(e=t.vnode).el=r,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=r)}var $o={},Lo=()=>Object.create($o),Fo=e=>Object.getPrototypeOf(e)===$o;function Ua(e,t,n,r=!1){let i={},o=Lo();e.propsDefaults=Object.create(null),Uo(e,t,i,o);for(let s in e.propsOptions[0])s in i||(i[s]=void 0);n?e.props=r?i:Wi(i):e.type.props?e.props=i:e.props=o,e.attrs=o}function Ba(e,t,n,r){let{props:i,attrs:o,vnode:{patchFlag:s}}=e,a=z(i),[l]=e.propsOptions,g=!1;if((r||s>0)&&!(s&16)){if(s&8){let p=e.vnode.dynamicProps;for(let y=0;y<p.length;y++){let N=p[y];if(er(e.emitsOptions,N))continue;let A=t[N];if(l)if(B(o,N))A!==o[N]&&(o[N]=A,g=!0);else{let R=le(N);i[R]=qr(l,a,R,A,e,!1)}else A!==o[N]&&(o[N]=A,g=!0)}}}else{Uo(e,t,i,o)&&(g=!0);let p;for(let y in a)(!t||!B(t,y)&&((p=Ke(y))===y||!B(t,p)))&&(l?n&&(n[y]!==void 0||n[p]!==void 0)&&(i[y]=qr(l,a,y,void 0,e,!0)):delete i[y]);if(o!==a)for(let y in o)(!t||!B(t,y))&&(delete o[y],g=!0)}g&&We(e.attrs,"set","")}function Uo(e,t,n,r){let[i,o]=e.propsOptions,s=!1,a;if(t)for(let l in t){if(Rt(l))continue;let g=t[l],p;i&&B(i,p=le(l))?!o||!o.includes(p)?n[p]=g:(a||(a={}))[p]=g:er(e.emitsOptions,l)||(!(l in r)||g!==r[l])&&(r[l]=g,s=!0)}if(o){let l=z(n),g=a||W;for(let p=0;p<o.length;p++){let y=o[p];n[y]=qr(i,l,y,g[y],e,!B(g,y))}}return s}function qr(e,t,n,r,i,o){let s=e[n];if(s!=null){let a=B(s,"default");if(a&&r===void 0){let l=s.default;if(s.type!==Function&&!s.skipFactory&&L(l)){let{propsDefaults:g}=i;if(n in g)r=g[n];else{let p=vn(i);r=g[n]=l.call(null,t),p()}}else r=l;i.ce&&i.ce._setProp(n,r)}s[0]&&(o&&!a?r=!1:s[1]&&(r===""||r===Ke(n))&&(r=!0))}return r}var Ha=new WeakMap;function Bo(e,t,n=!1){let r=n?Ha:t.propsCache,i=r.get(e);if(i)return i;let o=e.props,s={},a=[],l=!1;if(!L(e)){let p=y=>{l=!0;let[N,A]=Bo(y,t,!0);ie(s,N),A&&a.push(...A)};!n&&t.mixins.length&&t.mixins.forEach(p),e.extends&&p(e.extends),e.mixins&&e.mixins.forEach(p)}if(!o&&!l)return j(e)&&r.set(e,ut),ut;if(M(o))for(let p=0;p<o.length;p++){let y=le(o[p]);oo(y)&&(s[y]=W)}else if(o)for(let p in o){let y=le(p);if(oo(y)){let N=o[p],A=s[y]=M(N)||L(N)?{type:N}:ie({},N),R=A.type,I=!1,ee=!0;if(M(R))for(let J=0;J<R.length;++J){let K=R[J],q=L(K)&&K.name;if(q==="Boolean"){I=!0;break}else q==="String"&&(ee=!1)}else I=L(R)&&R.name==="Boolean";A[0]=I,A[1]=ee,(I||B(A,"default"))&&a.push(y)}}let g=[s,a];return j(e)&&r.set(e,g),g}function oo(e){return e[0]!=="$"&&!Rt(e)}var ti=e=>e==="_"||e==="_ctx"||e==="$stable",ni=e=>M(e)?e.map(Ye):[Ye(e)],ja=(e,t,n)=>{if(t._n)return t;let r=Jr((...i)=>ni(t(...i)),n);return r._c=!1,r},Ho=(e,t,n)=>{let r=e._ctx;for(let i in e){if(ti(i))continue;let o=e[i];if(L(o))t[i]=ja(i,o,r);else if(o!=null){let s=ni(o);t[i]=()=>s}}},jo=(e,t)=>{let n=ni(t);e.slots.default=()=>n},zo=(e,t,n)=>{for(let r in t)(n||!ti(r))&&(e[r]=t[r])},za=(e,t,n)=>{let r=e.slots=Lo();if(e.vnode.shapeFlag&32){let i=t._;i?(zo(r,t,n),n&&Vn(r,"_",i,!0)):Ho(t,r)}else t&&jo(e,t)},Ka=(e,t,n)=>{let{vnode:r,slots:i}=e,o=!0,s=W;if(r.shapeFlag&32){let a=t._;a?n&&a===1?o=!1:zo(i,t,n):(o=!t.$stable,Ho(t,i)),s=t}else t&&(jo(e,t),s={default:1});if(o)for(let a in i)!ti(a)&&s[a]==null&&delete i[a]};function Wa(){let e=[]}var ge=Ja;function Ko(e){return Ga(e)}function Ga(e,t){Wa();let n=Xt();n.__VUE__=!0;let{insert:r,remove:i,patchProp:o,createElement:s,createText:a,createComment:l,setText:g,setElementText:p,parentNode:y,nextSibling:N,setScopeId:A=be,insertStaticContent:R}=e,I=(u,d,v,k=null,b=null,w=null,D=void 0,S=null,C=!!d.dynamicChildren)=>{if(u===d)return;u&&!rn(u,d)&&(k=_n(u),et(u,b,w,!0),u=null),d.patchFlag===-2&&(C=!1,d.dynamicChildren=null),d.dynamicChildren&&u&&u.dynamicChildren&&u.dynamicChildren.hasOnce&&(d.dynamicChildren===ut&&(d.dynamicChildren=[]),d.dynamicChildren.hasOnce=!0);let{type:E,ref:P,shapeFlag:T}=d;switch(E){case tr:ee(u,d,v,k);break;case je:J(u,d,v,k);break;case un:u==null&&K(d,v,k,D);break;case O:kn(u,d,v,k,b,w,D,S,C);break;default:T&1?we(u,d,v,k,b,w,D,S,C):T&6?ci(u,d,v,k,b,w,D,S,C):(T&64||T&128)&&E.process(u,d,v,k,b,w,D,S,C,St)}P!=null&&b?sn(P,u&&u.ref,w,d||u,!d):P==null&&u&&u.ref!=null&&sn(u.ref,null,w,u,!0)},ee=(u,d,v,k)=>{if(u==null)r(d.el=a(d.children),v,k);else{let b=d.el=u.el;d.children!==u.children&&g(b,d.children)}},J=(u,d,v,k)=>{u==null?r(d.el=l(d.children||""),v,k):d.el=u.el},K=(u,d,v,k)=>{[u.el,u.anchor]=R(u.children,d,v,k,u.el,u.anchor)},q=(u,d,v,k)=>{if(d.children!==u.children){let b=N(u.anchor);Z(u),[d.el,d.anchor]=R(d.children,v,b,k)}else d.el=u.el,d.anchor=u.anchor},gt=({el:u,anchor:d},v,k)=>{let b;for(;u&&u!==d;)b=N(u),r(u,v,k),u=b;r(d,v,k)},Z=({el:u,anchor:d})=>{let v;for(;u&&u!==d;)v=N(u),i(u),u=v;i(d)},we=(u,d,v,k,b,w,D,S,C)=>{if(d.type==="svg"?D="svg":d.type==="math"&&(D="mathml"),u==null)U(d,v,k,b,w,D,S,C);else{let E=u.el&&u.el._isVueCE?u.el:null;try{E&&E._beginPatch(),xe(u,d,b,w,D,S,C)}finally{E&&E._endPatch()}}},U=(u,d,v,k,b,w,D,S)=>{let C,E,{props:P,shapeFlag:T,transition:x,dirs:$}=u;if(C=u.el=s(u.type,w,P&&P.is,P),T&8?p(C,u.children):T&16&&ye(u.children,C,null,k,b,jr(u,w),D,S),$&&wt(u,null,k,"created"),ce(C,u,u.scopeId,D,k),P){for(let Y in P)Y!=="value"&&!Rt(Y)&&o(C,Y,null,P[Y],w,k);"value"in P&&o(C,"value",null,P.value,w),(E=P.onVnodeBeforeMount)&&qe(E,k,u)}$&&wt(u,null,k,"beforeMount");let H=qa(b,x);H?x.beforeEnter(C):x&&!x.persisted&&(C[Ya]=!0),r(C,d,v),((E=P&&P.onVnodeMounted)||H||$)&&ge(()=>{let G;E&&qe(E,k,u),H&&x.enter(C),$&&wt(u,null,k,"mounted")},b)},ce=(u,d,v,k,b)=>{if(v&&A(u,v),k)for(let w=0;w<k.length;w++)A(u,k[w]);if(b){let w=b.subTree;if(d===w||qo(w.type)&&(w.ssContent===d||w.ssFallback===d)){let D=b.vnode;ce(u,D,D.scopeId,D.slotScopeIds,b.parent)}}},ye=(u,d,v,k,b,w,D,S,C=0)=>{for(let E=C;E<u.length;E++){let P=u[E]=S?Je(u[E]):Ye(u[E]);I(null,P,d,v,k,b,w,D,S)}},xe=(u,d,v,k,b,w,D)=>{let S=d.el=u.el,{patchFlag:C,dynamicChildren:E,dirs:P}=d;C|=u.patchFlag&16;let T=u.props||W,x=d.props||W,$;if(v&&Nt(v,!1),($=x.onVnodeBeforeUpdate)&&qe($,v,d,u),P&&wt(d,u,v,"beforeUpdate"),v&&Nt(v,!0),E&&(!u.dynamicChildren||u.dynamicChildren.length!==E.length)&&(C=0,D=!1,E=null),(T.innerHTML&&x.innerHTML==null||T.textContent&&x.textContent==null)&&p(S,""),E?mt(u.dynamicChildren,E,S,v,k,jr(d,b),w):D||Qe(u,d,S,null,v,k,jr(d,b),w,!1),C>0){if(C&16)Ot(S,T,x,v,b);else if(C&2&&T.class!==x.class&&o(S,"class",null,x.class,b),C&4&&o(S,"style",T.style,x.style,b),C&8){let H=d.dynamicProps;for(let Y=0;Y<H.length;Y++){let G=H[Y],oe=T[G],ae=x[G];(ae!==oe||G==="value")&&o(S,G,oe,ae,b,v)}}C&1&&u.children!==d.children&&p(S,d.children)}else!D&&E==null&&Ot(S,T,x,v,b);(($=x.onVnodeUpdated)||P)&&ge(()=>{$&&qe($,v,d,u),P&&wt(d,u,v,"updated")},k)},mt=(u,d,v,k,b,w,D)=>{for(let S=0;S<d.length;S++){let C=u[S],E=d[S],P=C.el||cn(C),T=P&&(C.type===O||!rn(C,E)||C.shapeFlag&198)?y(P):v;I(C,E,T,null,k,b,w,D,!0)}},Ot=(u,d,v,k,b)=>{if(d!==v){if(d!==W)for(let w in d)!Rt(w)&&!(w in v)&&o(u,w,d[w],null,b,k);for(let w in v){if(Rt(w))continue;let D=v[w],S=d[w];D!==S&&w!=="value"&&o(u,w,S,D,b,k)}"value"in v&&o(u,"value",d.value,v.value,b)}},kn=(u,d,v,k,b,w,D,S,C)=>{let E=d.el=u?u.el:a(""),P=d.anchor=u?u.anchor:a(""),{patchFlag:T,dynamicChildren:x,slotScopeIds:$}=d;$&&(S=S?S.concat($):$),u==null?(r(E,v,k),r(P,v,k),ye(d.children||[],v,P,b,w,D,S,C)):T>0&&T&64&&x&&u.dynamicChildren&&u.dynamicChildren.length===x.length?(mt(u.dynamicChildren,x,v,b,w,D,S),(d.key!=null||b&&d===b.subTree)&&Wo(u,d,!0)):Qe(u,d,v,P,b,w,D,S,C)},ci=(u,d,v,k,b,w,D,S,C)=>{d.slotScopeIds=S,u==null?d.shapeFlag&512?b.ctx.activate(d,v,k,D,C):cr(d,v,k,b,w,D,C):ve(u,d,C)},cr=(u,d,v,k,b,w,D)=>{let S=u.component=rl(u,k,b);if(Zr(u)&&(S.ctx.renderer=St),il(S,!1,D),S.asyncDep){if(b&&b.registerDep(S,re,D,w),!u.el){let C=S.subTree=F(je);J(null,C,d,v),u.placeholder=C.el}}else re(S,u,d,v,b,w,D)},ve=(u,d,v)=>{let k=d.component=u.component;if(La(u,d,v))if(k.asyncDep&&!k.asyncResolved){d.el=u.el,d.placeholder=u.placeholder,X(k,d,v);return}else k.next=d,k.update();else d.el=u.el,d.placeholder=u.placeholder,k.vnode=d},re=(u,d,v,k,b,w,D)=>{let S=()=>{if(u.isMounted){let{next:T,bu:x,u:$,parent:H,vnode:Y}=u;{let Ne=Go(u);if(Ne){T&&(T.el=Y.el,X(u,T,D)),Ne.asyncDep.then(()=>{let tt=()=>{u.job.flags&8||(b&&b.pendingBranch?ge(tt,b):E())};tt.flags=48,ge(tt,b)});return}}let G=T,oe;Nt(u,!1),T?(T.el=Y.el,X(u,T,D)):T=Y,x&&xt(x),(oe=T.props&&T.props.onVnodeBeforeUpdate)&&qe(oe,H,T,Y),Nt(u,!0);let ae=Hr(u),Te=u.subTree;u.subTree=ae,I(Te,ae,y(Te.el||cn(Te)),_n(Te),u,b,w),T.el=ae.el,G===null&&Fa(u,ae.el),$&&ge($,b),(oe=T.props&&T.props.onVnodeUpdated)&&ge(()=>qe(oe,H,T,Y),b)}else{let T,{el:x,props:$}=d,{bm:H,m:Y,parent:G,root:oe,type:ae}=u,Te=an(d);if(Nt(u,!1),H&&xt(H),!Te&&(T=$&&$.onVnodeBeforeMount)&&qe(T,G,d),Nt(u,!0),x&&fr){let Ne=()=>{u.subTree=Hr(u),fr(x,u.subTree,u,b,null)};Te&&ae.__asyncHydrate?ae.__asyncHydrate(x,u,Ne):Ne()}else{oe.ce&&oe.ce._hasShadowRoot()&&oe.ce._injectChildStyle(ae,u.parent?u.parent.type:void 0);let Ne=u.subTree=Hr(u);I(null,Ne,v,k,u,b,w),d.el=Ne.el}if(Y&&ge(Y,b),!Te&&(T=$&&$.onVnodeMounted)){let Ne=d;ge(()=>qe(T,G,Ne),b)}(d.shapeFlag&256||G&&an(G.vnode)&&G.vnode.shapeFlag&256)&&u.a&&ge(u.a,b),u.isMounted=!0,d=v=k=null}};u.scope.on();let C=u.effect=new en(S);u.scope.off();let E=u.update=C.run.bind(C),P=u.job=C.runIfDirty.bind(C);P.i=u,P.id=u.uid,C.scheduler=()=>Yr(P),Nt(u,!0),E()},X=(u,d,v)=>{d.component=u;let k=u.vnode.props;u.vnode=d,u.next=null,Ba(u,d.props,k,v),Ka(u,d.children,v),Fe(),go(u),Ue()},Qe=(u,d,v,k,b,w,D,S,C=!1)=>{let E=u&&u.children,P=u?u.shapeFlag:0,T=d.children,{patchFlag:x,shapeFlag:$}=d;if(x>0){if(x&128){Bt(E,T,v,k,b,w,D,S,C);return}else if(x&256){ur(E,T,v,k,b,w,D,S,C);return}}$&8?(P&16&&Ht(E,b,w),T!==E&&p(v,T)):P&16?$&16?Bt(E,T,v,k,b,w,D,S,C):Ht(E,b,w,!0):(P&8&&p(v,""),$&16&&ye(T,v,k,b,w,D,S,C))},ur=(u,d,v,k,b,w,D,S,C)=>{u=u||ut,d=d||ut;let E=u.length,P=d.length,T=Math.min(E,P),x;for(x=0;x<T;x++){let $=d[x]=C?Je(d[x]):Ye(d[x]);I(u[x],$,v,null,b,w,D,S,C)}E>P?Ht(u,b,w,!0,!1,T):ye(d,v,k,b,w,D,S,C,T)},Bt=(u,d,v,k,b,w,D,S,C)=>{let E=0,P=d.length,T=u.length-1,x=P-1;for(;E<=T&&E<=x;){let $=u[E],H=d[E]=C?Je(d[E]):Ye(d[E]);if(rn($,H))I($,H,v,null,b,w,D,S,C);else break;E++}for(;E<=T&&E<=x;){let $=u[T],H=d[x]=C?Je(d[x]):Ye(d[x]);if(rn($,H))I($,H,v,null,b,w,D,S,C);else break;T--,x--}if(E>T){if(E<=x){let $=x+1,H=$<P?d[$].el:k;for(;E<=x;)I(null,d[E]=C?Je(d[E]):Ye(d[E]),v,H,b,w,D,S,C),E++}}else if(E>x)for(;E<=T;)et(u[E],b,w,!0),E++;else{let $=E,H=E,Y=new Map;for(E=H;E<=x;E++){let ke=d[E]=C?Je(d[E]):Ye(d[E]);ke.key!=null&&Y.set(ke.key,E)}let G,oe=0,ae=x-H+1,Te=!1,Ne=0,tt=new Array(ae);for(E=0;E<ae;E++)tt[E]=0;for(E=$;E<=T;E++){let ke=u[E];if(oe>=ae){et(ke,b,w,!0);continue}let ze;if(ke.key!=null)ze=Y.get(ke.key);else for(G=H;G<=x;G++)if(tt[G-H]===0&&rn(ke,d[G])){ze=G;break}ze===void 0?et(ke,b,w,!0):(tt[ze-H]=E+1,ze>=Ne?Ne=ze:Te=!0,I(ke,d[ze],v,null,b,w,D,S,C),oe++)}let pi=Te?Xa(tt):ut;for(G=pi.length-1,E=ae-1;E>=0;E--){let ke=H+E,ze=d[ke],hi=d[ke+1],gi=ke+1<P?hi.el||cn(hi):k;tt[E]===0?I(null,ze,v,gi,b,w,D,S,C):Te&&(G<0||E!==pi[G]?Ct(ze,v,gi,2):G--)}}},Ct=(u,d,v,k,b=null)=>{let{el:w,type:D,transition:S,children:C,shapeFlag:E}=u;if(E&6){Ct(u.component.subTree,d,v,k);return}if(E&128){u.suspense.move(d,v,k);return}if(E&64){D.move(u,d,v,St);return}if(D===O){r(w,d,v);for(let T=0;T<C.length;T++)Ct(C[T],d,v,k);r(u.anchor,d,v);return}if(D===un){gt(u,d,v);return}if(k!==2&&E&1&&S)if(k===0)S.persisted&&!w[Ur]?r(w,d,v):(S.beforeEnter(w),r(w,d,v),ge(()=>S.enter(w),b));else{let{leave:T,delayLeave:x,afterLeave:$}=S,H=()=>{u.ctx.isUnmounted?i(w):r(w,d,v)},Y=()=>{let G=w._isLeaving||!!w[Ur];w._isLeaving&&w[Ur](!0),S.persisted&&!G?H():T(w,()=>{H(),$&&$()})};x?x(w,H,Y):Y()}else r(w,d,v)},et=(u,d,v,k=!1,b=!1)=>{let{type:w,props:D,ref:S,children:C,dynamicChildren:E,shapeFlag:P,patchFlag:T,dirs:x,cacheIndex:$,memo:H}=u;if((T===-2||E&&E.hasOnce)&&(b=!1),S!=null&&(Fe(),sn(S,null,v,u,!0),Ue()),$!=null&&(!u.ctx||u.ctx===d)&&(d.renderCache[$]=void 0),P&256&&d.ctx.deactivate(u))return;let Y=P&1&&x,G=!an(u),oe;if(G&&(oe=D&&D.onVnodeBeforeUnmount)&&qe(oe,d,u),P&6)Ss(u.component,v,k);else{if(P&128){u.suspense.unmount(v,k);return}Y&&wt(u,null,d,"beforeUnmount"),P&64?u.type.remove(u,d,v,St,k):E&&!E.hasOnce&&(w!==O||T>0&&T&64)?Ht(E,d,v,!1,!0):(w===O&&T&384||!b&&P&16)&&Ht(C,d,v),k&&ui(u)}let ae=H!=null&&$==null;(G&&(oe=D&&D.onVnodeUnmounted)||Y||ae)&&ge(()=>{oe&&qe(oe,d,u),Y&&wt(u,null,d,"unmounted"),ae&&(u.el=null)},v)},ui=u=>{let{type:d,el:v,anchor:k,transition:b}=u,w=d===O;if(w&&!b){di(v,k);return}if(d===un){Z(u),b&&!b.persisted&&b.afterLeave&&b.afterLeave();return}let D=w?zr(u):u,S=()=>{w?y(v)&&di(v,k):i(v),b&&!b.persisted&&b.afterLeave&&b.afterLeave()};if(D&&D.shapeFlag&1&&b&&!b.persisted){let{leave:C,delayLeave:E}=b,P=D.el,T=()=>C(P,S);E?E(P,S,T):T()}else S()},di=(u,d)=>{let v;for(;u!==d;)v=N(u),i(u),u=v;i(d)},Ss=(u,d,v)=>{let{bum:k,scope:b,job:w,subTree:D,um:S,m:C,a:E}=u;so(C),so(E),k&&xt(k),b.stop(),w?(w.flags|=8,et(D,u,d,v)):D&&(D.transition=u.vnode.transition,et(D,u,d,v)),S&&ge(S,d);let P=()=>{u.isUnmounted=!0};P.flags=16,ge(P,d)},Ht=(u,d,v,k=!1,b=!1,w=0)=>{for(let D=w;D<u.length;D++)et(u[D],d,v,k,b)},_n=u=>{if(u.shapeFlag&6)return _n(u.component.subTree);if(u.shapeFlag&128)return u.suspense.next();let d=N(u.anchor||u.el),v=d&&d[ha];return v?N(v):d},fi=(u,d,v)=>{let k=u&&d._vnode?void 0:u&&u.component?u.component.uid:nl();ca(()=>{u==null?d._vnode&&et(d._vnode,null,null,!0):I(d._vnode||null,u,d,null,null,null,v),d._vnode=u},k)},St={p:I,um:et,m:Ct,r:ui,mt:cr,mc:ye,pc:Qe,pbc:mt,n:_n,o:e},dr,fr;return t&&([dr,fr]=t(St)),{render:fi,hydrate:dr,createApp:Ra(fi,dr)}}function jr({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function Nt({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function qa(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function Wo(e,t,n=!1){let r=e.children,i=t.children;if(M(r)&&M(i))for(let o=0;o<r.length;o++){let s=r[o],a=i[o];a.shapeFlag&1&&!a.dynamicChildren&&((a.patchFlag<=0||a.patchFlag===32)&&(a=i[o]=Je(i[o]),a.el=s.el),!n&&a.patchFlag!==-2&&Wo(s,a)),a.type===tr&&(a.patchFlag===-1&&(a=i[o]=Je(a)),a.el=s.el),a.type===un&&(a=i[o]=Je(a),a.el=s.el,a.anchor=s.anchor),a.type===je&&!a.el&&(a.el=s.el)}}function Xa(e){let t=e.slice(),n=[0],r,i,o,s,a,l=e.length;for(r=0;r<l;r++){let g=e[r];if(g!==0){if(i=n[n.length-1],e[i]<g){t[r]=i,n.push(r);continue}for(o=0,s=n.length-1;o<s;)a=o+s>>1,e[n[a]]<g?o=a+1:s=a;g<e[n[o]]&&(o>0&&(t[r]=n[o-1]),n[o]=r)}}for(o=n.length,s=n[o-1];o-- >0;)n[o]=s,s=t[s];return n}function Go(e){let t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:Go(t)}function so(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function cn(e){if(e.placeholder)return e.placeholder;let t=e.component;if(t)return cn(t.subTree);let n=e.suspense;return n&&n.activeBranch?cn(n.activeBranch):null}var qo=e=>e.__isSuspense;var Ya=Symbol("_deferredEnter");function Ja(e,t){t&&t.pendingBranch?M(e)?t.effects.push(...e):t.effects.push(e):ho(e)}var O=Symbol.for("v-fgt"),tr=Symbol.for("v-txt"),je=Symbol.for("v-cmt"),un=Symbol.for("v-stc"),kt=[],Se=null;function f(e=!1){kt.push(Se=e?null:[])}function Xo(){kt.pop(),Se=kt[kt.length-1]||null}var pn=1;function Xn(e,t=!1){pn+=e,e<0&&Se&&t&&(Se.hasOnce=!0)}function Yo(e){return e.dynamicChildren=pn>0?Se||ut:null,Xo(),pn>0&&Se&&Se.push(e),e}function h(e,t,n,r,i,o){return Yo(c(e,t,n,r,i,o,!0))}function nr(e,t,n,r,i){return Yo(F(e,t,n,r,i,!0))}function hn(e){return e?e.__v_isVNode===!0:!1}function rn(e,t){return e.type===t.type&&e.key===t.key}var Jo=({key:e})=>e??null,zn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?te(e)||de(e)||L(e)?{i:Ce,r:e,k:t,f:!!n}:e:null);function c(e,t=null,n=null,r=0,i=null,o=e===O?0:1,s=!1,a=!1){let l={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&Jo(t),ref:t&&zn(t),scopeId:vo,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:r,dynamicProps:i,dynamicChildren:null,appContext:null,ctx:Ce};return a?(Yn(l,n),o&128&&e.normalize(l)):n&&(l.shapeFlag|=te(n)?8:16),pn>0&&!s&&Se&&(l.patchFlag>0||o&6)&&l.patchFlag!==32&&Se.push(l),l}var F=Za;function Za(e,t=null,n=null,r=0,i=null,o=!1){if((!e||e===To)&&(e=je),hn(e)){let a=Ft(e,t,!0);if(n&&Yn(a,n),pn>0&&!o&&Se){let l=a.shapeFlag&6?Se.indexOf(e):-1;l>-1?Se[l]=a:Se.push(a)}return a.patchFlag=-2,a}if(cl(e)&&(e=e.__vccOpts),t){t=Qa(t);let{class:a,style:l}=t;a&&!te(a)&&(t.class=Ee(a)),j(l)&&(Bn(l)&&!M(l)&&(l=ie({},l)),t.style=pe(l))}let s=te(e)?1:qo(e)?128:Qn(e)?64:j(e)?4:L(e)?2:0;return c(e,t,n,r,i,s,o,!0)}function Qa(e){return e?Bn(e)?ie({},e):Fo(e)?ie({},e[ns]||e):e:null}function Ft(e,t,n=!1,r=!1){let{props:i,ref:o,patchFlag:s,children:a,transition:l}=e,g=t?el(i||{},t):i,p={__v_isVNode:!0,__v_skip:!0,type:e.type,props:g,key:g&&Jo(g),ref:t&&t.ref?n&&o?M(o)?o.concat(zn(t)):[o,zn(t)]:zn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:a,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==O?s===-1?16:s|16:s,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:l,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&Ft(e.ssContent),ssFallback:e.ssFallback&&Ft(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return l&&r&&$t(p,l.clone(p)),p}function V(e=" ",t=0){return F(tr,null,e,t)}function _(e="",t=!1){return t?(f(),nr(je,null,e)):F(je,null,e)}function Ye(e){return e==null||typeof e=="boolean"?F(je):M(e)?F(O,null,e.slice()):hn(e)?Je(e):F(tr,null,String(e))}function Je(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:Ft(e)}function Yn(e,t){let n=0,{shapeFlag:r}=e;if(t==null)t=null;else if(M(t))n=16;else if(typeof t=="object")if(r&65){let i=t.default;i&&(i._c&&(i._d=!1),Yn(e,i()),i._c&&(i._d=!0));return}else{n=32;let i=t._;!i&&!Fo(t)?t._ctx=Ce:i===3&&Ce&&(Ce.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(L(t)){if(r&65){Yn(e,{default:t});return}t={default:t,_ctx:Ce},n=32}else t=String(t),r&64?(n=16,t=[V(t)]):n=8;e.children=t,e.shapeFlag|=n}function el(...e){let t={};for(let n=0;n<e.length;n++){let r=e[n];for(let i in r)if(i==="class")t.class!==r.class&&(t.class=Ee([t.class,r.class]));else if(i==="style")t.style=pe([t.style,r.style]);else if(Tt(i)){let o=t[i],s=r[i];s&&o!==s&&!(M(o)&&o.includes(s))?t[i]=o?[].concat(o,s):s:s==null&&o==null&&!Vt(i)&&(t[i]=s)}else i!==""&&(t[i]=r[i])}return t}function qe(e,t,n,r=null){Ae(e,t,7,[n,r])}var tl=xo(),Zo=0;function nl(){return Zo}function rl(e,t,n){let r=e.type,i=(t?t.appContext:e.appContext)||tl,o={uid:Zo++,vnode:e,type:r,parent:t,appContext:i,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new Qt(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(i.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:Bo(r,i),emitsOptions:Po(r,i),emit:null,emitted:null,propsDefaults:W,inheritAttrs:r.inheritAttrs,ctx:W,data:W,props:W,attrs:W,slots:W,refs:W,setupState:W,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=Pa.bind(null,o),e.ce&&e.ce(o),o}var fe=null,Qo=()=>fe||Ce,Jn,gn;{let e=Xt(),t=(n,r)=>{let i;return(i=e[n])||(i=e[n]=[]),i.push(r),o=>{i.length>1?i.forEach(s=>s(o)):i[0](o)}};Jn=t("__VUE_INSTANCE_SETTERS__",n=>fe=n),gn=t("__VUE_SSR_SETTERS__",n=>mn=n)}var vn=e=>{let t=fe;return Jn(e),e.scope.on(),()=>{e.scope.off(),Jn(t)}},ao=()=>{fe&&fe.scope.off(),Jn(null)};function es(e){return e.vnode.shapeFlag&4}var mn=!1;function il(e,t=!1,n=!1){t&&gn(t);let{props:r,children:i}=e.vnode,o=es(e);Ua(e,r,o,t),za(e,i,n||t);let s=o?ol(e,t):void 0;return t&&gn(!1),s}function ol(e,t){let n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,Oa);let{setup:r}=n;if(r){Fe();let i=e.setupContext=r.length>1?al(e):null,o=vn(e),s=yn(r,e,0,[e.props,i]),a=vr(s);if(Ue(),o(),(a||e.sp)&&!an(e)&&No(e),a){if(s.then(ao,ao),t)return s.then(l=>{gn(!0);try{lo(e,l,t)}finally{gn(!1)}}).catch(l=>{Zn(l,e,0,void 0,!0),e.ssrRender=(g,p)=>p("<!---->")});e.asyncDep=s}else lo(e,s,t)}else ts(e,t)}function lo(e,t,n){L(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:j(t)&&(e.setupState=Lr(t)),ts(e,n)}var co,uo;function ts(e,t,n){let r=e.type;if(!e.render){if(!t&&co&&!r.render){let i=r.template||ei(e).template;if(i){let{isCustomElement:o,compilerOptions:s}=e.appContext.config,{delimiters:a,compilerOptions:l}=r,g=ie(ie({isCustomElement:o,delimiters:a},s),l);r.render=co(i,g)}}e.render=r.render||be,uo&&uo(e)}{let i=vn(e);Fe();try{Ca(e)}finally{Ue(),i()}}}var ns=Symbol(),sl={get(e,t){return ue(e,"get",""),t===ns?e:e[t]}};function al(e){let t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,sl),slots:e.slots,emit:e.emit,expose:t}}function rr(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(Lr(Gi(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in ln)return ln[n](e)},has(t,n){return n in t||n in ln}})):e.proxy}function ll(e,t=!0){return L(e)?e.displayName||e.name:e.name||t&&e.__name}function cl(e){return L(e)&&"__vccOpts"in e}var ul=(e,t)=>Xi(e,t,mn);function bn(e,t,n){try{Xn(-1);let r=arguments.length;return r===2?j(t)&&!M(t)?hn(t)?F(e,null,[t]):F(e,t):F(e,null,t):(r>3?n=Array.prototype.slice.call(arguments,2):r===3&&hn(n)&&(n=[n]),F(e,t,n))}finally{Xn(1)}}var dl="3.5.48";var si,rs=typeof window<"u"&&window.trustedTypes;if(rs)try{si=rs.createPolicy("vue",{createHTML:e=>e})}catch{}var gs=si?e=>si.createHTML(e):e=>e,fl="http://www.w3.org/2000/svg",pl="http://www.w3.org/1998/Math/MathML",lt=typeof document<"u"?document:null,is=lt&&lt.createElement("template"),hl={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{let t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,r)=>{let i=t==="svg"?lt.createElementNS(fl,e):t==="mathml"?lt.createElementNS(pl,e):n?lt.createElement(e,{is:n}):lt.createElement(e);return e==="select"&&r&&r.multiple!=null&&i.setAttribute("multiple",r.multiple),i},createText:e=>lt.createTextNode(e),createComment:e=>lt.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>lt.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,r,i,o){let s=n?n.previousSibling:t.lastChild;if(i&&(i===o||i.nextSibling))for(;t.insertBefore(i.cloneNode(!0),n),!(i===o||!(i=i.nextSibling)););else{is.innerHTML=gs(r==="svg"?`<svg>${e}</svg>`:r==="mathml"?`<math>${e}</math>`:e);let a=is.content;if(r==="svg"||r==="mathml"){let l=a.firstChild;for(;l.firstChild;)a.appendChild(l.firstChild);a.removeChild(l)}t.insertBefore(a,n)}return[s?s.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}};var gl=Symbol("_vtc");function ml(e,t,n){let r=e[gl];r&&(t=(t?[t,...r]:[...r]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}var ar=Symbol("_vod"),ms=Symbol("_vsh"),ys={name:"show",beforeMount(e,{value:t},n){e[ar]=yl(e,n);let{transition:r}=n;r&&t?r.beforeEnter(e):En(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:r}){!t!=!n&&(r?t?(r.beforeEnter(e),En(e,!0),r.enter(e)):r.leave(e,()=>{En(e,!1)}):En(e,t))},beforeUnmount(e,{value:t}){En(e,t)}};function En(e,t){e.style.display=t?e[ar]:"none",e[ms]=!t}var ir;function yl(e,{props:t}){let n=e.style.display,r=t&&t.style;return n==="none"&&r&&(vs(ir||(ir=document.createElement("div")),null,r),n=ir.style.display,ir.style.cssText=""),n==="none"?"":n}var vl=Symbol("");var bl=/(?:^|;)\s*display\s*:/;function vs(e,t,n){let r=e.style,i=te(n),o=!1;if(n&&!i){if(t)if(te(t))for(let s of t.split(";")){let a=s.slice(0,s.indexOf(":")).trim();n[a]==null&&wn(r,a,"")}else for(let s in t)n[s]==null&&wn(r,s,"");for(let s in n){s==="display"&&(o=!0);let a=n[s];a!=null?wl(e,s,!te(t)&&t?t[s]:void 0,a)||wn(r,s,a):wn(r,s,"")}}else if(i){if(t!==n){let s=r[vl];s&&(n+=";"+s),r.cssText=n,o=bl.test(n)}}else t&&e.removeAttribute("style");ar in e&&((!i||t!==n)&&(e[ar]=o?r.display:""),e[ms]&&(r.display="none"))}var or=/\s*!important$/;function wn(e,t,n){if(M(n))n.forEach(r=>wn(e,t,r));else if(n==null&&(n=""),t.startsWith("--"))or.test(n)?e.setProperty(t,n.replace(or,""),"important"):e.setProperty(t,n);else{let r=El(e,t);or.test(n)?e.setProperty(Ke(r),n.replace(or,""),"important"):e[r]=n}}var os=["Webkit","Moz","ms"],ri={};function El(e,t){let n=ri[t];if(n)return n;let r=le(t);if(r!=="filter"&&r in e)return ri[t]=r;r=yt(r);for(let i=0;i<os.length;i++){let o=os[i]+r;if(o in e)return ri[t]=o}return t}function wl(e,t,n,r){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&te(r)&&n===r}var ss="http://www.w3.org/1999/xlink";function as(e,t,n,r,i,o=Di(t)){r&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(ss,t.slice(6,t.length)):e.setAttributeNS(ss,t,n):n==null||o&&!An(n)?e.removeAttribute(t):e.setAttribute(t,o?"":_e(n)?String(n):n)}function ls(e,t,n,r,i){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?gs(n):n);return}let o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){let a=o==="OPTION"?e.getAttribute("value")||"":e.value,l=n==null?e.type==="checkbox"?"on":"":String(n);(a!==l||!("_value"in e))&&(e.value=l),n==null&&e.removeAttribute(t),e._value=n;return}let s=!1;if(n===""||n==null){let a=typeof e[t];a==="boolean"?n=An(n):n==null&&a==="string"?(n="",s=!0):a==="number"&&(n=0,s=!0)}try{e[t]=n}catch{}s&&e.removeAttribute(i||t)}function ft(e,t,n,r){e.addEventListener(t,n,r)}function Nl(e,t,n,r){e.removeEventListener(t,n,r)}var cs=Symbol("_vei");function kl(e,t,n,r,i=null){let o=e[cs]||(e[cs]={}),s=o[t];if(r&&s)s.value=r;else{let[a,l]=Cl(t);if(r){let g=o[t]=Tl(r,i);ft(e,a,g,l)}else s&&(Nl(e,a,s,l),o[t]=void 0)}}var _l=/(Once|Passive|Capture)$/,Ol=/^on:?(?:Once|Passive|Capture)$/;function Cl(e){let t,n;for(;(n=e.match(_l))&&!Ol.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):Ke(e.slice(2)),t]}var ii=0,Sl=Promise.resolve(),Dl=()=>ii||(Sl.then(()=>ii=0),ii=Date.now());function Tl(e,t){let n=r=>{if(!r._vts)r._vts=Date.now();else if(r._vts<=n.attached)return;let i=n.value;if(M(i)){let o=r.stopImmediatePropagation;r.stopImmediatePropagation=()=>{o.call(r),r._stopped=!0};let s=i.slice(),a=[r];for(let l=0;l<s.length&&!r._stopped;l++){let g=s[l];g&&Ae(g,t,5,a)}}else Ae(i,t,5,[r])};return n.value=e,n.attached=Dl(),n}var us=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Vl=(e,t,n,r,i,o)=>{let s=i==="svg";t==="class"?ml(e,r,s):t==="style"?vs(e,n,r):Tt(t)?Vt(t)||kl(e,t,n,r,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):Al(e,t,r,s))?(ls(e,t,r),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&as(e,t,r,s,o,t!=="value")):e._isVueCE&&(Rl(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!te(r)))?ls(e,le(t),r,o,t):(t==="true-value"?e._trueValue=r:t==="false-value"&&(e._falseValue=r),as(e,t,r,s))};function Al(e,t,n,r){if(r)return!!(t==="innerHTML"||t==="textContent"||t in e&&us(t)&&L(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){let i=e.tagName;if(i==="IMG"||i==="VIDEO"||i==="CANVAS"||i==="SOURCE")return!1}return us(t)&&te(n)?!1:t in e}function Rl(e,t){let n=e._def.props;if(!n)return!1;let r=le(t);return Array.isArray(n)?n.some(i=>le(i)===r):Object.keys(n).some(i=>le(i)===r)}var Ut=e=>{let t=e.props["onUpdate:modelValue"]||!1;return M(t)?n=>xt(t,n):t};function xl(e){e.target.composing=!0}function ds(e){let t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}var Ze=Symbol("_assign"),sr=Symbol("_initialValue");function oi(e,t,n){return t&&(e=e.trim()),n&&(e=vt(e)),e}var bs={created(e,{modifiers:{lazy:t,trim:n,number:r}},i){e.parentNode&&(e.type==="text"?e[sr]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[sr]=e.defaultValue.replace(/\r\n?/g,`
`))),e[Ze]=Ut(i);let o=r||i.props&&i.props.type==="number";ft(e,t?"change":"input",s=>{s.target.composing||e[Ze](oi(e.value,n,o))}),(n||o)&&ft(e,"change",()=>{e.value=oi(e.value,n,o)}),t||(ft(e,"compositionstart",xl),ft(e,"compositionend",ds),ft(e,"change",ds))},mounted(e,{value:t,modifiers:{trim:n,number:r}}){let i=t??"",o=e[sr];delete e[sr],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[Ze](oi(e.value,n,r)):e.value=i},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:r,trim:i,number:o}},s){if(e[Ze]=Ut(s),e.composing)return;let a=(o||e.type==="number")&&!/^0\d/.test(e.value)?vt(e.value):e.value,l=t??"";if(a===l)return;let g=e.getRootNode();(g instanceof Document||g instanceof ShadowRoot)&&g.activeElement===e&&e.type!=="range"&&(r&&t===n||i&&e.value.trim()===l)||(e.value=l)}},lr={deep:!0,created(e,t,n){e[Ze]=Ut(n),ft(e,"change",()=>{let r=e._modelValue,i=Nn(e),o=e.checked,s=e[Ze];if(M(r)){let a=Rn(r,i),l=a!==-1;if(o&&!l)s(r.concat(i));else if(!o&&l){let g=[...r];g.splice(a,1),s(g)}}else if(Pe(r)){let a=new Set(r);o?a.add(i):a.delete(i),s(a)}else s(ws(e,o))})},mounted:fs,beforeUpdate(e,t,n){e[Ze]=Ut(n),fs(e,t,n)}};function fs(e,{value:t,oldValue:n},r){e._modelValue=t;let i;if(M(t))i=Rn(t,r.props.value)>-1;else if(Pe(t))i=t.has(r.props.value);else{if(t===n)return;i=Ie(t,ws(e,!0))}e.checked!==i&&(e.checked=i)}var Es={deep:!0,created(e,{value:t,modifiers:{number:n}},r){e._modelValue=t,ft(e,"change",()=>{let i=Array.prototype.filter.call(e.options,l=>l.selected).map(l=>n?vt(Nn(l)):Nn(l)),o=e.multiple,s=o?Pe(e._modelValue)?new Set(i):i:i[0],a=e._pendingValue=[o,o?M(s)?i.slice():i:s];try{e[Ze](s)}finally{Xr(()=>{e._pendingValue===a&&(e._pendingValue=void 0)})}}),e[Ze]=Ut(r)},mounted(e,{value:t,modifiers:{number:n}}){ps(e,t,n)},beforeUpdate(e,{value:t},n){e._modelValue=t,e[Ze]=Ut(n)},updated(e,{value:t,modifiers:{number:n}}){let r=e._pendingValue;e._pendingValue=void 0,(!r||r[0]!==e.multiple||!Pl(t,r[1],r[0]))&&ps(e,t,n)}};function Pl(e,t,n){if(!n)return Ie(e,t);if(M(e))return Ie(e,t);if(Pe(e)){if(e.size!==t.length)return!1;for(let r of t)if(!e.has(r))return!1;return!0}return!1}function ps(e,t,n=!1){let r=e.multiple,i=M(t);if(!(r&&!i&&!Pe(t))){for(let o=0,s=e.options.length;o<s;o++){let a=e.options[o],l=Nn(a);if(r)if(i){let g=typeof l;g==="string"||g==="number"?a.selected=t.some(p=>String(p)===String(l)):a.selected=Rn(t,l)>-1}else a.selected=t.has(l)||n&&typeof l=="string"&&t.has(vt(l));else if(Ie(Nn(a),t)){e.selectedIndex!==o&&(e.selectedIndex=o);return}}!r&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function Nn(e){return"_value"in e?e._value:e.value}function ws(e,t){let n=t?"_trueValue":"_falseValue";return n in e?e[n]:t}var Ml=["ctrl","shift","alt","meta"],Il={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>Ml.some(n=>e[`${n}Key`]&&!t.includes(n))},De=(e,t)=>{if(!e)return e;let n=e._withMods||(e._withMods={}),r=t.join(".");return n[r]||(n[r]=((i,...o)=>{for(let s=0;s<t.length;s++){let a=Il[t[s]];if(a&&a(i,t))return}return e(i,...o)}))},$l={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},ct=(e,t)=>{let n=e._withKeys||(e._withKeys={}),r=t.join("."),i=n[r];if(i)return i;let o=t.some(s=>s==="left"||s==="right");return n[r]=(s=>{if(!("key"in s))return o?e(s):void 0;let a=Ke(s.key);if(t.some(l=>l===a||$l[l]===a))return e(s)})},Ll=ie({patchProp:Vl},hl),hs;function Fl(){return hs||(hs=Ko(Ll))}var Ns=((...e)=>{let t=Fl().createApp(...e),{mount:n}=t;return t.mount=r=>{let i=Bl(r);if(!i)return;let o=t._component;!L(o)&&!o.render&&!o.template&&(o.template=i.innerHTML),i.nodeType===1&&(i.textContent="");let s=n(i,!1,Ul(i));return i instanceof Element&&(i.removeAttribute("v-cloak"),i.setAttribute("data-v-app","")),s},t});function Ul(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function Bl(e){return te(e)?document.querySelector(e):e}var ks=`.te {
  --blue: #2456d2;
  --line: #dce1ea;
  --muted: #56647b;
  --dark: #17233b;
  color: var(--dark);
  background: white;
  font:
    14px/1.5 -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  isolation: isolate;
}
.te * {
  box-sizing: border-box;
}
.te :focus-visible {
  outline: 3px solid #3374ee;
  outline-offset: 3px;
}
.te button,
.te input,
.te textarea,
.te select {
  font: inherit;
  color: inherit;
  min-width: 0;
}
.te button,
.te select,
.te input[type='color'],
.te input[type='range'] {
  cursor: pointer;
}
.te button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: none;
  border: 1px solid transparent;
  padding: 8px 11px;
  font-size: 13px;
  font-weight: 550;
  line-height: 20px;
  border-radius: 8px;
  white-space: nowrap;
}
.te button:hover:not(:disabled),
.te button[aria-pressed='true'] {
  background: #edf3ff;
  color: #194abf;
}
.te button:disabled {
  opacity: 0.42;
  cursor: default;
}
.te svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  vertical-align: middle;
}
.te .stroke {
  border-color: #cfd7e5;
  background: white;
}
.te .primary {
  background: var(--blue);
  color: white;
  padding-inline: 17px;
}
.te button.primary:hover:not(:disabled) {
  background: #163fa9;
  color: white;
}
.te .square {
  height: 36px;
  width: 36px;
  padding: 0;
  flex-shrink: 0;
}
.te .square svg {
  width: 19px;
  height: 19px;
}
.te .spacer {
  flex: 1;
}
.te header,
.te .tools,
.te .scenario,
.te .zoom,
.te .saved,
.te .actions,
.te .tabs,
.te .swatches,
.te .custom,
.te .bottom,
.te .marks {
  display: flex;
  align-items: center;
  gap: 8px;
}
.te header {
  border-bottom: 1px solid var(--line);
  padding: 13px 22px;
  gap: 5px;
}
.te .home {
  color: var(--muted);
}
.te .home svg {
  color: var(--blue);
  width: 20px;
  height: 20px;
}
.te .slash {
  color: #acb2c1;
}
.te .docname {
  font-size: 16px;
  max-width: 29vw;
  overflow: hidden;
  justify-content: start;
  letter-spacing: -0.3px;
}
.te .docname svg {
  width: 14px;
  color: #7b899b;
}
.te .saved {
  font-size: 12px;
  color: var(--muted);
  gap: 4px;
}
.te .saved svg {
  color: #187061;
}
.te .history {
  margin-right: 10px;
}
.te .count {
  background: white;
  color: #a52a30;
  border-radius: 10px;
  width: 19px;
}
.te .work {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(295px, 24vw, 355px);
  min-height: 0;
  flex: 1;
}
.te .work.preview {
  grid-template-columns: 1fr;
}
.te .canvas {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: #edf0f5;
}
.te .tools {
  padding: 10px 24px;
  background: white;
  border-bottom: 1px solid var(--line);
}
.te .scenario {
  font-size: 13px;
  gap: 7px;
  color: var(--muted);
}
.te .scenario svg {
  color: #3261cb;
}
.te .scenario select {
  border: 0;
  background: #eef3fc;
  border-radius: 6px;
  padding: 7px 8px;
  font-weight: 550;
  color: #214898;
}
.te .fields {
  margin-left: 7px;
}
.te .fields b {
  font: 600 14px monospace;
}
.te .zoom {
  gap: 0;
}
.te .zoom button {
  padding: 5px 8px;
  font-size: 12px;
}
.te .zoom svg {
  width: 14px;
}
.te .notice {
  text-align: center;
  font-size: 12px;
  color: #4e5e74;
  padding: 11px 10px 5px;
}
.te .notice button,
.te .link {
  font-size: inherit;
  color: #204eae;
  padding: 0 2px;
}
.te .stage {
  flex: 1;
  overflow: auto;
  min-height: 0;
  padding: 15px 24px 40px;
  scrollbar-gutter: stable both-edges;
}
.te article {
  display: flex;
  flex-direction: column;
  position: relative;
  background: white;
  width: 620px;
  height: 877px;
  margin: 0 auto 22px;
  color: #1c2a35;
  line-height: 1.45;
  box-shadow:
    0 3px 14px #16223812,
    0 0 0 1px #172a5210;
  padding: 36px 56px 33px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
  overflow: hidden;
}
.te article > * {
  flex-shrink: 0;
}
.te .brand {
  display: inline-flex;
  gap: 0.32em;
  align-items: center;
  font-weight: 800;
  letter-spacing: 0.07em;
  color: var(--accent);
  line-height: 1;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.te .brand i {
  display: inline-block;
  width: 1.23em;
  height: 1.1em;
  background: currentColor;
  clip-path: polygon(0 100%, 0 0, 38% 0, 71% 53%, 71% 0, 100% 0, 100% 100%, 65% 100%, 30% 46%, 30% 100%);
  flex-shrink: 0;
}
.te .mark1 i {
  clip-path: polygon(0 75%, 47% 0, 100% 75%, 70% 75%, 100% 100%, 0 100%, 30% 75%);
}
.te .mark2 i {
  clip-path: circle(48%);
}
.te .letterhead {
  margin-bottom: 44px;
}
.te .recipient {
  display: grid;
  grid-template-columns: 1fr 43%;
  gap: 24px;
  line-height: 1.65;
}
.te .cap {
  font-size: 10px;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 1.4px;
  text-transform: uppercase;
  margin-bottom: 5px;
}
.te .meta {
  align-self: end;
}
.te .meta div,
.te .totals div,
.te article footer {
  display: flex;
  justify-content: space-between;
  gap: 6px;
}
.te .meta div span {
  color: #596879;
}
.te .meta strong {
  font-weight: 550;
}
.te .block,
.te .letterhead,
.te article footer {
  position: relative;
  border-radius: 3px;
}
.te .work:not(.preview) article [role='button'] {
  cursor: pointer;
  outline-offset: 5px;
}
.te .work:not(.preview) article [role='button']:hover {
  outline: 1px dashed #5685d8;
}
.te .te-selected,
.te .work article [role='button'].picked {
  outline: 1.6px solid var(--blue);
  outline-offset: 5px;
  background: #f6f9ff;
}
.te .handle {
  position: absolute;
  left: -42px;
  top: -7px;
  opacity: 0;
  padding: 7px 5px;
  border: 1px solid var(--line);
  background: white;
  cursor: grab;
}
.te .handle span {
  width: 12px;
  height: 18px;
  background: radial-gradient(circle, #455f82 1.4px, transparent 1.6px) 0 0/6px 6px;
}
.te .block:hover .handle,
.te .handle:focus,
.te .block.picked .handle {
  opacity: 1;
}
.te .dragging {
  opacity: 0.5;
}
.te .over {
  box-shadow: 0 -3px var(--blue);
}
.te article mark {
  color: #2357ab;
  background: #e4eeff;
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 500;
  display: inline-block;
}
.te h1 {
  font-size: inherit;
  color: var(--accent);
  letter-spacing: -1.1px;
  line-height: 1.15;
  margin: 0;
}
.te [data-block='period'] {
  color: #516070;
}
.te [data-block='period'] span {
  margin-left: 6px;
  color: #1d293b;
}
.te article table {
  width: 100%;
  border-collapse: collapse;
  font: inherit;
}
.te article th,
.te article td {
  text-align: right;
  font-size: inherit;
  padding: 9px 10px;
  white-space: nowrap;
}
.te article th {
  background: var(--accent);
  color: white;
  font-weight: 600;
}
.te article td {
  border-bottom: 1px solid #e0e5e7;
  padding-block: 12px;
}
.te article :is(th, td):first-child {
  text-align: left;
  white-space: normal;
}
.te .totals {
  margin: 12px 0 0 auto;
  width: 61%;
  padding-inline: 10px;
}
.te .totals div {
  padding: 5px 0;
}
.te .totals div:last-child {
  color: var(--accent);
  font-weight: bold;
  font-size: 1.16em;
  border-top: 1px solid;
  margin-top: 5px;
  padding-top: 10px;
}
.te article footer {
  color: var(--accent);
  padding-top: 11px;
  border-top: 1px solid;
  margin-top: auto !important;
  letter-spacing: 0.15px;
}
.te article [data-block='thanks'],
.te article [data-block='note'],
.te article [data-block='payment'] {
  white-space: pre-line;
}
.te aside {
  background: white;
  border-left: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.te .tabs {
  padding: 10px 20px;
  gap: 4px;
  border-bottom: 1px solid var(--line);
}
.te .tabs button,
.te .actions button,
.te .marks button {
  flex: 1;
}
.te .inside {
  padding: 24px;
  overflow: auto;
  flex: 1;
}
.te h2 {
  font-size: 19px;
  line-height: 1.3;
  letter-spacing: -0.45px;
  margin: 0 0 9px;
}
.te p {
  font-size: 13px;
  color: var(--muted);
  margin: 7px 0 0;
  line-height: 1.6;
}
.te section {
  margin-top: 22px;
  border-top: 1px solid var(--line);
  padding-top: 21px;
}
.te h3,
.te label {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 12px;
}
.te label {
  display: block;
  margin: 16px 0 0;
}
.te .swatches {
  gap: 12px;
}
.te .swatches button {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  padding: 0;
  color: white;
}
.te .swatches button[aria-pressed='true'] {
  outline: 1.5px solid var(--accent);
  outline-offset: 3px;
}
.te .custom {
  padding: 7px 9px;
  border: 1px solid var(--line);
  border-radius: 8px;
  cursor: pointer;
  font: 13px monospace;
}
.te .custom span:last-child {
  margin-left: auto;
  font: 500 12px system-ui;
  color: var(--blue);
}
.te .custom input {
  height: 23px;
  width: 26px;
  border: 0;
  background: none;
  padding: 0;
}
.te label select,
.te input:not([type]),
.te textarea {
  display: block;
  width: 100%;
  border: 1px solid #cbd4e1;
  background: white;
  border-radius: 7px;
  padding: 10px;
  margin-top: 7px;
  font-size: 14px;
  font-weight: 400;
}
.te textarea {
  height: 120px;
  resize: vertical;
}
.te input[type='range'] {
  display: block;
  width: 100%;
  margin: 12px 0;
  accent-color: var(--blue);
}
.te output {
  float: right;
  color: var(--muted);
  font-weight: 400;
}
.te .brandbox {
  width: 100%;
  height: 72px;
  border: 1px dashed #c7d0de;
  position: relative;
  font-size: 18px;
  white-space: normal;
}
.te .brandbox svg {
  position: absolute;
  right: 9px;
  top: 8px;
  color: #657792;
  width: 14px;
}
.te .marks {
  margin-top: 12px;
  font-size: 17px;
}
.te .marks button {
  font-size: 22px;
}
.te .link {
  margin: 0 0 19px;
  font-size: 13px;
}
.te .hint {
  background: #eff5ff;
  color: #254474;
  padding: 14px;
  border-radius: 9px;
}
.te .hint strong {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
}
.te .hint svg {
  margin-right: 6px;
}
.te .actions {
  margin-top: 14px;
}
.te .danger,
.te .bad {
  color: #b42738;
  margin-top: 12px;
}
.te .bottom {
  border-top: 1px solid var(--line);
  padding: 12px 18px;
  font-size: 12px;
  color: var(--muted);
  justify-content: space-between;
}
.te .bottom button {
  padding: 4px;
  color: #205d53;
  margin: 0;
}
.te .bottom .bad {
  color: #b42738;
}
.te button.addcard {
  text-align: left;
  border: 1px solid var(--line);
  white-space: normal;
  display: flex;
  width: 100%;
  padding: 14px 12px;
  margin: 12px 0;
  justify-content: start;
  gap: 12px;
}
.te .addcard svg:last-child {
  margin-left: auto;
}
.te small {
  display: block;
  color: var(--muted);
  font-size: 12px;
  font-weight: 400;
}
.te dialog {
  width: min(490px, 94vw);
  max-height: 90dvh;
  border: 1px solid var(--line);
  padding: 30px;
  border-radius: 16px;
  color: var(--dark);
  box-shadow: 0 10px 60px #10264826;
}
.te dialog::backdrop {
  background: #101d3759;
}
.te .close {
  position: absolute;
  right: 12px;
  top: 12px;
}
.te dialog h2 {
  padding-right: 24px;
}
.te dialog .primary,
.te dialog .stroke {
  margin-top: 15px;
}
.te .cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 17px;
}
.te .mini {
  display: flex;
  align-items: stretch;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  white-space: normal;
  padding: 10px;
  text-align: left;
  gap: 4px;
}
.te .mini span {
  padding: 15px;
  background: #f3f5f9;
  border-radius: 6px;
  min-height: 130px;
  overflow-wrap: anywhere;
}
.te .mini b {
  text-align: right;
  display: block;
  font-size: 11px;
  margin-bottom: 20px;
}
.te .mini i {
  display: block;
  height: 11px;
  background: currentColor;
  margin-top: 7px;
  box-shadow: 0 16px #dde3ea;
}
.te .confirm {
  display: flex;
  align-items: center;
  gap: 8px;
}
.te .toast {
  background: #e4f4ef;
  color: #14594d;
  text-align: center;
  font-size: 12px;
  padding: 5px 10px;
}
.te .notice button {
  min-height: 28px;
  min-width: 32px;
}
.te dialog input[type='file'] {
  min-width: 0;
  width: 100%;
  max-width: 100%;
}
.te dialog {
  overflow-wrap: anywhere;
}
.te header {
  flex-wrap: wrap;
}
.te .mobilebar,
.te .dismiss {
  display: none;
}
@media (max-width: 980px) {
  .te .saved {
    display: none;
  }
  .te .tools {
    padding-inline: 10px;
    flex-wrap: wrap;
  }
  .te .scenario span {
    display: none;
  }
  .te .inside {
    padding: 16px;
  }
  .te .work {
    grid-template-columns: minmax(0, 1fr) 274px;
  }
  .te .zoom button {
    padding: 5px;
  }
  .te .notice {
    font-size: 11px;
  }
  .te .stage {
    scrollbar-gutter: auto;
  }
}
@media (max-width: 790px) {
  .te .work {
    display: flex;
    flex-direction: column;
  }
  .te .canvas {
    flex: 1;
  }
  .te header {
    padding: 7px;
    flex-wrap: wrap;
    gap: 3px;
  }
  .te .docname {
    max-width: 60vw;
  }
  .te .saved,
  .te .history {
    display: none;
  }
  .te .mobilebar {
    display: flex;
    justify-content: space-around;
    background: white;
    padding: 5px;
  }
  .te aside {
    display: none;
  }
  .te aside.drawer {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    max-height: 50dvh;
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -10px 40px #182f5120;
    z-index: 4;
  }
  .te .tabs {
    padding: 6px 12px;
  }
  .te .dismiss {
    display: flex;
    max-width: 36px;
  }
  .te .scenario span {
    display: inline;
  }
  .te .tools {
    padding: 6px 10px;
    gap: 3px;
  }
  .te .notice {
    padding: 6px;
  }
  .te .bottom {
    display: none;
  }
  .te .scenario select {
    max-width: 48vw;
  }
  .te .inside {
    padding: 14px 20px;
  }
  .te .actions {
    flex-wrap: wrap;
  }
  .te .scenario {
    width: 100%;
  }
  .te .preview .scenario {
    width: auto;
  }
  .te .preview .scenario span {
    display: none;
  }
  .te .te-brand {
    font-size: 13px;
  }
}
@media print {
  @page {
    size: A4;
    margin: 0;
  }
  .te header,
  .te .notice,
  .te .tools,
  .te aside,
  .te .mobilebar,
  .te .toast,
  .te .handle {
    display: none !important;
  }
  .te,
  .te .work,
  .te .canvas,
  .te .stage {
    display: block;
    overflow: visible;
    background: white;
    padding: 0;
    height: auto;
  }
  .te article {
    zoom: 1.28 !important;
    margin: 0;
    box-shadow: none;
    break-after: page;
    print-color-adjust: exact;
  }
  .te article:last-child {
    break-after: auto;
  }
}
.te .media {
  margin-top: 12px;
}
.te .bad {
  margin-top: 0;
}
.te .inside .link {
  margin: 0;
}
.te article [data-block='items'] td,
.te article [data-block='items'] th {
  height: auto;
}
.te .work:not(.preview) article [role='button']:focus-visible {
  outline: 2px solid #2356d6;
}
.te .work:not(.preview) article [role='button'].picked:hover {
  outline: 1.5px solid var(--blue);
}
.te .drawer .h2 {
  padding-top: 0;
}
@media (max-width: 980px) {
  .te .scenario span {
    display: inline;
  }
  .te .tools {
    gap: 4px;
  }
  .te .scenario select {
    max-width: 145px;
  }
  .te .fields {
    padding-inline: 6px;
    margin-left: 0;
  }
}
.te .letterhead {
  display: flex;
  cursor: grab !important;
  touch-action: none;
  user-select: none;
  justify-content: flex-start;
}
.te .letterhead .brand {
  position: relative;
  left: var(--position);
  transform: translateX(calc(-1 * var(--position)));
}
.te .preview .letterhead {
  cursor: default !important;
}
.te .diff {
  margin-block: 14px;
  font-size: 13px;
}
.te .diff div {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  overflow-wrap: anywhere;
}
.te .diff span {
  min-width: 0;
}
.te .diff span:last-child {
  color: #155a53;
}
.te .warning {
  background: #fff4db;
  color: #844c07;
  padding: 12px;
  border-radius: 8px;
}
.te .count {
  display: inline-block;
}
.te .meta div:has(mark),
.te .totals div:has(mark) {
  justify-content: flex-end;
}
.te .meta mark {
  white-space: nowrap;
}
.te .block:has(tbody mark) td {
  text-align: left;
}
.te article footer {
  line-height: 1.55;
  flex-shrink: 0;
}
.te .inside label.opt {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
}
.te .inside label.opt input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--accent);
}
.te [data-layout='Klar'] .letterhead,
.te .mini [data-layout='Klar'] b {
  border-bottom: 3px solid currentColor;
  padding-bottom: 10px;
  text-align: left;
}
.te [data-layout='Edition'] .letterhead,
.te .mini [data-layout='Edition'] b {
  border-bottom: 3px double currentColor;
  padding-bottom: 8px;
  text-align: center;
}
.te [data-layout='Edition'] h1,
.te .mini [data-layout='Edition'] strong {
  font-weight: 400;
  letter-spacing: 2px;
  text-transform: uppercase;
}
.te article[data-layout='Edition'] th,
.te .mini [data-layout='Edition'] i {
  background: #f8f2ed;
  color: #653544;
  border-block: 1px solid;
}
.te article[data-layout='Kontur'],
.te .mini [data-layout='Kontur'] {
  border-left: 10px solid var(--accent, currentColor);
}
.te [data-layout='Kontur'] h1 {
  padding-left: 12px;
  border-left: 7px solid #ee9f57;
}
.te article[data-layout='Kontur'] th {
  background: var(--accent);
  color: white;
}
.te .mini [data-layout='Kontur'] {
  border-color: currentColor;
}
.te .mini [data-layout='Kontur'] strong {
  border-left: 4px solid #ee9f57;
  padding-left: 4px;
}
.te .letterhead .brand {
  color: #212121;
  font-family: Arial, sans-serif;
}
.te article[data-layout='Pur'] {
  color: #171717;
}
.te article[data-layout='Pur'] :is(.meta span, [data-block='period'], [data-block='period'] span) {
  color: #494949;
}
.te article[data-layout='Pur'] th {
  background: white;
  color: var(--accent);
  border-block: 1px solid;
}
.te article[data-layout='Pur'] td {
  border-color: #ddd;
}
.te article[data-layout='Pur'] h1 {
  font-weight: 500;
  letter-spacing: -0.4px;
}
.te article[data-layout='Pur'] footer {
  border-top: 1px solid #999;
}
.te .mini [data-layout='Pur'] {
  background: white;
  border: 1px solid #ddd;
}
.te .mini [data-layout='Pur'] i {
  background: white;
  border-block: 1px solid;
  box-shadow: 0 10px 0 -5px #ccc;
}
.te .mini [data-layout='Pur'] b {
  text-align: left;
}
.te article[data-layout='Edition'] .letterhead {
  border: 0;
  margin-bottom: 32px;
  padding: 0;
  text-align: left;
}
.te article[data-layout='Edition'] h1 {
  text-transform: none;
  letter-spacing: -0.025em;
  line-height: 1.04;
}
.te article[data-layout='Edition'] .recipient {
  border-top: 1px solid var(--accent);
  padding-top: 18px;
}
.te article[data-layout='Edition'] .meta,
.te article[data-layout='Edition'] [data-block='period'],
.te article[data-layout='Edition'] footer {
  font-family: Arial, sans-serif;
  font-variant-numeric: tabular-nums;
}
.te article[data-layout='Edition'] .meta {
  font-size: 0.92em;
}
.te article[data-layout='Edition'] th {
  background: #f6f1ef;
  border: 0;
  border-top: 1px solid var(--accent);
}
.te article[data-layout='Edition'] td {
  border-color: #e4dcda;
  padding-block: 14px;
}
.te article[data-layout='Edition'] footer {
  color: #443d40;
  border-color: var(--accent);
  border-radius: 0;
}
.te article[data-layout='Edition'] .totals {
  width: 53%;
}
.te article[data-layout='Edition'] .totals div:last-child {
  padding-top: 10px;
}
.te .mini [data-layout='Edition'] b {
  border: 0;
  text-align: left;
}
.te .mini [data-layout='Edition'] strong {
  text-transform: none;
  letter-spacing: 0;
  font-size: 17px;
}
.te article:is([data-layout='Pur'], [data-layout='Edition']) :is(td, th):first-child {
  padding-left: 0;
}
.te article:is([data-layout='Pur'], [data-layout='Edition']) :is(td, th):last-child {
  padding-right: 0;
}
.te article:is([data-layout='Pur'], [data-layout='Edition']) .totals {
  padding-right: 0;
  width: 54%;
}
.te article:is([data-layout='Pur'], [data-layout='Edition']) .totals div:last-child {
  font-size: 1.28em;
}
.te article[data-layout='Pur'] h1 {
  font-weight: 600;
  letter-spacing: -0.7px;
}
.te article[data-layout='Pur'] th {
  border-top: 1px solid #ccc;
}
.te article[data-layout='Pur'] footer {
  color: #393939;
  border-radius: 0;
}
.te article[data-layout='Edition'] th {
  background: white;
  border-bottom: 1px solid #dacac9;
  font-size: 1.05em;
}
.te article[data-layout='Edition'] .meta {
  font-size: 1em;
}
.te article[data-layout='Klar'] .letterhead {
  color: var(--accent);
  border-bottom: 0;
  padding: 0;
  margin-bottom: 32px;
}
.te article[data-layout='Klar'] .meta {
  background: #f3f6fb;
  padding: 8px 12px;
  align-self: start;
  border-radius: 4px;
}
.te article[data-layout='Klar'] .totals {
  width: 100%;
  padding: 0;
}
.te article[data-layout='Klar'] .totals div {
  margin-left: 46%;
  padding-inline: 10px;
}
.te article[data-layout='Klar'] .totals div:last-child {
  margin-left: 0;
  align-items: center;
  background: #edf2fa;
  border: 0;
  padding: 13px 10px;
  font-size: 1.28em;
}
.te article[data-layout='Klar'] .due {
  width: 46%;
  font-size: 0.8em;
  font-weight: 400;
}
.te article[data-layout='Klar'] .due b {
  margin-left: 4px;
}
.te article[data-layout='Klar'] footer {
  color: #354256;
  border-color: #bec9dc;
  border-radius: 0;
}
.te article footer > span:last-child {
  text-align: right;
}
@media (min-width: 620px) {
  .te .curated {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.te .curated .mini {
  min-width: 0;
  font-size: 13px;
}
.te .curated .mini small {
  font-size: 11px;
  overflow-wrap: anywhere;
}
.te article[data-layout='Klar'] .totals div:last-child {
  display: grid;
  grid-template-columns: 46% 1fr auto;
  gap: 0;
}
.te article[data-layout='Klar'] .due {
  width: auto;
  padding-right: 4px;
}
.te article[data-layout='Klar'] .due + span {
  padding-left: 9px;
}
.te .mini [data-layout='Klar'] b {
  border: 0;
}
.te .curated {
  margin-bottom: 24px;
}
.te article footer > span:last-child {
  flex-shrink: 0;
  white-space: nowrap;
}
.te article footer > span:not(:last-child) {
  min-width: 0;
}
.te .letterhead .brand {
  min-width: 0;
}
.te .letterhead .brand.wordmark {
  text-align: left;
  line-height: 1.16;
  letter-spacing: 0;
  text-wrap: balance;
}

.te dialog.pdfDialog {
  width: min(920px, 96vw);
}
.te .pdfDialog iframe {
  width: 100%;
  height: 64dvh;
  border: 0;
  margin-top: 12px;
}
`;function _s(e,t){let n=Do("Icon");return f(),h("div",{class:"te",onClickCapture:e.rememberInvoker,style:pe({"--accent":e.d.color}),onFocusout:r=>e.historyKey=""},[(f(),nr(Vo("style"),null,{default:Jr(()=>[V(m(e.css),1)]),_:1})),c("header",null,[e.comparison?(f(),h(O,{key:0},[c("label",null,[V("Design vergleichen "),c("select",{ref:"compareSelect",value:e.comparison.layout,onChange:r=>e.compare(e.styles.find(i=>i.layout===r.target.value))},[(f(!0),h(O,null,ne(e.styles,r=>(f(),h("option",{value:r.layout},m(r.layout),9,["value"]))),256))],40,["value","onChange"])]),c("div",{class:"spacer"}),c("button",{class:"stroke",onClick:e.previewMode},"Zur\xFCck zum Entwurf",8,["onClick"]),c("button",{class:"primary",onClick:r=>e.preset(e.styles.find(i=>i.layout===e.comparison.layout))},"Als Kopie verwenden",8,["onClick"])],64)):(f(),h(O,{key:1},[c("button",{ref:"home",class:"home",onClick:r=>e.open("list"),title:"Alle Vorlagen"},[F(n,{name:"grid"}),V(" Vorlagen")],8,["onClick"]),c("span",{class:"slash","aria-hidden":"true"},"/"),c("button",{class:"docname",onClick:r=>e.open("name"),title:"Vorlage umbenennen"},[V(m(e.d.name||"Unbenannt"),1),F(n,{name:"edit"})],8,["onClick"]),e.remote&&!e.preview?(f(),h("button",{key:0,class:"stroke location",onClick:r=>e.open("storage")},"Speicherort",8,["onClick"])):_("v-if",!0),c("span",{class:"saved",role:"status"},m(e.status)+m(e.remote&&e.current.link?" \xB7 Basis Firma V"+e.current.link.revision:""),1),c("div",{class:"spacer"}),e.preview?(f(),h(O,{key:2},[c("button",{class:"stroke",onClick:e.previewMode},[F(n,{name:"back"}),V("Bearbeiten")],8,["onClick"]),e.remote&&!e.company.emptyProfile&&["Pur","Klar","Edition"].includes(e.d.layout)?(f(),h("button",{key:0,class:"stroke",disabled:!!e.draftErrors.length,onClick:e.serverPreview},"PDF-Muster",8,["disabled","onClick"])):_("v-if",!0),c("button",{class:"primary",onClick:e.print,disabled:!!e.errors.length},[F(n,{name:"print"}),V("Browserdruck ")],8,["onClick","disabled"])],64)):(f(),h(O,{key:1},[c("button",{class:"square","aria-label":"R\xFCckg\xE4ngig"+(e.undoName?" \xB7 "+e.undoName:""),title:e.undoName?"R\xFCckg\xE4ngig \xB7 "+e.undoName+" (\u2318/Strg Z)":"Keine \xC4nderung zum R\xFCckg\xE4ngigmachen",disabled:!e.past.length,onClick:r=>e.undo(!1)},[F(n,{name:"undo"})],8,["aria-label","title","disabled","onClick"]),c("button",{class:"square","aria-label":"Wiederholen"+(e.redoName?" \xB7 "+e.redoName:""),title:e.redoName?"Wiederholen \xB7 "+e.redoName:"Nichts zu wiederholen",disabled:!e.future.length,onClick:r=>e.undo(!0)},[F(n,{name:"redo"})],8,["aria-label","title","disabled","onClick"]),c("button",{class:"square history",title:"Versionen vergleichen und wiederherstellen","aria-label":"Versionen",onClick:r=>e.open("versions")},[F(n,{name:"clock"})],8,["onClick"]),c("button",{class:"stroke",onClick:e.previewMode},[F(n,{name:"eye"}),V("Vorschau")],8,["onClick"]),c("button",{class:"primary",onClick:r=>e.open("review")},[V(" Pr\xFCfen"),e.errors.length?(f(),h("span",{key:0,class:"count"},m(e.errors.length),1)):_("v-if",!0)],8,["onClick"])],64))],64))]),c("div",{class:Ee(["work",{preview:e.preview}])},[c("div",{class:"canvas"},[c("div",{class:"tools"},[c("div",{class:"scenario"},[F(n,{name:"data"}),c("span",null,"Testfall"),c("select",{"aria-label":"Testfall",value:e.scenario,onChange:r=>{e.scenario=r.target.value,e.clear(),e.fit(),e.$refs.stage.scrollTop=0}},[(f(!0),h(O,null,ne(e.scenarios,(r,i)=>(f(),h("option",{value:i},m(r),9,["value"]))),256))],40,["value","onChange"])]),e.preview?_("v-if",!0):(f(),h("button",{key:0,class:"fields","aria-pressed":e.fieldView,onClick:r=>{e.fieldView=!e.fieldView,e.fit()},title:"Platzhalter statt Beispielwerten anzeigen"},[c("b",{"aria-hidden":"true"},"{ }"),V(" Feldnamen ")],8,["aria-pressed","onClick"])),c("div",{class:"spacer"}),c("div",{class:"zoom"},[c("button",{"aria-label":"Verkleinern",onClick:r=>{e.zoom-=10,e.fit()},disabled:e.zoom<=60},[F(n,{name:"minus"})],8,["onClick","disabled"]),c("button",{title:"An Breite anpassen",onClick:r=>{e.zoom=100,e.fit()}},m(e.zoom)+" %",9,["onClick"]),c("button",{"aria-label":"Vergr\xF6\xDFern",onClick:r=>{e.zoom+=10,e.fit()},disabled:e.zoom>=150},[F(n,{name:"plus"})],8,["onClick","disabled"])])]),e.storageDamaged?(f(),h("div",{key:0,class:"notice",role:"alert"},"Gespeicherte Daten nicht lesbar. Sie bleiben unver\xE4ndert. Neue \xC4nderungen bitte exportieren.")):e.conflict?(f(),h("div",{key:1,class:"notice",role:"alert"},[V(" Anderer Stand erkannt. \xC4nderungen bitte vor dem Neuladen exportieren. "),c("button",{onClick:r=>e.open("transfer")},"Export \xF6ffnen",8,["onClick"])])):e.storageError?(f(),h("div",{key:2,class:"notice",role:"alert"},m(e.storageError),1)):_("v-if",!0),c("div",{class:"notice",role:"status"},[V(m(e.fieldView&&!e.preview?"Blau markierte Felder f\xFCllt InvoiceShelf aus.":e.sourceNotice)+" ",1),e.preview?_("v-if",!0):(f(),h("button",{key:0,onClick:r=>e.open("data")},"Details",8,["onClick"]))]),e.toast?(f(),h("div",{key:3,class:"toast",role:"status"},m(e.toast),1)):_("v-if",!0),c("div",{ref:"stage",class:"stage",onClick:De(e.clear,["self"])},[(f(!0),h(O,null,ne(e.pages,(r,i)=>(f(),h("article",{key:i,"data-layout":e.d.layout,style:pe({zoom:e.scale,fontFamily:e.d.font}),onClick:De(e.clear,["self"])},[c("div",{class:Ee(["letterhead",{picked:e.selected==="logo"}]),style:pe({...e.style("logo"),"--position":e.d.logoX+"%"}),onPointerdown:e.logoStart,onPointermove:e.logoMove,onLostpointercapture:o=>e.dragLogo=null,tabindex:e.preview?-1:0,onKeydown:[ct(o=>e.choose("logo"),["enter"]),ct(De(o=>e.choose("logo"),["prevent"]),["space"])],onClick:o=>e.choose("logo"),role:e.preview?null:"button","aria-label":"Logo gestalten"},[c("span",{class:Ee(["brand",{wordmark:!e.company.demo&&(!e.company.logo||e.logoFailed)}]),title:e.company.demo?"Musterlogo \xB7 sp\xE4ter aus dem Unternehmensprofil":e.company.name},[e.fieldView&&!e.preview?(f(),h("mark",{key:0},"Firmenlogo")):e.company.demo?(f(),h(O,{key:1},[c("i"),V("NORD")],64)):e.company.logo&&!e.logoFailed?(f(),h("img",{key:2,onError:o=>{e.logoFailed=!0,e.fit()},onLoad:o=>e.fit(),src:e.company.logo,alt:e.company.name,style:{height:"1.5em","max-width":"100%","object-fit":"contain"}},null,40,["onError","onLoad","src","alt"])):(f(),h(O,{key:3},[V(m(e.company.name||"Firmenname fehlt"),1)],64))],10,["title"])],46,["onPointerdown","onPointermove","onLostpointercapture","tabindex","onKeydown","onClick","role"]),(f(!0),h(O,null,ne(r,o=>(f(),h("div",{key:o.k,class:Ee(["block",{picked:e.selected===o.k,over:e.drop===o.k,dragging:e.drag===o.k,variable:e.sources[o.k]}]),style:pe(e.style(o.k)),"data-block":o.k,role:e.preview?null:"button","aria-label":e.labels[o.k],tabindex:e.preview?-1:0,onClick:s=>e.choose(o.k),onKeydown:[ct(De(s=>e.choose(o.k),["self"]),["enter"]),ct(De(s=>e.choose(o.k),["prevent","self"]),["space"])],onDragover:De(s=>e.drop=o.k,["prevent"]),onDrop:De(s=>e.reorder(e.drag,o.k),["prevent"])},[e.preview?_("v-if",!0):(f(),h("button",{key:0,class:"handle",draggable:"true","aria-label":e.labels[o.k]+" verschieben",title:"Ziehen oder mit den Pfeiltasten verschieben",onClick:De(s=>e.choose(o.k),["stop"]),onKeydown:[ct(De(s=>e.move(o.k,-1,!0),["prevent"]),["up"]),ct(De(s=>e.move(o.k,1,!0),["prevent"]),["down"])],onDragstart:s=>{e.drag=o.k,s.dataTransfer.setData("text/plain",e.drag)},onDragend:s=>e.drag=e.drop=""},[c("span")],40,["aria-label","onClick","onKeydown","onDragstart","onDragend"])),o.k==="address"?(f(),h("div",{key:1,class:"recipient"},[c("div",null,[c("div",{class:"cap"},m(e.printed("Rechnung an")),1),e.fieldView&&!e.preview?(f(),h(O,{key:0},[c("mark",null,"Firma"),c("br"),c("mark",null,"Stra\xDFe und Hausnummer"),c("br"),c("mark",null,"PLZ und Ort")],64)):(f(),h(O,{key:1},[c("strong",null,m(e.demo),1),c("br"),V("Beispielweg 12"),c("br"),V(m(e.reverse?"10111 Tallinn \xB7 Estland":"50667 K\xF6ln"),1)],64)),e.reverse?(f(),h("div",{key:2},m(e.printed("USt-IdNr."))+" "+m(e.fieldView&&!e.preview?"Kunde":"EE XXX XXX XXX"),1)):_("v-if",!0)]),c("div",{class:"meta"},[(f(!0),h(O,null,ne({"Rechnungsnr.":"RE-001",Datum:"31.12.2026",...e.d.fields.customer?{"Kundennr.":"K-102"}:{},...e.d.fields.reference?{"Bestellnr.":"PO-42"}:{},...e.d.fields.project?{Projekt:"Atelier"}:{},...e.d.layout==="Klar"?{}:{"F\xE4llig am":"14.01.2027"}},(s,a)=>(f(),h("div",null,[!e.fieldView||e.preview?(f(),h("span",{key:0},m(e.printed(a)),1)):_("v-if",!0),e.fieldView&&!e.preview?(f(),h("mark",{key:1},m(a==="Datum"?"Rechnungsdatum":a==="F\xE4llig am"?"F\xE4lligkeitsdatum":a==="Rechnungsnr."?"Rechnungsnummer":a),1)):(f(),h("strong",{key:2},m(s),1))]))),256))])])):o.k==="title"?(f(),h("h1",{key:2},m(e.printed("Rechnung")),1)):o.k==="subject"?(f(),h("strong",{key:3},[e.fieldView&&!e.preview?(f(),h("mark",{key:0},"Betreff")):(f(),h(O,{key:1},[V(m(e.printed("Konzeption und Beratung \xB7 Dezember 2026")),1)],64))])):o.k==="period"?(f(),h("div",{key:4},[V(m(e.printed("Leistungszeitraum"))+" ",1),e.fieldView&&!e.preview?(f(),h("mark",{key:0},"Von \u2013 bis")):(f(),h("span",{key:1},"01.12. \u2013 31.12.2026"))])):o.k==="items"?(f(),h(O,{key:5},[c("table",null,[!e.fieldView||e.preview?(f(),h("thead",{key:0},[c("tr",null,[c("th",null,m(e.printed("Leistung")),1),c("th",null,m(e.printed("Menge")),1),c("th",null,m(e.printed("Einzelpreis")),1),c("th",null,m(e.printed("Betrag")),1)])])):_("v-if",!0),c("tbody",null,[(f(!0),h(O,null,ne(o.rows,(s,a)=>(f(),h("tr",{key:a},[e.fieldView&&!e.preview?(f(),h(O,{key:0},ne(["Leistung","Menge","Einzelpreis","Betrag"],l=>c("td",null,[c("mark",null,m(l),1)])),64)):(f(),h(O,{key:1},[c("td",null,m(e.printed(s.label)),1),c("td",null,m(s.qty),1),c("td",null,m(e.money(s.price)),1),c("td",null,m(e.money(s.price*s.qty)),1)],64))]))),128))])]),o.last?(f(),h(O,{key:0},[c("div",{class:"totals"},[(f(!0),h(O,null,ne({Netto:e.total,...e.reverse?{}:{"Umsatzsteuer 19 %":e.total*.19},Gesamtbetrag:e.total*(e.reverse?1:1.19)},(s,a)=>(f(),h("div",null,[e.d.layout==="Klar"&&a==="Gesamtbetrag"?(f(),h("span",{key:0,class:"due"},[e.fieldView&&!e.preview?(f(),h("mark",{key:0},"F\xE4lligkeitsdatum")):(f(),h(O,{key:1},[V(m(e.printed("F\xE4llig am"))+" ",1),c("b",null,"14.01.2027")],64))])):_("v-if",!0),!e.fieldView||e.preview?(f(),h("span",{key:1},m(e.printed(a)),1)):_("v-if",!0),e.fieldView&&!e.preview?(f(),h("mark",{key:2},m(a.startsWith("Umsatz")?"Steuersatz und Betrag":a),1)):(f(),h("span",{key:3},m(e.money(s)),1))]))),256))]),e.reverse?(f(),h("p",{key:0},m(e.printed("Steuerschuldnerschaft des Leistungsempf\xE4ngers (Reverse Charge)")),1)):_("v-if",!0)],64)):_("v-if",!0)],64)):(f(),h("div",{key:6},m(e.printed(e.d[o.k])||"Text hinzuf\xFCgen"),1))],46,["data-block","role","aria-label","tabindex","onClick","onKeydown","onDragover","onDrop"]))),128)),c("footer",{onClick:o=>e.choose("footer"),onKeydown:[ct(o=>e.choose("footer"),["enter"]),ct(De(o=>e.choose("footer"),["prevent"]),["space"])],role:e.preview?null:"button",tabindex:e.preview?-1:0,class:Ee({picked:e.selected==="footer"}),style:pe(e.style("footer"))},[e.fieldView&&!e.preview?(f(),h(O,{key:0},[c("mark",null,[V("Firma \xB7 Anschrift"),c("br"),V(m(e.company.vat?"USt-IdNr.":"Steuernummer"),1)]),c("mark",null,[V("Kontoinhaber \xB7 IBAN"),c("br"),V(m(e.printed("Verwendungszweck")),1)])],64)):(f(),h(O,{key:1},[c("span",null,[c("b",null,m(e.company.name||"Firmenname fehlt"),1),c("br"),V(m([e.company.street,e.company.city,e.company.country].filter(Boolean).join(" \xB7 ")||"Anschrift fehlt")+" ",1),e.company.vat?(f(),h(O,{key:0},[c("br"),V(m(e.printed("USt-IdNr."))+" "+m(e.company.vat),1)],64)):_("v-if",!0),e.company.tax&&(e.d.fields.tax||!e.company.vat)?(f(),h(O,{key:1},[c("br"),V(m(e.printed("Steuernr."))+" "+m(e.company.tax),1)],64)):_("v-if",!0),e.d.fields.register&&e.company.register?(f(),h(O,{key:2},[c("br"),V(m(e.company.register),1)],64)):_("v-if",!0),e.d.fields.contact&&e.company.contact?(f(),h(O,{key:3},[c("br"),V(m(e.company.contact),1)],64)):_("v-if",!0)]),c("span",null,[c("b",null,m(e.printed("\xDCberweisung an"))+" "+m(e.company.name||"\u2013"),1),c("br"),V("IBAN "+m(e.scenario==="missing"?"fehlt":e.company.iban||"nicht verf\xFCgbar")+" ",1),c("br"),e.d.fields.bank&&e.company.bank?(f(),h(O,{key:0},[V(m(e.company.bank)+" \xB7 ",1)],64)):_("v-if",!0),V(m(e.printed("Verwendungszweck"))+" RE-001 ",1),e.d.fields.bic&&e.company.bic?(f(),h(O,{key:1},[c("br"),V("BIC "+m(e.company.bic),1)],64)):_("v-if",!0)])],64)),c("span",null,[V("Muster"),c("br"),i>0?(f(),h(O,{key:0},[V("RE-001"),c("br")],64)):_("v-if",!0),V(m(i+1)+" / "+m(e.pages.length),1)])],46,["onClick","onKeydown","role","tabindex"])],12,["data-layout","onClick"]))),128))],8,["onClick"]),e.preview?_("v-if",!0):(f(),h("div",{key:4,class:"mobilebar"},[c("button",{onClick:r=>e.go("design")},"Design",8,["onClick"]),c("button",{onClick:r=>e.go("add")},"+ Einf\xFCgen",8,["onClick"]),c("button",{onClick:r=>e.open("versions")},"Versionen",8,["onClick"])]))]),e.preview?_("v-if",!0):(f(),h("aside",{key:0,class:Ee({drawer:e.drawer})},[c("div",{class:"tabs"},[c("button",{onClick:r=>e.go("design"),"aria-pressed":e.panel==="design"},[F(n,{name:"layers"}),V("Design ")],8,["onClick","aria-pressed"]),c("button",{onClick:r=>e.go("add"),"aria-pressed":e.panel==="add"},[F(n,{name:"plus"}),V("Einf\xFCgen")],8,["onClick","aria-pressed"]),e.drawer?(f(),h("button",{key:0,class:"square dismiss","aria-label":"Seitenleiste schlie\xDFen",onClick:e.clear},[F(n,{name:"close"})],8,["onClick"])):_("v-if",!0)]),c("div",{class:"inside"},[e.panel==="design"?(f(),h(O,{key:0},[c("h2",null,"Vorlagendesign"),c("p",null,"Klicke auf einen Bereich im Blatt. Am Griff kannst du ihn verschieben."),c("section",null,[c("label",null,[V("Dokumentsprache "),c("select",{value:e.d.language||"de",onChange:r=>e.set("language",r.target.value)},[c("option",{value:"de"},"Deutsch"),c("option",{value:"en"},"English"),c("option",{value:"company"},"Unternehmenssprache")],40,["value","onChange"])]),e.d.language&&e.d.language!=="de"?(f(),h("p",{key:0},"Eigene Texte bleiben erhalten. Bitte pr\xFCfe sie in der Vorschau.")):_("v-if",!0),c("h3",null,"Akzentfarbe"),c("div",{class:"swatches"},[(f(!0),h(O,null,ne(e.colors,(r,i)=>(f(),h("button",{key:r,style:pe({background:r}),"aria-label":["Tannengr\xFCn","Blau","Violett","Ziegelrot","Schiefer"][i],"aria-pressed":e.d.color===r,onClick:o=>e.set("color",r)},[e.d.color===r?(f(),nr(n,{key:0,name:"check"})):_("v-if",!0)],12,["aria-label","aria-pressed","onClick"]))),128))]),c("label",{class:"custom"},[c("input",{type:"color","aria-label":"Eigene Akzentfarbe",value:e.d.color,onInput:r=>e.set("color",r.target.value,!0)},null,40,["value","onInput"]),c("span",null,m(e.d.color.toUpperCase()),1),c("span",null,"\xC4ndern")]),c("label",null,[V("Schriftart"),c("select",{value:e.d.font,onChange:r=>e.set("font",r.target.value)},[c("option",{value:"Inter, Arial, sans-serif"},"Arial \xB7 Klar"),c("option",{value:"Georgia, serif"},"Georgia \xB7 Klassisch"),c("option",{value:"Verdana, sans-serif"},"Verdana \xB7 Weit")],40,["value","onChange"])])]),c("section",null,[c("h3",null,"Firmenlogo"),e.company.demo?(f(),h("p",{key:0},"NORD ist ein Musterlogo. Im Einsatz erscheint hier das Logo des aktiven Unternehmens.")):(f(),h("p",{key:1},m(e.company.name)+" \xB7 Unternehmensprofil",1)),c("button",{class:"stroke",onClick:r=>e.choose("logo")},"Gr\xF6\xDFe und Position",8,["onClick"])]),e.hidden.length?(f(),h("section",{key:0},[c("h3",null,"Ausgeblendet"),(f(!0),h(O,null,ne(e.hidden,r=>(f(),h("button",{onClick:i=>e.choose(r)},[V(m(e.labels[r])+" ",1),F(n,{name:"edit"})],8,["onClick"]))),256))])):_("v-if",!0),c("section",null,[c("h3",null,"Lokaler Prototyp"),c("p",null,m(e.company.demo?"Lokaler Entwurf mit Musterdaten.":"Unternehmensprofil \xB7 "+e.company.name+" \xB7 \xC4nderungen werden zun\xE4chst lokal gespeichert."),1)])],64)):_("v-if",!0),e.panel==="add"?(f(),h(O,{key:1},[c("h2",null,"Baustein einf\xFCgen"),c("p",null,"Der Betreff steht unter der Dokumentart. Weitere Bausteine kannst du frei anordnen."),c("section",null,[(f(!0),h(O,null,ne(e.extras,r=>(f(),h("button",{class:"addcard",onClick:i=>e.add(r)},[F(n,{name:e.sources[r]?"data":"file"},null,8,["name"]),c("span",null,[V(m(e.labels[r]),1),c("small",null,m(e.sources[r]?"Aus der Rechnung":"Vorlagentext"),1)]),F(n,{name:"plus"})],8,["onClick"]))),256)),e.extras.length?_("v-if",!0):(f(),h("p",{key:0},"Alle verf\xFCgbaren Bausteine sind auf dem Blatt."))]),c("section",null,[c("h3",null,"Weitere Felder"),c("p",null,"Aus Beleg und Unternehmensprofil"),(f(!0),h(O,null,ne(e.optional,(r,i)=>_t((f(),h("label",{class:"opt"},[c("input",{type:"checkbox",checked:!!e.d.fields[i],onChange:o=>e.toggle(i)},null,40,["checked","onChange"]),V(m(r),1)],512)),[[ys,["reference","project","customer"].includes(i)||e.company[i]]])),256)),c("p",null,"Bei \xDCberweisung bleibt die IBAN sichtbar. Im EU-Beispiel mit Reverse Charge erscheinen beide USt-IDs.")]),c("section",null,[c("h3",null,"Textbibliothek"),c("button",{class:"addcard",onClick:r=>e.open("library")},[F(n,{name:"layers"}),V("Text ausw\xE4hlen")],8,["onClick"])])],64)):_("v-if",!0),e.panel==="block"&&e.fmt?(f(),h(O,{key:2},[c("h2",null,m(e.labels[e.selected]),1),e.selected==="title"?(f(),h("p",{key:0,class:"hint"},[V("\u201ERechnung\u201C folgt der Belegart. F\xFCr eine eigene \xDCberschrift nutze den Betreff unter \u201EEinf\xFCgen\u201C."),e.d.legacyTitle?(f(),h("span",{key:0}," Bisheriger Titel \u201E"+m(e.d.legacyTitle)+"\u201C",1)):_("v-if",!0)])):e.selected==="logo"?(f(),h("p",{key:1,class:"hint"},[e.company.demo?(f(),h("span",{key:0},"NORD ist das Musterlogo. ")):_("v-if",!0),V("Das Firmenlogo kommt aus dem Unternehmensprofil. Du kannst es hier skalieren und verschieben.")])):e.sources[e.selected]?(f(),h("p",{key:2,class:"hint"},[c("strong",null,[F(n,{name:"data"}),V("Dynamisches Feld")]),V(m(e.sources[e.selected]),1),e.selected==="address"?(f(),h("span",{key:0},". Nummer, Datum und F\xE4lligkeit aus dem Beleg")):_("v-if",!0),V(". Hier \xE4nderst du die Darstellung. ")])):(f(),h(O,{key:3},[c("p",null,"Dieser Text geh\xF6rt zur Vorlage und erscheint auf jeder Rechnung."),c("label",null,[V("Vorlagentext"),c("textarea",{value:e.d[e.selected],maxlength:"300",onInput:r=>e.set(e.selected,r.target.value,!0)},null,40,["value","onInput"])])],64)),e.d.order.includes(e.selected)&&e.visible(e.selected)?(f(),h("section",{key:4},[c("h3",null,"Verschieben"),e.visibleOrder[0]===e.selected?(f(),h("p",{key:0,class:"hint"},"Dieser Baustein steht bereits ganz oben.")):e.visibleOrder.at(-1)===e.selected?(f(),h("p",{key:1,class:"hint"},"Dieser Baustein steht bereits ganz unten.")):_("v-if",!0),c("div",{class:"actions"},[c("button",{class:"stroke",onClick:r=>e.move(e.selected,-1),disabled:e.visibleOrder[0]===e.selected},[F(n,{name:"up"}),V("Hoch")],8,["onClick","disabled"]),c("button",{class:"stroke",onClick:r=>e.move(e.selected,1),disabled:e.visibleOrder.at(-1)===e.selected},[F(n,{name:"down"}),V("Runter ")],8,["onClick","disabled"])])])):_("v-if",!0),c("section",null,[c("h3",null,"Darstellung"),c("label",null,[V(m(e.selected==="logo"?"Logogr\xF6\xDFe":"Schriftgr\xF6\xDFe")+" ",1),c("output",null,m(e.fmt.size)+" px",1),c("input",{type:"range",min:"10",max:e.selected==="title"?44:e.selected==="logo"?36:e.selected==="items"?15:19,value:e.fmt.size,onInput:r=>e.format("size",+r.target.value,!0)},null,40,["max","value","onInput"])]),!e.sources[e.selected]&&e.selected!=="logo"||["title","subject","period"].includes(e.selected)?(f(),h("div",{key:0,class:"actions"},[(f(),h(O,null,ne(["left","center","right"],(r,i)=>c("button",{"aria-pressed":e.fmt.align===r,"aria-label":["Links","Mittig","Rechts"][i],onClick:o=>e.format("align",r)},[F(n,{name:r},null,8,["name"])],8,["aria-pressed","aria-label","onClick"])),64))])):_("v-if",!0),e.selected==="logo"?(f(),h("label",{key:1},[V("Position im Briefkopf "),c("output",null,m(e.d.logoX)+" %",1),c("input",{type:"range",min:"0",max:"100",value:e.d.logoX,onInput:r=>e.set("logoX",+r.target.value,!0)},null,40,["value","onInput"])])):_("v-if",!0),["footer","logo"].includes(e.selected)?_("v-if",!0):(f(),h("label",{key:2},[V("Abstand oben "),c("output",null,m(e.fmt.gap)+" px",1),c("input",{type:"range",min:"0",max:"60",value:e.fmt.gap,onInput:r=>e.format("gap",+r.target.value,!0)},null,40,["value","onInput"])]))]),["subject","payment","thanks","period","note"].includes(e.selected)?(f(),h(O,{key:5},[c("section",null,[c("label",null,[V("Wenn-dann-Regel"),c("select",{value:e.fmt.show,onChange:r=>{e.format("show",r.target.value),e.fit()}},[c("option",{value:"always"},m(e.selected==="period"?"Wenn Zeitraum vorhanden":"Immer"),1),c("option",{value:"reverse"},"Bei Reverse Charge anzeigen"),c("option",{value:"normal"},"Bei regul\xE4rer Steuer anzeigen")],40,["value","onChange"])]),e.visible(e.selected)?_("v-if",!0):(f(),h("p",{key:0},"Im aktuellen Beispiel ausgeblendet."))]),c("button",{class:"danger",onClick:e.remove},"Aus Vorlage entfernen",8,["onClick"])],64)):_("v-if",!0)],64)):_("v-if",!0)]),c("div",{class:"bottom"},[c("span",{class:Ee({bad:e.errors.length})},m(e.errors.length?"Pr\xFCfung erforderlich":"Entwurf"),3),c("span",null,"A4 \xB7 "+m(e.pages.length)+" "+m(e.pages.length===1?"Seite":"Seiten"),1)])],2))],2),c("dialog",{class:Ee({pdfDialog:e.dialog==="pdf"}),ref:"modal","aria-labelledby":"modal-heading",onCancel:De(r=>!e.pending&&e.close(),["prevent"])},[c("button",{disabled:e.pending,"aria-label":"Schlie\xDFen",class:"square close",onClick:e.close},[F(n,{name:"close"})],8,["disabled","onClick"]),e.dialog==="pdf"?(f(),h(O,{key:0},[c("h2",{tabindex:"-1",id:"modal-heading"},"PDF-Muster \xB7 "+m(e.d.layout),1),c("p",null,m(e.scenarios[e.scenario])+" \xB7 Testempf\xE4nger und Testbetr\xE4ge. Schrift und Umbr\xFCche k\xF6nnen von der Arbeitsansicht abweichen.",1),e.remoteError?(f(),h("p",{key:0,class:"bad",role:"alert"},m(e.remoteError),1)):e.pdfUrl?(f(),h(O,{key:1},[c("a",{href:e.pdfUrl,download:"Muster.pdf"},"Muster-PDF herunterladen",8,["href"]),c("iframe",{src:e.pdfUrl,title:"PDF-Muster aus InvoiceShelf"},null,8,["src"])],64)):(f(),h("p",{key:2,role:"status"},"PDF wird in InvoiceShelf erstellt \u2026"))],64)):_("v-if",!0),e.dialog==="data"?(f(),h(O,{key:1},[c("h2",{id:"modal-heading",tabindex:"-1"},"Was steht sp\xE4ter auf der Rechnung?"),c("p",null,m(e.sourceNotice),1),c("section",null,[c("h3",null,"Absender und Zahlungsdaten"),e.company.demo?(f(),h("p",{key:0},"Nordlicht Studio ist eine Musterfirma. Logo, Adresse, Steuerangaben und Bankdaten sind erfunden.")):(f(),h("p",{key:1},"Firmenname, Anschrift, Steuerangaben und Logo kommen aus dem aktiven Unternehmensprofil. Ohne Logo erscheint der Firmenname. Bankdaten \xFCbernimmt das Studio aus E-Invoicing, sofern du darauf zugreifen darfst. Fehlende Angaben werden nicht mit Testdaten erg\xE4nzt."))]),c("section",null,[c("h3",null,"Aus der Rechnung"),V(" Adresse, Nummer, Datum, Leistungszeitraum, Positionen, Steuer und Summen kommen aus dem jeweiligen Beleg. Das Umschalten \xE4ndert keine Rechnung. ")]),c("section",null,[c("h3",null,"Aus der Vorlage"),V(" Du bestimmst Layout, Farben, \xDCberschriften und Texte. Feldnamen zeigen dir die Platzhalter auf dem Blatt. ")]),c("button",{class:"primary",onClick:r=>{e.fieldView=!0,e.close(),e.fit()}}," Feldnamen zeigen ",8,["onClick"])],64)):_("v-if",!0),e.dialog==="list"?(f(),h(O,{key:2},[c("h2",{id:"modal-heading",tabindex:"-1"},"Meine Vorlagen"),c("p",null,"Mit einem Design starten \xB7 Auswahl erstellt eine eigene Kopie"),c("div",{class:"cards curated"},[(f(!0),h(O,null,ne(e.styles,r=>(f(),h("button",{class:"mini preset",onClick:i=>e.preset(r),"aria-label":r.layout},[c("span",{"data-layout":r.layout,style:pe({color:r.color,fontFamily:r.font})},[c("b",null,[e.company.logo?(f(),h("img",{key:0,src:e.company.logo,alt:e.company.name,style:{"max-width":"100%",height:"18px"}},null,8,["src","alt"])):(f(),h(O,{key:1},[V(m(e.company.demo?"NORD":e.company.name),1)],64))]),c("strong",null,"Rechnung"),c("i")],12,["data-layout"]),V(m(r.layout),1),c("small",null,m({Pur:"Schwarz-Wei\xDF",Klar:"Zahlungs\xFCbersicht",Edition:"Serifenschrift"}[r.layout]),1)],8,["onClick","aria-label"]))),256))]),c("button",{class:"stroke",onClick:r=>e.compare(e.styles[0])},"Designs vergleichen",8,["onClick"]),e.remote?(f(),h("button",{key:0,class:"stroke",onClick:r=>e.companyDrafts()},"Unternehmensentw\xFCrfe",8,["onClick"])):_("v-if",!0),c("h3",null,"Lokale Entw\xFCrfe auf diesem Ger\xE4t"),c("input",{placeholder:"Vorlage suchen","aria-label":"Suchen",value:e.query,onInput:r=>e.query=r.target.value},null,40,["value","onInput"]),c("div",{class:"cards"},[(f(!0),h(O,null,ne(e.match,r=>(f(),h("button",{class:"mini",onClick:i=>e.switchDoc(r.i)},[c("span",{"data-layout":r.draft.layout,style:pe({color:r.draft.color,fontFamily:r.draft.font})},[c("b",null,[e.company.logo?(f(),h("img",{key:0,src:e.company.logo,alt:e.company.name,style:{"max-width":"100%",height:"18px"}},null,8,["src","alt"])):(f(),h(O,{key:1},[V(m(e.company.demo?"NORD":e.company.name),1)],64))]),c("strong",null,m(r.draft.title),1),c("i")],12,["data-layout"]),V(m(r.draft.name),1),c("small",null,"Lokal \xB7 Version "+m(r.versions[0].n)+m(r.link?" \xB7 Unternehmensstand "+r.link.revision:""),1)],8,["onClick"]))),256))]),e.match.length?_("v-if",!0):(f(),h("p",{key:1},"Keine passende Vorlage gefunden.")),c("button",{class:"primary",onClick:r=>e.open("new")},[F(n,{name:"plus"}),V("Neue Vorlage")],8,["onClick"]),c("button",{class:"stroke",onClick:r=>e.open("transfer")},"Import und Export",8,["onClick"])],64)):_("v-if",!0),e.dialog==="storage"?(f(),h(O,{key:3},[c("h2",{id:"modal-heading",tabindex:"-1"},"Speicherort"),c("h3",null,"Dieser Browser"),c("p",null,m(e.status)+" \xB7 Letzte lokale Version "+m(e.versions[0].n),1),c("h3",null,m(e.company.emptyProfile?"Aktives Unternehmen":e.company.name),1),e.current.link?(f(),h("p",{key:0},"Arbeitskopie von Unternehmensversion "+m(e.current.link.revision)+". "+m(e.companyDifference),1)):(f(),h("p",{key:1},"Dieser Entwurf ist nur lokal verf\xFCgbar.")),e.company.canEditDrafts?e.conflict||e.storageDamaged||!e.d.name.trim()?(f(),h("p",{key:3,role:"alert"},"Bitte vor dem Speichern den Namen und den lokalen Speicherstatus pr\xFCfen.")):_("v-if",!0):(f(),h("p",{key:2},"Du kannst Unternehmensentw\xFCrfe \xF6ffnen, aber nicht speichern.")),e.remote&&e.company.canEditDrafts?(f(),h("button",{key:4,class:"stroke",disabled:e.conflict||e.storageDamaged||!e.d.name.trim(),onClick:r=>e.open("share")},"Als Unternehmensentwurf speichern \u2026",8,["disabled","onClick"])):_("v-if",!0),c("button",{class:"stroke",onClick:r=>e.companyDrafts()},"Unternehmensentw\xFCrfe",8,["onClick"])],64)):_("v-if",!0),e.dialog==="shared"?(f(),h(O,{key:4},[c("h2",{id:"modal-heading",tabindex:"-1"},"Unternehmensentw\xFCrfe"),c("p",null,m(e.company.emptyProfile?"Unternehmensprofil ohne Namen":e.company.name)+" \xB7 Beim \xD6ffnen entsteht eine lokale Arbeitskopie. Deine bisherigen Entw\xFCrfe bleiben erhalten.",1),e.pending?(f(),h("p",{key:0,role:"status"},"Wird geladen \u2026")):e.remoteError?(f(),h("p",{key:1,class:"bad",role:"alert"},m(e.remoteError),1)):e.remoteList.length?_("v-if",!0):(f(),h("p",{key:2},"Noch keine Entw\xFCrfe im Unternehmen gespeichert.")),(f(!0),h(O,null,ne(e.remoteList,r=>(f(),h("section",{key:r.draft_id},[c("button",{class:"addcard",disabled:e.pending,onClick:i=>e.companyDrafts("load",r)},m(r.name)+" \xB7 Version "+m(r.revision),9,["disabled","onClick"]),e.company.canPublish?(f(),h("button",{key:0,class:"stroke",disabled:e.pending,onClick:i=>e.publishAction("review",r)},"Freigabe pr\xFCfen",8,["disabled","onClick"])):_("v-if",!0),e.company.canApply?(f(),h("button",{key:1,class:"stroke",disabled:e.pending,onClick:i=>e.publishAction("targets",r)},"Ver\xF6ffentlichte Version zuordnen",8,["disabled","onClick"])):_("v-if",!0),r.revision>1?(f(),h("button",{key:2,class:"stroke",disabled:e.pending,onClick:i=>e.companyDrafts("history",r)},"Fr\xFChere Version \xF6ffnen",8,["disabled","onClick"])):_("v-if",!0)]))),128))],64)):_("v-if",!0),e.dialog==="review"&&e.grant?(f(),h(O,{key:5},[c("h2",{tabindex:"-1",id:"modal-heading"},"Version "+m(e.grant.snapshot.revision)+" freigeben",1),c("p",null,m(e.grant.snapshot.package.design.name)+" \xB7 "+m(e.grant.snapshot.package.design.layout)+" \xB7 "+m(e.grant.snapshot.company.name),1),e.grant.snapshot.company.logo?(f(),h("img",{key:0,src:e.grant.snapshot.company.logo,style:{"max-width":"150px","max-height":"55px"},alt:"Firmenlogo"},null,8,["src"])):_("v-if",!0),c("p",null,m(e.grant.snapshot.company.street)+" \xB7 "+m(e.grant.snapshot.company.city)+" \xB7 "+m(e.grant.snapshot.company.country),1),c("p",null,m(e.grant.snapshot.company.vat||e.grant.snapshot.company.tax)+" \xB7 IBAN "+m(e.grant.snapshot.company.iban),1),(f(!0),h(O,null,ne(e.grant.snapshot.package.design.order,r=>(f(),h("p",{key:r},m(e.labels[r]||r)+" "+m(["payment","thanks","note"].includes(r)?e.grant.snapshot.package.design[r]:""),1))),128)),c("p",null,"Neue Rechnungen zugeordneter Serien verwenden diese Version. Bestehende Entw\xFCrfe behalten ihre Zuordnung. Es wird nichts verschickt."),e.grant.snapshot.warnings.includes("low_contrast")?(f(),h("p",{key:1,class:"warning"},"Geringer Kontrast auf wei\xDFem Papier. Mit der Freigabe best\xE4tigst du diese Warnung f\xFCr diese Version.")):_("v-if",!0),c("label",null,[_t(c("input",{type:"checkbox","onUpdate:modelValue":r=>e.approved=r},null,8,["onUpdate:modelValue"]),[[lr,e.approved]]),V(" Ich gebe genau diese Version f\xFCr dieses Unternehmen frei.")]),e.remoteError?(f(),h("p",{key:2,role:"alert",class:"bad"},m(e.remoteError),1)):_("v-if",!0),c("button",{class:"primary",disabled:!e.approved||e.pending,onClick:r=>e.publishAction("publish")},"Version ver\xF6ffentlichen",8,["disabled","onClick"])],64)):_("v-if",!0),e.dialog==="targets"&&e.grant?(f(),h(O,{key:6},[c("h2",{tabindex:"-1",id:"modal-heading"},"Ver\xF6ffentlichte Version "+m(e.grant.revision)+" zuordnen",1),c("p",null,m(e.company.name)+" \xB7 "+m(e.remoteItem.name),1),e.grant.targets.length?(f(),h("label",{key:1},[V("Rechnungsentwurf oder Serie ausw\xE4hlen "),_t(c("select",{"onUpdate:modelValue":r=>e.target=r,onChange:r=>e.approved=!1},[c("option",{value:null},"Bitte ausw\xE4hlen"),(f(!0),h(O,null,ne(e.grant.targets,r=>(f(),h("option",{key:r.kind+r.id,value:r},m(r.label),9,["value"]))),128))],40,["onUpdate:modelValue","onChange"]),[[Es,e.target]])])):(f(),h("p",{key:0},"Keine bearbeitbaren Entw\xFCrfe oder Serien vorhanden.")),e.target?(f(),h("p",{key:2},m(e.target.kind==="series"?"Neue Rechnungen dieser Serie verwenden jeweils die neueste ver\xF6ffentlichte Version.":"Nur dieser Entwurf erh\xE4lt die ausgew\xE4hlte Version.")+" Es wird nichts verschickt.",1)):_("v-if",!0),e.target?(f(),h("label",{key:3},[_t(c("input",{type:"checkbox","onUpdate:modelValue":r=>e.approved=r},null,8,["onUpdate:modelValue"]),[[lr,e.approved]]),V(" Bisherige Vorlagenauswahl ersetzen")])):_("v-if",!0),e.remoteError?(f(),h("p",{key:4,role:"alert",class:"bad"},m(e.remoteError),1)):_("v-if",!0),c("button",{class:"primary",disabled:!e.target||!e.approved||e.pending,onClick:r=>e.publishAction("bind")},"Vorlage zuordnen",8,["disabled","onClick"])],64)):_("v-if",!0),e.dialog==="history"&&e.remoteItem?(f(),h(O,{key:7},[c("h2",{id:"modal-heading",tabindex:"-1"},"Fr\xFChere Version von \u201E"+m(e.remoteItem.name)+"\u201C",1),c("p",null,"Der aktuelle Unternehmensstand "+m(e.remoteItem.revision)+" bleibt unver\xE4ndert. Die \xE4ltere Version wird als unabh\xE4ngiger lokaler Entwurf ge\xF6ffnet.",1),c("label",null,[V("Versionsnummer von 1 bis "+m(e.remoteItem.revision-1),1),_t(c("input",{type:"number",min:"1",max:e.remoteItem.revision-1,"onUpdate:modelValue":r=>e.remoteVersion=r},null,8,["max","onUpdate:modelValue"]),[[bs,e.remoteVersion,void 0,{number:!0}]])]),e.remoteError?(f(),h("p",{key:0,role:"alert",class:"bad"},m(e.remoteError),1)):_("v-if",!0),c("button",{class:"primary",disabled:e.pending||!Number.isInteger(e.remoteVersion)||e.remoteVersion<1||e.remoteVersion>=e.remoteItem.revision,onClick:r=>e.companyDrafts("recover",e.remoteItem)},"Lokale Kopie \xF6ffnen",8,["disabled","onClick"])],64)):_("v-if",!0),e.dialog==="share"?(f(),h(O,{key:8},[c("h2",{id:"modal-heading",tabindex:"-1"},"Unternehmensentwurf speichern?"),c("p",null,"\u201E"+m(e.d.name)+"\u201C wird f\xFCr berechtigte Personen bei "+m(e.company.emptyProfile?"deinem aktiven Unternehmen":e.company.name)+" sichtbar. Das umfasst auch ausgeblendete Texte. Rechnungen bleiben unver\xE4ndert.",1),c("p",null,m(e.current.link?"Neue Version auf Basis von Stand "+e.current.link.revision:"Es entsteht ein neuer Unternehmensentwurf."),1),e.remoteError?(f(),h("p",{key:0,class:"bad",role:"alert"},m(e.remoteError),1)):_("v-if",!0),c("label",{class:"confirm"},[_t(c("input",{type:"checkbox","onUpdate:modelValue":r=>e.approved=r,disabled:e.pending},null,8,["onUpdate:modelValue","disabled"]),[[lr,e.approved]]),V("Ich m\xF6chte diese Vorlage im Unternehmen speichern.")]),c("button",{class:"primary",disabled:!e.approved||e.pending||e.conflict||e.storageDamaged,onClick:r=>e.companyDrafts("save")},m(e.pending?"Speichert \u2026":"Im Unternehmen speichern"),9,["disabled","onClick"]),c("button",{class:"stroke",disabled:e.pending,onClick:r=>e.companyDrafts()},"Unternehmensentw\xFCrfe",8,["disabled","onClick"])],64)):_("v-if",!0),e.dialog==="transfer"?(f(),h(O,{key:9},[c("h2",{id:"modal-heading",tabindex:"-1"},"Import und Export"),c("h3",null,"Vorlage importieren"),c("p",null,"Eine g\xFCltige JSON-Datei bis 32 KiB \xF6ffnet sich als eigener Entwurf. Bestehende Vorlagen bleiben erhalten."),c("input",{type:"file","aria-label":"Vorlagendatei",accept:".json",onChange:e.importDesign},null,40,["onChange"]),e.packageError?(f(),h("p",{key:0,role:"alert"},m(e.packageError),1)):_("v-if",!0),c("h3",null,"\u201E"+m(e.d.name)+"\u201C exportieren",1),c("p",null,"Der neutrale Export ersetzt eigene Texte und den Namen durch Standardwerte. Beim vollst\xE4ndigen Export bleiben auch ausgeblendete Texte enthalten."),c("p",null,"Beide Dateien enthalten nur das Design und die Vorlagentexte. Das Unternehmensprofil, Belegdaten, Logo und Freigaben bleiben hier."),c("button",{class:"primary",onClick:r=>e.downloadDesign("neutral")},"Neutral exportieren",8,["onClick"]),c("button",{class:"stroke",onClick:r=>e.downloadDesign("full")},"Mit eigenen Texten exportieren",8,["onClick"])],64)):_("v-if",!0),e.dialog==="name"||e.dialog==="new"?(f(),h(O,{key:10},[c("h2",{id:"modal-heading",tabindex:"-1"},m(e.dialog==="new"?"Neue Vorlage":"Vorlage umbenennen"),1),c("label",null,[V("Name"),c("input",{maxlength:"36",value:e.dialog==="new"?e.nextName:e.d.name,onInput:r=>e.dialog==="new"?e.nextName=r.target.value:e.set("name",r.target.value,!0)},null,40,["value","onInput"])]),e.dialog==="new"?(f(),h("div",{key:0,class:"actions"},[c("button",{class:"stroke",onClick:r=>e.create(e.freshDoc()),disabled:!e.nextName.trim()}," Mit Pur beginnen",8,["onClick","disabled"]),c("button",{class:"primary",onClick:r=>e.create(e.d),disabled:!e.nextName.trim()},"Aktuelle kopieren",8,["onClick","disabled"])])):(f(),h("button",{key:1,class:"primary",onClick:e.close},"Fertig",8,["onClick"]))],64)):_("v-if",!0),e.dialog==="versions"?(f(),h(O,{key:11},[c("h2",{id:"modal-heading",tabindex:"-1"},"Lokale Versionen vergleichen"),c("p",null,"R\xFCckg\xE4ngig \xE4ndert einen einzelnen Schritt. Hier \xFCbernimmst du einen ganzen Stand als Entwurf."),c("label",null,[V("Lokale Version"),c("select",{value:e.version,onChange:r=>e.version=+r.target.value},[(f(!0),h(O,null,ne(e.versions,(r,i)=>(f(),h("option",{value:i}," Version "+m(r.n)+m(r.n===1?" \xB7 Ausgangsvorlage":""),9,["value"]))),256))],40,["value","onChange"])]),c("div",{class:"cards"},[(f(!0),h(O,null,ne([e.v.doc,e.d],(r,i)=>(f(),h("div",{class:"mini"},[c("span",{style:pe({color:r.color,fontFamily:r.font})},[c("b",null,[e.company.logo?(f(),h("img",{key:0,src:e.company.logo,alt:e.company.name,style:{"max-width":"100%",height:"18px"}},null,8,["src","alt"])):(f(),h(O,{key:1},[V(m(e.company.demo?"NORD":e.company.name),1)],64))]),c("strong",null,m(r.title),1),c("i")],4),V(m(i?"Aktueller Entwurf":"Version "+e.v.n),1)]))),256))]),e.differences.length?_("v-if",!0):(f(),h("p",{key:0},"Keine Unterschiede")),(f(!0),h(O,null,ne(e.differences,r=>(f(),h("div",{class:"diff"},[c("strong",null,m(r.title),1),c("div",null,[c("span",null,m(r.x||"Leer"),1),c("span",null,m(r.y||"Leer"),1)])]))),256)),c("button",{class:"stroke",disabled:!e.differences.length,onClick:r=>e.dialog="restore"}," Version "+m(e.v.n)+" \xFCbernehmen \u2026 ",9,["disabled","onClick"])],64)):_("v-if",!0),e.dialog==="restore"?(f(),h(O,{key:12},[c("h2",{id:"modal-heading",tabindex:"-1"},"Gesamten Entwurf ersetzen?"),c("p",null," Layout, Texte und Farben werden durch Version "+m(e.v.n)+" ersetzt. Gespeicherte Versionen bleiben erhalten. Du kannst diesen Schritt r\xFCckg\xE4ngig machen. ",1),c("div",{class:"actions"},[c("button",{class:"stroke",onClick:r=>e.dialog="versions"},"Abbrechen",8,["onClick"]),c("button",{class:"primary",onClick:e.restore},"Entwurf ersetzen",8,["onClick"])])],64)):_("v-if",!0),e.dialog==="review"?(f(),h(O,{key:13},[c("h2",{id:"modal-heading",tabindex:"-1"},"Vorlage pr\xFCfen"),c("p",null,m(e.d.name)+" \xB7 lokaler Entwurf",1),e.remote?(f(),h("p",{key:0},"Unternehmensversionen findest du unter \u201ESpeicherort\u201C.")):_("v-if",!0),c("section",null,[c("h3",null,"Aktuelles Beispiel \xB7 "+m(e.scenarios[e.scenario]),1),e.storageError?(f(),h("p",{key:0,class:"bad",role:"alert"},m(e.storageError),1)):_("v-if",!0),e.draftErrors.length?(f(),h("h3",{key:1},"Entwurf pr\xFCfen")):_("v-if",!0),(f(!0),h(O,null,ne(e.draftErrors,r=>(f(),h("p",{class:"bad"},m(r),1))),256)),e.outputErrors.length?(f(),h("h3",{key:2},"Browserdruck gesperrt")):_("v-if",!0),(f(!0),h(O,null,ne(e.outputErrors,r=>(f(),h("p",{class:"bad"},m(r),1))),256)),e.outputErrors.length&&!e.draftErrors.length?(f(),h("p",{key:3},"Eine lokale Version l\xE4sst sich trotzdem sichern.")):_("v-if",!0),e.lowContrast?(f(),h("p",{key:4,class:"warning"}," Geringer Kontrast. W\xE4hle eine dunklere Akzentfarbe f\xFCr besser lesbare Tabellen. ")):_("v-if",!0),e.errors.length?_("v-if",!0):(f(),h("p",{key:5},"Im gew\xE4hlten Testfall wurde kein Seiten\xFCberlauf erkannt.")),e.hidden.length?(f(),h("p",{key:6},"Ausgeblendet \xB7 "+m(e.hidden.map(r=>e.labels[r]).join(", ")),1)):_("v-if",!0),c("p",null," Diese Pr\xFCfung betrifft den aktuellen Testfall im Browser. Sie gibt keine Rechnung frei. ")]),c("button",{class:"stroke",onClick:r=>{e.close(),e.previewMode()}},[F(n,{name:"eye"}),V("Druckansicht \xF6ffnen ")],8,["onClick"]),c("section",null,[c("h3",null,"Version "+m(e.versions[0].n+1)+" lokal sichern",1),c("p",null,"Die Version bleibt in diesem Browser. Es wird nichts ver\xF6ffentlicht oder verschickt."),c("label",{class:"confirm"},[c("input",{type:"checkbox",checked:e.approved,onChange:r=>e.approved=r.target.checked},null,40,["checked","onChange"]),V("Ich m\xF6chte diesen Stand lokal sichern.")]),c("button",{class:"primary",disabled:!e.approved||!!e.draftErrors.length,onClick:e.release}," Lokale Version sichern ",8,["disabled","onClick"])])],64)):_("v-if",!0),e.dialog==="library"?(f(),h(O,{key:14},[c("h2",{id:"modal-heading",tabindex:"-1"},"Textbibliothek"),c("p",null,"Text als unabh\xE4ngige Kopie in das Textfeld \xFCbernehmen. Vorhandener Feldinhalt wird ersetzt."),(f(),h(O,null,ne(["Vielen Dank f\xFCr die gute Zusammenarbeit.","Bitte verwenden Sie die Rechnungsnummer als Verwendungszweck."],r=>c("button",{class:"addcard",onClick:i=>e.useText(r)},[V(m(r),1),F(n,{name:"plus"})],8,["onClick"])),64))],64)):_("v-if",!0)],42,["onCancel"])],44,["onClickCapture","onFocusout"])}var ai={"Rechnung an":"Bill to",Rechnung:"Invoice",Leistungszeitraum:"Service period",Leistung:"Service",Menge:"Quantity",Einzelpreis:"Unit price",Betrag:"Amount",Gesamtbetrag:"Total",Netto:"Net","Umsatzsteuer 19 %":"VAT 19%","F\xE4llig am":"Due date","\xDCberweisung an":"Pay to",Verwendungszweck:"Payment reference","USt-IdNr.":"VAT ID","Steuernr.":"Tax ID","Rechnungsnr.":"Invoice no.","Kundennr.":"Customer no.","Bestellnr.":"Order no.",Projekt:"Project",Datum:"Date","Konzeption und Beratung \xB7 Dezember 2026":"Concept and consulting \xB7 December 2026","Steuerschuldnerschaft des Leistungsempf\xE4ngers (Reverse Charge)":"Reverse charge",Strategieberatung:"Strategy consulting",Konzeptentwicklung:"Concept development",Projektbegleitung:"Project support","Vielen Dank f\xFCr Ihr Vertrauen und die gute Zusammenarbeit.":"Thank you for your trust and cooperation.","Bitte geben Sie bei der \xDCberweisung die Rechnungsnummer an.":"Please use the invoice number as your payment reference.","Ihr Text":"Your text"};var zl={back:"M19 12H5m7-7-7 7 7 7",undo:"M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2",redo:"M15 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v2",up:"m5 14 7-7 7 7",down:"m5 10 7 7 7-7",close:"M6 6l12 12M6 18 18 6",plus:"M5 12h14M12 5v14",minus:"M5 12h14",eye:"M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",clock:"M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2",file:"M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6",check:"m4 12 5 5L20 6",edit:"M4 16 16 4l4 4-12 12H4zM13 7l4 4",data:"M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",layers:"M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4",left:"M4 5h16M4 10h11M4 15h16M4 20h8",center:"M4 5h16M7 10h10M4 15h16M8 20h8",right:"M4 5h16M9 10h11M4 15h16M12 20h8",image:"M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 6M8 8h1",info:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7v.5",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",print:"M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6"},Kl={props:["name"],render(){return bn("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":1.8,"stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"},[bn("path",{d:zl[this.name]})])}},Re={logo:"Logo",address:"Adresse und Belegdaten",title:"Dokumentart",subject:"Betreff",period:"Leistungszeitraum",items:"Positionen und Summen",thanks:"Schlusstext",payment:"Zahlungshinweis",note:"Textfeld",footer:"Fu\xDFzeile"},li={customer:"Kundennummer",reference:"Bestellnummer",project:"Projekt",bank:"Bankname",bic:"BIC",tax:"Steuernummer",register:"Handelsregister",contact:"E-Mail"},Wl={logo:"Firmenlogo aus dem aktiven Unternehmensprofil",title:"Rechnung \xB7 fest durch die Belegart vorgegeben",subject:"Betreff aus dem jeweiligen Beleg",address:"Firma und Rechnungsanschrift aus dem Kundenprofil",period:"Beginn und Ende der Leistung aus der Rechnung",items:"Positionen, Preise und Steuern aus der Rechnung",footer:"Firma, Anschrift, Steuerdaten und Bankkonto aus dem Unternehmensprofil"},Gl={standard:"Standardrechnung",missing:"\xDCberweisung ohne IBAN",single:"Eine Position",long:"Lange Firmenadresse",reverse:"Reverse Charge",none:"Ohne Leistungszeitraum",30:"30 Positionen",100:"100 Positionen"},ql=["#175b54","#244387","#5e49a9","#963f36","#29313e"],ht=()=>({color:"#171717",font:"Inter, Arial, sans-serif",title:"Rechnung",layout:"Pur",fields:{bank:!1,contact:!0},name:"Pur",thanks:"Vielen Dank f\xFCr Ihr Vertrauen und die gute Zusammenarbeit.",payment:"Bitte geben Sie bei der \xDCberweisung die Rechnungsnummer an.",note:"Ihr Text",logoX:0,order:["address","title","period","items","thanks"],format:Object.fromEntries(Object.keys(Re).map(e=>[e,{size:{logo:18,title:27,footer:11,items:12}[e]||13,align:e==="logo"?"right":"left",gap:{title:24,items:20,thanks:24}[e]??8,show:"always"}]))}),pt=e=>JSON.parse(JSON.stringify(e)),Xl=()=>({draft:ht(),versions:[{n:1,doc:ht()}]}),Yl="template-editor:local-design-demo:v4",Cs=location.protocol==="file:",Os={demo:!0,name:"Nordlicht Studio GmbH",street:"Musterstra\xDFe 8",city:"10115 Berlin",vat:"DE XXX XXX XXX",tax:"XX/XXX/XXXXX",iban:"DE00 0000 0000 0000 0000 00",bic:"XXXXDEXX",bank:"Musterbank",contact:"hallo@nordlicht.example",register:"AG Charlottenburg \xB7 HRB XXXXX"};function Jl(e){if(e.demo)return Os;let t={...e};for(let n of["name","street","city","country","vat","tax","iban","bic","bank","contact","register"])t[n]=t[n]?.trim()||"";return!["name","street","city","vat","tax","logo","iban","contact","register"].some(n=>t[n])&&!e.logoUnavailable?{...Os,emptyProfile:!0,id:e.id,userId:e.userId,canEditDrafts:e.canEditDrafts}:t}var Zl={render:_s,components:{Icon:Kl},props:{remote:Object,company:{type:Object,required:!0}},data(){return{storageKey:Cs&&this.company.demo&&!this.company.id?Yl:this.company.userId&&this.company.id?"template-editor:v1:"+this.company.userId+":"+this.company.id:null,scale:1,overflow:!1,extraHeight:0,compactItems:0,conflict:!1,storageDamaged:!1,storageError:"",logoFailed:!1,stored:null,dragLogo:null,packageError:"",pdfUrl:"",pdfGeneration:0,remoteList:[],grant:null,target:null,remoteVersion:1,remoteItem:null,remoteError:"",pending:!1,css:ks,labels:Re,colors:ql,sources:Wl,optional:li,styles:[{layout:"Pur",color:"#171717",logoX:0},{layout:"Klar",color:"#214689",logoX:0},{layout:"Edition",font:"Georgia, serif",color:"#763649",logoX:0}],scenarios:Gl,templates:[Xl()],index:0,scenario:"standard",fieldView:!1,selected:"",panel:"design",dialog:"",zoom:100,preview:!1,drag:"",drop:"",past:[],future:[],status:"Nur in diesem Tab",toast:"",query:"",version:0,nextName:"",historyKey:"",comparison:null,approved:!1,drawer:!1}},watch:{dialog(e){e&&this.$nextTick(()=>{let t=this.$refs.modal;t?.open&&(t.querySelector("h2")?.focus({preventScroll:!0}),t.scrollTop=0)})}},computed:{companyDifference(){return this.current.companyBase?JSON.stringify(this.d)===JSON.stringify(this.current.companyBase)?"Keine \xC4nderungen gegen\xFCber dieser Version.":"\xC4nderungen noch nicht im Unternehmen gespeichert.":"\xC4nderungsstand unbekannt."},current(){return this.templates[this.index]},d(){return this.comparison||this.current.draft},versions(){return this.current.versions},v(){return this.versions[this.version]||this.versions[0]},fmt(){return this.d.format[this.selected]},visibleOrder(){return this.d.order.filter(e=>this.visible(e))},undoName(){return this.past.at(-1)?.name},redoName(){return this.future.at(-1)?.name},demo(){return this.reverse?"N\xE4idis O\xDC":this.scenario==="long"?"Musterwerk f\xFCr digitale Kommunikation und Stadtentwicklung GmbH":"Musterwerk GmbH"},rows(){let e=this.fieldView&&!this.preview||this.scenario==="single"?1:Number(this.scenario)||2;return Array.from({length:e},(t,n)=>({label:(e>2?n+1+". ":"")+["Strategieberatung","Konzeptentwicklung","Projektbegleitung"][n%3],qty:n%2?1:2,price:n%2?600:900}))},total(){return this.rows.reduce((e,t)=>e+t.qty*t.price,0)},reverse(){return this.scenario==="reverse"},sourceNotice(){return this.company.emptyProfile?"Keine Unternehmensdaten hinterlegt. Die Vorschau zeigt nur Testdaten.":this.company.demo?"Testdaten f\xFCr Unternehmen, Empf\xE4nger und Rechnung.":!this.company.name||!this.company.street||!this.company.city||!(this.company.vat||this.company.tax)||!this.company.iban||this.company.accountAccess===!1?"Unternehmensdaten unvollst\xE4ndig \xB7 Empf\xE4nger und Rechnung sind Testdaten.":"Eigenes Unternehmensprofil \xB7 Empf\xE4nger und Rechnung sind Testdaten."},pages(){let e=[[]],t=Math.max(530,644-this.extraHeight),n=this.d.format.items,r=Math.ceil(1.48*n.size)+(this.d.layout==="Edition"?30:26),i=t,o=()=>{e.push([]),i=t};for(let s of this.visibleOrder){let a=this.d.format[s];if(s==="items"){let l=0;for(;l<this.rows.length;){let g=n.gap+Math.ceil(1.5*n.size)+20,p=this.rows.length<=2&&this.compactItems?Math.max(0,this.compactItems+n.gap-g-r*this.rows.length):142+(this.reverse?24:0),y=this.d.format.thanks,N=this.visibleOrder[this.visibleOrder.indexOf(s)+1]==="thanks"?Math.min(100,y.gap+Math.ceil(y.size*1.55*Math.max(1,Math.ceil(this.d.thanks.length*y.size/820)))):0,A=this.rows.length-l,R=Math.floor((i-g)/r);if(e.at(-1).length&&(R<1||A<=3&&i<g+r*A+p+N)){o();continue}let I=Math.floor((t-g-p-N)/r),ee=Math.min(I,Math.max(Math.min(4,A-2),Math.floor((A-(p+N)/r)/2))),J=A<=3&&!e.at(-1).length||i>=g+A*r+p+N?A:Math.min(R,A-ee),K=this.rows.slice(l,l+J);l+=J,e.at(-1).push({k:s,rows:K,last:l===this.rows.length}),i-=g+J*r+(l===this.rows.length?p:0),l<this.rows.length&&o()}}else{let l=a.gap+Math.ceil(a.size*(s==="address"?this.scenario==="long"?11:7:s==="title"?1.3:["period","subject"].includes(s)?1.6:1.55*Math.max(1,Math.ceil(this.d[s].length*a.size/820))));i<l&&e.at(-1).length&&o(),e.at(-1).push({k:s}),i-=l}}return e},errors(){return[...this.draftErrors,...this.outputErrors]},draftErrors(){let e=[];return this.storageDamaged&&e.push("Vorheriger Stand nicht lesbar. Die gespeicherten Daten bleiben unver\xE4ndert."),this.conflict&&e.push("Andere \xC4nderungen gefunden. Dieser Tab \xFCberschreibt den neueren Stand nicht."),this.d.name.trim()||e.push("Der Name der Vorlage fehlt."),this.d.order.includes("note")&&!this.d.note.trim()&&e.push("Das Textfeld ist leer."),e},outputErrors(){let e=[];return this.company.emptyProfile&&e.push("Vor dem Einsatz bitte das Unternehmensprofil ausf\xFCllen."),this.company.name||e.push("Firmenname fehlt im Unternehmensprofil."),(!this.company.street?.trim()||!this.company.city?.trim())&&e.push("Unternehmensanschrift unvollst\xE4ndig."),!this.company.vat?.trim()&&(this.reverse||!this.company.tax?.trim())&&e.push(this.reverse?"USt-IdNr. fehlt f\xFCr Reverse Charge.":"Steuernummer oder USt-IdNr. fehlt."),(this.company.logoUnavailable||this.logoFailed)&&e.push("Firmenlogo nicht lesbar. Bitte im Unternehmensprofil pr\xFCfen."),this.scenario==="missing"?e.push("Testfall ohne IBAN. F\xFCr den Browserdruck einen anderen Testfall w\xE4hlen."):this.company.accountAccess===!1?e.push("Keine Berechtigung f\xFCr die E-Invoicing-Bankdaten."):this.company.iban?!this.company.demo&&!Ei(this.company.iban)&&e.push("Ung\xFCltige IBAN. Bitte die Bankdaten in E-Invoicing korrigieren."):e.push("IBAN fehlt. Bitte die Bankdaten in E-Invoicing pr\xFCfen."),this.overflow&&e.push("Inhalt ragt \xFCber die Seite hinaus. Verringere Abst\xE4nde oder Schriftgr\xF6\xDFen."),e},differences(){let e=this.v.doc,t=this.d,n=[],r=(o,s,a)=>{s!==a&&n.push({title:o,x:s,y:a})},i={name:"Vorlagenname",font:"Schriftart",color:"Akzentfarbe",symbol:"Bildmarke",logoX:"Logoposition"};for(let o of Object.keys(t))if(o==="fields")for(let[s,a]of Object.entries(li))r(a,e.fields[s]?"An":"Aus",t.fields[s]?"An":"Aus");else if(o==="format"){let s={show:"Sichtbarkeit",gap:"Abstand",size:"Gr\xF6\xDFe",align:"Ausrichtung"},a={always:"Immer",normal:"Regul\xE4r",reverse:"Reverse Charge",left:"Links",center:"Mittig",right:"Rechts"};for(let l of Object.keys(t.format))for(let g of Object.keys(s)){let p=y=>{let N=y.format[l][g];return a[N]??N+" px"};r(Re[l]+" \xB7 "+s[g],p(e),p(t))}}else{let s=a=>o==="order"?a.order.map(l=>Re[l]).join(" \u2192 "):o==="symbol"?a[o]+1:o==="logoX"?a[o]+" %":a[o];r(Re[o]||i[o],s(e),s(t))}return n},lowContrast(){let e=this.d.color.slice(1).match(/../g).map(t=>parseInt(t,16)/255).map(t=>t<=.04045?t/12.92:((t+.055)/1.055)**2.4);return 1.05/(.05+.2126*e[0]+.7152*e[1]+.0722*e[2])<4.5},extras(){return["subject","period","thanks","payment","note"].filter(e=>!this.d.order.includes(e))},hidden(){return this.d.order.filter(e=>!this.visible(e))},match(){return this.templates.map((e,t)=>({i:t,...e})).filter(e=>e.draft.name.toLowerCase().includes(this.query.toLowerCase()))}},mounted(){try{if(!this.storageKey)throw Error();if(this.stored=localStorage.getItem(this.storageKey),this.stored!==null){let e=vi(this.stored,ht());this.templates=e.templates,this.index=e.index,this.status="Lokal gespeichert"}else this.save()}catch{this.storageDamaged=this.stored!==null,this.status=this.storageDamaged?"Speicherstand unlesbar":"Nur in diesem Tab"}this.onStorage=e=>{this.storageKey&&(e.key===this.storageKey||e.key===null)&&e.newValue!==this.stored&&(this.conflict=!0,this.approved=!1,this.status="Speicherkonflikt")},window.addEventListener("storage",this.onStorage),this.keys=e=>{if(!this.dialog){if(this.preview){e.key==="Escape"&&this.previewMode();return}if(e.key==="Escape"){this.clear();return}e.target.matches("input,textarea,select")||(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"&&(e.preventDefault(),this.undo(e.shiftKey))}},window.addEventListener("keydown",this.keys),this.resize=new ResizeObserver(()=>this.fit()),this.resize.observe(this.$refs.stage),this.fit()},beforeUnmount(){this.clearPdf(),window.removeEventListener("storage",this.onStorage),window.removeEventListener("keydown",this.keys),this.resize?.disconnect(),clearTimeout(this.timer)},methods:{freshDoc:ht,logoStart(e){this.preview||e.button!==0||(this.choose("logo"),this.historyKey="",e.currentTarget.setPointerCapture(e.pointerId),this.dragLogo={x:e.clientX,origin:this.d.logoX})},logoMove(e){if(!this.dragLogo||!e.buttons)return;let t=e.currentTarget.getBoundingClientRect().width-e.currentTarget.firstElementChild.getBoundingClientRect().width;t<1||this.set("logoX",Math.min(100,Math.max(0,Math.round(this.dragLogo.origin+(e.clientX-this.dragLogo.x)/t*100))),!0)},useText(e){this.update("Text \xFCbernehmen",t=>{t.note=e,t.order.includes("note")||t.order.push("note")}),this.close(),this.choose("note")},fit(){this.$refs.stage&&(this.scale=Math.min(1.08,Math.max(.32,(this.$refs.stage.clientWidth-48)/620))*this.zoom/100,this.$nextTick(()=>{if(!this.$refs.stage)return;let e=this.$refs.stage.querySelector("article");if(e){let t=e.querySelector(".letterhead").offsetHeight+e.querySelector("footer").offsetHeight,n=Math.max(0,t-109),r=this.rows.length<=2&&this.$refs.stage.querySelector('[data-block="items"]')?.offsetHeight||0;if(n!==this.extraHeight||this.compactItems!==r){this.compactItems=r,this.extraHeight=n,this.$nextTick(()=>this.fit());return}}this.overflow=[...this.$refs.stage.querySelectorAll("article")].some(t=>t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1)}))},save(){if(this.storageError="",this.storageDamaged||this.conflict)return this.fit(),!1;try{if(!this.storageKey)throw Error();if(localStorage.getItem(this.storageKey)!==this.stored)return this.conflict=!0,this.status="Speicherkonflikt",this.fit(),!1;let e=JSON.stringify({templates:this.templates,index:this.index});localStorage.setItem(this.storageKey,e),this.stored=e,this.status="Lokal gespeichert"}catch{return this.status="Nur in diesem Tab",this.storageError="Speichern fehlgeschlagen. Den Entwurf vor dem Schlie\xDFen \xFCber \u201EVorlagen\u201C exportieren.",this.fit(),!1}return this.fit(),!0},message(e){this.toast=e,clearTimeout(this.timer),this.timer=setTimeout(()=>this.toast="",3400)},update(e,t,n=""){let r=pt(this.d);t(this.d),JSON.stringify(r)!==JSON.stringify(this.d)&&((!n||n!==this.historyKey)&&(this.past=[...this.past.slice(-79),{name:e,doc:r}]),this.historyKey=n,this.future=[],this.save())},printed(e){return(this.d.language==="company"?this.company.language:this.d.language)==="en"&&Object.hasOwn(ai,e)?ai[e]:e},set(e,t,n=!1){this.update((Re[e]||{language:"Dokumentsprache",color:"Akzentfarbe",font:"Schriftart",name:"Name",symbol:"Bildmarke"}[e])+" \xE4ndern",r=>r[e]=t,n?e:"")},format(e,t,n=!1){let r=this.selected;this.update(Re[r]+" formatieren",i=>i.format[r][e]=t,n?r+e:"")},undo(e=!1){let t=e?this.future:this.past,n=e?this.past:this.future,r=t.pop();r&&(n.push({name:r.name,doc:pt(this.d)}),this.current.draft=r.doc,this.historyKey="",this.d.order.includes(this.selected)||this.clear(),this.save(),this.message((e?"Wiederholt \xB7 ":"R\xFCckg\xE4ngig \xB7 ")+r.name))},visible(e){let t=this.d.format[e].show;return(e!=="period"||this.scenario!=="none")&&(t==="always"||t==="reverse"===this.reverse)},choose(e){this.preview||(this.selected=e,this.panel="block",this.drawer=!0,this.historyKey="",this.$nextTick(()=>{let t=this.$el.querySelector(".inside");t&&(t.scrollTop=0)}))},clear(){this.selected="",this.panel="design",this.drawer=!1,this.historyKey=""},go(e){this.clear(),this.panel=e,this.drawer=!0},move(e,t,n=!1){let r=this.visibleOrder,i=r.indexOf(e);i<0||!r[i+t]||(this.reorder(e,r[i+t]),n&&this.$nextTick(()=>{this.$refs.stage.querySelector('[data-block="'+e+'"] .handle')?.focus(),this.message(Re[e]+" \xB7 Position "+(i+t+1)+" von "+r.length)}))},reorder(e,t){this.drag=this.drop="",!(e===t||!this.d.order.includes(e)||!this.d.order.includes(t))&&(this.update(Re[e]+" verschieben",n=>{let r=n.order.indexOf(t);n.order.splice(n.order.indexOf(e),1),n.order.splice(r,0,e)}),this.choose(e),this.message(Re[e]+" verschoben"))},add(e){this.update(Re[e]+" einf\xFCgen",t=>e==="subject"?t.order.splice(t.order.indexOf("title")+1,0,e):t.order.push(e)),this.choose(e),this.$nextTick(()=>this.$refs.stage.querySelector('[data-block="'+e+'"]')?.scrollIntoView({block:"nearest"}))},remove(){let e=this.selected;this.update(Re[e]+" entfernen",t=>t.order=t.order.filter(n=>n!==e)),this.clear()},style(e){let t=this.d.format[e];return{fontSize:t.size+"px",textAlign:t.align,marginTop:t.gap+"px"}},money(e){return new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(e)},downloadDesign(e){this.packageError="";try{let t=Wt(this.d,ht(),e),n=document.createElement("a");n.href=URL.createObjectURL(new Blob([t],{type:"application/json"})),n.download="InvoiceShelf-"+this.d.layout+"-"+e+".json",n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e3)}catch{this.packageError="Vorlage nicht kompatibel. Bitte Namen und Einstellungen pr\xFCfen."}},async importDesign(e){let t=e.target,n=t.files[0];if(n){t.value="";try{if(n.size>32768)throw Error();let r=new TextDecoder("utf-8",{fatal:!0}).decode(await n.arrayBuffer()),i=Kt(r);if(this.dialog!=="transfer"||!this.$el?.isConnected)return;this.nextName=i.name.slice(0,25)+" \xB7 Import";let o=2;for(;this.templates.some(s=>s.draft.name===this.nextName);)this.nextName=i.name.slice(0,22)+" \xB7 Import "+o++;this.create(i),this.message("Als eigenen Entwurf importiert")}catch{this.packageError="Import abgelehnt. Bitte eine g\xFCltige Vorlage der Version 1 bis 32 KB w\xE4hlen."}}},async publishAction(e,t=this.remoteItem){if(this.pending||!this.remote)return;let n=e==="publish"||e==="bind";if(!(n&&(!this.approved||this.dialog!==(e==="publish"?"review":"targets")))){this.pending=!0,this.remoteError="";try{let r=await this.remote.release(e,t,this.grant,this.target);if(!this.$el?.isConnected)return;n?(this.close(),this.message(e==="bind"?"Vorlage zugeordnet":"Version "+r.revision+" ver\xF6ffentlicht")):(this.remoteItem=t,this.grant=r,this.target=null,this.open(e))}catch(r){this.approved=!1;let i=r.response?.status;this.remoteError=i===404?"Noch keine ver\xF6ffentlichte Version vorhanden.":i===422?"Bitte Firmierung, Anschrift, Steuerangaben, Logo und IBAN pr\xFCfen.":i===403?"Bitte Berechtigung und Freigabe pr\xFCfen. Eine Best\xE4tigung gilt zehn Minuten.":"Stand nicht best\xE4tigt. Bitte die Unternehmensentw\xFCrfe neu \xF6ffnen."}finally{this.pending=!1}}},async companyDrafts(e="list",t){if(!(this.pending||!this.remote)){this.pending=!0,this.remoteError="";try{if(e==="list")this.open("shared"),this.remoteList=[],this.remoteList=await this.remote.list();else if(e==="history")this.remoteItem=t,this.remoteVersion=t.revision-1,this.open("history");else if(e==="recover"){if(!Number.isInteger(this.remoteVersion)||this.remoteVersion<1||this.remoteVersion>=t.revision)throw Error();let n=await this.remote.load(t.draft_id,this.remoteVersion);if(!this.$el?.isConnected)return;this.nextName=n.name.slice(0,20)+" \xB7 Stand "+this.remoteVersion,this.create(n),this.message("Fr\xFChere Version als unabh\xE4ngige Kopie ge\xF6ffnet")}else if(e==="load"){let n=await this.remote.load(t.draft_id,t.revision);if(!this.$el?.isConnected)return;this.nextName=n.name,this.create(n,{id:t.draft_id,revision:t.revision}),this.message("Unternehmensstand als lokale Arbeitskopie ge\xF6ffnet")}else if(e==="save"&&this.approved&&this.dialog==="share"&&!this.conflict&&!this.storageDamaged){let n=await this.remote.append(this.current.link,this.d,ht());if(!this.$el?.isConnected)return;this.current.link=n,this.current.companyBase=pt(this.d);let r=this.save();this.close(),this.message("Unternehmensentwurf \xB7 Version "+n.revision+(r?" gespeichert":" gespeichert. Lokale Kopie nicht gesichert."))}}catch(n){this.approved=!1,this.remoteError=n.response?.status===409?"Neuere Version vorhanden. Deine lokale Fassung bleibt erhalten. \xD6ffne den aktuellen Unternehmensstand als weitere Kopie.":n.response?.status===403?"Die Berechtigung f\xFCr diesen Entwurf fehlt.":"Unternehmensstand nicht best\xE4tigt. Bitte vor einem erneuten Versuch die Liste pr\xFCfen."}finally{this.pending=!1}}},clearPdf(){this.pdfGeneration++,this.pdfUrl&&URL.revokeObjectURL(this.pdfUrl),this.pdfUrl=""},async serverPreview(){this.clearPdf();let e=this.pdfGeneration;this.open("pdf");try{let t=await this.remote.preview(this.d,ht(),this.scenario);this.pdfGeneration===e&&this.dialog==="pdf"&&this.$el?.isConnected&&(this.pdfUrl=URL.createObjectURL(t))}catch(t){this.pdfGeneration===e&&(this.remoteError=t.response?.status===429?"Zu viele Vorschauen. Bitte in einer Minute erneut versuchen.":"PDF nicht verf\xFCgbar. Bitte Vorlage und Zugriffsrechte pr\xFCfen.")}},rememberInvoker(e){this.dialog||(this.invoker=e.target.closest("button"))},open(e){this.remoteError="",this.packageError="",this.dialog=e,this.approved=!1,this.query="",this.version=0,this.nextName=this.d.name.slice(0,28)+" \xB7 Kopie",this.historyKey="",this.$nextTick(()=>{this.$refs.modal.open||this.$refs.modal.showModal(),this.$refs.modal.scrollTop=0})},close(){this.grant=null,this.target=null,this.clearPdf(),this.dialog="",this.$refs.modal.close();let e=this.invoker;this.invoker=null,this.$nextTick(()=>{!this.dialog&&e?.isConnected&&e.focus({preventScroll:!0})})},switchDoc(e){this.preview=!1,this.index=e,this.past=[],this.future=[],this.clear(),this.close(),this.save(),this.$refs.stage.scrollTop=0},designFor(e){let t=Object.assign(ht(),e);return t.order.splice(2,0,"subject"),t.fields.customer=t.fields.bank=e.layout!=="Pur",e.layout==="Klar"&&(t.format.logo.size=21,t.format.title.size=31,t.format.title.gap=28),e.layout==="Edition"&&(t.format.title.size=34,t.format.title.gap=34,t.format.subject.gap=5,t.format.items.gap=26,t.format.logo.size=21),t.name=e.layout,t},compare(e){this.comparison=this.designFor(e),this.preview=!0,this.clear(),this.close(),this.$nextTick(()=>{this.fit(),this.$refs.stage.scrollTop=0,this.$refs.compareSelect?.focus()})},preset(e){let t=this.designFor(e);this.comparison=null,this.nextName=e.layout;let n=2;for(;this.templates.some(r=>r.draft.name===this.nextName);)this.nextName=e.layout+" "+n++;this.create(t)},toggle(e){this.update(li[e]+" \xE4ndern",t=>t.fields[e]=!t.fields[e])},create(e,t=null){let n=pt(e);n.name=this.nextName.trim().slice(0,36)||"Neue Vorlage",this.templates.push({draft:n,link:t,companyBase:t?pt(n):null,versions:[{n:1,doc:pt(n)}]}),this.switchDoc(this.templates.length-1)},restore(){let e=this.v;this.update("Version "+e.n+" \xFCbernehmen",t=>Object.assign(t,pt(e.doc))),this.clear(),this.close(),this.message("Version "+e.n+" als Entwurf \xFCbernommen")},release(){if(!(!this.approved||this.draftErrors.length||this.conflict)){if(this.versions.unshift({n:this.versions[0].n+1,doc:pt(this.d)}),!this.save()){this.versions.shift(),this.approved=!1;return}this.close(),this.message("Lokale Version "+this.versions[0].n+" gespeichert")}},previewMode(){this.comparison&&(this.comparison=null,this.$nextTick(()=>this.$refs.home?.focus())),this.preview=!this.preview,this.clear(),this.$nextTick(()=>{this.fit(),this.$refs.stage.scrollTop=0})},print(){this.preview&&!this.errors.length&&window.print()}}},Ql=e=>({inject:{studioCompany:{default:null}},mounted(){let t=this.$el,n=0,r,i,o=()=>{n++,i?.abort(),r?.unmount(),r=null,t.textContent="Unternehmensprofil wird geladen \u2026"},s=y=>{t.textContent="",r=Ns(Zl,{company:Jl(y),remote:y.draftsAvailable?bi(e.client,y,i?.signal):null}),r.mount(t)};if(Cs&&this.studioCompany){s(this.studioCompany),t.disposeStudio=o;return}let a=async y=>{o();let N=n;if(!y){t.textContent="Bitte ein Unternehmen ausw\xE4hlen.";return}try{i=new AbortController;let{data:A}=await e.client.get("/api/v1/template-editor/profile/"+encodeURIComponent(y),{signal:i.signal});if(N!==n)return;if(!A.id||!A.userId||A.name!=null&&typeof A.name!="string"||String(A.id)!==String(y)||localStorage.getItem("selectedCompany")!==String(y))throw Error();s(A)}catch{N===n&&(t.textContent="Unternehmensprofil nicht verf\xFCgbar. Bitte Auswahl und Berechtigung pr\xFCfen und die Seite neu laden.")}},l=e.on("company:changing",o),g=e.on("company:changed",({companyId:y})=>a(y)),p=y=>{(!y.key||["selectedCompany","auth.token","isAdminMode"].includes(y.key))&&(o(),t.textContent="Die Sitzung wurde in einem anderen Tab ge\xE4ndert. Bitte neu laden.")};window.addEventListener("storage",p),t.disposeStudio=()=>{l(),g(),window.removeEventListener("storage",p),o()},a(localStorage.getItem("selectedCompany"))},beforeUnmount(){this.$el.disposeStudio?.()},render(){return bn("div",{class:"studio-host"})}});window.InvoiceShelf.booting((e,t,n)=>n.registerPage({id:"template-editor.index",module:"template-editor",path:"",meta:{ability:"template-editor:view"},component:Ql(n)}));})();
/*! Bundled license information:

@vue/shared/dist/shared.esm-bundler.js:
  (**
  * @vue/shared v3.5.48
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)

@vue/reactivity/dist/reactivity.esm-bundler.js:
  (**
  * @vue/reactivity v3.5.48
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)

@vue/runtime-core/dist/runtime-core.esm-bundler.js:
  (**
  * @vue/runtime-core v3.5.48
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)

@vue/runtime-dom/dist/runtime-dom.esm-bundler.js:
  (**
  * @vue/runtime-dom v3.5.48
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)

vue/dist/vue.runtime.esm-bundler.js:
  (**
  * vue v3.5.48
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **)
*/
