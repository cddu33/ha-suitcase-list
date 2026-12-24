var Ns=Object.defineProperty;var Rs=Object.getOwnPropertyDescriptor;var m=(i,n,e,t)=>{for(var r=t>1?void 0:t?Rs(n,e):n,s=i.length-1,a;s>=0;s--)(a=i[s])&&(r=(t?a(n,e,r):a(r))||r);return t&&r&&Ns(n,e,r),r};var Ss=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,Os=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/;var cr=i=>typeof i=="string"&&Ss.test(i),Ms=(i,n,e)=>Number.isInteger(i)&&i>=n&&i<=e,ar=String.raw`[\s\x1c-\x1f\x85]`,Is=new RegExp(`^${ar}|${ar}$`,"u"),Pt=(i=80,n=!1)=>e=>typeof e=="string"&&(e===""?n:[...e].length<=i&&!Is.test(e)),Xe=i=>n=>n===null||i(n),Ln=i=>typeof i=="string"&&i!==""&&[...i].length<=64&&!i.includes("\0"),or=i=>typeof i=="boolean",lr=Xe(cr),Vt=(i=1,n=1e9)=>e=>Ms(e,i,n),dr=i=>typeof i=="number"&&i>=0&&i<=1,Nn=i=>i==="trunk"||i==="roofBox"||i==="car",Je=i=>{let n=typeof i=="string"?Os.exec(i):null;if(!n)return!1;let[e,t,r,s,a]=n.slice(1).map(Number);if(e<1||t<1||t>12||s>23||a>59)return!1;let o=new Date(0);return o.setUTCFullYear(e,t,0),r>=1&&r<=o.getUTCDate()},Hs={persons:{name:Pt(40),colorKey:Xe(Ln)},suitcases:{name:Pt(),location:Xe(Pt())},items:{name:Pt(),nameIsCustom:or,ownerId:lr,catalogKey:Xe(Ln),categoryKey:Ln,plannedQuantity:Vt(),plannedSuitcaseId:lr},itemSuitcases:{quantity:Vt()},trunkPlacements:{number:Vt(),x:dr,y:dr,place:Nn},departures:{leavesAt:Je},reminders:{label:Pt(120,!0),scheduledAt:Xe(Je),minutesBeforeDeparture:Xe(Vt(0,43200)),isDone:or},reminderItems:{}};function ur(i,n,e){let t=n.split("_"),r=i==="itemSuitcases"||i==="reminderItems"?2:1;if(!(i==="departures"?n==="departure":t.length===r&&t.every(cr)))return!1;let a=Hs[i];return Object.entries(a).every(([o,l])=>l(e[o]))?i==="items"?e.nameIsCustom===!0||e.catalogKey!==null:i==="reminders"?e.scheduledAt===null!=(e.minutesBeforeDeparture===null):!0:!1}var $=class extends Error{constructor(e){super(e);this.code=e}};var Et=["persons","suitcases","items","itemSuitcases","trunkPhotos","trunkPlacements","departures","reminders","reminderItems","reminderUsers"];function mr(i){return Et.includes(i)}var Rn=["trunk","roofBox","car"],$t="departure",Ds=1e9,Fs=720*60;function et(i,n){return i.updatedAt===n.updatedAt?i.deviceId>n.deviceId:i.updatedAt>n.updatedAt}var js={persons:{name:""},suitcases:{name:"",location:null},items:{name:""},itemSuitcases:{},trunkPhotos:{place:"trunk"},trunkPlacements:{place:"trunk"},departures:{leavesAt:null},reminders:{label:""},reminderItems:{},reminderUsers:{}};function pr(i,n){return{...n,...js[i]}}function Ct(i,n){return`${i}_${n}`}function se(i){let[n="",e=""]=i.split("_");return[n,e]}function hr(i){return i.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,"$1-$2-$3-$4-$5")}function fr(i){return i.replaceAll("-","")}function ae(){let i=crypto.getRandomValues(new Uint8Array(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128;let n=Array.from(i,e=>e.toString(16).padStart(2,"0"));return[n.slice(0,4),n.slice(4,6),n.slice(6,8),n.slice(8,10),n.slice(10)].map(e=>e.join("")).join("-")}function qt(i){return i[14]==="8"}function gr(i){let n=ae();return i?`${n.slice(0,14)}8${n.slice(15)}`:n}function tt(i){if(!i)throw new $("invalid")}function nt(i,{max:n=80,canBeEmpty:e=!1}={}){let t=i.replace(/[\u0000-\u001f\u007f-\u009f]+/g," ").trim();return tt(Array.from(t).length<=n&&(e||t!=="")),t}function Wt(i){return tt(i.length>=1&&i.length<=64&&!i.includes("\0")),i}function Sn(i,n=1){return tt(Number.isInteger(i)&&i>=n&&i<=Ds),i}function vr(i){return tt(Number.isInteger(i)&&i>=0&&i<=Fs),i}function On(i){let n=i.slice(0,16);return tt(Je(n)&&/^(:[\d.]+)?$/.test(i.slice(16))),n}function Mn(i){return tt(Number.isFinite(i)),Math.min(1,Math.max(0,i))}var br="suitcase_list/",yr=`${br}device`,Us=1e6,_s=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,Zt=class{constructor(n){this.storage=n}#r=ae();#e=null;get deviceId(){if(this.#e===null){let n=this.#l(yr);this.#e=n&&_s.test(n)?n:ae(),n!==this.#e&&this.#i(yr,this.#e)}return this.#e}savePending(n,e,t,r){let s=`${Kt(n,e)}${this.#r}`,a=[...r],o="";for(;a.length>0&&(o=JSON.stringify({spaceId:t,changes:a}),!(o.length<=Us));)a.length=Math.floor(a.length/2);return a.length===0?(this.#n(s),r.length===0):this.#i(s,o)&&a.length===r.length}takePending(n,e,t){let r=[],s=0;for(let a of this.#t(Kt(n,e))){let o=Bs(this.#l(a),t);this.#n(a);let l=s;for(let c of o){let p=s+c.group;l=Math.max(l,p+1),r.push({...c,group:p})}s=l}return r}forgetPending(n,e){for(let t of this.#t(Kt(n,e)))this.#n(t)}forgetOtherLists(n,e){let t=Kt(n);for(let r of this.#t(t)){let[s=""]=r.slice(t.length).split("/");e.has(s)||this.#n(r)}}#t(n){try{let{storage:e}=this;return e?Array.from({length:e.length},(t,r)=>e.key(r)).filter(t=>t!==null).filter(t=>t.startsWith(n)):[]}catch{return[]}}#l(n){try{return this.storage?.getItem(n)??null}catch{return null}}#i(n,e){try{return this.storage?.setItem(n,e),!0}catch{return!1}}#n(n){try{this.storage?.removeItem(n)}catch{}}};function Kt(i,n){let e=`${br}pending/${i}/`;return n===void 0?e:`${e}${n}/`}function Bs(i,n){try{let e=JSON.parse(i??"null");return e?.spaceId!==n||!Array.isArray(e.changes)?[]:e.changes.filter(Vs)}catch{return[]}}function Vs(i){return i!==null&&mr(i.collection)&&typeof i.id=="string"&&typeof i.group=="number"&&typeof i.data?.updatedAt=="number"}function Qt(){try{return new Zt(globalThis.localStorage??null)}catch{return new Zt(null)}}var qs={items:{ownerId:"persons",plannedSuitcaseId:"suitcases"}},Ws={itemSuitcases:["items","suitcases"],trunkPlacements:["suitcases"],reminderItems:["reminders","items"]},kr=["suitcases","items","persons","reminders"];function xr(i,n,e,t){let r=Math.min(n,t),s=new Map,a=new Set,o=new Set,l=0,c=0,p=(h,g)=>s.has(`${h} ${g}`)||e(h,g)?.deletedAt===null;for(let{collection:h,id:g,fields:b}of i){let k=e(h,g),A=(Ws[h]??[]).map((H,X)=>[H,g.split("_")[X]??""]);if(!A.every(([H,X])=>p(H,X)))continue;let v={...b};for(let[H,X]of Object.entries(qs[h]??{})){let Tt=v[H];typeof Tt=="string"&&!p(X,Tt)&&(v[H]=null)}let T=k!==void 0&&k.deletedAt!==null;if(k&&!T&&Object.keys(v).every(H=>k[H]===v[H]))continue;let I=T&&(kr.includes(h)||A.some(([H,X])=>a.has(`${H} ${X}`)));if(k&&k.updatedAt>=r&&!I)continue;let q=k?Math.max(r,k.updatedAt+1):r;s.set(`${h} ${g}`,{collection:h,id:g,data:{...v,createdAt:Math.min(k?.createdAt??q,q),updatedAt:q,deletedAt:null}}),T&&a.add(`${h} ${g}`),k&&!T?c++:(l++,kr.includes(h)&&o.add(g))}return{rows:[...s.values()],summary:{added:l,changed:c,newThings:o.size}}}function In(i){let n=1;for(;i.has(n);)n++;return n}function wr(i,n){let e=l=>l.collection==="trunkPlacements",t=new Set(i.filter(l=>l.collection==="suitcases").map(l=>l.id)),r=new Set(i.filter(e).map(l=>l.id)),s=new Map,a=l=>{let c=s.get(l)??new Set;return s.set(l,c),c};for(let[l,{place:c,number:p}]of n.active("trunkPlacements"))r.has(l)||(t.has(l)||n.getActive("suitcases",l))&&a(c).add(p);let o=new Set;for(let l of i){if(!e(l))continue;let c=a(l.data.place);c.has(l.data.number)?o.add(l):c.add(l.data.number)}return i.map(l=>{if(!o.has(l))return l;let c=a(l.data.place),p=In(c);return c.add(p),{...l,data:{...l.data,number:p}}})}var Gt=class{constructor(n,e,t,r){this.replica=n;this.now=e;this.deviceId=t;this.group=r;this.changes=[]}write(n,e,t,r=!1){let s=this.replica.get(n,e),a=Math.max(this.now,(s?.updatedAt??0)+1),o={...t,createdAt:s?.createdAt??a,updatedAt:a,deviceId:this.deviceId,deletedAt:r?a:null};this.replica.put({collection:n,id:e,data:o,group:this.group}),this.changes.push({collection:n,id:e,before:s,after:o})}save(n,e,t){let r=this.replica.getActive(n,e);(!r||!Pr(r,t))&&this.write(n,e,t)}patch(n,e,t){let r=this.replica.getActive(n,e);r&&this.save(n,e,{...r,...t})}remove(n,e){let t=this.replica.getActive(n,e);t&&this.write(n,e,pr(n,t),!0)}removeLinks(n,e,t){for(let r of this.replica.active(n).keys())se(r)[e]===t&&this.remove(n,r)}setLinks(n,e,t){for(let r of this.replica.active(n).keys()){let[s,a]=se(r);s===e&&!t.has(a)&&this.remove(n,r)}for(let r of t)this.save(n,Ct(e,r),{})}require(n,e){let t=this.replica.getActive(n,e);if(!t)throw new $("refused");return t}known(n,e){return this.replica.getActive(n,e)?e:null}savePerson(n){let e={name:nt(n.name,{max:40}),colorKey:n.colorKey?Wt(n.colorKey):null};n.id!==void 0&&this.require("persons",n.id);let t=n.id??ae();return this.save("persons",t,e),t}deletePerson(n){for(let[e,t]of this.replica.active("items"))t.ownerId===n&&this.patch("items",e,{ownerId:null});this.remove("persons",n)}saveSuitcase(n){let e={name:nt(n.name),location:nt(n.location??"",{canBeEmpty:!0})||null};n.id!==void 0&&this.require("suitcases",n.id);let t=n.id??ae();return this.save("suitcases",t,e),t}deleteSuitcase(n){this.removeLinks("itemSuitcases",1,n);for(let[e,t]of this.replica.active("items"))t.plannedSuitcaseId===n&&this.patch("items",e,{plannedSuitcaseId:null});this.remove("trunkPlacements",n),this.remove("suitcases",n)}saveItem(n){let e=n.catalogKey?Wt(n.catalogKey):null;if(!n.nameIsCustom&&e===null)throw new $("invalid");let t=n.id!==void 0&&this.known("suitcases",n.id)!==null,r=n.isLoose??t,s={name:nt(n.name),nameIsCustom:n.nameIsCustom,ownerId:this.known("persons",n.ownerId),catalogKey:e,categoryKey:Wt(n.categoryKey),plannedQuantity:Sn(n.plannedQuantity),plannedSuitcaseId:r?null:this.known("suitcases",n.plannedSuitcaseId)};n.id!==void 0&&this.require("items",n.id);let a=n.id??ae();return r?(this.save("suitcases",a,{name:s.name,location:null}),t||this.unpackInto(a)):t&&(this.remove("itemSuitcases",Ct(a,a)),this.remove("trunkPlacements",a),this.remove("suitcases",a)),this.save("items",a,s),a}unpackInto(n){let e=0;for(let[t,r]of this.replica.active("itemSuitcases")){let[s,a]=se(t);s===n&&(this.known("suitcases",a)&&(e+=r.quantity),this.remove("itemSuitcases",t))}e>0&&this.save("itemSuitcases",Ct(n,n),{quantity:e})}deleteItem(n){this.removeLinks("itemSuitcases",0,n),this.removeLinks("reminderItems",1,n),this.replica.getActive("items",n)&&(this.remove("trunkPlacements",n),this.remove("suitcases",n)),this.remove("items",n)}pack(n,e,t){let r=Ct(n,e);if(Sn(t,0)===0){this.remove("itemSuitcases",r);return}this.require("items",n),this.require("suitcases",e),this.save("itemSuitcases",r,{quantity:t})}saveReminder(n){let{scheduledAt:e,minutesBeforeDeparture:t,onlyIfMissing:r}=n;if(e===null==(t===null))throw new $("invalid");let s=new Set(n.itemIds.filter(h=>this.replica.getActive("items",h))),a={scheduledAt:e===null?null:On(e),minutesBeforeDeparture:t===null?null:vr(t)},o=nt(n.label,{max:120,canBeEmpty:r||n.itemIds.length>0}),l=n.id===void 0?void 0:this.require("reminders",n.id),c=l!==void 0&&l.isDone&&Er(l,a),p=n.id;return(p===void 0||qt(p)!==r)&&(p!==void 0&&this.deleteReminder(p),p=gr(r)),this.save("reminders",p,{label:o,...a,isDone:c}),this.setLinks("reminderItems",p,s),this.setLinks("reminderUsers",p,new Set(n.userIds.map(hr))),p}setReminderDone(n,e){this.require("reminders",n),this.patch("reminders",n,{isDone:e})}deleteReminder(n){this.removeLinks("reminderItems",0,n),this.removeLinks("reminderUsers",0,n),this.remove("reminders",n)}setDeparture(n){n===null?this.remove("departures",$t):this.save("departures",$t,{leavesAt:On(n)})}place(n,e,t,r){let s={x:Mn(t),y:Mn(r)};this.require("suitcases",n);let a=this.replica.getActive("trunkPlacements",n),o=a?.place===e?a.number:this.freeNumber(e,n);this.save("trunkPlacements",n,{number:o,...s,place:e})}usedNumbers(n,e){let t=new Set;for(let[r,s]of this.replica.active("trunkPlacements"))r!==e&&s.place===n&&this.known("suitcases",r)&&t.add(s.number);return t}freeNumber(n,e){return In(this.usedNumbers(n,e))}unplace(n){this.remove("trunkPlacements",n)}setPhoto(n,e,t){if(this.deletePhoto(e),!t)for(let[r,s]of this.replica.active("trunkPlacements"))s.place===e&&this.unplace(r);this.save("trunkPhotos",n,{place:e})}deletePhoto(n){for(let[e,t]of this.replica.active("trunkPhotos"))t.place===n&&this.remove("trunkPhotos",e)}revert(n){let e=[...n].sort((t,r)=>Tr(t.collection)-Tr(r.collection));for(let t of e)this.revertRow(t)}revertRow({collection:n,id:e,before:t,after:r}){let s=this.replica.get(n,e);if(s){if(r.deletedAt!==null)s.deletedAt!==null&&t&&this.restore(n,e,t);else if(t?.deletedAt!==null)s.deletedAt===null&&Pr(s,rt(r))&&this.remove(n,e);else if(s.deletedAt===null){let a={},[o,l,c]=[t,r,s].map(p=>rt(p));for(let p of Object.keys(o))o[p]!==l[p]&&c[p]===l[p]&&(a[p]=o[p]);this.restore(n,e,{...s,...a})}}}restore(n,e,t){switch(n){case"items":{let r=rt(t);this.save(n,e,{...r,ownerId:this.known("persons",r.ownerId),plannedSuitcaseId:this.known("suitcases",r.plannedSuitcaseId)});return}case"itemSuitcases":{let[r,s]=se(e);if(!this.replica.getActive("items",r)||!this.known("suitcases",s))return;break}case"reminderItems":{let[r,s]=se(e);if(!this.replica.getActive("reminders",r)||!this.replica.getActive("items",s))return;break}case"reminderUsers":if(!this.replica.getActive("reminders",se(e)[0]))return;break;case"trunkPlacements":{if(!this.known("suitcases",e))return;let r=rt(t),a=this.usedNumbers(r.place,e).has(r.number)?this.freeNumber(r.place,e):r.number;this.save(n,e,{...r,number:a});return}}this.save(n,e,rt(t))}};function Tr(i){switch(i){case"persons":case"suitcases":return 0;case"itemSuitcases":case"reminderItems":case"reminderUsers":case"trunkPlacements":return 2;default:return 1}}function rt(i){let{createdAt:n,updatedAt:e,deviceId:t,deletedAt:r,...s}=i;return s}function Er(i,n){return Object.entries(n).every(([e,t])=>i[e]===t)}function Pr(i,n){return Er(i,rt(n))}var Ks=2048,$r=900*1024,Hn=[.85,.75,.65],Zs=256;async function Yt(i){let n=await Qs(i),e=document.createElement("canvas");try{return await Gs(n.width,n.height,async(t,r,s)=>{e.width=t,e.height=r;let a=e.getContext("2d");if(!a)throw new $("unknown");a.fillStyle="#fff",a.fillRect(0,0,t,r),a.imageSmoothingQuality="high",a.drawImage(n.image,0,0,t,r);let o=await new Promise(l=>{e.toBlob(l,"image/jpeg",s)});if(!o)throw new $("invalid");return new Uint8Array(await o.arrayBuffer())})}finally{n.close(),e.width=e.height=0}}async function Qs(i){let n=URL.createObjectURL(i),e=new Image;try{e.src=n,await e.decode()}catch{throw URL.revokeObjectURL(n),new $("invalid")}let{naturalWidth:t,naturalHeight:r}=e;if(t===0||r===0)throw URL.revokeObjectURL(n),new $("invalid");return{image:e,width:t,height:r,close:()=>URL.revokeObjectURL(n)}}async function Gs(i,n,e){let t=Math.max(i,n),r=Math.min(Ks,t),s=0;for(;r>=Math.min(Zs,t);){let a=c=>Math.max(1,Math.round(c*r/t)),o=Hn[Math.min(s,Hn.length-1)],l=Xs(await e(a(i),a(n),o));if(l.length<=$r)return l;if(s++,s>=Hn.length){let c=Math.min(.9,Math.sqrt($r/l.length));r=Math.floor(r*c)}}throw new $("invalid")}var Ys={224:"JFIF\0",226:"ICC_PROFILE\0",238:"Adobe"};function Xs(i){if(i[0]!==255||i[1]!==216)throw new $("invalid");let n=[i.subarray(0,2)],e=2;for(;e+4<=i.length&&i[e]===255;){let t=i[e+1];if(t===255){e++;continue}let r=e+2+(i[e+2]<<8|i[e+3]);t===218&&(r=Js(i,r));let s=t>=224&&t<=239;if(t!==254&&(!s||ea(i,e+4,Ys[t]))&&n.push(i.subarray(e,r)),e=r,i[e]===255&&i[e+1]===217)return n.push(i.subarray(e,e+2)),ta(n)}throw new $("invalid")}function Js(i,n){let e=i.indexOf(255,n);for(;e>=0&&e+1<i.length;){let t=i[e+1];if(t!==0&&(t<208||t>215))return e;e=i.indexOf(255,e+2)}return i.length}function ea(i,n,e){return e!==void 0&&Array.from(e).every((t,r)=>i[n+r]===t.charCodeAt(0))}function ta(i){let n=new Uint8Array(i.reduce((t,r)=>t+r.length,0)),e=0;for(let t of i)n.set(t,e),e+=t.length;return n}function Cr(i){let n="";for(let e=0;e<i.length;e+=32768)n+=String.fromCharCode(...i.subarray(e,e+32768));return btoa(n)}function Ar(i){return Uint8Array.from(atob(i),n=>n.charCodeAt(0))}var zr=3e4,Lr=3;function Le(i){return i instanceof $?i:new $(Nr(i))}function Nr(i){if(i===Lr)return"disconnected";if(typeof i!="object"||i===null)return"unknown";if("error"in i)return Nr(i.error);let{code:n,message:e}=i;switch(n){case Lr:case"not_loaded":case"unknown_command":return"disconnected";case"unauthorized":return"access_lost";case"invalid_format":return"invalid";case"refused":{let t=typeof e=="string"?e:"";return t.includes("too many")?"too_many":t==="wrong name"?"invalid":"refused"}default:return"unknown"}}var it=class{constructor(n,e,t){this.connection=n;this.onReady=e;this.onDrop=t}#r=!0;#e=!0;#t=new Set;get isUp(){return this.#r}open(){this.#e&&(this.#e=!1,this.#r=this.connection.connected!==!1,this.connection.addEventListener("ready",this.#l),this.connection.addEventListener("disconnected",this.#i))}close(){this.#e=!0,this.connection.removeEventListener("ready",this.#l),this.connection.removeEventListener("disconnected",this.#i)}#l=()=>{this.#r=!0,this.onReady()};#i=()=>{this.#r=!1;for(let n of this.#t)n(new $("disconnected"));this.#t.clear(),this.onDrop()};call(n,e={},t=zr){return this.#n(()=>this.connection.sendMessagePromise({type:`suitcase_list/${n}`,...e}),t)}async subscribe(n,e,t){let r=!0,s=this.connection.subscribeMessage(o=>{r&&t(o)},{type:`suitcase_list/${n}`,...e},{resubscribe:!1}),a=()=>{r=!1,s.then(o=>o()).catch(()=>{})};try{await this.#n(()=>s,zr)}catch(o){throw a(),o}return a}#n(n,e){return this.#r?new Promise((t,r)=>{let s=o=>{clearTimeout(a),this.#t.delete(s),r(Le(o))},a=setTimeout(()=>s(new $("disconnected")),e);this.#t.add(s),n().then(o=>{clearTimeout(a),this.#t.delete(s),t(o)},s)}):Promise.reject(new $("disconnected"))}};function Jt(){return{persons:new Map,suitcases:new Map,items:new Map,itemSuitcases:new Map,trunkPhotos:new Map,trunkPlacements:new Map,departures:new Map,reminders:new Map,reminderItems:new Map,reminderUsers:new Map}}var na=300*1e3,en=class{#r=Jt();#e=new Map;get pending(){return[...this.#e.values()]}get(n,e){return this.#e.get(Xt(n,e))?.data??this.#r[n].get(e)}getActive(n,e){let t=e===null?void 0:this.get(n,e);return t?.deletedAt===null?t:void 0}active(n){let e=new Map(this.#r[n]);for(let{collection:t,id:r,data:s}of this.#e.values())t===n&&e.set(r,s);for(let[t,r]of e)r.deletedAt!==null&&e.delete(t);return e}put(n){let e=Xt(n.collection,n.id),t=this.get(n.collection,n.id);t&&!et(n.data,t)||(this.#e.delete(e),this.#e.set(e,n))}confirm(n,e){this.receive(n.collection,n.id,e??n.data)}drop(n){for(let e of n){let t=Xt(e.collection,e.id);this.#e.get(t)===e&&this.#e.delete(t)}}fixFutureDates(n){for(let[e,t]of this.#e){let{collection:r,id:s,data:a}=t,o=this.#r[r].get(s)?.updatedAt??0;if(a.updatedAt<=Math.max(n+na,o+1))continue;let l=Math.max(n,o+1);this.#e.set(e,{...t,data:{...a,updatedAt:l,createdAt:Math.min(a.createdAt,l),deletedAt:a.deletedAt===null?null:l}})}}receive(n,e,t){let r=this.#r[n],s=r.get(e);(!s||et(t,s))&&r.set(e,t);let a=Xt(n,e),o=this.#e.get(a);return o?et(o.data,t)?!1:(this.#e.delete(a),!0):!s||et(t,s)}reset(n){this.#r=n;for(let[e,{collection:t,id:r,data:s}]of this.#e){let a=n[t].get(r);a&&!et(s,a)&&this.#e.delete(e)}}clear(){this.#r=Jt(),this.#e.clear()}};function Xt(i,n){return`${i}/${n}`}function Sr(i){let n={numeric:!0,sensitivity:"base"};try{return new Intl.Collator(i,n).compare}catch{return new Intl.Collator(void 0,n).compare}}function ra(i){return(n,e)=>i(n.name,e.name)||(n.id<e.id?-1:1)}function Or(i,n){let e=new Map;for(let[h,{name:g,colorKey:b}]of i.active("persons"))e.set(h,{id:h,name:g,colorKey:b});let t=i.active("items"),r=[],s=[],a=new Map;for(let[h,{name:g,location:b}]of i.active("suitcases")){let k=t.has(h);if(!k&&i.get("items",h))continue;let A={id:h,name:g,location:b};a.set(h,A),(k?s:r).push(A)}let o=new Map;for(let[h,{quantity:g}]of i.active("itemSuitcases")){let[b,k]=se(h),A=a.get(k);if(!A)continue;let v=o.get(b)??[];v.push({suitcase:A,quantity:g}),o.set(b,v)}let l=ra(n),c=[...t].map(([h,g])=>{let b=(o.get(h)??[]).sort((A,v)=>l(A.suitcase,v.suitcase)),k=b.reduce((A,v)=>A+v.quantity,0);return{id:h,name:g.name,nameIsCustom:g.nameIsCustom,catalogKey:g.catalogKey,categoryKey:g.categoryKey,owner:e.get(g.ownerId??"")??null,plannedQuantity:g.plannedQuantity,plannedSuitcase:a.get(g.plannedSuitcaseId??"")??null,packed:b,packedQuantity:k,remaining:Math.max(0,g.plannedQuantity-k),isLoose:a.has(h)}});c.sort(l);let p=i.getActive("departures",$t)?.leavesAt??null;return{persons:[...e.values()].sort(l),suitcases:r.sort(l),loose:s.sort(l),items:c,reminders:ia(i,c,p,n),placements:aa(i,a),photos:oa(i),departure:p}}function ia(i,n,e,t){let r=Rr(i,"reminderItems"),s=Rr(i,"reminderUsers"),a=[...i.active("reminders")].map(([l,c])=>({id:l,label:c.label,scheduledAt:c.scheduledAt,minutesBeforeDeparture:c.minutesBeforeDeparture,isDone:c.isDone,onlyIfMissing:qt(l),items:n.filter(p=>r.get(l)?.has(p.id)),userIds:[...s.get(l)??[]].map(fr)})),o=new Map(a.map(l=>[l.id,sa(l,e)]));return a.sort((l,c)=>o.get(l.id)-o.get(c.id)||t(l.label,c.label)||(l.id<c.id?-1:1))}function Rr(i,n){let e=new Map;for(let t of i.active(n).keys()){let[r,s]=se(t);e.set(r,(e.get(r)??new Set).add(s))}return e}function sa(i,n){return i.scheduledAt!==null?Date.parse(`${i.scheduledAt}Z`):(n===null?864e13:Date.parse(`${n}Z`))-(i.minutesBeforeDeparture??0)*6e4}function aa(i,n){let e=[];for(let[t,r]of i.active("trunkPlacements")){let{number:s,x:a,y:o,place:l}=r,c=n.get(t);c&&e.push({suitcase:c,number:s,x:a,y:o,place:l})}return e.sort((t,r)=>Rn.indexOf(t.place)-Rn.indexOf(r.place)||t.number-r.number||(t.suitcase.id<r.suitcase.id?-1:1))}function oa(i){let n=[...i.active("trunkPhotos")].sort(([t,r],[s,a])=>r.createdAt-a.createdAt||(t<s?-1:1)),e={};for(let[t,{place:r}]of n)e[r]={id:t};return e}var la=1,da=200,ca=1e3,ua=3e4,ma=5*6e4,Mr=12e4,pa=6,tn=class extends EventTarget{constructor(e,t,r={store:Qt(),reduce:Yt}){super();this.tools=r;this.#n=t,this.#r=e.user.id,this.#l=Sr(e.language),this.#e=new it(e.connection,()=>this.#W(),()=>this.#K())}#r;#e;#t=new en;#l;#i=new Map;#n;#u=null;#f=!1;#o=null;#m=null;#g="";#s=null;#p=null;#y=new Map;#E=0;#b=0;#a=!1;#T=null;#k=null;#d=!0;#S=!1;#x=!1;#O=!1;#H=Promise.resolve();#$=0;#z;#D;get info(){return this.#n}get snapshot(){return this.#u}get isOnline(){return this.#f}get pending(){return new Set(this.#t.pending.map(e=>e.group)).size}get lost(){return this.#o}setInfo(e){this.#n={...e,canWrite:this.#m??e.canWrite},this.#h(),this.#o&&this.#a&&this.#P()}start(){return this.#a||(this.#a=!0,this.#e.open(),this.#D=setInterval(()=>this.#P(),ma),typeof document<"u"&&document.addEventListener("visibilitychange",this.#F),this.#P()),this.#H}stop(){this.#a&&(this.#a=!1,clearTimeout(this.#z),clearInterval(this.#D),typeof document<"u"&&document.removeEventListener("visibilitychange",this.#F),this.#L(),this.#e.close(),this.#f=!1,this.#h())}#F=()=>{document.visibilityState==="visible"&&this.#P()};#W(){this.#$=0,this.#O=!0,this.#P()}#K(){this.#L(),this.#f=!1,this.#h()}#L(){this.#T?.(),this.#T=null,this.#k=null}#P(){this.#d=!0,this.#N()}#N(){this.#x=!0,!this.#S&&(this.#S=!0,this.#H=this.#Z())}async#Z(){for(clearTimeout(this.#z);this.#x;){this.#x=this.#O=!1;try{this.#d&&this.#a&&await this.#G(),await this.#ee(),this.#$=0,this.#a&&(this.#f=this.#e.isUp),this.#j()&&(this.#d=this.#x=!0)}catch(e){this.#Q(Le(e).code)}this.#h()}this.#S=!1}#Q(e){if(this.#d=!0,this.#f=!1,!this.#a||!this.#e.isUp||this.#O)return;if(e==="access_lost"&&this.#$===0){this.#$++,this.#x=!0;return}let t=Math.min(ca*2**this.#$++,ua);clearTimeout(this.#z),this.#z=setTimeout(()=>this.#N(),t),this.#x=!1}#C(e,t={},r){let s=this.#n.id;return this.#e.call(e,{list_id:s,...t},r)}async#G(){this.#d=!1;let e;try{this.#T||await this.#Y(),e=await this.#C("info")}catch(r){if(Le(r).code!=="access_lost")throw r;this.#B("access_lost");return}if(e.protocol!==la){this.#V("unknown"),this.#s=null;return}if(this.#k&&this.#k!==e.instance_id){this.#L(),this.#d=this.#x=!0;return}if(this.#p=e,!e.can_read){this.#B("access_lost");return}this.#E=Math.round(e.server_time/1e3)-Date.now(),this.#o=null;let t=this.#s?.space_id===e.space_id&&this.#s.instance_id===e.instance_id;this.#m=e.can_write,this.#n.canWrite!==e.can_write&&(this.#n={...this.#n,canWrite:e.can_write}),t?await this.#X(e):await this.#J(e),this.#s=e,e.can_write||this.#ne()}async#Y(){this.#T=await this.#e.subscribe("subscribe",{list_id:this.#n.id},e=>{this.#p=e,this.#k=this.#p.instance_id,this.#j()&&this.#P()}),(!this.#a||!this.#e.isUp)&&this.#L()}#j(){let[e,t]=[this.#p,this.#s];return!e||!this.#a?!1:t?e.can_read!==t.can_read||e.can_write!==t.can_write||e.instance_id!==t.instance_id||e.space_id!==t.space_id||Et.some(r=>e.changes[r]!==t.changes[r]):e.can_read&&this.#o==="access_lost"}async#X(e){let t=!1;try{for(let r of Et){if(e.changes[r]===this.#s?.changes[r])continue;let s=this.#y.get(r)??null,a=await this.#U(r,s);for(let[o,l]of Object.entries(a))this.#t.receive(r,o,l)&&(t=!0)}}finally{t&&(this.#v(),this.#w())}}async#J(e){let t=this.#s?.space_id===e.space_id;this.#y.clear();let r=Jt();for(let o of Et){if(e.changes[o]===void 0)continue;let l=await this.#U(o,null),c=r[o];for(let[p,h]of Object.entries(l))c.set(p,h)}this.#s&&!t&&this.#t.clear(),this.#t.reset(r);let{store:s}=this.tools,a=s.takePending(this.#r,this.#n.id,e.space_id);for(let o of a){let l=this.#b+1+o.group;this.#t.put({...o,group:l})}this.#b+=1+Math.max(0,...a.map(o=>o.group)),this.#s=e,this.#v(),this.#w()}async#U(e,t){let{rows:r,latest:s}=await this.#C("fetch",{collection:e,after:t});return s!==null&&this.#y.set(e,s),r}async#ee(){for(;this.#s&&this.#m&&this.#t.pending.length>0;)this.#t.fixFutureDates(this.#M()),await this.#_(this.#t.pending.slice(0,da))}async#_(e){let t;try{({kept:t}=await this.#C("push",{records:e.map(({collection:r,id:s,data:a})=>({collection:r,id:s,data:a}))}))}catch(r){let s=Le(r);if(!["refused","too_many","invalid"].includes(s.code))throw s;await this.#te(e,s);return}e.forEach((r,s)=>{this.#t.confirm(r,t[s]??null)}),this.#v(),this.#h(),t.some(r=>r!==null)&&this.#w()}async#te(e,t){let r=new Set(e.map(a=>a.group));if(r.size>1){for(let a of r)await this.#_(e.filter(o=>o.group===a));return}let[s]=r;this.#t.drop(this.#t.pending.filter(a=>a.group===s)),this.#v(),this.#w(),this.#h(),this.#q(t)}#M(){return Date.now()+this.#E}#ne(){let{pending:e}=this.#t;e.length!==0&&(this.#t.drop(e),this.#v(),this.#w(),this.#q(new $("refused")))}#B(e){this.#s=this.#p=null,this.#t.clear(),this.#i.clear(),this.tools.store.forgetPending(this.#r,this.#n.id),this.#u&&(this.#u=null,this.dispatchEvent(new Event("change"))),this.#V(e)}#V(e){this.#o=e,this.#h()}#v(e=this.#t.pending){return this.#s?this.tools.store.savePending(this.#r,this.#n.id,this.#s.space_id,e):!1}#w(){this.#u=Or(this.#t,this.#l),this.dispatchEvent(new Event("change"))}#h(){let{isOnline:e,pending:t,lost:r}=this,s=JSON.stringify([e,t,r,this.#n]);s!==this.#g&&(this.#g=s,this.dispatchEvent(new Event("status")))}#q(e){this.dispatchEvent(new CustomEvent("error",{detail:e}))}#R(){if(this.#o)throw new $(this.#o);if(!this.#u)throw new $("disconnected");if(!this.#m)throw new $("refused")}#c(e){this.#R();let t=new Gt(this.#t,this.#M(),this.tools.store.deviceId,++this.#b),r=e(t);return t.changes.length>0&&(this.#v(),this.#w(),this.#h(),this.#N()),{result:r,changes:t.changes}}#A(e){let{changes:t}=this.#c(e),r=!1;return()=>{r||(this.#c(s=>s.revert(t)),r=!0)}}savePerson(e){return this.#c(t=>t.savePerson(e)).result}deletePerson(e){return this.#A(t=>t.deletePerson(e))}saveSuitcase(e){return this.#c(t=>t.saveSuitcase(e)).result}deleteSuitcase(e){return this.#A(t=>t.deleteSuitcase(e))}saveItem(e){return this.#c(t=>t.saveItem(e)).result}deleteItem(e){return this.#A(t=>t.deleteItem(e))}pack(e,t,r){return this.#A(s=>s.pack(e,t,r))}saveReminder(e){return this.#c(t=>t.saveReminder(e)).result}setReminderDone(e,t){this.#c(r=>r.setReminderDone(e,t))}deleteReminder(e){return this.#A(t=>t.deleteReminder(e))}setDeparture(e){this.#c(t=>t.setDeparture(e))}place(e,t,r,s){this.#c(a=>a.place(e,t,r,s))}unplace(e){this.#c(t=>t.unplace(e))}async importRows(e,t,r=!1){this.#R();let s=xr(e,t,(c,p)=>this.#t.get(c,p),this.#M());if(r||s.rows.length===0)return s.summary;let a=++this.#b,{deviceId:o}=this.tools.store,l=wr(s.rows,this.#t).map(({collection:c,id:p,data:h})=>({collection:c,id:p,data:{...h,deviceId:o},group:a}));if(!this.#v([...this.#t.pending,...l]))throw this.#v(),new $("too_many");for(let c of l)this.#t.put(c);return this.#w(),this.#h(),this.#N(),s.summary}async photo(e){let t=this.#i.get(e);if(t)return this.#I(e,t),t;let{data:r}=await this.#C("get_photo",{photo_id:e},Mr);if(r===null)return null;let s=new Blob([Ar(r)],{type:"image/jpeg"});return this.#u&&this.#I(e,s),s}#I(e,t){this.#i.delete(e),this.#i.set(e,t);for(let r of this.#i.keys()){if(this.#i.size<=pa)break;this.#i.delete(r)}}async setPhoto(e,t,r){this.#R();let s=await this.tools.reduce(t),a=ae();await this.#C("put_photo",{photo_id:a,data:Cr(s)},Mr),this.#R(),this.#I(a,new Blob([s.slice()],{type:"image/jpeg"})),this.#c(o=>o.setPhoto(a,e,r))}async deletePhoto(e){this.#c(t=>t.deletePhoto(e))}};var ha=1e3,fa=3e4,ga=5*6e4,nn=class extends EventTarget{#r;#e;#t;#l;#i=new Map;#n=null;#u=null;#f=!1;#o=!1;#m=null;#g=0;#s=()=>{};#p=0;#y;#E;constructor(n,e){super(),this.#r=n,this.#l=e??{store:Qt(),reduce:Yt},this.#t=this.#l.store,this.#e=new it(n.connection,()=>{this.#p=0,this.#a()},()=>this.#b())}get all(){return this.#u}get canCreate(){return this.#f}async start(){this.#o||(this.#o=!0,this.#e.open(),this.#E=setInterval(()=>{this.#a()},ga),await this.#a())}stop(){this.#o=!1,clearTimeout(this.#y),clearInterval(this.#E),this.#b(),this.#e.close();for(let n of this.#i.values())n.stop()}#b(){this.#g++,this.#s(),this.#m?.(),this.#m=null}async#a(){clearTimeout(this.#y);let n=++this.#g;this.#s();let e=this.#m;this.#m=null;try{let t=new Promise(s=>{this.#s=s}),r=await this.#e.subscribe("lists",{},s=>{n===this.#g&&this.#T(s),this.#s()});if(n!==this.#g||!this.#o){r();return}this.#m=r,this.#p=0,await t}catch{if(n!==this.#g||!this.#o||!this.#e.isUp)return;let t=Math.min(ha*2**this.#p++,fa);this.#y=setTimeout(()=>{this.#a()},t)}finally{e?.()}}#T({lists:n,can_create:e}){this.#n=n,this.#f=e,this.#k(),this.#t.forgetOtherLists(this.#r.user.id,new Set(n.map(t=>t.id)));for(let t of this.#u??[])this.#i.get(t.id)?.setInfo(t)}#k(){this.#u=(this.#n??[]).map(n=>({id:n.id,name:n.name,isRestricted:n.is_restricted,canWrite:n.can_write,canManage:n.can_manage})),this.dispatchEvent(new Event("change"))}open(n){let e=this.#i.get(n);if(!e){let t=this.#u?.find(r=>r.id===n)??{id:n,name:null,isRestricted:!1,canWrite:!1,canManage:!1};e=new tn(this.#r,t,this.#l),this.#i.set(n,e)}return e}async#d(n,e){try{return await this.#e.call(n,e)}catch(t){let r=Le(t);throw r.code==="access_lost"?new $("refused"):r}}async create(n,e){let t=await this.#d("create_list",{name:n,is_restricted:e});return this.#n&&!this.#n.some(r=>r.id===t.id)&&(this.#n=[...this.#n,t],this.#k()),t.id}async rename(n,e){await this.#d("rename_list",{list_id:n,name:e})}async remove(n){await this.#d("delete_list",{list_id:n}),this.#i.get(n)?.stop(),this.#i.delete(n)}async users(n){let{users:e}=await this.#d("list_users",{list_id:n}),t=this.#n?.find(r=>r.id===n);return{users:e.map(r=>({id:r.id,name:r.name,canWrite:r.can_write})),editors:t?.editors??[],viewers:t?.viewers??[]}}async setAccess(n,e,t,r){await this.#d("set_list_access",{list_id:n,is_restricted:e,editors:t,viewers:r})}};function Ir(i){return new nn(i)}var rn=globalThis,sn=rn.ShadowRoot&&(rn.ShadyCSS===void 0||rn.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Dn=Symbol(),Hr=new WeakMap,At=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==Dn)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(sn&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Hr.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Hr.set(e,n))}return n}toString(){return this.cssText}},Dr=i=>new At(typeof i=="string"?i:i+"",void 0,Dn),x=(i,...n)=>{let e=i.length===1?i[0]:n.reduce((t,r,s)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+i[s+1],i[0]);return new At(e,i,Dn)},Fr=(i,n)=>{if(sn)i.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),r=rn.litNonce;r!==void 0&&t.setAttribute("nonce",r),t.textContent=e.cssText,i.appendChild(t)}},Fn=sn?i=>i:i=>i instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Dr(e)})(i):i;var{is:va,defineProperty:ya,getOwnPropertyDescriptor:ba,getOwnPropertyNames:ka,getOwnPropertySymbols:xa,getPrototypeOf:wa}=Object,an=globalThis,jr=an.trustedTypes,Ta=jr?jr.emptyScript:"",Pa=an.reactiveElementPolyfillSupport,zt=(i,n)=>i,Lt={toAttribute(i,n){switch(n){case Boolean:i=i?Ta:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,n){let e=i;switch(n){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},on=(i,n)=>!va(i,n),Ur={attribute:!0,type:String,converter:Lt,reflect:!1,useDefault:!1,hasChanged:on};Symbol.metadata??=Symbol("metadata"),an.litPropertyMetadata??=new WeakMap;var fe=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Ur){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),r=this.getPropertyDescriptor(n,t,e);r!==void 0&&ya(this.prototype,n,r)}}static getPropertyDescriptor(n,e,t){let{get:r,set:s}=ba(this.prototype,n)??{get(){return this[e]},set(a){this[e]=a}};return{get:r,set(a){let o=r?.call(this);s?.call(this,a),this.requestUpdate(n,o,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Ur}static _$Ei(){if(this.hasOwnProperty(zt("elementProperties")))return;let n=wa(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(zt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(zt("properties"))){let e=this.properties,t=[...ka(e),...xa(e)];for(let r of t)this.createProperty(r,e[r])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,r]of e)this.elementProperties.set(t,r)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let r=this._$Eu(e,t);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let r of t)e.unshift(Fn(r))}else n!==void 0&&e.push(Fn(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Fr(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),r=this.constructor._$Eu(n,t);if(r!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:Lt).toAttribute(e,t.type);this._$Em=n,s==null?this.removeAttribute(r):this.setAttribute(r,s),this._$Em=null}}_$AK(n,e){let t=this.constructor,r=t._$Eh.get(n);if(r!==void 0&&this._$Em!==r){let s=t.getPropertyOptions(r),a=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Lt;this._$Em=r;let o=a.fromAttribute(e,s.type);this[r]=o??this._$Ej?.get(r)??o,this._$Em=null}}requestUpdate(n,e,t,r=!1,s){if(n!==void 0){let a=this.constructor;if(r===!1&&(s=this[n]),t??=a.getPropertyOptions(n),!((t.hasChanged??on)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(n)&&!this.hasAttribute(a._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:r,wrapped:s},a){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,a??e??this[n]),s!==!0||a!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),r===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,s]of this._$Ep)this[r]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[r,s]of t){let{wrapped:a}=s,o=this[r];a!==!0||this._$AL.has(r)||o===void 0||this.C(r,void 0,s,o)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};fe.elementStyles=[],fe.shadowRootOptions={mode:"open"},fe[zt("elementProperties")]=new Map,fe[zt("finalized")]=new Map,Pa?.({ReactiveElement:fe}),(an.reactiveElementVersions??=[]).push("2.1.2");var Un=globalThis,_r=i=>i,ln=Un.trustedTypes,Br=ln?ln.createPolicy("lit-html",{createHTML:i=>i}):void 0,_n="$lit$",ge=`lit$${Math.random().toFixed(9).slice(2)}$`,Bn="?"+ge,Ea=`<${Bn}>`,Se=document,Rt=()=>Se.createComment(""),St=i=>i===null||typeof i!="object"&&typeof i!="function",Vn=Array.isArray,Qr=i=>Vn(i)||typeof i?.[Symbol.iterator]=="function",jn=`[ 	
\f\r]`,Nt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Vr=/-->/g,qr=/>/g,Ne=RegExp(`>|${jn}(?:([^\\s"'>=/]+)(${jn}*=${jn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Wr=/'/g,Kr=/"/g,Gr=/^(?:script|style|textarea|title)$/i,qn=i=>(n,...e)=>({_$litType$:i,strings:n,values:e}),d=qn(1),oe=qn(2),Yr=qn(3),j=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Zr=new WeakMap,Re=Se.createTreeWalker(Se,129);function Xr(i,n){if(!Vn(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Br!==void 0?Br.createHTML(n):n}var Jr=(i,n)=>{let e=i.length-1,t=[],r,s=n===2?"<svg>":n===3?"<math>":"",a=Nt;for(let o=0;o<e;o++){let l=i[o],c,p,h=-1,g=0;for(;g<l.length&&(a.lastIndex=g,p=a.exec(l),p!==null);)g=a.lastIndex,a===Nt?p[1]==="!--"?a=Vr:p[1]!==void 0?a=qr:p[2]!==void 0?(Gr.test(p[2])&&(r=RegExp("</"+p[2],"g")),a=Ne):p[3]!==void 0&&(a=Ne):a===Ne?p[0]===">"?(a=r??Nt,h=-1):p[1]===void 0?h=-2:(h=a.lastIndex-p[2].length,c=p[1],a=p[3]===void 0?Ne:p[3]==='"'?Kr:Wr):a===Kr||a===Wr?a=Ne:a===Vr||a===qr?a=Nt:(a=Ne,r=void 0);let b=a===Ne&&i[o+1].startsWith("/>")?" ":"";s+=a===Nt?l+Ea:h>=0?(t.push(c),l.slice(0,h)+_n+l.slice(h)+ge+b):l+ge+(h===-2?o:b)}return[Xr(i,s+(i[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},Ot=class i{constructor({strings:n,_$litType$:e},t){let r;this.parts=[];let s=0,a=0,o=n.length-1,l=this.parts,[c,p]=Jr(n,e);if(this.el=i.createElement(c,t),Re.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(r=Re.nextNode())!==null&&l.length<o;){if(r.nodeType===1){if(r.hasAttributes())for(let h of r.getAttributeNames())if(h.endsWith(_n)){let g=p[a++],b=r.getAttribute(h).split(ge),k=/([.?@])?(.*)/.exec(g);l.push({type:1,index:s,name:k[2],strings:b,ctor:k[1]==="."?cn:k[1]==="?"?un:k[1]==="@"?mn:Me}),r.removeAttribute(h)}else h.startsWith(ge)&&(l.push({type:6,index:s}),r.removeAttribute(h));if(Gr.test(r.tagName)){let h=r.textContent.split(ge),g=h.length-1;if(g>0){r.textContent=ln?ln.emptyScript:"";for(let b=0;b<g;b++)r.append(h[b],Rt()),Re.nextNode(),l.push({type:2,index:++s});r.append(h[g],Rt())}}}else if(r.nodeType===8)if(r.data===Bn)l.push({type:2,index:s});else{let h=-1;for(;(h=r.data.indexOf(ge,h+1))!==-1;)l.push({type:7,index:s}),h+=ge.length-1}s++}}static createElement(n,e){let t=Se.createElement("template");return t.innerHTML=n,t}};function Oe(i,n,e=i,t){if(n===j)return n;let r=t!==void 0?e._$Co?.[t]:e._$Cl,s=St(n)?void 0:n._$litDirective$;return r?.constructor!==s&&(r?._$AO?.(!1),s===void 0?r=void 0:(r=new s(i),r._$AT(i,e,t)),t!==void 0?(e._$Co??=[])[t]=r:e._$Cl=r),r!==void 0&&(n=Oe(i,r._$AS(i,n.values),r,t)),n}var dn=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,r=(n?.creationScope??Se).importNode(e,!0);Re.currentNode=r;let s=Re.nextNode(),a=0,o=0,l=t[0];for(;l!==void 0;){if(a===l.index){let c;l.type===2?c=new st(s,s.nextSibling,this,n):l.type===1?c=new l.ctor(s,l.name,l.strings,this,n):l.type===6&&(c=new pn(s,this,n)),this._$AV.push(c),l=t[++o]}a!==l?.index&&(s=Re.nextNode(),a++)}return Re.currentNode=Se,r}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},st=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=Oe(this,n,e),St(n)?n===u||n==null||n===""?(this._$AH!==u&&this._$AR(),this._$AH=u):n!==this._$AH&&n!==j&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):Qr(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==u&&St(this._$AH)?this._$AA.nextSibling.data=n:this.T(Se.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,r=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=Ot.createElement(Xr(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===r)this._$AH.p(e);else{let s=new dn(r,this),a=s.u(this.options);s.p(e),this.T(a),this._$AH=s}}_$AC(n){let e=Zr.get(n.strings);return e===void 0&&Zr.set(n.strings,e=new Ot(n)),e}k(n){Vn(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,r=0;for(let s of n)r===e.length?e.push(t=new i(this.O(Rt()),this.O(Rt()),this,this.options)):t=e[r],t._$AI(s),r++;r<e.length&&(this._$AR(t&&t._$AB.nextSibling,r),e.length=r)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=_r(n).nextSibling;_r(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},Me=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,r,s){this.type=1,this._$AH=u,this._$AN=void 0,this.element=n,this.name=e,this._$AM=r,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=u}_$AI(n,e=this,t,r){let s=this.strings,a=!1;if(s===void 0)n=Oe(this,n,e,0),a=!St(n)||n!==this._$AH&&n!==j,a&&(this._$AH=n);else{let o=n,l,c;for(n=s[0],l=0;l<s.length-1;l++)c=Oe(this,o[t+l],e,l),c===j&&(c=this._$AH[l]),a||=!St(c)||c!==this._$AH[l],c===u?n=u:n!==u&&(n+=(c??"")+s[l+1]),this._$AH[l]=c}a&&!r&&this.j(n)}j(n){n===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},cn=class extends Me{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===u?void 0:n}},un=class extends Me{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==u)}},mn=class extends Me{constructor(n,e,t,r,s){super(n,e,t,r,s),this.type=5}_$AI(n,e=this){if((n=Oe(this,n,e,0)??u)===j)return;let t=this._$AH,r=n===u&&t!==u||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,s=n!==u&&(t===u||r);r&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},pn=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){Oe(this,n)}},ei={M:_n,P:ge,A:Bn,C:1,L:Jr,R:dn,D:Qr,V:Oe,I:st,H:Me,N:un,U:mn,B:cn,F:pn},$a=Un.litHtmlPolyfillSupport;$a?.(Ot,st),(Un.litHtmlVersions??=[]).push("3.3.3");var ti=(i,n,e)=>{let t=e?.renderBefore??n,r=t._$litPart$;if(r===void 0){let s=e?.renderBefore??null;t._$litPart$=r=new st(n.insertBefore(Rt(),s),s,void 0,e??{})}return r._$AI(i),r};var Wn=globalThis,C=class extends fe{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=ti(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return j}};C._$litElement$=!0,C.finalized=!0,Wn.litElementHydrateSupport?.({LitElement:C});var Ca=Wn.litElementPolyfillSupport;Ca?.({LitElement:C});(Wn.litElementVersions??=[]).push("4.2.2");var w=i=>(n,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(i,n)}):customElements.define(i,n)};var Aa={attribute:!0,type:String,converter:Lt,reflect:!1,hasChanged:on},za=(i=Aa,n,e)=>{let{kind:t,metadata:r}=e,s=globalThis.litPropertyMetadata.get(r);if(s===void 0&&globalThis.litPropertyMetadata.set(r,s=new Map),t==="setter"&&((i=Object.create(i)).wrapped=!0),s.set(e.name,i),t==="accessor"){let{name:a}=e;return{set(o){let l=n.get.call(this);n.set.call(this,o),this.requestUpdate(a,l,i,!0,o)},init(o){return o!==void 0&&this.C(a,void 0,i,o),o}}}if(t==="setter"){let{name:a}=e;return function(o){let l=this[a];n.call(this,o),this.requestUpdate(a,l,i,!0,o)}}throw Error("Unsupported decorator location: "+t)};function f(i){return(n,e)=>typeof e=="object"?za(i,n,e):((t,r,s)=>{let a=r.hasOwnProperty(s);return r.constructor.createProperty(s,t),a?Object.getOwnPropertyDescriptor(r,s):void 0})(i,n,e)}function y(i){return f({...i,state:!0,attribute:!1})}var Ie=(i,n,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof n!="object"&&Object.defineProperty(i,n,e),e);function R(i,n){return(e,t,r)=>{let s=a=>a.renderRoot?.querySelector(i)??null;if(n){let{get:a,set:o}=typeof t=="object"?e:r??(()=>{let l=Symbol();return{get(){return this[l]},set(c){this[l]=c}}})();return Ie(e,t,{get(){let l=a.call(this);return l===void 0&&(l=s(this),(l!==null||this.hasUpdated)&&o.call(this,l)),l}})}return Ie(e,t,{get(){return s(this)}})}}var te={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},xe=i=>(...n)=>({_$litDirective$:i,values:n}),le=class{constructor(n){}get _$AU(){return this._$AM._$AU}_$AT(n,e,t){this._$Ct=n,this._$AM=e,this._$Ci=t}_$AS(n,e){return this.update(n,e)}update(n,e){return this.render(...e)}};var He=xe(class extends le{constructor(i){if(super(i),i.type!==te.ATTRIBUTE||i.name!=="class"||i.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(i){return" "+Object.keys(i).filter(n=>i[n]).join(" ")+" "}update(i,[n]){if(this.st===void 0){this.st=new Set,i.strings!==void 0&&(this.nt=new Set(i.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in n)n[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(n)}let e=i.element.classList;for(let t of this.st)t in n||(e.remove(t),this.st.delete(t));for(let t in n){let r=!!n[t];r===this.st.has(t)||this.nt?.has(t)||(r?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return j}});var{I:La}=ei,ni=i=>i;var ii=i=>i.strings===void 0,ri=()=>document.createComment(""),at=(i,n,e)=>{let t=i._$AA.parentNode,r=n===void 0?i._$AB:n._$AA;if(e===void 0){let s=t.insertBefore(ri(),r),a=t.insertBefore(ri(),r);e=new La(s,a,i,i.options)}else{let s=e._$AB.nextSibling,a=e._$AM,o=a!==i;if(o){let l;e._$AQ?.(i),e._$AM=i,e._$AP!==void 0&&(l=i._$AU)!==a._$AU&&e._$AP(l)}if(s!==r||o){let l=e._$AA;for(;l!==s;){let c=ni(l).nextSibling;ni(t).insertBefore(l,r),l=c}}}return e},we=(i,n,e=i)=>(i._$AI(n,e),i),Na={},ot=(i,n=Na)=>i._$AH=n,si=i=>i._$AH,hn=i=>{i._$AR(),i._$AA.remove()};var ai=xe(class extends le{constructor(){super(...arguments),this.key=u}render(i,n){return this.key=i,n}update(i,[n,e]){return n!==this.key&&(ot(i),this.key=n),e}});var oi={appTitle:"Koffer",navSuitcases:"Koffer",navItems:"Sachen",navPeople:"Personen",navTrunk:"Kofferraum",navReminders:"Erinnerungen",navMain:"Seiten der Liste",listMain:"Hauptliste",listChange:"Liste wechseln",listManage:"Listen verwalten",listMenu:"Listen und Optionen",listNone:"Du hast noch keine Liste.",listCreate:"Liste erstellen",readOnly:"Du kannst diese Liste ansehen, aber nicht \xE4ndern.",offline:"Home Assistant antwortet nicht. Deine \xC4nderungen werden sp\xE4ter gesendet.",pending:{one:"Eine \xC4nderung ist noch nicht gesendet.",other:"{count} \xC4nderungen sind noch nicht gesendet."},loading:"Wird geladen \u2026",loadFailed:"Die Daten konnten nicht gelesen werden.",noAccess:"Du hast keinen Zugriff auf diese Listen. Ein Administrator von Home Assistant kann ihn dir geben.",listLost:"Diese Liste wurde gel\xF6scht oder du hast keinen Zugriff mehr darauf.",listSee:"Meine Listen ansehen",notSaved:"Die \xC4nderung wurde abgelehnt oder konnte nicht gespeichert werden.",importText:"Eine Liste importieren",importTextHint:"Eine schon geschriebene Liste, eingef\xFCgt oder aus einer Datei.",importFile:"Exportierte Datei \xFCbernehmen",importFileHint:"Eine Datei aus \u201EAlle Daten exportieren\u201C, von hier oder aus einem anderen Home Assistant.",transfers:"Importieren und exportieren",cancel:"Abbrechen",close:"Schlie\xDFen",save:"Speichern",add:"Hinzuf\xFCgen",edit:"Bearbeiten",delete:"L\xF6schen",undo:"R\xFCckg\xE4ngig",retry:"Erneut versuchen",back:"Zur\xFCck",more:"Weitere Aktionen",moreOf:"Weitere Aktionen: {name}",less:"Eins weniger: {label}",moreOne:"Eins mehr: {label}",errorNameBlank:"Gib einen Namen ein.",notFound:"Das gibt es nicht mehr. Vielleicht wurde es gel\xF6scht.",discardTitle:"Ohne Speichern verlassen?",remainingOf:"Noch {remaining} von {planned} einzupacken",allDone:{one:"Alles eingepackt: {count} Teil",other:"Alles eingepackt: {count} Teile"},progress:"Fortschritt",seeRemaining:"Zeigen, was noch fehlt",toPack:"Noch einzupacken",remaining:"Noch {count} einzupacken",packedAll:"Alles eingepackt",excess:"{count} mehr als geplant",pieces:{one:"{count} Teil",other:"{count} Teile"},suitcaseFirst:"Ersten Koffer anlegen",suitcasesEmpty:"Behalte im Blick, was in welchem Koffer ist.",suitcaseAdd:"Koffer",suitcaseNew:"Neuer Koffer",suitcaseEdit:"Koffer bearbeiten",suitcaseName:"Name, zum Beispiel \u201EBlauer Koffer\u201C",suitcaseLocation:"Platz (optional)",suitcaseInRoofBox:"Dachbox",suitcaseInTrunk:"Kofferraum",suitcaseUnderSeat:"Unter dem R\xFCcksitz",suitcaseOnSeat:"Auf dem R\xFCcksitz",suitcaseDeleted:"\u201E{name}\u201C gel\xF6scht",suitcaseItems:{zero:"Leer",one:"{count} Gegenstand",other:"{count} Gegenst\xE4nde"},suitcaseExpected:{one:"{count} Teil hier einzupacken",other:"{count} Teile hier einzupacken"},suitcaseInside:"Drin",suitcaseToPack:"Hier einpacken",suitcaseEmpty:"Noch nichts in diesem Koffer",suitcaseEmptyHint:"W\xE4hle Sachen unter \u201EHier einpacken\u201C oder f\xFCge neue hinzu.",suitcaseNothingToPack:"Sonst ist nichts mehr einzupacken.",suitcasePlannedHere:"Hier geplant",suitcaseNotPlannedHere:"Nicht hier geplant",suitcaseInTheTrunk:"Im Kofferraum zeigen",numberTrunk:"Nr. {number} im Kofferraum",numberRoofBox:"Nr. {number} in der Dachbox",numberCar:"Nr. {number} im Auto",looseTitle:"Ohne Koffer",looseHint:"Kommt direkt ins Auto: Kinderwagen, Klappbett \u2026",looseLoaded:"Eingeladen",packIn:"\u201E{item}\u201C in \u201E{suitcase}\u201C einpacken",takeOut:"\u201E{item}\u201C aus \u201E{suitcase}\u201C nehmen",packed:"\u201E{item}\u201C: eingepackt",takenOut:"\u201E{item}\u201C: herausgenommen",quantityHere:"{count} von {planned} hier",itemsSearch:"Suchen",itemsNotFound:"Kein Gegenstand mit diesem Namen",itemsNoneHere:"Kein Gegenstand mit diesen Filtern",itemsEmpty:"Noch keine Sachen",itemsEmptyHint:"F\xFCge hinzu, was du mitnimmst.",itemsFilters:"Filter",itemTimes:"{name} \xD7 {count}",itemNew:"Neuer Gegenstand",itemEdit:"Gegenstand bearbeiten",itemName:"Name des Gegenstands",itemCategory:"Kategorie",itemOwner:"Wem geh\xF6rt das?",itemPlanned:"Geplante Menge",itemPlannedSuitcase:"Geplanter Koffer",itemPlannedHint:"Nur zur Orientierung: Der Gegenstand ist noch nicht eingepackt.",itemPlannedNone:"Keiner",itemPlannedFor:"Geplant f\xFCr \u201E{suitcase}\u201C",itemPlannedPacked:"Geplant: {planned} \xB7 eingepackt: {packed}",itemPackNow:"Schon in \u201E{suitcase}\u201C",itemWhere:"Wo ist es?",itemNowhere:"Noch in keinem Koffer.",itemNoSuitcase:"Lege zuerst einen Koffer an.",itemAddNext:"Weiteren hinzuf\xFCgen",itemAdded:"\u201E{name}\u201C: hinzugef\xFCgt",itemAlready:"Schon in der Liste: {owners}",itemDeleted:"\u201E{name}\u201C gel\xF6scht",itemLoose:"Kommt ohne Koffer mit",itemReminders:"Erinnerungen zu diesem Gegenstand",ownerShared:"Gemeinsam",personAdd:"Person",personNew:"Person hinzuf\xFCgen",personRename:"Person umbenennen",personName:"Vorname oder Spitzname",personFromHa:"Aus Home Assistant",personOther:"Andere Person (Vorname oder Spitzname)",peopleEmpty:"F\xFCge die Mitreisenden hinzu, um zu wissen, wem was geh\xF6rt. Das ist optional.",personNoItem:"Keine Sachen",personDelete:"\u201E{name}\u201C l\xF6schen?",personQuestion:{one:"Was passiert mit dem Gegenstand?",other:"Was passiert mit den {count} Gegenst\xE4nden?"},personShare:"Zu \u201EGemeinsam\u201C verschieben",personGive:"An {name} geben",personDeleteItems:"Auch l\xF6schen",personDeleted:"\u201E{name}\u201C gel\xF6scht",reminderAdd:"Erinnerung",reminderNone:"Noch keine Erinnerung. Zum Beispiel: vor der Abfahrt die K\xFChlbox f\xFCllen.",reminderNext:"N\xE4chste Erinnerung",reminderUpcoming:"Anstehend",reminderWaiting:"Warten auf ein Abfahrtsdatum",reminderMissed:"Verpasst oder noch nicht erledigt",reminderFinished:"Erledigt",reminderNotice:"Die Benachrichtigungen kommen auf den Handys an, die die App Home Assistant haben. Um auszuw\xE4hlen, auf welchen: \u201EEinstellungen\u201C, \u201EGer\xE4te & Dienste\u201C, \u201ESuitcase List\u201C, dann das Zahnrad.",reminderAtDeparture:"Zur Abfahrt",reminderMinutes:{one:"{count} Minute vor der Abfahrt",other:"{count} Minuten vor der Abfahrt"},reminderHours:{one:"{count} Stunde vor der Abfahrt",other:"{count} Stunden vor der Abfahrt"},reminderDays:{one:"{count} Tag vor der Abfahrt",other:"{count} Tage vor der Abfahrt"},reminderTake:"Mitnehmen: {items}",reminderMissingName:"Noch einzupacken",reminderUnnamed:"Erinnerung an einen gel\xF6schten Gegenstand",reminderIfMissing:"Wenn noch etwas einzupacken ist",reminderMarkDone:"Als erledigt markieren: {reminder}",reminderDone:"\u201E{reminder}\u201C: erledigt",reminderDeleted:"Erinnerung gel\xF6scht",reminderNew:"Neue Erinnerung",reminderEdit:"Erinnerung bearbeiten",reminderLabel:"Woran erinnern?",reminderLabelFromItems:"Ohne Text hei\xDFt die Erinnerung wie ihre Sachen.",reminderLabelMissing:"Gib einen Text ein oder w\xE4hle einen Gegenstand.",reminderCoolBox:"K\xFChlbox f\xFCllen",reminderMedicine:"Medikamente mitnehmen",reminderPhones:"Handys aufladen",reminderBins:"M\xFCll rausbringen",reminderItems:"Sachen zum Mitnehmen",reminderAddItem:"Gegenstand hinzuf\xFCgen",reminderRemoveItem:"{item} entfernen",reminderOnlyIfMissing:"Nur wenn noch etwas einzupacken ist",reminderOnlyIfMissingHint:"Zu diesem Zeitpunkt wird die ganze Liste gepr\xFCft. Ist alles eingepackt, klingelt die Erinnerung nicht.",reminderOnlyIfMissingItems:"Nur die gew\xE4hlten Gegenst\xE4nde werden gepr\xFCft. Sind sie eingepackt, klingelt die Erinnerung nicht.",reminderWho:"Wer wird benachrichtigt",reminderEverybody:"Alle",reminderWhoHint:"Auf ihren Handys. Hat niemand davon ein verbundenes Handy oder Zugriff auf die Liste, werden alle benachrichtigt.",reminderFor:"F\xFCr {names}",reminderWhen:"Wann",reminderFixed:"An einem Datum zu einer Uhrzeit",reminderRelative:"Vor der Abfahrt",reminderDateTime:"Datum und Uhrzeit",reminderDelay:"Vorlauf",reminderUnit:"Einheit",reminderUnitMinutes:"Minuten",reminderUnitHours:"Stunden",reminderUnitDays:"Tage",reminderDelayInvalid:"Gib eine Zahl ein: h\xF6chstens 30 Tage.",reminderDateMissing:"W\xE4hle ein Datum und eine Uhrzeit.",reminderPast:"Dieser Zeitpunkt ist schon vorbei: {moment}.",reminderWillRing:"Klingelt am: {moment}",reminderNeedsDeparture:"Gib das Abfahrtsdatum an, damit diese Erinnerung klingelt.",departure:"Abfahrt",departureNone:"Noch nicht angegeben",departureHint:"Optional. Erinnerungen \u201EVor der Abfahrt\u201C richten sich nach diesem Datum.",departureRemove:"Datum entfernen",departureRemoved:"Abfahrtsdatum entfernt",categoryClothing:"Kleidung",categoryShoes:"Schuhe",categoryAccessories:"Accessoires",categoryToiletries:"K\xF6rperpflege",categoryHealth:"Gesundheit",categoryBaby:"Baby",categoryKids:"Kinder",categoryElectronics:"Elektronik",categoryDocuments:"Dokumente und Geld",categoryBeach:"Strand und Baden",categoryWinter:"Schnee und K\xE4lte",categoryCamping:"Camping",categoryBedding:"Bettzeug und Schlafen",categoryGames:"Spielen und Lesen",categoryKitchen:"Essen und K\xFCche",categoryPets:"Haustiere",categorySports:"Sport",categoryOther:"Sonstiges"};var li={appTitle:"Suitcase List",navSuitcases:"Suitcases",navItems:"Items",navPeople:"People",navTrunk:"Trunk",navReminders:"Reminders",navMain:"Pages of the list",listMain:"Main list",listChange:"Change list",listManage:"Manage the lists",listMenu:"Lists and options",listNone:"You do not have a list yet.",listCreate:"Create a list",readOnly:"You can view this list, but not change it.",offline:"Home Assistant is not responding. Your changes will be sent later.",pending:{one:"One change not sent yet.",other:"{count} changes not sent yet."},loading:"Loading\u2026",loadFailed:"The data could not be read.",noAccess:"You do not have access to these lists. An administrator of Home Assistant can give it to you.",listLost:"This list was deleted, or you no longer have access to it.",listSee:"See my lists",notSaved:"The change was refused, or could not be saved.",importText:"Import a list",importTextHint:"A list that is already written, pasted or in a file.",importFile:"Bring in an exported file",importFileHint:"A file made with \u201CExport all data\u201D, here or in another Home Assistant.",transfers:"Import and export",cancel:"Cancel",close:"Close",save:"Save",add:"Add",edit:"Edit",delete:"Delete",undo:"Undo",retry:"Try again",back:"Back",more:"More actions",moreOf:"More actions: {name}",less:"One less: {label}",moreOne:"One more: {label}",errorNameBlank:"Type a name.",notFound:"This no longer exists. It may have been deleted.",discardTitle:"Leave without saving?",remainingOf:"{remaining} of {planned} still to pack",allDone:{one:"All packed: {count} piece",other:"All packed: {count} pieces"},progress:"Progress",seeRemaining:"See what remains",toPack:"Still to pack",remaining:"{count} to pack",packedAll:"All packed",excess:"{count} more than planned",pieces:{one:"{count} piece",other:"{count} pieces"},suitcaseFirst:"Create my first suitcase",suitcasesEmpty:"Know what is in each suitcase.",suitcaseAdd:"Suitcase",suitcaseNew:"New suitcase",suitcaseEdit:"Edit the suitcase",suitcaseName:"Name, for example \u201CBlue suitcase\u201D",suitcaseLocation:"Location (optional)",suitcaseInRoofBox:"Roof box",suitcaseInTrunk:"Car trunk",suitcaseUnderSeat:"Under the back seat",suitcaseOnSeat:"On the back seat",suitcaseDeleted:"\u201C{name}\u201D deleted",suitcaseItems:{zero:"Empty",one:"{count} item",other:"{count} items"},suitcaseExpected:{one:"{count} piece to pack here",other:"{count} pieces to pack here"},suitcaseInside:"Inside",suitcaseToPack:"To pack here",suitcaseEmpty:"Nothing in this suitcase yet",suitcaseEmptyHint:"Choose items in \u201CTo pack here\u201D, or add new ones.",suitcaseNothingToPack:"Nothing else to pack.",suitcasePlannedHere:"Planned here",suitcaseNotPlannedHere:"Not planned here",suitcaseInTheTrunk:"See in the trunk",numberTrunk:"No. {number} in the trunk",numberRoofBox:"No. {number} in the roof box",numberCar:"No. {number} in the car",looseTitle:"Without a suitcase",looseHint:"Goes straight into the car: stroller, folding bed\u2026",looseLoaded:"Loaded",packIn:"Pack \u201C{item}\u201D in \u201C{suitcase}\u201D",takeOut:"Take \u201C{item}\u201D out of \u201C{suitcase}\u201D",packed:"\u201C{item}\u201D: packed",takenOut:"\u201C{item}\u201D: taken out",quantityHere:"{count} here out of {planned}",itemsSearch:"Search",itemsNotFound:"No item with this name",itemsNoneHere:"No item with these filters",itemsEmpty:"No items yet",itemsEmptyHint:"Add what you are taking.",itemsFilters:"Filters",itemTimes:"{name} \xD7 {count}",itemNew:"New item",itemEdit:"Edit the item",itemName:"Name of the item",itemCategory:"Category",itemOwner:"Whose is it?",itemPlanned:"Planned quantity",itemPlannedSuitcase:"Planned suitcase",itemPlannedHint:"A guide only: the item is not packed yet.",itemPlannedNone:"None",itemPlannedFor:"Planned for \u201C{suitcase}\u201D",itemPlannedPacked:"Planned: {planned} \xB7 packed: {packed}",itemPackNow:"Already in \u201C{suitcase}\u201D",itemWhere:"Where is it?",itemNowhere:"Not in a suitcase yet.",itemNoSuitcase:"Create a suitcase first.",itemAddNext:"Add another",itemAdded:"\u201C{name}\u201D: added",itemAlready:"Already in the list: {owners}",itemDeleted:"\u201C{name}\u201D deleted",itemLoose:"Goes without a suitcase",itemReminders:"Reminders of this item",ownerShared:"Shared",personAdd:"Person",personNew:"Add a person",personRename:"Rename the person",personName:"First name or nickname",personFromHa:"From Home Assistant",personOther:"Someone else (first name or nickname)",peopleEmpty:"Add the travelers to know whose each item is. It is optional.",personNoItem:"No items",personDelete:"Delete \u201C{name}\u201D?",personQuestion:{one:"What about the item?",other:"What about the {count} items?"},personShare:"Move them to \u201CShared\u201D",personGive:"Give them to {name}",personDeleteItems:"Delete them too",personDeleted:"\u201C{name}\u201D deleted",reminderAdd:"Reminder",reminderNone:"No reminder yet. For example: fill the cool box before leaving.",reminderNext:"Next reminder",reminderUpcoming:"Upcoming",reminderWaiting:"Waiting for a departure date",reminderMissed:"Missed or not done yet",reminderFinished:"Done",reminderNotice:"Notifications arrive on the phones that have the Home Assistant app. To choose which ones: \u201CSettings\u201D, \u201CDevices & services\u201D, \u201CSuitcase List\u201D, then the gear.",reminderAtDeparture:"At the time of departure",reminderMinutes:{one:"{count} minute before departure",other:"{count} minutes before departure"},reminderHours:{one:"{count} hour before departure",other:"{count} hours before departure"},reminderDays:{one:"{count} day before departure",other:"{count} days before departure"},reminderTake:"Take: {items}",reminderMissingName:"Things to pack",reminderUnnamed:"Reminder about a deleted item",reminderIfMissing:"If something is still to pack",reminderMarkDone:"Mark as done: {reminder}",reminderDone:"\u201C{reminder}\u201D: done",reminderDeleted:"Reminder deleted",reminderNew:"New reminder",reminderEdit:"Edit reminder",reminderLabel:"What to remember",reminderLabelFromItems:"Without a text, the reminder is named after its items.",reminderLabelMissing:"Type a text or choose an item.",reminderCoolBox:"Fill the cool box",reminderMedicine:"Take the medicines",reminderPhones:"Charge the phones",reminderBins:"Take out the bins",reminderItems:"Items to take",reminderAddItem:"Add an item",reminderRemoveItem:"Remove {item}",reminderOnlyIfMissing:"Only if something is still to pack",reminderOnlyIfMissingHint:"The whole list is checked at that time. If everything is packed, the reminder does not ring.",reminderOnlyIfMissingItems:"Only the chosen items are checked. If they are packed, the reminder does not ring.",reminderWho:"Who to notify",reminderEverybody:"Everyone",reminderWhoHint:"On their phones. If none of them has a linked phone or access to the list, everyone is notified.",reminderFor:"For {names}",reminderWhen:"When",reminderFixed:"On a date and at a time",reminderRelative:"Before departure",reminderDateTime:"Date and time",reminderDelay:"Delay",reminderUnit:"Unit",reminderUnitMinutes:"minutes",reminderUnitHours:"hours",reminderUnitDays:"days",reminderDelayInvalid:"Type a number: 30 days at most.",reminderDateMissing:"Choose a date and a time.",reminderPast:"This time has already passed: {moment}.",reminderWillRing:"Will ring: {moment}",reminderNeedsDeparture:"Set the departure date so that this reminder can ring.",departure:"Departure",departureNone:"Not set",departureHint:"Optional. Reminders set before departure follow this date.",departureRemove:"Remove the date",departureRemoved:"Departure date removed",categoryClothing:"Clothing",categoryShoes:"Shoes",categoryAccessories:"Accessories",categoryToiletries:"Toiletries",categoryHealth:"Health",categoryBaby:"Baby",categoryKids:"Kids",categoryElectronics:"Electronics",categoryDocuments:"Documents and money",categoryBeach:"Beach and swimming",categoryWinter:"Snow and cold",categoryCamping:"Camping",categoryBedding:"Bedding and sleep",categoryGames:"Games and reading",categoryKitchen:"Meals and kitchen",categoryPets:"Pets",categorySports:"Sports",categoryOther:"Other"};var di={appTitle:"Maletas",navSuitcases:"Maletas",navItems:"Objetos",navPeople:"Personas",navTrunk:"Maletero",navReminders:"Recordatorios",navMain:"P\xE1ginas de la lista",listMain:"Lista principal",listChange:"Cambiar de lista",listManage:"Gestionar las listas",listMenu:"Listas y opciones",listNone:"Todav\xEDa no tienes ninguna lista.",listCreate:"Crear una lista",readOnly:"Puedes ver esta lista, pero no modificarla.",offline:"Home Assistant no responde. Tus cambios se enviar\xE1n m\xE1s tarde.",pending:{one:"Un cambio a\xFAn no se ha enviado.",other:"{count} cambios a\xFAn no se han enviado."},loading:"Cargando\u2026",loadFailed:"No se han podido leer los datos.",noAccess:"No tienes acceso a estas listas. Un administrador de Home Assistant puede d\xE1rtelo.",listLost:"Esta lista se ha eliminado o ya no tienes acceso a ella.",listSee:"Ver mis listas",notSaved:"El cambio se ha rechazado o no se ha podido guardar.",importText:"Importar una lista",importTextHint:"Una lista ya escrita, pegada o en un archivo.",importFile:"Importar un archivo exportado",importFileHint:"Un archivo creado con \xABExportar todos los datos\xBB, aqu\xED o en otro Home Assistant.",transfers:"Importar y exportar",cancel:"Cancelar",close:"Cerrar",save:"Guardar",add:"A\xF1adir",edit:"Editar",delete:"Eliminar",undo:"Deshacer",retry:"Reintentar",back:"Volver",more:"M\xE1s acciones",moreOf:"M\xE1s acciones: {name}",less:"Uno menos: {label}",moreOne:"Uno m\xE1s: {label}",errorNameBlank:"Escribe un nombre.",notFound:"Este elemento ya no existe. Puede que se haya eliminado.",discardTitle:"\xBFSalir sin guardar?",remainingOf:"Por meter: {remaining} de {planned}",allDone:{one:"Todo est\xE1 metido: {count} unidad",other:"Todo est\xE1 metido: {count} unidades"},progress:"Progreso",seeRemaining:"Ver lo que falta",toPack:"Falta por meter",remaining:"Por meter: {count}",packedAll:"Todo est\xE1 metido",excess:"{count} m\xE1s de lo previsto",pieces:{one:"{count} unidad",other:"{count} unidades"},suitcaseFirst:"Crear mi primera maleta",suitcasesEmpty:"Ten claro qu\xE9 hay en cada maleta.",suitcaseAdd:"Maleta",suitcaseNew:"Nueva maleta",suitcaseEdit:"Editar la maleta",suitcaseName:"Nombre, por ejemplo \xABMaleta azul\xBB",suitcaseLocation:"Ubicaci\xF3n (opcional)",suitcaseInRoofBox:"Cofre de techo",suitcaseInTrunk:"Maletero del coche",suitcaseUnderSeat:"Debajo del asiento trasero",suitcaseOnSeat:"En el asiento trasero",suitcaseDeleted:"\xAB{name}\xBB: eliminada",suitcaseItems:{zero:"Vac\xEDa",one:"{count} objeto",other:"{count} objetos"},suitcaseExpected:{one:"{count} unidad por meter aqu\xED",other:"{count} unidades por meter aqu\xED"},suitcaseInside:"Dentro",suitcaseToPack:"Por meter aqu\xED",suitcaseEmpty:"Todav\xEDa no hay nada en esta maleta",suitcaseEmptyHint:"Elige objetos en \xABPor meter aqu\xED\xBB o a\xF1ade otros.",suitcaseNothingToPack:"No queda nada m\xE1s por meter.",suitcasePlannedHere:"Previsto aqu\xED",suitcaseNotPlannedHere:"No previsto aqu\xED",suitcaseInTheTrunk:"Ver en el maletero",numberTrunk:"N.\xBA {number} en el maletero",numberRoofBox:"N.\xBA {number} en el cofre de techo",numberCar:"N.\xBA {number} en el coche",looseTitle:"Sin maleta",looseHint:"Va directamente en el coche: carrito de beb\xE9, cama plegable\u2026",looseLoaded:"Cargado",packIn:"Meter \xAB{item}\xBB en \xAB{suitcase}\xBB",takeOut:"Sacar \xAB{item}\xBB de \xAB{suitcase}\xBB",packed:"\xAB{item}\xBB: metido",takenOut:"\xAB{item}\xBB: sacado",quantityHere:"{count} aqu\xED de {planned}",itemsSearch:"Buscar",itemsNotFound:"Ning\xFAn objeto con este nombre",itemsNoneHere:"Ning\xFAn objeto con estos filtros",itemsEmpty:"Todav\xEDa no hay objetos",itemsEmptyHint:"A\xF1ade lo que te llevas.",itemsFilters:"Filtros",itemTimes:"{name} \xD7 {count}",itemNew:"Nuevo objeto",itemEdit:"Editar el objeto",itemName:"Nombre del objeto",itemCategory:"Categor\xEDa",itemOwner:"\xBFDe qui\xE9n es?",itemPlanned:"Cantidad prevista",itemPlannedSuitcase:"Maleta prevista",itemPlannedHint:"Solo es una gu\xEDa: el objeto a\xFAn no est\xE1 metido.",itemPlannedNone:"Ninguna",itemPlannedFor:"Previsto en \xAB{suitcase}\xBB",itemPlannedPacked:"Previsto: {planned} \xB7 metido: {packed}",itemPackNow:"Ya en \xAB{suitcase}\xBB",itemWhere:"\xBFD\xF3nde est\xE1?",itemNowhere:"Todav\xEDa en ninguna maleta.",itemNoSuitcase:"Crea primero una maleta.",itemAddNext:"A\xF1adir otro",itemAdded:"\xAB{name}\xBB: a\xF1adido",itemAlready:"Ya en la lista: {owners}",itemDeleted:"\xAB{name}\xBB: eliminado",itemLoose:"Va sin maleta",itemReminders:"Recordatorios de este objeto",ownerShared:"Com\xFAn",personAdd:"Persona",personNew:"A\xF1adir una persona",personRename:"Cambiar el nombre de la persona",personName:"Nombre o apodo",personFromHa:"Desde Home Assistant",personOther:"Otra persona (nombre o apodo)",peopleEmpty:"A\xF1ade a los viajeros para saber de qui\xE9n es cada objeto. Es opcional.",personNoItem:"Ning\xFAn objeto",personDelete:"\xBFEliminar \xAB{name}\xBB?",personQuestion:{one:"\xBFQu\xE9 pasa con su objeto?",other:"\xBFQu\xE9 pasa con sus {count} objetos?"},personShare:"Pasarlos a \xABCom\xFAn\xBB",personGive:"D\xE1rselos a {name}",personDeleteItems:"Eliminarlos tambi\xE9n",personDeleted:"\xAB{name}\xBB: eliminado",reminderAdd:"Recordatorio",reminderNone:"Todav\xEDa no hay recordatorios. Por ejemplo: llenar la nevera port\xE1til antes de salir.",reminderNext:"Pr\xF3ximo recordatorio",reminderUpcoming:"Pr\xF3ximos",reminderWaiting:"A la espera de una fecha de salida",reminderMissed:"Perdidos o a\xFAn sin hacer",reminderFinished:"Hechos",reminderNotice:"Las notificaciones llegan a los tel\xE9fonos que tienen la aplicaci\xF3n Home Assistant. Para elegir cu\xE1les: \xABAjustes\xBB, \xABDispositivos y servicios\xBB, \xABSuitcase List\xBB y la rueda dentada.",reminderAtDeparture:"A la hora de salir",reminderMinutes:{one:"{count} minuto antes de salir",other:"{count} minutos antes de salir"},reminderHours:{one:"{count} hora antes de salir",other:"{count} horas antes de salir"},reminderDays:{one:"{count} d\xEDa antes de salir",other:"{count} d\xEDas antes de salir"},reminderTake:"Llevar: {items}",reminderMissingName:"Cosas por guardar",reminderUnnamed:"Recordatorio de un objeto eliminado",reminderIfMissing:"Si queda algo por guardar",reminderMarkDone:"Marcar como hecho: {reminder}",reminderDone:"\xAB{reminder}\xBB: hecho",reminderDeleted:"Recordatorio eliminado",reminderNew:"Nuevo recordatorio",reminderEdit:"Editar el recordatorio",reminderLabel:"Qu\xE9 hay que hacer",reminderLabelFromItems:"Sin texto, el recordatorio lleva el nombre de sus objetos.",reminderLabelMissing:"Escribe un texto o elige un objeto.",reminderCoolBox:"Llenar la nevera port\xE1til",reminderMedicine:"Llevar los medicamentos",reminderPhones:"Cargar los tel\xE9fonos",reminderBins:"Sacar la basura",reminderItems:"Objetos que llevar",reminderAddItem:"A\xF1adir un objeto",reminderRemoveItem:"Quitar {item}",reminderOnlyIfMissing:"Solo si queda algo por guardar",reminderOnlyIfMissingHint:"En ese momento se comprueba toda la lista. Si todo est\xE1 guardado, el recordatorio no suena.",reminderOnlyIfMissingItems:"Solo se comprueban los objetos elegidos. Si est\xE1n guardados, el recordatorio no suena.",reminderWho:"A qui\xE9n avisar",reminderEverybody:"Todos",reminderWhoHint:"En sus tel\xE9fonos. Si ninguna de estas personas tiene un tel\xE9fono vinculado o acceso a la lista, se avisa a todos.",reminderFor:"Para {names}",reminderWhen:"Cu\xE1ndo",reminderFixed:"En una fecha y a una hora",reminderRelative:"Antes de salir",reminderDateTime:"Fecha y hora",reminderDelay:"Antelaci\xF3n",reminderUnit:"Unidad",reminderUnitMinutes:"minutos",reminderUnitHours:"horas",reminderUnitDays:"d\xEDas",reminderDelayInvalid:"Escribe un n\xFAmero: 30 d\xEDas como m\xE1ximo.",reminderDateMissing:"Elige una fecha y una hora.",reminderPast:"Este momento ya ha pasado: {moment}.",reminderWillRing:"Sonar\xE1: {moment}",reminderNeedsDeparture:"Indica la fecha de salida para que suene este recordatorio.",departure:"Salida",departureNone:"Sin indicar",departureHint:"Opcional. Los recordatorios \xABAntes de salir\xBB siguen esta fecha.",departureRemove:"Quitar la fecha",departureRemoved:"Fecha de salida quitada",categoryClothing:"Ropa",categoryShoes:"Calzado",categoryAccessories:"Complementos",categoryToiletries:"Aseo",categoryHealth:"Salud",categoryBaby:"Beb\xE9",categoryKids:"Ni\xF1os",categoryElectronics:"Electr\xF3nica",categoryDocuments:"Documentos y dinero",categoryBeach:"Playa y ba\xF1o",categoryWinter:"Nieve y fr\xEDo",categoryCamping:"Camping",categoryBedding:"Ropa de cama y descanso",categoryGames:"Juegos y lectura",categoryKitchen:"Comida y cocina",categoryPets:"Mascotas",categorySports:"Deporte",categoryOther:"Otros"};var ci={appTitle:"Valises",navSuitcases:"Valises",navItems:"Affaires",navPeople:"Personnes",navTrunk:"Coffre",navReminders:"Rappels",navMain:"Pages de la liste",listMain:"Liste principale",listChange:"Changer de liste",listManage:"G\xE9rer les listes",listMenu:"Listes et options",listNone:"Vous n'avez pas encore de liste.",listCreate:"Cr\xE9er une liste",readOnly:"Vous pouvez consulter cette liste, pas la modifier.",offline:"Home Assistant ne r\xE9pond pas. Vos changements partiront plus tard.",pending:{one:"Un changement pas encore envoy\xE9.",other:"{count} changements pas encore envoy\xE9s."},loading:"Chargement\u2026",loadFailed:"Les donn\xE9es n'ont pas pu \xEAtre lues.",noAccess:"Vous n'avez pas acc\xE8s \xE0 ces listes. Un administrateur de Home Assistant peut vous le donner.",listLost:"Cette liste a \xE9t\xE9 supprim\xE9e, ou vous n'y avez plus acc\xE8s.",listSee:"Voir mes listes",notSaved:"La modification a \xE9t\xE9 refus\xE9e, ou n'a pas pu \xEAtre enregistr\xE9e.",importText:"Importer une liste",importTextHint:"Une liste d\xE9j\xE0 \xE9crite, \xE0 coller ou dans un fichier.",importFile:"Importer un fichier export\xE9",importFileHint:"Un fichier cr\xE9\xE9 avec \xAB\xA0Exporter toutes les donn\xE9es\xA0\xBB, ici ou dans un autre Home Assistant.",transfers:"Importer et exporter",cancel:"Annuler",close:"Fermer",save:"Enregistrer",add:"Ajouter",edit:"Modifier",delete:"Supprimer",undo:"Annuler",retry:"R\xE9essayer",back:"Retour",more:"Plus d'actions",moreOf:"Plus d'actions\xA0: {name}",less:"Un de moins\xA0: {label}",moreOne:"Un de plus\xA0: {label}",errorNameBlank:"Saisissez un nom.",notFound:"Cet \xE9l\xE9ment n'existe plus. Il a peut-\xEAtre \xE9t\xE9 supprim\xE9.",discardTitle:"Quitter sans enregistrer\xA0?",remainingOf:"Reste {remaining} \xE0 ranger sur {planned}",allDone:{one:"Tout est rang\xE9\xA0: {count} pi\xE8ce",other:"Tout est rang\xE9\xA0: {count} pi\xE8ces"},progress:"Avancement",seeRemaining:"Voir ce qui reste",toPack:"Reste \xE0 ranger",remaining:"Reste {count} \xE0 ranger",packedAll:"Tout est rang\xE9",excess:"{count} de plus que pr\xE9vu",pieces:{one:"{count} pi\xE8ce",other:"{count} pi\xE8ces"},suitcaseFirst:"Cr\xE9er ma premi\xE8re valise",suitcasesEmpty:"Sachez ce que contient chaque valise.",suitcaseAdd:"Valise",suitcaseNew:"Nouvelle valise",suitcaseEdit:"Modifier la valise",suitcaseName:"Nom, par exemple \xAB\xA0Valise bleue\xA0\xBB",suitcaseLocation:"Emplacement (facultatif)",suitcaseInRoofBox:"Coffre de toit",suitcaseInTrunk:"Coffre de la voiture",suitcaseUnderSeat:"Sous le si\xE8ge arri\xE8re",suitcaseOnSeat:"Banquette arri\xE8re",suitcaseDeleted:"\xAB\xA0{name}\xA0\xBB supprim\xE9e",suitcaseItems:{zero:"Vide",one:"{count} objet",other:"{count} objets"},suitcaseExpected:{one:"{count} pi\xE8ce \xE0 ranger ici",other:"{count} pi\xE8ces \xE0 ranger ici"},suitcaseInside:"Dedans",suitcaseToPack:"\xC0 ranger ici",suitcaseEmpty:"Rien dans cette valise pour l'instant",suitcaseEmptyHint:"Choisissez des affaires dans \xAB\xA0\xC0 ranger ici\xA0\xBB, ou ajoutez-en.",suitcaseNothingToPack:"Rien d'autre \xE0 ranger.",suitcasePlannedHere:"Pr\xE9vu ici",suitcaseNotPlannedHere:"Pas pr\xE9vu ici",suitcaseInTheTrunk:"Voir dans le coffre",numberTrunk:"N\xB0 {number} dans le coffre",numberRoofBox:"N\xB0 {number} dans le coffre de toit",numberCar:"N\xB0 {number} dans la voiture",looseTitle:"Sans valise",looseHint:"Se charge directement dans la voiture\xA0: poussette, lit pliant\u2026",looseLoaded:"Charg\xE9",packIn:"Ranger \xAB\xA0{item}\xA0\xBB dans \xAB\xA0{suitcase}\xA0\xBB",takeOut:"Retirer \xAB\xA0{item}\xA0\xBB de \xAB\xA0{suitcase}\xA0\xBB",packed:"\xAB\xA0{item}\xA0\xBB\xA0: rang\xE9",takenOut:"\xAB\xA0{item}\xA0\xBB\xA0: retir\xE9",quantityHere:"{count} ici sur {planned}",itemsSearch:"Rechercher",itemsNotFound:"Aucun objet de ce nom",itemsNoneHere:"Aucun objet avec ces filtres",itemsEmpty:"Aucune affaire pour l'instant",itemsEmptyHint:"Ajoutez ce que vous emportez.",itemsFilters:"Filtres",itemTimes:"{name} \xD7 {count}",itemNew:"Nouvel objet",itemEdit:"Modifier l'objet",itemName:"Nom de l'objet",itemCategory:"Cat\xE9gorie",itemOwner:"\xC0 qui est-ce\xA0?",itemPlanned:"Quantit\xE9 pr\xE9vue",itemPlannedSuitcase:"Valise pr\xE9vue",itemPlannedHint:"Un rep\xE8re\xA0: l'objet n'est pas encore rang\xE9.",itemPlannedNone:"Aucune",itemPlannedFor:"Pr\xE9vu dans \xAB\xA0{suitcase}\xA0\xBB",itemPlannedPacked:"Pr\xE9vu\xA0: {planned} \xB7 rang\xE9\xA0: {packed}",itemPackNow:"D\xE9j\xE0 dans \xAB\xA0{suitcase}\xA0\xBB",itemWhere:"O\xF9 est-ce\xA0?",itemNowhere:"Dans aucune valise pour l'instant.",itemNoSuitcase:"Cr\xE9ez d'abord une valise.",itemAddNext:"Ajouter un autre",itemAdded:"\xAB\xA0{name}\xA0\xBB\xA0: ajout\xE9",itemAlready:"D\xE9j\xE0 dans la liste\xA0: {owners}",itemDeleted:"\xAB\xA0{name}\xA0\xBB\xA0: supprim\xE9",itemLoose:"Se charge sans valise",itemReminders:"Rappels de cet objet",ownerShared:"Commun",personAdd:"Personne",personNew:"Ajouter une personne",personRename:"Renommer la personne",personName:"Pr\xE9nom ou surnom",personFromHa:"Depuis Home Assistant",personOther:"Autre personne (pr\xE9nom ou surnom)",peopleEmpty:"Ajoutez les voyageurs pour savoir \xE0 qui est chaque objet. C'est facultatif.",personNoItem:"Aucun objet",personDelete:"Supprimer \xAB\xA0{name}\xA0\xBB\xA0?",personQuestion:{one:"Que devient son objet\xA0?",other:"Que deviennent ses {count} objets\xA0?"},personShare:"Les mettre en commun",personGive:"Les donner \xE0 {name}",personDeleteItems:"Les supprimer aussi",personDeleted:"\xAB\xA0{name}\xA0\xBB\xA0: supprim\xE9",reminderAdd:"Rappel",reminderNone:"Aucun rappel pour le moment. Par exemple\xA0: remplir la glaci\xE8re avant le d\xE9part.",reminderNext:"Prochain rappel",reminderUpcoming:"\xC0 venir",reminderWaiting:"En attente d'une date de d\xE9part",reminderMissed:"Manqu\xE9s ou pas encore faits",reminderFinished:"Faits",reminderNotice:"Les notifications arrivent sur les t\xE9l\xE9phones qui ont l'application Home Assistant. Pour choisir lesquels\xA0: \xAB\xA0Param\xE8tres\xA0\xBB, \xAB\xA0Appareils et services\xA0\xBB, \xAB\xA0Suitcase List\xA0\xBB, puis la roue dent\xE9e.",reminderAtDeparture:"Au moment du d\xE9part",reminderMinutes:{one:"{count} minute avant le d\xE9part",other:"{count} minutes avant le d\xE9part"},reminderHours:{one:"{count} heure avant le d\xE9part",other:"{count} heures avant le d\xE9part"},reminderDays:{one:"{count} jour avant le d\xE9part",other:"{count} jours avant le d\xE9part"},reminderTake:"Prendre\xA0: {items}",reminderMissingName:"Affaires \xE0 ranger",reminderUnnamed:"Rappel d'un objet supprim\xE9",reminderIfMissing:"S'il reste des affaires \xE0 ranger",reminderMarkDone:"Marquer comme fait\xA0: {reminder}",reminderDone:"\xAB\xA0{reminder}\xA0\xBB\xA0: fait",reminderDeleted:"Rappel supprim\xE9",reminderNew:"Nouveau rappel",reminderEdit:"Modifier le rappel",reminderLabel:"Ce qu'il faut faire",reminderLabelFromItems:"Sans texte, le rappel porte le nom de ses objets.",reminderLabelMissing:"\xC9crivez un texte ou choisissez un objet.",reminderCoolBox:"Remplir la glaci\xE8re",reminderMedicine:"Prendre les m\xE9dicaments",reminderPhones:"Recharger les t\xE9l\xE9phones",reminderBins:"Sortir les poubelles",reminderItems:"Objets \xE0 prendre",reminderAddItem:"Ajouter un objet",reminderRemoveItem:"Retirer {item}",reminderOnlyIfMissing:"Seulement s'il reste des affaires \xE0 ranger",reminderOnlyIfMissingHint:"Toute la liste est v\xE9rifi\xE9e \xE0 ce moment-l\xE0. Si tout est rang\xE9, le rappel ne sonne pas.",reminderOnlyIfMissingItems:"Seuls les objets choisis sont v\xE9rifi\xE9s. S'ils sont rang\xE9s, le rappel ne sonne pas.",reminderWho:"Qui pr\xE9venir",reminderEverybody:"Tout le monde",reminderWhoHint:"Sur leurs t\xE9l\xE9phones. Si aucune de ces personnes n'a de t\xE9l\xE9phone reli\xE9 ou acc\xE8s \xE0 la liste, tout le monde est pr\xE9venu.",reminderFor:"Pour {names}",reminderWhen:"Quand",reminderFixed:"\xC0 une date et une heure",reminderRelative:"Avant le d\xE9part",reminderDateTime:"Date et heure",reminderDelay:"D\xE9lai",reminderUnit:"Unit\xE9",reminderUnitMinutes:"minutes",reminderUnitHours:"heures",reminderUnitDays:"jours",reminderDelayInvalid:"Saisissez un nombre\xA0: 30 jours au plus.",reminderDateMissing:"Choisissez une date et une heure.",reminderPast:"Ce moment est d\xE9j\xE0 pass\xE9\xA0: {moment}.",reminderWillRing:"Sonnera\xA0: {moment}",reminderNeedsDeparture:"Indiquez la date de d\xE9part pour que ce rappel sonne.",departure:"D\xE9part",departureNone:"Pas encore indiqu\xE9",departureHint:"Facultatif. Les rappels \xAB\xA0avant le d\xE9part\xA0\xBB suivent cette date.",departureRemove:"Retirer la date",departureRemoved:"Date de d\xE9part retir\xE9e",categoryClothing:"V\xEAtements",categoryShoes:"Chaussures",categoryAccessories:"Accessoires",categoryToiletries:"Toilette",categoryHealth:"Sant\xE9",categoryBaby:"B\xE9b\xE9",categoryKids:"Enfants",categoryElectronics:"\xC9lectronique",categoryDocuments:"Documents et argent",categoryBeach:"Plage et baignade",categoryWinter:"Neige et froid",categoryCamping:"Camping",categoryBedding:"Couchage",categoryGames:"Jeux et lecture",categoryKitchen:"Repas et cuisine",categoryPets:"Animaux",categorySports:"Sport",categoryOther:"Divers"};var ui={appTitle:"Valigie",navSuitcases:"Valigie",navItems:"Oggetti",navPeople:"Persone",navTrunk:"Bagagliaio",navReminders:"Promemoria",navMain:"Pagine della lista",listMain:"Lista principale",listChange:"Cambia lista",listManage:"Gestisci le liste",listMenu:"Liste e opzioni",listNone:"Non hai ancora una lista.",listCreate:"Crea una lista",readOnly:"Puoi consultare questa lista, ma non modificarla.",offline:"Home Assistant non risponde. Le modifiche verranno inviate pi\xF9 tardi.",pending:{one:"Una modifica non \xE8 ancora stata inviata.",other:"{count} modifiche non sono ancora state inviate."},loading:"Caricamento\u2026",loadFailed:"Impossibile leggere i dati.",noAccess:"Non hai accesso a queste liste. Un amministratore di Home Assistant pu\xF2 dartelo.",listLost:"Questa lista \xE8 stata eliminata o non vi hai pi\xF9 accesso.",listSee:"Vedi le mie liste",notSaved:"La modifica \xE8 stata rifiutata o non \xE8 stato possibile salvarla.",importText:"Importare una lista",importTextHint:"Una lista gi\xE0 scritta, incollata o in un file.",importFile:"Importa un file esportato",importFileHint:"Un file creato con \xABEsporta tutti i dati\xBB, qui o in un altro Home Assistant.",transfers:"Importare ed esportare",cancel:"Annulla",close:"Chiudi",save:"Salva",add:"Aggiungi",edit:"Modifica",delete:"Elimina",undo:"Annulla",retry:"Riprova",back:"Indietro",more:"Altre azioni",moreOf:"Altre azioni: {name}",less:"Uno in meno: {label}",moreOne:"Uno in pi\xF9: {label}",errorNameBlank:"Scrivi un nome.",notFound:"Questo elemento non esiste pi\xF9. Forse \xE8 stato eliminato.",discardTitle:"Uscire senza salvare?",remainingOf:"{remaining} su {planned} da mettere in valigia",allDone:{one:"Tutto in valigia: {count} pezzo",other:"Tutto in valigia: {count} pezzi"},progress:"Avanzamento",seeRemaining:"Vedi cosa manca",toPack:"Da mettere in valigia",remaining:"{count} da mettere in valigia",packedAll:"Tutto in valigia",excess:"{count} pi\xF9 del previsto",pieces:{one:"{count} pezzo",other:"{count} pezzi"},suitcaseFirst:"Crea la prima valigia",suitcasesEmpty:"Sai sempre cosa c'\xE8 in ogni valigia.",suitcaseAdd:"Valigia",suitcaseNew:"Nuova valigia",suitcaseEdit:"Modifica la valigia",suitcaseName:"Nome, per esempio \xABValigia blu\xBB",suitcaseLocation:"Posizione (facoltativa)",suitcaseInRoofBox:"Box da tetto",suitcaseInTrunk:"Bagagliaio dell'auto",suitcaseUnderSeat:"Sotto il sedile posteriore",suitcaseOnSeat:"Sul sedile posteriore",suitcaseDeleted:"\xAB{name}\xBB eliminata",suitcaseItems:{zero:"Vuota",one:"{count} oggetto",other:"{count} oggetti"},suitcaseExpected:{one:"{count} pezzo da mettere qui",other:"{count} pezzi da mettere qui"},suitcaseInside:"Dentro",suitcaseToPack:"Da mettere qui",suitcaseEmpty:"Questa valigia \xE8 ancora vuota",suitcaseEmptyHint:"Scegli gli oggetti in \xABDa mettere qui\xBB o aggiungine di nuovi.",suitcaseNothingToPack:"Nient'altro da mettere in valigia.",suitcasePlannedHere:"Previsto qui",suitcaseNotPlannedHere:"Non previsto qui",suitcaseInTheTrunk:"Vedi nel bagagliaio",numberTrunk:"N. {number} nel bagagliaio",numberRoofBox:"N. {number} nel box da tetto",numberCar:"N. {number} nell'auto",looseTitle:"Senza valigia",looseHint:"Va direttamente in auto: passeggino, letto pieghevole\u2026",looseLoaded:"Caricato",packIn:"Metti \xAB{item}\xBB in \xAB{suitcase}\xBB",takeOut:"Togli \xAB{item}\xBB da \xAB{suitcase}\xBB",packed:"\xAB{item}\xBB: in valigia",takenOut:"\xAB{item}\xBB: tolto",quantityHere:"{count} qui su {planned}",itemsSearch:"Cerca",itemsNotFound:"Nessun oggetto con questo nome",itemsNoneHere:"Nessun oggetto con questi filtri",itemsEmpty:"Ancora nessun oggetto",itemsEmptyHint:"Aggiungi quello che porti.",itemsFilters:"Filtri",itemTimes:"{name} \xD7 {count}",itemNew:"Nuovo oggetto",itemEdit:"Modifica l'oggetto",itemName:"Nome dell'oggetto",itemCategory:"Categoria",itemOwner:"Di chi \xE8?",itemPlanned:"Quantit\xE0 prevista",itemPlannedSuitcase:"Valigia prevista",itemPlannedHint:"Solo un'indicazione: l'oggetto non \xE8 ancora in valigia.",itemPlannedNone:"Nessuna",itemPlannedFor:"Previsto in \xAB{suitcase}\xBB",itemPlannedPacked:"Previsti: {planned} \xB7 in valigia: {packed}",itemPackNow:"Gi\xE0 in \xAB{suitcase}\xBB",itemWhere:"Dov'\xE8?",itemNowhere:"Non \xE8 ancora in nessuna valigia.",itemNoSuitcase:"Crea prima una valigia.",itemAddNext:"Aggiungi un altro",itemAdded:"\xAB{name}\xBB: aggiunto",itemAlready:"Gi\xE0 nella lista: {owners}",itemDeleted:"\xAB{name}\xBB: eliminato",itemLoose:"Va senza valigia",itemReminders:"Promemoria di questo oggetto",ownerShared:"In comune",personAdd:"Persona",personNew:"Aggiungi una persona",personRename:"Rinomina la persona",personName:"Nome o soprannome",personFromHa:"Da Home Assistant",personOther:"Altra persona (nome o soprannome)",peopleEmpty:"Aggiungi i viaggiatori per sapere di chi \xE8 ogni oggetto. \xC8 facoltativo.",personNoItem:"Nessun oggetto",personDelete:"Eliminare \xAB{name}\xBB?",personQuestion:{one:"Che cosa fare del suo oggetto?",other:"Che cosa fare dei suoi {count} oggetti?"},personShare:"Mettili in comune",personGive:"Dalli a {name}",personDeleteItems:"Elimina anche gli oggetti",personDeleted:"\xAB{name}\xBB: eliminato",reminderAdd:"Promemoria",reminderNone:"Ancora nessun promemoria. Per esempio: riempire la borsa frigo prima di partire.",reminderNext:"Prossimo promemoria",reminderUpcoming:"In arrivo",reminderWaiting:"In attesa di una data di partenza",reminderMissed:"Persi o non ancora fatti",reminderFinished:"Fatti",reminderNotice:"Le notifiche arrivano sui telefoni che hanno l'app Home Assistant. Per scegliere quali: \xABImpostazioni\xBB, \xABDispositivi e servizi\xBB, \xABSuitcase List\xBB, poi l'ingranaggio.",reminderAtDeparture:"All'ora della partenza",reminderMinutes:{one:"{count} minuto prima della partenza",other:"{count} minuti prima della partenza"},reminderHours:{one:"{count} ora prima della partenza",other:"{count} ore prima della partenza"},reminderDays:{one:"{count} giorno prima della partenza",other:"{count} giorni prima della partenza"},reminderTake:"Prendere: {items}",reminderMissingName:"Cose da riporre",reminderUnnamed:"Promemoria di un oggetto eliminato",reminderIfMissing:"Se resta qualcosa da riporre",reminderMarkDone:"Segna come fatto: {reminder}",reminderDone:"\xAB{reminder}\xBB: fatto",reminderDeleted:"Promemoria eliminato",reminderNew:"Nuovo promemoria",reminderEdit:"Modifica il promemoria",reminderLabel:"Cosa ricordare",reminderLabelFromItems:"Senza testo, il promemoria prende il nome dei suoi oggetti.",reminderLabelMissing:"Scrivi un testo o scegli un oggetto.",reminderCoolBox:"Riempire la borsa frigo",reminderMedicine:"Prendere le medicine",reminderPhones:"Caricare i telefoni",reminderBins:"Portare fuori la spazzatura",reminderItems:"Oggetti da prendere",reminderAddItem:"Aggiungi un oggetto",reminderRemoveItem:"Togli {item}",reminderOnlyIfMissing:"Solo se resta qualcosa da riporre",reminderOnlyIfMissingHint:"In quel momento viene controllata tutta la lista. Se tutto \xE8 riposto, il promemoria non suona.",reminderOnlyIfMissingItems:"Vengono controllati solo gli oggetti scelti. Se sono riposti, il promemoria non suona.",reminderWho:"Chi avvisare",reminderEverybody:"Tutti",reminderWhoHint:"Sui loro telefoni. Se nessuna di queste persone ha un telefono collegato o accesso alla lista, vengono avvisati tutti.",reminderFor:"Per {names}",reminderWhen:"Quando",reminderFixed:"A una data e un'ora",reminderRelative:"Prima della partenza",reminderDateTime:"Data e ora",reminderDelay:"Anticipo",reminderUnit:"Unit\xE0",reminderUnitMinutes:"minuti",reminderUnitHours:"ore",reminderUnitDays:"giorni",reminderDelayInvalid:"Inserisci un numero: massimo 30 giorni.",reminderDateMissing:"Scegli una data e un'ora.",reminderPast:"Questo momento \xE8 gi\xE0 passato: {moment}.",reminderWillRing:"Suoner\xE0: {moment}",reminderNeedsDeparture:"Indica la data di partenza perch\xE9 questo promemoria suoni.",departure:"Partenza",departureNone:"Non ancora indicata",departureHint:"Facoltativa. I promemoria \xABprima della partenza\xBB seguono questa data.",departureRemove:"Togli la data",departureRemoved:"Data di partenza tolta",categoryClothing:"Abbigliamento",categoryShoes:"Scarpe",categoryAccessories:"Accessori",categoryToiletries:"Igiene",categoryHealth:"Salute",categoryBaby:"Neonato",categoryKids:"Bambini",categoryElectronics:"Elettronica",categoryDocuments:"Documenti e soldi",categoryBeach:"Mare e piscina",categoryWinter:"Neve e freddo",categoryCamping:"Campeggio",categoryBedding:"Letto e sonno",categoryGames:"Giochi e lettura",categoryKitchen:"Pasti e cucina",categoryPets:"Animali",categorySports:"Sport",categoryOther:"Altro"};var mi={appTitle:"Koffers",navSuitcases:"Koffers",navItems:"Spullen",navPeople:"Personen",navTrunk:"Kofferbak",navReminders:"Herinneringen",navMain:"Pagina's van de lijst",listMain:"Hoofdlijst",listChange:"Andere lijst openen",listManage:"Lijsten beheren",listMenu:"Lijsten en opties",listNone:"Je hebt nog geen lijst.",listCreate:"Een lijst maken",readOnly:"Je kunt deze lijst bekijken, maar niet wijzigen.",offline:"Home Assistant reageert niet. Je wijzigingen worden later verzonden.",pending:{one:"E\xE9n wijziging is nog niet verzonden.",other:"{count} wijzigingen zijn nog niet verzonden."},loading:"Laden\u2026",loadFailed:"De gegevens konden niet worden gelezen.",noAccess:"Je hebt geen toegang tot deze lijsten. Een beheerder van Home Assistant kan je die geven.",listLost:"Deze lijst is verwijderd, of je hebt er geen toegang meer toe.",listSee:"Mijn lijsten bekijken",notSaved:"De wijziging is geweigerd of kon niet worden opgeslagen.",importText:"Een lijst importeren",importTextHint:"Een lijst die je al hebt, geplakt of in een bestand.",importFile:"Ge\xEBxporteerd bestand overnemen",importFileHint:"Een bestand gemaakt met \u201CAlle gegevens exporteren\u201D, hier of in een andere Home Assistant.",transfers:"Importeren en exporteren",cancel:"Annuleren",close:"Sluiten",save:"Opslaan",add:"Toevoegen",edit:"Bewerken",delete:"Verwijderen",undo:"Ongedaan maken",retry:"Opnieuw proberen",back:"Terug",more:"Meer acties",moreOf:"Meer acties: {name}",less:"E\xE9n minder: {label}",moreOne:"E\xE9n meer: {label}",errorNameBlank:"Typ een naam.",notFound:"Dit bestaat niet meer. Misschien is het verwijderd.",discardTitle:"Stoppen zonder op te slaan?",remainingOf:"Nog {remaining} van {planned} in te pakken",allDone:{one:"Alles ingepakt: {count} stuk",other:"Alles ingepakt: {count} stuks"},progress:"Voortgang",seeRemaining:"Bekijk wat er nog in moet",toPack:"Nog in te pakken",remaining:"Nog {count} in te pakken",packedAll:"Alles ingepakt",excess:"{count} meer dan gepland",pieces:{one:"{count} stuk",other:"{count} stuks"},suitcaseFirst:"Mijn eerste koffer maken",suitcasesEmpty:"Weet wat er in elke koffer zit.",suitcaseAdd:"Koffer",suitcaseNew:"Nieuwe koffer",suitcaseEdit:"Koffer bewerken",suitcaseName:"Naam, bijvoorbeeld \u201CBlauwe koffer\u201D",suitcaseLocation:"Plaats (optioneel)",suitcaseInRoofBox:"Dakkoffer",suitcaseInTrunk:"Kofferbak van de auto",suitcaseUnderSeat:"Onder de achterbank",suitcaseOnSeat:"Op de achterbank",suitcaseDeleted:"\u201C{name}\u201D verwijderd",suitcaseItems:{zero:"Leeg",one:"{count} item",other:"{count} items"},suitcaseExpected:{one:"{count} stuk hier in te pakken",other:"{count} stuks hier in te pakken"},suitcaseInside:"Erin",suitcaseToPack:"Hier in te pakken",suitcaseEmpty:"Nog niets in deze koffer",suitcaseEmptyHint:"Kies spullen in \u201CHier in te pakken\u201D of voeg nieuwe toe.",suitcaseNothingToPack:"Verder niets in te pakken.",suitcasePlannedHere:"Hier gepland",suitcaseNotPlannedHere:"Niet hier gepland",suitcaseInTheTrunk:"Bekijk in de kofferbak",numberTrunk:"Nr. {number} in de kofferbak",numberRoofBox:"Nr. {number} in de dakkoffer",numberCar:"Nr. {number} in de auto",looseTitle:"Zonder koffer",looseHint:"Gaat zo de auto in: kinderwagen, vouwbed\u2026",looseLoaded:"Ingeladen",packIn:"\u201C{item}\u201D in \u201C{suitcase}\u201D inpakken",takeOut:"\u201C{item}\u201D uit \u201C{suitcase}\u201D halen",packed:"\u201C{item}\u201D: ingepakt",takenOut:"\u201C{item}\u201D: eruit gehaald",quantityHere:"{count} hier van {planned}",itemsSearch:"Zoeken",itemsNotFound:"Geen item met deze naam",itemsNoneHere:"Geen item met deze filters",itemsEmpty:"Nog geen spullen",itemsEmptyHint:"Voeg toe wat je meeneemt.",itemsFilters:"Filters",itemTimes:"{name} \xD7 {count}",itemNew:"Nieuw item",itemEdit:"Item bewerken",itemName:"Naam van het item",itemCategory:"Categorie",itemOwner:"Van wie is het?",itemPlanned:"Gepland aantal",itemPlannedSuitcase:"Geplande koffer",itemPlannedHint:"Alleen een geheugensteun: het item is nog niet ingepakt.",itemPlannedNone:"Geen",itemPlannedFor:"Gepland voor \u201C{suitcase}\u201D",itemPlannedPacked:"Gepland: {planned} \xB7 ingepakt: {packed}",itemPackNow:"Al in \u201C{suitcase}\u201D",itemWhere:"Waar is het?",itemNowhere:"Nog niet in een koffer.",itemNoSuitcase:"Maak eerst een koffer.",itemAddNext:"Nog een toevoegen",itemAdded:"\u201C{name}\u201D: toegevoegd",itemAlready:"Al in de lijst: {owners}",itemDeleted:"\u201C{name}\u201D verwijderd",itemLoose:"Gaat mee zonder koffer",itemReminders:"Herinneringen voor dit item",ownerShared:"Gezamenlijk",personAdd:"Persoon",personNew:"Persoon toevoegen",personRename:"Naam van de persoon wijzigen",personName:"Voornaam of bijnaam",personFromHa:"Uit Home Assistant",personOther:"Iemand anders (voornaam of bijnaam)",peopleEmpty:"Voeg de reizigers toe om te weten van wie elk item is. Dit is optioneel.",personNoItem:"Geen items",personDelete:"\u201C{name}\u201D verwijderen?",personQuestion:{one:"Wat gebeurt er met het item?",other:"Wat gebeurt er met de {count} items?"},personShare:"Gezamenlijk maken",personGive:"Aan {name} geven",personDeleteItems:"Ook verwijderen",personDeleted:"\u201C{name}\u201D verwijderd",reminderAdd:"Herinnering",reminderNone:"Nog geen herinneringen. Bijvoorbeeld: de koelbox vullen voor vertrek.",reminderNext:"Volgende herinnering",reminderUpcoming:"Binnenkort",reminderWaiting:"Wacht op een vertrekdatum",reminderMissed:"Gemist of nog niet gedaan",reminderFinished:"Gedaan",reminderNotice:"De meldingen komen aan op de telefoons met de app Home Assistant. Om te kiezen welke: \u201CInstellingen\u201D, \u201CApparaten & diensten\u201D, \u201CSuitcase List\u201D, en dan het tandwiel.",reminderAtDeparture:"Op het moment van vertrek",reminderMinutes:{one:"{count} minuut voor vertrek",other:"{count} minuten voor vertrek"},reminderHours:{one:"{count} uur voor vertrek",other:"{count} uur voor vertrek"},reminderDays:{one:"{count} dag voor vertrek",other:"{count} dagen voor vertrek"},reminderTake:"Meenemen: {items}",reminderMissingName:"Nog in te pakken",reminderUnnamed:"Herinnering aan een verwijderd item",reminderIfMissing:"Als er nog iets in te pakken is",reminderMarkDone:"Als gedaan markeren: {reminder}",reminderDone:"\u201C{reminder}\u201D: gedaan",reminderDeleted:"Herinnering verwijderd",reminderNew:"Nieuwe herinnering",reminderEdit:"Herinnering bewerken",reminderLabel:"Wat moet je doen?",reminderLabelFromItems:"Zonder tekst krijgt de herinnering de naam van de items.",reminderLabelMissing:"Typ een tekst of kies een item.",reminderCoolBox:"De koelbox vullen",reminderMedicine:"De medicijnen meenemen",reminderPhones:"De telefoons opladen",reminderBins:"Het afval buitenzetten",reminderItems:"Items om mee te nemen",reminderAddItem:"Item toevoegen",reminderRemoveItem:"{item} weghalen",reminderOnlyIfMissing:"Alleen als er nog iets in te pakken is",reminderOnlyIfMissingHint:"Op dat moment wordt de hele lijst gecontroleerd. Is alles ingepakt, dan gaat de herinnering niet af.",reminderOnlyIfMissingItems:"Alleen de gekozen spullen worden gecontroleerd. Zijn ze ingepakt, dan gaat de herinnering niet af.",reminderWho:"Wie krijgt een melding",reminderEverybody:"Iedereen",reminderWhoHint:"Op hun telefoons. Heeft niemand van hen een gekoppelde telefoon of toegang tot de lijst, dan krijgt iedereen een melding.",reminderFor:"Voor {names}",reminderWhen:"Wanneer",reminderFixed:"Op een datum en tijd",reminderRelative:"Voor vertrek",reminderDateTime:"Datum en tijd",reminderDelay:"Hoelang van tevoren",reminderUnit:"Eenheid",reminderUnitMinutes:"minuten",reminderUnitHours:"uur",reminderUnitDays:"dagen",reminderDelayInvalid:"Typ een getal: maximaal 30 dagen.",reminderDateMissing:"Kies een datum en tijd.",reminderPast:"Dit tijdstip is al voorbij: {moment}.",reminderWillRing:"Gaat af: {moment}",reminderNeedsDeparture:"Stel de vertrekdatum in zodat deze herinnering kan afgaan.",departure:"Vertrek",departureNone:"Niet ingesteld",departureHint:"Optioneel. Herinneringen \u201CVoor vertrek\u201D volgen deze datum.",departureRemove:"Datum weghalen",departureRemoved:"Vertrekdatum weggehaald",categoryClothing:"Kleding",categoryShoes:"Schoenen",categoryAccessories:"Accessoires",categoryToiletries:"Toiletspullen",categoryHealth:"Gezondheid",categoryBaby:"Baby",categoryKids:"Kinderen",categoryElectronics:"Elektronica",categoryDocuments:"Documenten en geld",categoryBeach:"Strand en zwemmen",categoryWinter:"Sneeuw en kou",categoryCamping:"Kamperen",categoryBedding:"Beddengoed en slapen",categoryGames:"Spelletjes en lezen",categoryKitchen:"Eten en keuken",categoryPets:"Huisdieren",categorySports:"Sport",categoryOther:"Overig"};var pi={appTitle:"Walizki",navSuitcases:"Walizki",navItems:"Rzeczy",navPeople:"Osoby",navTrunk:"Baga\u017Cnik",navReminders:"Przypomnienia",navMain:"Strony listy",listMain:"Lista g\u0142\xF3wna",listChange:"Zmie\u0144 list\u0119",listManage:"Zarz\u0105dzaj listami",listMenu:"Listy i opcje",listNone:"Nie masz jeszcze \u017Cadnej listy.",listCreate:"Utw\xF3rz list\u0119",readOnly:"Mo\u017Cesz przegl\u0105da\u0107 t\u0119 list\u0119, ale nie mo\u017Cesz jej zmienia\u0107.",offline:"Home Assistant nie odpowiada. Zmiany zostan\u0105 wys\u0142ane p\xF3\u017Aniej.",pending:{one:"Jedna zmiana nie zosta\u0142a jeszcze wys\u0142ana.",few:"{count} zmiany nie zosta\u0142y jeszcze wys\u0142ane.",many:"{count} zmian nie zosta\u0142o jeszcze wys\u0142anych.",other:"{count} zmiany nie zosta\u0142o jeszcze wys\u0142ane."},loading:"Wczytywanie\u2026",loadFailed:"Nie uda\u0142o si\u0119 odczyta\u0107 danych.",noAccess:"Nie masz dost\u0119pu do tych list. Administrator Home Assistant mo\u017Ce ci go nada\u0107.",listLost:"Ta lista zosta\u0142a usuni\u0119ta albo nie masz ju\u017C do niej dost\u0119pu.",listSee:"Zobacz moje listy",notSaved:"Zmiana zosta\u0142a odrzucona albo nie uda\u0142o si\u0119 jej zapisa\u0107.",importText:"Import listy",importTextHint:"Gotowa lista, wklejona lub z pliku.",importFile:"Wczytaj wyeksportowany plik",importFileHint:"Plik utworzony przez \u201EEksportuj wszystkie dane\u201D, tutaj lub w innym Home Assistant.",transfers:"Import i eksport",cancel:"Anuluj",close:"Zamknij",save:"Zapisz",add:"Dodaj",edit:"Edytuj",delete:"Usu\u0144",undo:"Cofnij",retry:"Spr\xF3buj ponownie",back:"Wstecz",more:"Wi\u0119cej dzia\u0142a\u0144",moreOf:"Wi\u0119cej dzia\u0142a\u0144: {name}",less:"O jeden mniej: {label}",moreOne:"O jeden wi\u0119cej: {label}",errorNameBlank:"Wpisz nazw\u0119.",notFound:"Ten element ju\u017C nie istnieje. By\u0107 mo\u017Ce zosta\u0142 usuni\u0119ty.",discardTitle:"Wyj\u015B\u0107 bez zapisywania?",remainingOf:"Do spakowania: {remaining} z {planned}",allDone:{one:"Wszystko spakowane: {count} sztuka",few:"Wszystko spakowane: {count} sztuki",many:"Wszystko spakowane: {count} sztuk",other:"Wszystko spakowane: {count} sztuki"},progress:"Post\u0119p",seeRemaining:"Zobacz, co zosta\u0142o",toPack:"Do spakowania",remaining:"Do spakowania: {count}",packedAll:"Wszystko spakowane",excess:"O {count} wi\u0119cej ni\u017C w planie",pieces:{one:"{count} sztuka",few:"{count} sztuki",many:"{count} sztuk",other:"{count} sztuki"},suitcaseFirst:"Utw\xF3rz pierwsz\u0105 walizk\u0119",suitcasesEmpty:"Wiesz, co jest w ka\u017Cdej walizce.",suitcaseAdd:"Walizka",suitcaseNew:"Nowa walizka",suitcaseEdit:"Edytuj walizk\u0119",suitcaseName:"Nazwa, na przyk\u0142ad \u201ENiebieska walizka\u201D",suitcaseLocation:"Miejsce (opcjonalnie)",suitcaseInRoofBox:"Box dachowy",suitcaseInTrunk:"Baga\u017Cnik samochodu",suitcaseUnderSeat:"Pod tylnym siedzeniem",suitcaseOnSeat:"Na tylnym siedzeniu",suitcaseDeleted:"Usuni\u0119to \u201E{name}\u201D",suitcaseItems:{zero:"Pusta",one:"{count} rzecz",few:"{count} rzeczy",many:"{count} rzeczy",other:"{count} rzeczy"},suitcaseExpected:{one:"{count} sztuka do spakowania tutaj",few:"{count} sztuki do spakowania tutaj",many:"{count} sztuk do spakowania tutaj",other:"{count} sztuki do spakowania tutaj"},suitcaseInside:"W \u015Brodku",suitcaseToPack:"Do spakowania tutaj",suitcaseEmpty:"Ta walizka jest jeszcze pusta",suitcaseEmptyHint:"Wybierz rzeczy w \u201EDo spakowania tutaj\u201D albo dodaj nowe.",suitcaseNothingToPack:"Nie ma nic wi\u0119cej do spakowania.",suitcasePlannedHere:"Zaplanowane tutaj",suitcaseNotPlannedHere:"Bez planu na t\u0119 walizk\u0119",suitcaseInTheTrunk:"Zobacz w baga\u017Cniku",numberTrunk:"Nr {number} w baga\u017Cniku",numberRoofBox:"Nr {number} w boxie dachowym",numberCar:"Nr {number} w samochodzie",looseTitle:"Bez walizki",looseHint:"Trafia prosto do samochodu: w\xF3zek, \u0142\xF3\u017Cko sk\u0142adane\u2026",looseLoaded:"Za\u0142adowane",packIn:"Spakuj \u201E{item}\u201D do \u201E{suitcase}\u201D",takeOut:"Wyjmij \u201E{item}\u201D z \u201E{suitcase}\u201D",packed:"\u201E{item}\u201D: spakowane",takenOut:"\u201E{item}\u201D: wyj\u0119te",quantityHere:"{count} tutaj z {planned}",itemsSearch:"Szukaj",itemsNotFound:"Brak rzeczy o tej nazwie",itemsNoneHere:"Brak rzeczy dla tych filtr\xF3w",itemsEmpty:"Nie ma jeszcze \u017Cadnych rzeczy",itemsEmptyHint:"Dodaj to, co zabierasz.",itemsFilters:"Filtry",itemTimes:"{name} \xD7 {count}",itemNew:"Nowa rzecz",itemEdit:"Edytuj rzecz",itemName:"Nazwa rzeczy",itemCategory:"Kategoria",itemOwner:"Czyje to jest?",itemPlanned:"Zaplanowana ilo\u015B\u0107",itemPlannedSuitcase:"Planowana walizka",itemPlannedHint:"To tylko wskaz\xF3wka: rzecz nie jest jeszcze spakowana.",itemPlannedNone:"Brak",itemPlannedFor:"W planie: \u201E{suitcase}\u201D",itemPlannedPacked:"Zaplanowano: {planned} \xB7 spakowano: {packed}",itemPackNow:"Ju\u017C w \u201E{suitcase}\u201D",itemWhere:"Gdzie to jest?",itemNowhere:"Jeszcze w \u017Cadnej walizce.",itemNoSuitcase:"Najpierw utw\xF3rz walizk\u0119.",itemAddNext:"Dodaj kolejn\u0105",itemAdded:"\u201E{name}\u201D: dodano",itemAlready:"Ju\u017C na li\u015Bcie: {owners}",itemDeleted:"Usuni\u0119to \u201E{name}\u201D",itemLoose:"Jedzie bez walizki",itemReminders:"Przypomnienia o tej rzeczy",ownerShared:"Wsp\xF3lne",personAdd:"Osoba",personNew:"Dodaj osob\u0119",personRename:"Zmie\u0144 imi\u0119 osoby",personName:"Imi\u0119 lub przezwisko",personFromHa:"Z Home Assistant",personOther:"Inna osoba (imi\u0119 lub przezwisko)",peopleEmpty:"Dodaj podr\xF3\u017Cnych, aby wiedzie\u0107, do kogo nale\u017Cy ka\u017Cda rzecz. To opcjonalne.",personNoItem:"Brak rzeczy",personDelete:"Usun\u0105\u0107 \u201E{name}\u201D?",personQuestion:{one:"Co zrobi\u0107 z t\u0105 rzecz\u0105?",few:"Co zrobi\u0107 z tymi rzeczami ({count})?",many:"Co zrobi\u0107 z tymi rzeczami ({count})?",other:"Co zrobi\u0107 z tymi rzeczami ({count})?"},personShare:"Oznacz jako wsp\xF3lne",personGive:"Przeka\u017C osobie: {name}",personDeleteItems:"Te\u017C usu\u0144",personDeleted:"Usuni\u0119to \u201E{name}\u201D",reminderAdd:"Przypomnienie",reminderNone:"Nie ma jeszcze przypomnie\u0144. Na przyk\u0142ad: zape\u0142ni\u0107 lod\xF3wk\u0119 turystyczn\u0105 przed wyjazdem.",reminderNext:"Nast\u0119pne przypomnienie",reminderUpcoming:"Nadchodz\u0105ce",reminderWaiting:"Czekaj\u0105 na dat\u0119 wyjazdu",reminderMissed:"Przegapione lub jeszcze niezrobione",reminderFinished:"Zrobione",reminderNotice:"Powiadomienia trafiaj\u0105 na telefony z aplikacj\u0105 Home Assistant. Aby wybra\u0107 kt\xF3re: \u201EUstawienia\u201D, \u201EUrz\u0105dzenia oraz us\u0142ugi\u201D, \u201ESuitcase List\u201D, a potem ko\u0142o z\u0119bate.",reminderAtDeparture:"W chwili wyjazdu",reminderMinutes:{one:"{count} minuta przed wyjazdem",few:"{count} minuty przed wyjazdem",many:"{count} minut przed wyjazdem",other:"{count} minuty przed wyjazdem"},reminderHours:{one:"{count} godzina przed wyjazdem",few:"{count} godziny przed wyjazdem",many:"{count} godzin przed wyjazdem",other:"{count} godziny przed wyjazdem"},reminderDays:{one:"{count} dzie\u0144 przed wyjazdem",few:"{count} dni przed wyjazdem",many:"{count} dni przed wyjazdem",other:"{count} dnia przed wyjazdem"},reminderTake:"Zabra\u0107: {items}",reminderMissingName:"Do spakowania",reminderUnnamed:"Przypomnienie o usuni\u0119tej rzeczy",reminderIfMissing:"Gdy zosta\u0142o co\u015B do spakowania",reminderMarkDone:"Oznacz jako zrobione: {reminder}",reminderDone:"\u201E{reminder}\u201D: zrobione",reminderDeleted:"Usuni\u0119to przypomnienie",reminderNew:"Nowe przypomnienie",reminderEdit:"Edytuj przypomnienie",reminderLabel:"O czym pami\u0119ta\u0107",reminderLabelFromItems:"Bez tekstu przypomnienie bierze nazw\u0119 od swoich rzeczy.",reminderLabelMissing:"Wpisz tekst albo wybierz rzecz.",reminderCoolBox:"Zape\u0142ni\u0107 lod\xF3wk\u0119 turystyczn\u0105",reminderMedicine:"Zabra\u0107 leki",reminderPhones:"Na\u0142adowa\u0107 telefony",reminderBins:"Wynie\u015B\u0107 \u015Bmieci",reminderItems:"Rzeczy do zabrania",reminderAddItem:"Dodaj rzecz",reminderRemoveItem:"Usu\u0144: {item}",reminderOnlyIfMissing:"Tylko je\u015Bli zosta\u0142o co\u015B do spakowania",reminderOnlyIfMissingHint:"O tej porze sprawdzana jest ca\u0142a lista. Je\u015Bli wszystko jest spakowane, przypomnienie nie zadzwoni.",reminderOnlyIfMissingItems:"Sprawdzane s\u0105 tylko wybrane rzeczy. Je\u015Bli s\u0105 spakowane, przypomnienie nie zadzwoni.",reminderWho:"Kogo powiadomi\u0107",reminderEverybody:"Wszyscy",reminderWhoHint:"Na ich telefonach. Je\u015Bli \u017Cadna z tych os\xF3b nie ma po\u0142\u0105czonego telefonu ani dost\u0119pu do listy, powiadomieni zostan\u0105 wszyscy.",reminderFor:"Dla: {names}",reminderWhen:"Kiedy",reminderFixed:"W wybranym dniu i godzinie",reminderRelative:"Przed wyjazdem",reminderDateTime:"Data i godzina",reminderDelay:"Ile wcze\u015Bniej",reminderUnit:"Jednostka",reminderUnitMinutes:"minuty",reminderUnitHours:"godziny",reminderUnitDays:"dni",reminderDelayInvalid:"Wpisz liczb\u0119: maksymalnie 30 dni.",reminderDateMissing:"Wybierz dat\u0119 i godzin\u0119.",reminderPast:"Ten czas ju\u017C min\u0105\u0142: {moment}.",reminderWillRing:"Zadzwoni: {moment}",reminderNeedsDeparture:"Ustaw dat\u0119 wyjazdu, aby to przypomnienie mog\u0142o zadzwoni\u0107.",departure:"Wyjazd",departureNone:"Nie ustawiono",departureHint:"Opcjonalnie. Przypomnienia \u201EPrzed wyjazdem\u201D zale\u017C\u0105 od tej daty.",departureRemove:"Usu\u0144 dat\u0119",departureRemoved:"Usuni\u0119to dat\u0119 wyjazdu",categoryClothing:"Ubrania",categoryShoes:"Buty",categoryAccessories:"Dodatki",categoryToiletries:"Przybory toaletowe",categoryHealth:"Zdrowie",categoryBaby:"Niemowl\u0119",categoryKids:"Dzieci",categoryElectronics:"Elektronika",categoryDocuments:"Dokumenty i pieni\u0105dze",categoryBeach:"Pla\u017Ca i p\u0142ywanie",categoryWinter:"\u015Anieg i mr\xF3z",categoryCamping:"Kemping",categoryBedding:"Po\u015Bciel i spanie",categoryGames:"Gry i czytanie",categoryKitchen:"Posi\u0142ki i kuchnia",categoryPets:"Zwierz\u0119ta",categorySports:"Sport",categoryOther:"Inne"};var hi={appTitle:"Malas",navSuitcases:"Malas",navItems:"Objetos",navPeople:"Pessoas",navTrunk:"Bagageira",navReminders:"Lembretes",navMain:"P\xE1ginas da lista",listMain:"Lista principal",listChange:"Mudar de lista",listManage:"Gerir as listas",listMenu:"Listas e op\xE7\xF5es",listNone:"Ainda n\xE3o tem nenhuma lista.",listCreate:"Criar uma lista",readOnly:"Pode consultar esta lista, mas n\xE3o alter\xE1-la.",offline:"O Home Assistant n\xE3o responde. As altera\xE7\xF5es ser\xE3o enviadas mais tarde.",pending:{one:"Uma altera\xE7\xE3o ainda n\xE3o foi enviada.",other:"{count} altera\xE7\xF5es ainda n\xE3o foram enviadas."},loading:"A carregar\u2026",loadFailed:"N\xE3o foi poss\xEDvel ler os dados.",noAccess:"N\xE3o tem acesso a estas listas. Um administrador do Home Assistant pode dar-lho.",listLost:"Esta lista foi eliminada ou j\xE1 n\xE3o tem acesso a ela.",listSee:"Ver as minhas listas",notSaved:"A altera\xE7\xE3o foi recusada ou n\xE3o foi poss\xEDvel guard\xE1-la.",importText:"Importar uma lista",importTextHint:"Uma lista j\xE1 escrita, colada ou num ficheiro.",importFile:"Trazer um ficheiro exportado",importFileHint:"Um ficheiro criado com \xABExportar todos os dados\xBB, aqui ou noutro Home Assistant.",transfers:"Importar e exportar",cancel:"Cancelar",close:"Fechar",save:"Guardar",add:"Adicionar",edit:"Editar",delete:"Eliminar",undo:"Anular",retry:"Tentar novamente",back:"Voltar",more:"Mais a\xE7\xF5es",moreOf:"Mais a\xE7\xF5es: {name}",less:"Menos um: {label}",moreOne:"Mais um: {label}",errorNameBlank:"Escreva um nome.",notFound:"Este elemento j\xE1 n\xE3o existe. Pode ter sido eliminado.",discardTitle:"Sair sem guardar?",remainingOf:"{remaining} de {planned} por arrumar",allDone:{one:"Tudo arrumado: {count} pe\xE7a",other:"Tudo arrumado: {count} pe\xE7as"},progress:"Progresso",seeRemaining:"Ver o que falta",toPack:"Por arrumar",remaining:"{count} por arrumar",packedAll:"Tudo arrumado",excess:"{count} a mais do que o previsto",pieces:{one:"{count} pe\xE7a",other:"{count} pe\xE7as"},suitcaseFirst:"Criar a primeira mala",suitcasesEmpty:"Saiba o que est\xE1 em cada mala.",suitcaseAdd:"Mala",suitcaseNew:"Nova mala",suitcaseEdit:"Editar a mala",suitcaseName:"Nome, por exemplo \xABMala azul\xBB",suitcaseLocation:"Localiza\xE7\xE3o (opcional)",suitcaseInRoofBox:"Caixa de tejadilho",suitcaseInTrunk:"Bagageira do carro",suitcaseUnderSeat:"Debaixo do banco de tr\xE1s",suitcaseOnSeat:"No banco de tr\xE1s",suitcaseDeleted:"\xAB{name}\xBB eliminada",suitcaseItems:{zero:"Vazia",one:"{count} objeto",other:"{count} objetos"},suitcaseExpected:{one:"{count} pe\xE7a por arrumar aqui",other:"{count} pe\xE7as por arrumar aqui"},suitcaseInside:"Dentro",suitcaseToPack:"Por arrumar aqui",suitcaseEmpty:"Esta mala ainda est\xE1 vazia",suitcaseEmptyHint:"Escolha objetos em \xABPor arrumar aqui\xBB ou adicione novos.",suitcaseNothingToPack:"Nada mais por arrumar.",suitcasePlannedHere:"Previsto aqui",suitcaseNotPlannedHere:"N\xE3o previsto aqui",suitcaseInTheTrunk:"Ver na bagageira",numberTrunk:"N.\xBA {number} na bagageira",numberRoofBox:"N.\xBA {number} na caixa de tejadilho",numberCar:"N.\xBA {number} no carro",looseTitle:"Sem mala",looseHint:"Vai diretamente no carro: carrinho de beb\xE9, cama dobr\xE1vel\u2026",looseLoaded:"Carregado",packIn:"Arrumar \xAB{item}\xBB em \xAB{suitcase}\xBB",takeOut:"Retirar \xAB{item}\xBB de \xAB{suitcase}\xBB",packed:"\xAB{item}\xBB: arrumado",takenOut:"\xAB{item}\xBB: retirado",quantityHere:"{count} aqui de {planned}",itemsSearch:"Pesquisar",itemsNotFound:"Nenhum objeto com este nome",itemsNoneHere:"Nenhum objeto com estes filtros",itemsEmpty:"Ainda sem objetos",itemsEmptyHint:"Adicione o que vai levar.",itemsFilters:"Filtros",itemTimes:"{name} \xD7 {count}",itemNew:"Novo objeto",itemEdit:"Editar o objeto",itemName:"Nome do objeto",itemCategory:"Categoria",itemOwner:"De quem \xE9?",itemPlanned:"Quantidade prevista",itemPlannedSuitcase:"Mala prevista",itemPlannedHint:"S\xF3 uma indica\xE7\xE3o: o objeto ainda n\xE3o est\xE1 arrumado.",itemPlannedNone:"Nenhuma",itemPlannedFor:"Previsto em \xAB{suitcase}\xBB",itemPlannedPacked:"Previsto: {planned} \xB7 arrumado: {packed}",itemPackNow:"J\xE1 em \xAB{suitcase}\xBB",itemWhere:"Onde est\xE1?",itemNowhere:"Ainda n\xE3o est\xE1 em nenhuma mala.",itemNoSuitcase:"Crie primeiro uma mala.",itemAddNext:"Adicionar outro",itemAdded:"\xAB{name}\xBB: adicionado",itemAlready:"J\xE1 na lista: {owners}",itemDeleted:"\xAB{name}\xBB: eliminado",itemLoose:"Vai sem mala",itemReminders:"Lembretes deste objeto",ownerShared:"Comum",personAdd:"Pessoa",personNew:"Adicionar uma pessoa",personRename:"Mudar o nome da pessoa",personName:"Nome pr\xF3prio ou alcunha",personFromHa:"Do Home Assistant",personOther:"Outra pessoa (nome pr\xF3prio ou alcunha)",peopleEmpty:"Adicione os viajantes para saber de quem \xE9 cada objeto. \xC9 opcional.",personNoItem:"Nenhum objeto",personDelete:"Eliminar \xAB{name}\xBB?",personQuestion:{one:"O que fazer com o seu objeto?",other:"O que fazer com os seus {count} objetos?"},personShare:"Torn\xE1-los comuns",personGive:"D\xE1-los a {name}",personDeleteItems:"Elimin\xE1-los tamb\xE9m",personDeleted:"\xAB{name}\xBB: eliminado",reminderAdd:"Lembrete",reminderNone:"Ainda sem lembretes. Por exemplo: encher a geleira antes de partir.",reminderNext:"Pr\xF3ximo lembrete",reminderUpcoming:"Pr\xF3ximos",reminderWaiting:"\xC0 espera de uma data de partida",reminderMissed:"Perdidos ou ainda por fazer",reminderFinished:"Feitos",reminderNotice:"As notifica\xE7\xF5es chegam aos telem\xF3veis que t\xEAm a aplica\xE7\xE3o Home Assistant. Para escolher quais: \xABDefini\xE7\xF5es\xBB, \xABDispositivos e servi\xE7os\xBB, \xABSuitcase List\xBB e depois a roda dentada.",reminderAtDeparture:"\xC0 hora da partida",reminderMinutes:{one:"{count} minuto antes da partida",other:"{count} minutos antes da partida"},reminderHours:{one:"{count} hora antes da partida",other:"{count} horas antes da partida"},reminderDays:{one:"{count} dia antes da partida",other:"{count} dias antes da partida"},reminderTake:"Levar: {items}",reminderMissingName:"Coisas por arrumar",reminderUnnamed:"Lembrete de um objeto eliminado",reminderIfMissing:"Se faltar arrumar alguma coisa",reminderMarkDone:"Marcar como feito: {reminder}",reminderDone:"\xAB{reminder}\xBB: feito",reminderDeleted:"Lembrete eliminado",reminderNew:"Novo lembrete",reminderEdit:"Editar o lembrete",reminderLabel:"O que \xE9 preciso fazer",reminderLabelFromItems:"Sem texto, o lembrete fica com o nome dos seus objetos.",reminderLabelMissing:"Escreva um texto ou escolha um objeto.",reminderCoolBox:"Encher a geleira",reminderMedicine:"Levar os medicamentos",reminderPhones:"Carregar os telem\xF3veis",reminderBins:"Levar o lixo",reminderItems:"Objetos a levar",reminderAddItem:"Adicionar um objeto",reminderRemoveItem:"Retirar {item}",reminderOnlyIfMissing:"S\xF3 se faltar arrumar alguma coisa",reminderOnlyIfMissingHint:"Nesse momento, toda a lista \xE9 verificada. Se tudo estiver arrumado, o lembrete n\xE3o toca.",reminderOnlyIfMissingItems:"S\xF3 os objetos escolhidos s\xE3o verificados. Se estiverem arrumados, o lembrete n\xE3o toca.",reminderWho:"Quem avisar",reminderEverybody:"Todos",reminderWhoHint:"Nos seus telefones. Se nenhuma destas pessoas tiver um telefone ligado ou acesso \xE0 lista, todos s\xE3o avisados.",reminderFor:"Para {names}",reminderWhen:"Quando",reminderFixed:"Numa data e hora",reminderRelative:"Antes da partida",reminderDateTime:"Data e hora",reminderDelay:"Anteced\xEAncia",reminderUnit:"Unidade",reminderUnitMinutes:"minutos",reminderUnitHours:"horas",reminderUnitDays:"dias",reminderDelayInvalid:"Introduza um n\xFAmero: m\xE1ximo 30 dias.",reminderDateMissing:"Escolha uma data e uma hora.",reminderPast:"Este momento j\xE1 passou: {moment}.",reminderWillRing:"Vai tocar: {moment}",reminderNeedsDeparture:"Indique a data de partida para que este lembrete toque.",departure:"Partida",departureNone:"Ainda n\xE3o indicada",departureHint:"Opcional. Os lembretes \xABantes da partida\xBB seguem esta data.",departureRemove:"Retirar a data",departureRemoved:"Data de partida retirada",categoryClothing:"Roupa",categoryShoes:"Cal\xE7ado",categoryAccessories:"Acess\xF3rios",categoryToiletries:"Higiene",categoryHealth:"Sa\xFAde",categoryBaby:"Beb\xE9",categoryKids:"Crian\xE7as",categoryElectronics:"Eletr\xF3nica",categoryDocuments:"Documentos e dinheiro",categoryBeach:"Praia e piscina",categoryWinter:"Neve e frio",categoryCamping:"Campismo",categoryBedding:"Cama e sono",categoryGames:"Jogos e leitura",categoryKitchen:"Refei\xE7\xF5es e cozinha",categoryPets:"Animais",categorySports:"Desporto",categoryOther:"Outros"};var Ra={de:oi,en:li,es:di,fr:ci,it:ui,nl:mi,pl:pi,pt:hi};function gi(i,n=[]){let e=i.split("-")[0].toLowerCase(),t=[{...Ra},...n],r=c=>Object.assign({},...t.map(p=>p[c])),s=r(e),a=r("en"),o=fi(e),l=fi("en");return(c,p={})=>{let h=s[c]!==void 0,g=s[c]??a[c];return g===void 0?c:Sa(g,h?o:l,p).replace(/\{(\w+)\}/g,(k,A)=>String(p[A]??k))}}function fi(i){try{return new Intl.PluralRules(i)}catch{return new Intl.PluralRules("en")}}function Sa(i,n,e){if(typeof i=="string")return i;let t=Number(e.count??0);return t===0&&i.zero!==void 0?i.zero:i[n.select(t)]??i.other}var ne=i=>i??u;var S=xe(class extends le{constructor(i){if(super(i),i.type!==te.PROPERTY&&i.type!==te.ATTRIBUTE&&i.type!==te.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ii(i))throw Error("`live` bindings can only contain a single expression")}render(i){return i}update(i,[n]){if(n===j||n===u)return n;let e=i.element,t=i.name;if(i.type===te.PROPERTY){if(n===e[t])return j}else if(i.type===te.BOOLEAN_ATTRIBUTE){if(!!n===e.hasAttribute(t))return j}else if(i.type===te.ATTRIBUTE&&e.getAttribute(t)===n+"")return j;return ot(i),n}});var Mt={bagSuitcase:"M17.03 6C18.11 6 19 6.88 19 8V19C19 20.13 18.11 21 17.03 21C17.03 21.58 16.56 22 16 22C15.5 22 15 21.58 15 21H9C9 21.58 8.5 22 8 22C7.44 22 6.97 21.58 6.97 21C5.89 21 5 20.13 5 19V8C5 6.88 5.89 6 6.97 6H9V3C9 2.42 9.46 2 10 2H14C14.54 2 15 2.42 15 3V6H17.03M13.5 6V3.5H10.5V6H13.5M8 9V18H9.5V9H8M14.5 9V18H16V9H14.5M11.25 9V18H12.75V9H11.25Z",checkList:"M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M5,20L1.5,16.5L2.91,15.09L5,17.17L9.59,12.59L11,14L5,20Z",people:"M16 17V19H2V17S2 13 9 13 16 17 16 17M12.5 7.5A3.5 3.5 0 1 0 9 11A3.5 3.5 0 0 0 12.5 7.5M15.94 13A5.32 5.32 0 0 1 18 17V19H22V17S22 13.37 15.94 13M15 4A3.39 3.39 0 0 0 13.07 4.59A5 5 0 0 1 13.07 10.41A3.39 3.39 0 0 0 15 11A3.5 3.5 0 0 0 15 4Z",person:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",trunk:"M5,11L6.5,6.5H17.5L19,11M17.5,16A1.5,1.5 0 0,1 16,14.5A1.5,1.5 0 0,1 17.5,13A1.5,1.5 0 0,1 19,14.5A1.5,1.5 0 0,1 17.5,16M6.5,16A1.5,1.5 0 0,1 5,14.5A1.5,1.5 0 0,1 6.5,13A1.5,1.5 0 0,1 8,14.5A1.5,1.5 0 0,1 6.5,16M18.92,6C18.72,5.42 18.16,5 17.5,5H6.5C5.84,5 5.28,5.42 5.08,6L3,12V20A1,1 0 0,0 4,21H5A1,1 0 0,0 6,20V19H18V20A1,1 0 0,0 19,21H20A1,1 0 0,0 21,20V12L18.92,6Z",car:"M6,11L7,7H17L18,11M18.92,6C18.71,5.4 18.14,5 17.5,5H6.5C5.86,5 5.29,5.4 5.08,6L3,12V20A1,1 0 0,0 4,21H5A1,1 0 0,0 6,20V18H18V20A1,1 0 0,0 19,21H20A1,1 0 0,0 21,20V12L18.92,6M7,16H5V14H7V16M19,16H17V14H19V16M14,16H10V14H14V16Z",bell:"M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",pencil:"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",trash:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",checkCircle:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z",clock:"M21 11.11V5C21 3.9 20.11 3 19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.11 3.9 21 5 21H11.11C12.37 22.24 14.09 23 16 23C19.87 23 23 19.87 23 16C23 14.09 22.24 12.37 21 11.11M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M5 19V5H7V7H17V5H19V9.68C18.09 9.25 17.08 9 16 9C12.13 9 9 12.13 9 16C9 17.08 9.25 18.09 9.68 19H5M16 21C13.24 21 11 18.76 11 16S13.24 11 16 11 21 13.24 21 16 18.76 21 16 21M16.5 16.25L19.36 17.94L18.61 19.16L15 17V12H16.5V16.25Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",menu:"M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",dots:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",chevronDown:"M7,10L12,15L17,10H7Z",calendar:"M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z",swap:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",listImport:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",upload:"M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z",cog:"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",offline:"M19.8 22.6L17.15 20H6.5Q4.2 20 2.6 18.4T1 14.5Q1 12.58 2.19 11.08 3.38 9.57 5.25 9.15 5.33 8.95 5.4 8.76 5.5 8.57 5.55 8.35L1.4 4.2L2.8 2.8L21.2 21.2M6.5 18H15.15L7.1 9.95Q7.05 10.23 7.03 10.5 7 10.73 7 11H6.5Q5.05 11 4.03 12.03 3 13.05 3 14.5 3 15.95 4.03 17 5.05 18 6.5 18M11.13 14M21.6 18.75L20.15 17.35Q20.58 17 20.79 16.54 21 16.08 21 15.5 21 14.45 20.27 13.73 19.55 13 18.5 13H17V11Q17 8.93 15.54 7.46 14.08 6 12 6 11.33 6 10.7 6.16 10.07 6.33 9.5 6.68L8.05 5.23Q8.93 4.63 9.91 4.31 10.9 4 12 4 14.93 4 16.96 6.04 19 8.07 19 11 20.73 11.2 21.86 12.5 23 13.78 23 15.5 23 16.5 22.63 17.31 22.25 18.15 21.6 18.75M14.83 12.03Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",lock:"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",stroller:"M13,2V10H21A8,8 0 0,0 13,2M19.32,15.89C20.37,14.54 21,12.84 21,11H6.44L5.5,9H2V11H4.22C4.22,11 6.11,15.07 6.34,15.42C5.24,16 4.5,17.17 4.5,18.5A3.5,3.5 0 0,0 8,22C9.76,22 11.22,20.7 11.46,19H13.54C13.78,20.7 15.24,22 17,22A3.5,3.5 0 0,0 20.5,18.5C20.5,17.46 20.04,16.53 19.32,15.89M8,20A1.5,1.5 0 0,1 6.5,18.5A1.5,1.5 0 0,1 8,17A1.5,1.5 0 0,1 9.5,18.5A1.5,1.5 0 0,1 8,20M17,20A1.5,1.5 0 0,1 15.5,18.5A1.5,1.5 0 0,1 17,17A1.5,1.5 0 0,1 18.5,18.5A1.5,1.5 0 0,1 17,20Z",clothing:"M12 4A3.5 3.5 0 0 0 8.5 7.5H10.5A1.5 1.5 0 0 1 12 6A1.5 1.5 0 0 1 13.5 7.5A1.5 1.5 0 0 1 12 9C11.45 9 11 9.45 11 10V11.75L2.4 18.2A1 1 0 0 0 3 20H21A1 1 0 0 0 21.6 18.2L13 11.75V10.85A3.5 3.5 0 0 0 15.5 7.5A3.5 3.5 0 0 0 12 4M12 13.5L18 18H6Z",shoes:"M2 15C2 15 2 12 4 12C4.68 12 5.46 11.95 6.28 11.82C7.2 12.54 8.5 13 10 13H10.25L8.56 11.29C8.91 11.18 9.25 11.05 9.59 10.91L11.5 12.82C11.89 12.74 12.25 12.63 12.58 12.5L10.55 10.45C10.85 10.28 11.14 10.11 11.43 9.91L13.5 12C13.8 11.79 14.04 11.56 14.25 11.32L12.22 9.29C12.46 9.07 12.7 8.83 12.92 8.58L14.79 10.45C14.91 10.14 15 9.83 15 9.5C15 8.65 14.55 7.89 13.84 7.28C13.89 7.19 13.95 7.1 14 7L15.53 6.23C16.38 7.17 18.14 7.84 20.25 7.97L20.3 8H21C21 8 22 9 22 12.5C22 13.07 22 13.57 21.96 14H19C17.9 14 16.58 14.26 15.3 14.5C14.12 14.76 12.9 15 12 15H2M21 17C21 17 21.58 17 21.86 15H19C17 15 14 16 12 16H2.28C2.62 16.6 3.26 17 4 17H21Z",accessories:"M7,17H4C2.38,17 0.96,15.74 0.76,14.14L0.26,11.15C0.15,10.3 0.39,9.5 0.91,8.92C1.43,8.34 2.19,8 3,8H9C9.83,8 10.58,8.35 11.06,8.96C11.17,9.11 11.27,9.27 11.35,9.45C11.78,9.36 12.22,9.36 12.64,9.45C12.72,9.27 12.82,9.11 12.94,8.96C13.41,8.35 14.16,8 15,8H21C21.81,8 22.57,8.34 23.09,8.92C23.6,9.5 23.84,10.3 23.74,11.11L23.23,14.18C23.04,15.74 21.61,17 20,17H17C15.44,17 13.92,15.81 13.54,14.3L12.64,11.59C12.26,11.31 11.73,11.31 11.35,11.59L10.43,14.37C10.07,15.82 8.56,17 7,17Z",toiletries:"M17.86 1.5L12.91 6.43L15.03 8.55L16.09 7.5L15.03 6.43L17.86 3.6L18.92 4.66L20 3.6M21.4 3.6L15.56 9.44L13.43 10.15L3 20.57L4.43 22L10.08 16.33L14.33 20.57L18.57 16.33L14.33 12.09L14.5 11.9L16.63 11.19L21.4 6.43C22.18 5.65 22.18 4.38 21.4 3.6M6.55 4.31L2.31 8.55L7.26 13.5L11.5 9.26M18.22 18.1L16.09 20.22L17.5 21.63L19.63 19.5Z",health:"M10,3L8,5V7H5C3.85,7 3.12,8 3,9L2,19C1.88,20 2.54,21 4,21H20C21.46,21 22.12,20 22,19L21,9C20.88,8 20.06,7 19,7H16V5L14,3H10M10,5H14V7H10V5M11,10H13V13H16V15H13V18H11V15H8V13H11V10Z",baby:"M11.28 2.8L10.78 3.3C9.44 2.55 7.84 2.4 6.41 2.87L6.33 2.8C5.36 1.82 3.77 1.82 2.8 2.8S1.82 5.36 2.8 6.33L2.87 6.41C2.4 7.84 2.55 9.44 3.3 10.78L2.8 11.28C2.21 11.87 2.21 12.81 2.8 13.4L4.21 14.82C4.8 15.4 5.74 15.4 6.33 14.82L6.68 14.46L13.76 21.53C14.34 22.12 15.29 22.12 15.88 21.53L21.53 15.88C22.12 15.29 22.12 14.34 21.53 13.75L14.46 6.68L14.82 6.33C15.4 5.74 15.4 4.8 14.82 4.21L13.4 2.79C12.82 2.21 11.87 2.21 11.28 2.8M4.25 7.05C4.33 6.71 4.47 6.38 4.66 6.07L3.86 5.27C3.75 5.16 3.67 5.04 3.63 4.9C3.5 4.56 3.57 4.14 3.86 3.86S4.56 3.5 4.9 3.63C5.04 3.67 5.16 3.75 5.27 3.86L6.07 4.66C6.38 4.47 6.71 4.33 7.05 4.25C7.91 4 8.83 4.06 9.65 4.42L4.42 9.65C4.06 8.83 4 7.91 4.25 7.05M20.47 14.82L14.82 20.47L7.75 13.4L13.4 7.75L20.47 14.82M13.76 5.27L5.27 13.76L3.86 12.34L12.34 3.86L13.76 5.27M14.82 11.63L11.63 14.82L10.57 13.76L13.76 10.57L14.82 11.63M16.94 13.76L13.76 16.94L12.69 15.88L15.88 12.69L16.94 13.76Z",kids:"M15.75 19.13C14.92 19.13 14.25 18.29 14.25 17.25C14.25 16.22 14.92 15.38 15.75 15.38C16.58 15.38 17.25 16.22 17.25 17.25C17.25 18.29 16.58 19.13 15.75 19.13M12 11.25C10.76 11.25 9.75 10.41 9.75 9.38C9.75 8.34 10.76 7.5 12 7.5C13.24 7.5 14.25 8.34 14.25 9.38C14.25 10.41 13.24 11.25 12 11.25M8.25 19.13C7.42 19.13 6.75 18.29 6.75 17.25C6.75 16.22 7.42 15.38 8.25 15.38C9.08 15.38 9.75 16.22 9.75 17.25C9.75 18.29 9.08 19.13 8.25 19.13M12 8.25C12.41 8.25 12.75 8.59 12.75 9C12.75 9.41 12.41 9.75 12 9.75C11.59 9.75 11.25 9.41 11.25 9C11.25 8.59 11.59 8.25 12 8.25M18.75 12C18.43 12 18.12 12.07 17.84 12.2C17.36 11.59 16.71 11.07 15.93 10.67C16.5 9.87 16.84 8.9 16.84 7.85C16.84 7.83 16.84 7.81 16.84 7.79C17.93 7.56 18.75 6.59 18.75 5.42C18.75 4.09 17.66 3 16.33 3C15.64 3 15 3.29 14.58 3.75C13.83 3.28 12.95 3 12 3C11.05 3 10.16 3.28 9.42 3.75C9 3.29 8.36 3 7.67 3C6.34 3 5.25 4.09 5.25 5.42C5.25 6.58 6.07 7.55 7.15 7.79C7.15 7.81 7.15 7.83 7.15 7.85C7.15 8.9 7.5 9.88 8.06 10.67C7.29 11.07 6.64 11.59 6.16 12.2C5.88 12.07 5.57 12 5.25 12C4 12 3 13 3 14.25C3 15.5 4 16.5 5.25 16.5C5.27 16.5 5.29 16.5 5.31 16.5C5.27 16.74 5.25 17 5.25 17.25C5.25 19.32 6.59 21 8.25 21C9.26 21 10.15 20.37 10.7 19.41C11.12 19.47 11.55 19.5 12 19.5C12.45 19.5 12.88 19.47 13.3 19.41C13.85 20.37 14.74 21 15.75 21C17.41 21 18.75 19.32 18.75 17.25C18.75 17 18.73 16.74 18.69 16.5C18.71 16.5 18.73 16.5 18.75 16.5C20 16.5 21 15.5 21 14.25C21 13 20 12 18.75 12",electronics:"M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",documents:"M6,2A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2H6M6,4H13V9H18V20H6V4M8,12V14H16V12H8M8,16V18H13V16H8Z",beach:"M15,18.54C17.13,18.21 19.5,18 22,18V22H5C5,21.35 8.2,19.86 13,18.9V12.4C12.16,12.65 11.45,13.21 11,13.95C10.39,12.93 9.27,12.25 8,12.25C6.73,12.25 5.61,12.93 5,13.95C5.03,10.37 8.5,7.43 13,7.04V7A1,1 0 0,1 14,6A1,1 0 0,1 15,7V7.04C19.5,7.43 22.96,10.37 23,13.95C22.39,12.93 21.27,12.25 20,12.25C18.73,12.25 17.61,12.93 17,13.95C16.55,13.21 15.84,12.65 15,12.39V18.54M7,2A5,5 0 0,1 2,7V2H7Z",winter:"M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z",camping:"M4,6C4,7.19 4.39,8.27 5,9A3,3 0 0,1 2,6A3,3 0 0,1 5,3C4.39,3.73 4,4.81 4,6M2,21V19H4.76L12,4.78L19.24,19H22V21H2M12,9.19L7,19H17L12,9.19Z",bedding:"M19,7H11V14H3V5H1V20H3V17H21V20H23V11A4,4 0 0,0 19,7M7,13A3,3 0 0,0 10,10A3,3 0 0,0 7,7A3,3 0 0,0 4,10A3,3 0 0,0 7,13Z",games:"M19 2L14 6.5V17.5L19 13V2M6.5 5C4.55 5 2.45 5.4 1 6.5V21.16C1 21.41 1.25 21.66 1.5 21.66C1.6 21.66 1.65 21.59 1.75 21.59C3.1 20.94 5.05 20.5 6.5 20.5C8.45 20.5 10.55 20.9 12 22C13.35 21.15 15.8 20.5 17.5 20.5C19.15 20.5 20.85 20.81 22.25 21.56C22.35 21.61 22.4 21.59 22.5 21.59C22.75 21.59 23 21.34 23 21.09V6.5C22.4 6.05 21.75 5.75 21 5.5V19C19.9 18.65 18.7 18.5 17.5 18.5C15.8 18.5 13.35 19.15 12 20V6.5C10.55 5.4 8.45 5 6.5 5Z",kitchen:"M11,9H9V2H7V9H5V2H3V9C3,11.12 4.66,12.84 6.75,12.97V22H9.25V12.97C11.34,12.84 13,11.12 13,9V2H11V9M16,6V14H18.5V22H21V2C18.24,2 16,4.24 16,6Z",pets:"M8.35,3C9.53,2.83 10.78,4.12 11.14,5.9C11.5,7.67 10.85,9.25 9.67,9.43C8.5,9.61 7.24,8.32 6.87,6.54C6.5,4.77 7.17,3.19 8.35,3M15.5,3C16.69,3.19 17.35,4.77 17,6.54C16.62,8.32 15.37,9.61 14.19,9.43C13,9.25 12.35,7.67 12.72,5.9C13.08,4.12 14.33,2.83 15.5,3M3,7.6C4.14,7.11 5.69,8 6.5,9.55C7.26,11.13 7,12.79 5.87,13.28C4.74,13.77 3.2,12.89 2.41,11.32C1.62,9.75 1.9,8.08 3,7.6M21,7.6C22.1,8.08 22.38,9.75 21.59,11.32C20.8,12.89 19.26,13.77 18.13,13.28C17,12.79 16.74,11.13 17.5,9.55C18.31,8 19.86,7.11 21,7.6M19.33,18.38C19.37,19.32 18.65,20.36 17.79,20.75C16,21.57 13.88,19.87 11.89,19.87C9.9,19.87 7.76,21.64 6,20.75C5,20.26 4.31,18.96 4.44,17.88C4.62,16.39 6.41,15.59 7.47,14.5C8.88,13.09 9.88,10.44 11.89,10.44C13.89,10.44 14.95,13.05 16.3,14.5C17.41,15.72 19.26,16.75 19.33,18.38Z",sports:"M2.34,14.63C2.94,14.41 3.56,14.3 4.22,14.3C5.56,14.3 6.73,14.72 7.73,15.56L4.59,18.7C3.53,17.5 2.78,16.13 2.34,14.63M15.56,9.8C17.53,11.27 19.66,11.63 21.94,10.88C21.97,11.09 22,11.47 22,12C22,13.03 21.75,14.18 21.28,15.45C20.81,16.71 20.23,17.73 19.55,18.5L13.22,12.19L15.56,9.8M8.77,16.64C9.83,18.17 10.05,19.84 9.42,21.66C8,21.25 6.73,20.61 5.67,19.73L8.77,16.64M12.19,13.22L18.5,19.55C16.33,21.45 13.78,22.25 10.88,21.94C11.09,21.28 11.2,20.56 11.2,19.78C11.2,19.16 11.06,18.43 10.78,17.6C10.5,16.77 10.17,16.09 9.8,15.56L12.19,13.22M8.81,14.5C7.88,13.67 6.8,13.15 5.58,12.91C4.36,12.68 3.19,12.75 2.06,13.13C2.03,12.91 2,12.53 2,12C2,10.97 2.25,9.82 2.72,8.55C3.19,7.29 3.77,6.27 4.45,5.5L11.11,12.19L8.81,14.5M15.56,7.73C14.22,6.08 13.91,4.28 14.63,2.34C15.25,2.5 15.96,2.8 16.76,3.26C17.55,3.71 18.2,4.16 18.7,4.59L15.56,7.73M21.66,9.38C21.06,9.59 20.44,9.7 19.78,9.7C18.69,9.7 17.64,9.38 16.64,8.72L19.73,5.67C20.61,6.77 21.25,8 21.66,9.38M12.19,11.11L5.5,4.45C7.67,2.55 10.22,1.75 13.13,2.06C12.91,2.72 12.8,3.44 12.8,4.22C12.8,4.94 12.96,5.75 13.29,6.66C13.62,7.56 14,8.28 14.5,8.81L12.19,11.11Z",other:"M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L10.11,5.22L16,8.61L17.96,7.5L12,4.15M6.04,7.5L12,10.85L13.96,9.75L8.08,6.35L6.04,7.5M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z"};var Oa=["ha-menu-button","ha-card","ha-button","ha-icon-button","ha-svg-icon","ha-adaptive-dialog","ha-input","ha-input-search","ha-select","ha-checkbox","ha-switch","ha-dropdown","ha-dropdown-item","ha-spinner","ha-alert","ha-filter-chip"],N=i=>customElements.get(i)!==void 0;async function vi(i=1500){let n=Oa.map(r=>customElements.whenDefined(r)),e,t=new Promise(r=>{e=window.setTimeout(r,i)});await Promise.race([Promise.all(n),t]),clearTimeout(e)}function P(i,n){return d`<svg
    class="icon"
    slot=${ne(n)}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d=${Mt[i]}></path>
  </svg>`}function K(i){let{label:n,onClick:e,disabled:t=!1,slot:r}=i;return N("ha-icon-button")?d`<ha-icon-button
        slot=${ne(r)}
        .path=${Mt[i.icon]}
        .label=${n}
        .disabled=${t}
        @click=${e}
      ></ha-icon-button>`:d`<button
        type="button"
        class="icon-button"
        slot=${ne(r)}
        title=${n}
        aria-label=${n}
        ?disabled=${t}
        @click=${e}
      >
        ${P(i.icon)}
      </button>`}function E(i){let{label:n,onClick:e,look:t="accent",danger:r,disabled:s=!1}=i,a=i.icon?P(i.icon,"start"):u;return N("ha-button")?d`<ha-button
        class=${ne(i.className)}
        slot=${ne(i.slot)}
        .appearance=${t}
        .variant=${r?"danger":"brand"}
        .disabled=${s}
        @click=${e}
        >${a}${n}</ha-button
      >`:d`<button
        type="button"
        class="button ${t} ${r?"danger":""} ${i.className??""}"
        slot=${ne(i.slot)}
        ?disabled=${s}
        @click=${e}
      >
        ${a}${n}
      </button>`}var yi=i=>i.currentTarget.value,bi=i=>i.currentTarget.checked;function B(i){let{label:n,value:e,hint:t,error:r,required:s=!1}=i,a=i.type??"text",o=c=>i.onInput(yi(c)),l=!N("ha-input")||a==="datetime-local";return a==="search"&&N("ha-input-search")?d`<ha-input-search
      appearance="outlined"
      .placeholder=${n}
      .accessibleLabel=${n}
      .value=${S(e)}
      @input=${o}
    ></ha-input-search>`:l?d`<label class="field ${i.className??""}">
        <span>${n}</span>
        <input
          type=${a}
          .value=${S(e)}
          maxlength=${ne(i.maxLength)}
          min=${ne(i.min)}
          max=${ne(i.max)}
          ?required=${s}
          ?autofocus=${i.autofocus}
          aria-invalid=${r?"true":"false"}
          @input=${o}
        />
        ${r??t?d`<small class=${r?"error":""}
                >${r??t}</small
              >`:u}
      </label>`:d`<ha-input
        class=${ne(i.className)}
        .label=${n}
        .value=${S(e)}
        .type=${a}
        .hint=${t??""}
        .maxlength=${i.maxLength}
        .min=${i.min}
        .max=${i.max}
        .required=${s}
        .invalid=${r!==void 0}
        .validationMessage=${r??""}
        ?autofocus=${i.autofocus}
        @input=${o}
      ></ha-input>`}function De(i){let{label:n,value:e,onChange:t}=i;return N("ha-select")?d`<ha-select
        .label=${n}
        .value=${e}
        .options=${i.options}
        @selected=${r=>t(r.detail.value)}
      ></ha-select>`:d`<label class="field">
        <span>${n}</span>
        <select @change=${r=>t(yi(r))}>
          ${i.options.some(r=>r.value===e)?u:d`<option value="" selected disabled hidden></option>`}
          ${i.options.map(r=>d`<option value=${r.value} ?selected=${r.value===e}>
                ${r.label}
              </option>`)}
        </select>
      </label>`}function Te(i){let{name:n,checked:e,disabled:t=!1,indeterminate:r=!1}=i,s=o=>i.onChange(bi(o)),a=d`<span class=${i.label?"":"visually-hidden"}
    >${i.label??n}</span
  >`;return N("ha-checkbox")?d`<ha-checkbox
        .checked=${S(e)}
        .indeterminate=${r}
        .disabled=${t}
        @change=${s}
        >${a}</ha-checkbox
      >`:d`<label class="check">
        <input
          type="checkbox"
          .checked=${S(e)}
          .indeterminate=${r}
          ?disabled=${t}
          @change=${s}
        />${a}
      </label>`}function It(i){let{label:n,hint:e,checked:t}=i,r=a=>i.onChange(bi(a)),s=d`<span class="toggle-text"
    >${n}${e?d`<small>${e}</small>`:u}</span
  >`;return N("ha-switch")?d`<ha-switch
        class="toggle"
        .checked=${S(t)}
        @change=${r}
        >${s}</ha-switch
      >`:d`<label class="toggle check">
        <input
          type="checkbox"
          role="switch"
          .checked=${S(t)}
          @change=${r}
        />${s}
      </label>`}function V(i){let{label:n,selected:e,onClick:t}=i;return N("ha-filter-chip")?d`<ha-filter-chip
        .label=${n}
        .selected=${S(e)}
        @click=${t}
      ></ha-filter-chip>`:d`<button
        type="button"
        class="chip"
        aria-pressed=${e}
        @click=${t}
      >
        ${n}
      </button>`}function J(i){let{label:n,items:e}=i;return!N("ha-dropdown")||!N("ha-dropdown-item")?d`<details class="menu">
      <summary aria-label=${n} title=${n}>${P("dots")}</summary>
      <div class="menu-items">
        ${e.map(t=>d`<button
              type="button"
              class=${t.danger?"danger":""}
              @click=${r=>{r.currentTarget.closest("details").removeAttribute("open"),t.onSelect()}}
            >
              ${P(t.icon)}${t.label}
            </button>`)}
      </div>
    </details>`:d`<ha-dropdown
    @wa-select=${t=>e[Number(t.detail.item.value)]?.onSelect()}
  >
    ${i.trigger??K({icon:"dots",label:n,slot:"trigger"})}
    ${e.map((t,r)=>d`<ha-dropdown-item
          .value=${String(r)}
          .variant=${t.danger?"danger":"default"}
          .selected=${t.selected??!1}
        >
          ${P(t.icon,"icon")}${t.label}
        </ha-dropdown-item>`)}
  </ha-dropdown>`}function L(i,n=""){return N("ha-card")?d`<ha-card class=${n}>${i}</ha-card>`:d`<div class="card ${n}">${i}</div>`}function Pe(i){let{text:n,type:e="info",action:t=u}=i;return N("ha-alert")?d`<ha-alert .alertType=${e}>${n}${t}</ha-alert>`:d`<div class="alert ${e}" role="alert">${n}${t}</div>`}function ki(i){return N("ha-spinner")?d`<ha-spinner aria-label=${i}></ha-spinner>`:d`<p role="status">${i}</p>`}var z=x`
  :host {
    display: block;
    color: var(--primary-text-color);
    font-size: var(--ha-font-size-m, 14px);
    line-height: var(--ha-line-height-normal, 1.6);
    --gap: var(--ha-space-4, 16px);
  }
  * {
    box-sizing: border-box;
  }
  [hidden] {
    display: none !important;
  }
  .icon {
    width: 24px;
    height: 24px;
    flex: none;
    fill: currentColor;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  h2,
  h3 {
    margin: 0;
    font-size: var(--ha-font-size-l, 16px);
    font-weight: var(--ha-font-weight-medium, 500);
  }
  p {
    margin: 0;
  }
  small,
  .secondary {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-m, 14px);
  }
  .strong {
    color: var(--primary-color);
    font-weight: var(--ha-font-weight-medium, 500);
  }
  .warn {
    color: var(--warning-color);
    font-weight: var(--ha-font-weight-medium, 500);
  }

  /* The page */
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    padding: var(--gap) var(--gap) 96px;
  }
  .page.thin {
    max-width: 640px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: var(--gap);
  }
  .section-title {
    padding: var(--ha-space-2, 8px) var(--ha-space-1, 4px) 0;
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ha-space-3, 12px);
    padding: 48px 24px;
    text-align: center;
  }
  .empty > .icon {
    width: 48px;
    height: 48px;
    color: var(--secondary-text-color);
  }
  .add {
    position: fixed;
    z-index: 1;
    inset-inline-end: calc(16px + var(--safe-area-inset-right, 0px));
    bottom: calc(16px + var(--sl-bottom, 0px));
    --ha-button-height: 48px;
    --ha-button-box-shadow: var(--ha-box-shadow-l, 0 4px 12px #0004);
  }

  /* Rows */
  .card,
  ha-card {
    display: block;
    overflow: hidden;
  }
  .card {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color, #fff);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    display: flex;
    align-items: center;
    min-height: 56px;
    padding-inline-end: var(--ha-space-2, 8px);
  }
  .rows > .row + .row {
    border-top: 1px solid var(--divider-color);
  }
  .main {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--gap);
    min-width: 0;
    min-height: 56px;
    padding: 10px var(--gap);
    border: none;
    color: inherit;
    background: none;
    font: inherit;
    text-align: start;
    text-decoration: none;
  }
  a.main,
  button.main {
    cursor: pointer;
  }
  .check-space {
    display: flex;
    justify-content: center;
    width: 40px;
    margin-inline-start: var(--ha-space-2, 8px);
  }
  .check-space + .main {
    padding-inline-start: var(--ha-space-2, 8px);
  }
  a.main:hover,
  button.main:hover {
    background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04);
  }
  :is(a, button, summary):focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .name {
    font-size: var(--ha-font-size-l, 16px);
  }
  .badge {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .bar {
    height: 6px;
    margin-top: 6px;
    border-radius: 3px;
    overflow: hidden;
    background: color-mix(
      in srgb,
      var(--secondary-text-color) 25%,
      transparent
    );
  }
  .bar > div {
    height: 100%;
    border-radius: 3px;
    background: var(--primary-color);
  }
  /* At the top of the page of a suitcase or of an item. */
  .head {
    display: flex;
    align-items: center;
    gap: var(--gap);
    padding: var(--gap) 4px var(--gap) var(--gap);
  }
  /* A menu goes out of its card. */
  .menu-card {
    overflow: visible;
  }
  .muted {
    color: var(--secondary-text-color);
  }

  /* Forms */
  .form {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
    /* Room for the outline of the focused field. */
    padding-top: 2px;
  }
  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--ha-space-2, 8px);
    width: 100%;
  }
  .footer .far {
    margin-inline-end: auto;
  }
  ha-filter-chip {
    --selected: color-mix(in srgb, var(--primary-color) 22%, transparent);
    --ha-filter-chip-selected-container-color: var(--selected);
    /* Its name in Home Assistant 2026.10. */
    --md-filter-chip-selected-container-color: var(--selected);
  }
  ha-filter-chip[selected] {
    --ha-chip-label-color: var(--primary-color);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ha-space-2, 8px);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field input,
  .field select {
    width: 100%;
    min-height: 48px;
    padding: 0 12px;
    border: 1px solid var(--ha-color-border-neutral-normal, #888);
    border-radius: var(--ha-border-radius-md, 8px);
    color: inherit;
    background: var(--card-background-color, #fff);
    font: inherit;
    font-size: 16px;
    color-scheme: light dark;
  }
  .error {
    color: var(--error-color);
  }
  .toggle {
    display: flex;
    justify-content: flex-start;
    /* Its width would otherwise follow its text, and the form center it. */
    width: 100%;
    align-items: center;
    min-height: 48px;
  }
  /* Home Assistant 2026.10 only leaves room for one line. */
  ha-switch.toggle::part(base) {
    height: auto;
  }
  .toggle-text {
    display: flex;
    flex: 1;
    text-align: start;
    flex-direction: column;
  }
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap);
    min-height: 48px;
  }

  /* Only where Home Assistant has no element */
  .button,
  .chip,
  .icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 20px;
    color: var(--primary-color);
    background: none;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
  .button.accent,
  .chip[aria-pressed="true"] {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color);
  }
  .button.outlined,
  .chip {
    border-color: var(--divider-color);
  }
  .button.danger {
    color: var(--error-color);
  }
  .icon-button {
    width: 48px;
    height: 48px;
    padding: 0;
    color: inherit;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 40px;
  }
  .check input {
    width: 20px;
    height: 20px;
    accent-color: var(--primary-color);
  }
  .menu {
    position: relative;
  }
  .menu summary {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    list-style: none;
    cursor: pointer;
  }
  .menu-items {
    position: absolute;
    z-index: 3;
    inset-inline-end: 0;
    min-width: 200px;
    border: 1px solid var(--divider-color);
    border-radius: 12px;
    background: var(--card-background-color, #fff);
  }
  .menu-items button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 48px;
    padding: 0 16px;
    border: none;
    color: inherit;
    background: none;
    font: inherit;
  }
  .alert {
    padding: 12px 16px;
    border-inline-start: 4px solid var(--warning-color);
    background: var(--card-background-color, #fff);
  }
`;var fn=["suitcases","items","people","trunk","reminders"];function xi(i,n){let[e="",t=null]=i.path.split("/").filter(Boolean);return{page:[...fn,"settings"].includes(e)?e:"suitcases",id:t&&decodeURIComponent(t),query:new URLSearchParams(n)}}function wi(i,n,e={}){let t=i.parentElement?.navigate;if(t){t(n,e);return}e.replace?history.replaceState(history.state,"",n):history.pushState(null,"",n),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e.replace??!1}}))}var Ht=["clothing","shoes","accessories","toiletries","health","baby","kids","electronics","documents","beach","winter","camping","bedding","games","kitchen","pets","sports","other"];function lt(i){return Ht.find(n=>n===i)??"other"}function dt(i,n){let e=lt(n);return i(`category${e[0].toUpperCase()}${e.slice(1)}`)}function ct(i){let n=lt(i);return d`<span class="badge"
    >${n in Mt?P(n):u}</span
  >`}function ut(i,n){let{name:e,plannedQuantity:t}=n;return t>1?i("itemTimes",{name:e,count:t}):e}function de(i,n){return n.owner?.name??i("ownerShared")}function gn(i,n){let e=n.packedQuantity-n.plannedQuantity;return n.remaining>0?d`<span class="strong"
      >${i("remaining",{count:n.remaining})}</span
    >`:e>0?d`<span class="warn">${i("excess",{count:e})}</span>`:d`<span class="muted">${i("packedAll")}</span>`}function Dt(i){let n=e=>i.reduce((t,r)=>t+e(r),0);return{planned:n(e=>e.plannedQuantity),remaining:n(e=>e.remaining)}}function Fe(i,n,e){let t=e>0?Math.round(100*n/e):0;return d`<div
    class="bar"
    role="progressbar"
    aria-label=${i}
    aria-valuenow=${t}
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div style="width:${t}%"></div>
  </div>`}function vn(i,n){let e=i.items.flatMap(a=>{let o=a.packed.find(l=>l.suitcase.id===n);return o?[{item:a,quantity:o.quantity}]:[]}),t=i.items.filter(a=>a.remaining>0&&!a.isLoose),r=a=>a.plannedSuitcase?.id===n,s=t.filter(r);return{inside:e,pieces:e.reduce((a,o)=>a+o.quantity,0),expected:s,expectedPieces:Dt(s).remaining,others:t.filter(a=>!r(a))}}function mt(i,n){if(n.label)return n.label;if(n.items.length>0){let e=n.items.map(t=>t.owner?`${t.name} (${t.owner.name})`:t.name);return i("reminderTake",{items:e.join(", ")})}return i(n.onlyIfMissing?"reminderMissingName":"reminderUnnamed")}var O=class extends C{constructor(){super(...arguments);this.onChange=()=>this.requestUpdate()}static{this.styles=z}get data(){return this.list.snapshot}get canWrite(){return this.list.info.canWrite}connectedCallback(){super.connectedCallback(),this.listen(this.list)}disconnectedCallback(){super.disconnectedCallback(),this.listen(void 0)}willUpdate(e){e.has("list")&&this.isConnected&&this.listen(this.list)}listen(e){this.heard!==e&&(this.heard?.removeEventListener("change",this.onChange),this.heard=e,e?.addEventListener("change",this.onChange))}go(e,t=!1){this.fire("sl-navigate",{path:e,replace:t})}leave(){this.fire("sl-back",void 0)}toast(e,t){this.fire("sl-toast",{message:e,undo:t})}write(e,t){try{let r=e();return t!==void 0&&this.toast(t,typeof r=="function"?r:void 0),!0}catch{return this.toast(this.t("notSaved")),!1}}fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}};m([f({attribute:!1})],O.prototype,"hass",2),m([f({attribute:!1})],O.prototype,"lists",2),m([f({attribute:!1})],O.prototype,"list",2),m([f({attribute:!1})],O.prototype,"t",2);var Ma="./catalog/",Ia=["de","en","es","fr","it","nl","pl","pt"];var Kn=new Map;function Ti(i){let n=i.split("-")[0].toLowerCase(),e=Ia.includes(n)?n:"en",t=Kn.get(e);return t||(t=Ha(e).catch(()=>(Kn.delete(e),[])),Kn.set(e,t)),t}async function Ha(i){let n=async r=>{let s=await fetch(new URL(Ma+r,import.meta.url));if(!s.ok)throw new Error(`${r}: ${s.status}`);return await s.json()},[e,t]=await Promise.all([n("articles.json"),n(`labels_${i}.json`)]);return e.flatMap(({key:r,category:s})=>{let a=t[r];if(!a)return[];let o=[a.label,...a.synonyms].map(je);return[{key:r,category:s,label:a.label,words:o}]})}function je(i){return i.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim()}var Pi=(i,n)=>je(i)===je(n);function Ei(i,n){let e=je(n);if(e.length<2)return[];let t=({words:r})=>r.some(s=>s.startsWith(e))?0:r.some(s=>s.includes(` ${e}`))?1:r.some(s=>s.includes(e))?2:3;return i.map(r=>({article:r,rank:t(r)})).filter(r=>r.rank<3).sort((r,s)=>r.rank-s.rank).slice(0,6).map(r=>r.article)}var ve=class extends C{constructor(){super(...arguments);this.heading="";this.sticky=!1;this.isOpen=!1;this.hasEntry=!1;this.isDone=!1;this.focusFirst=()=>{let e=this.querySelector("[autofocus]");requestAnimationFrame(()=>{let{focused:t}=this;(t===this||!this.contains(t))&&e?.focus()})};this.onBack=()=>{this.hasEntry=!1,this.close()};this.onClosed=e=>{e.target!==e.currentTarget||this.isDone||(this.isDone=!0,this.dropEntry(),this.dispatchEvent(new CustomEvent("sl-closed")))}}connectedCallback(){super.connectedCallback(),history.pushState({...history.state,slDialog:!0},""),this.hasEntry=!0,window.addEventListener("popstate",this.onBack)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("popstate",this.onBack),this.dropEntry()}firstUpdated(){this.plain?(this.plain.showModal(),this.focusFirst()):requestAnimationFrame(()=>this.isOpen=!0)}close(){this.plain?this.plain.close():this.isOpen=!1}get focused(){return this.getRootNode().activeElement}dropEntry(){this.hasEntry&&(this.hasEntry=!1,history.state?.slDialog&&history.back())}render(){return N("ha-adaptive-dialog")?d`<ha-adaptive-dialog
        .open=${this.isOpen}
        .headerTitle=${this.heading}
        .preventScrimClose=${this.sticky}
        @opened=${this.focusFirst}
        @after-show=${this.focusFirst}
        @closed=${this.onClosed}
      >
        <slot></slot>
        <slot name="footer" slot="footer"></slot>
      </ha-adaptive-dialog>`:d`<dialog aria-labelledby="heading" @close=${this.onClosed}>
      <h2 id="heading">${this.heading}</h2>
      <slot></slot>
      <slot name="footer"></slot>
    </dialog>`}};ve.styles=x`
    dialog {
      box-sizing: border-box;
      width: min(560px, calc(100vw - 32px));
      max-height: calc(100vh - 48px);
      padding: 24px;
      border: none;
      border-radius: var(--ha-border-radius-3xl, 24px);
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }
    h2 {
      margin: 0 0 16px;
      font-size: var(--ha-font-size-xl, 20px);
      font-weight: 500;
    }
  `,m([f()],ve.prototype,"heading",2),m([f({type:Boolean})],ve.prototype,"sticky",2),m([y()],ve.prototype,"isOpen",2),m([R("dialog")],ve.prototype,"plain",2),ve=m([w("sl-dialog")],ve);var ye=class extends C{constructor(){super(...arguments);this.label="";this.value=0;this.min=0}step(e){this.dispatchEvent(new CustomEvent("sl-step",{detail:e}))}render(){let{label:e,value:t,min:r}=this;return d`<div role="group" aria-label=${e}>
      ${K({icon:"minus",label:this.t("less",{label:e}),disabled:t<=r,onClick:()=>this.step(t-1)})}
      <output aria-live="polite">${t}</output>
      ${K({icon:"plus",label:this.t("moreOne",{label:e}),onClick:()=>this.step(t+1)})}
    </div>`}};ye.styles=[z,x`
      :host {
        flex: none;
      }
      div {
        display: flex;
        align-items: center;
      }
      output {
        min-width: 24px;
        font-size: var(--ha-font-size-l, 16px);
        text-align: center;
      }
    `],m([f({attribute:!1})],ye.prototype,"t",2),m([f()],ye.prototype,"label",2),m([f({type:Number})],ye.prototype,"value",2),m([f({type:Number})],ye.prototype,"min",2),ye=m([w("sl-stepper")],ye);var $i={name:"",nameIsCustom:!0,catalogKey:null,categoryKey:"other",ownerId:null,plannedQuantity:1,plannedSuitcaseId:null,isLoose:!1},D=class extends C{constructor(){super(...arguments);this.language="en";this.draft=$i;this.packNow=!0;this.added="";this.catalog=[]}willUpdate(){if(this.hasUpdated||!this.item)return;let{item:e}=this;this.draft={name:e.name,nameIsCustom:e.nameIsCustom,catalogKey:e.catalogKey,categoryKey:e.categoryKey,ownerId:e.owner?.id??null,plannedQuantity:e.plannedQuantity,plannedSuitcaseId:e.plannedSuitcase?.id??null,isLoose:e.isLoose??!1}}firstUpdated(){Ti(this.language).then(e=>this.catalog=e)}change(e){this.draft={...this.draft,...e}}rename(e){this.error=void 0,this.change({name:e,nameIsCustom:!0,catalogKey:null})}pick(e){this.error=void 0,this.change({name:e.label,nameIsCustom:!1,catalogKey:e.key,categoryKey:e.category})}save(e){let{draft:t,t:r,suitcase:s}=this;if(!t.name.trim()){this.error=r("errorNameBlank");return}try{let l=s&&!this.packNow?s.id:t.plannedSuitcaseId,c=this.list.saveItem({...t,plannedSuitcaseId:l,id:this.item?.id});s&&this.packNow&&this.list.pack(c,s.id,t.plannedQuantity)}catch{this.error=r("notSaved");return}if(!e){this.dialog.close();return}let{ownerId:a,plannedSuitcaseId:o}=t;this.draft={...$i,ownerId:a,plannedSuitcaseId:o},this.added=r("itemAdded",{name:t.name.trim()}),this.nameField?.focus()}render(){let{t:e,draft:t,item:r,suitcase:s}=this,{persons:a}=this.list.snapshot;return d`<sl-dialog
      sticky
      .heading=${e(r?"itemEdit":"itemNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${B({label:e("itemName"),value:t.name,error:this.error,maxLength:80,autofocus:!r,className:"name-field",onInput:o=>this.rename(o)})}
        ${this.renderSuggestions()}
        <div class="line">
          <span>${e("itemPlanned")}</span>
          <sl-stepper
            .t=${e}
            .label=${e("itemPlanned")}
            .value=${t.plannedQuantity}
            .min=${1}
            @sl-step=${o=>this.change({plannedQuantity:o.detail})}
          ></sl-stepper>
        </div>
        ${De({label:e("itemOwner"),value:t.ownerId??"",options:[{value:"",label:e("ownerShared")},...a.map(({id:o,name:l})=>({value:o,label:l}))],onChange:o=>this.change({ownerId:o||null})})}
        ${De({label:e("itemCategory"),value:lt(t.categoryKey),options:Ht.map(o=>({value:o,label:dt(e,o)})),onChange:o=>this.change({categoryKey:o})})}
        ${s?It({label:e("itemPackNow",{suitcase:s.name}),checked:this.packNow,onChange:o=>this.packNow=o}):this.renderPlace()}
      </div>
      <div slot="footer" class="footer">
        <span class="added" role="status">${this.added}</span>
        ${E({label:e(r?"cancel":"close"),look:"plain",onClick:()=>this.dialog.close()})}
        ${r?u:E({label:e("itemAddNext"),look:"filled",onClick:()=>this.save(!0)})}
        ${E({label:e(r?"save":"add"),onClick:()=>this.save(!1)})}
      </div>
    </sl-dialog>`}renderPlace(){let{t:e,draft:t}=this,{suitcases:r}=this.list.snapshot;return d`
      ${!t.isLoose&&r.length>0?d`<div>
              ${De({label:e("itemPlannedSuitcase"),value:t.plannedSuitcaseId??"",options:[{value:"",label:e("itemPlannedNone")},...r.map(({id:s,name:a})=>({value:s,label:a}))],onChange:s=>this.change({plannedSuitcaseId:s||null})})}
              <small class="hint">${e("itemPlannedHint")}</small>
            </div>`:u}
      ${It({label:e("itemLoose"),hint:e("looseHint"),checked:t.isLoose??!1,onChange:s=>this.change({isLoose:s})})}
    `}renderSuggestions(){let{draft:e,t}=this;if(!e.name.trim()||e.name===this.item?.name)return u;let r=this.list.snapshot.items.filter(a=>a.id!==this.item?.id&&Pi(a.name,e.name)).map(a=>de(t,a)),s=e.catalogKey?[]:Ei(this.catalog,e.name);return d`
      ${r.length>0?d`<p class="secondary">
              ${t("itemAlready",{owners:[...new Set(r)].join(", ")})}
            </p>`:u}
      ${s.length>0?d`<div class="chips">
              ${s.map(a=>V({label:a.label,selected:!1,onClick:()=>this.pick(a)}))}
            </div>`:u}
    `}};D.styles=[z,x`
      .added {
        flex: 1 1 100%;
        color: var(--success-color);
      }
      .added:empty {
        display: none;
      }
      .hint {
        display: block;
        padding: 4px 16px 0;
      }
    `],m([f({attribute:!1})],D.prototype,"list",2),m([f({attribute:!1})],D.prototype,"t",2),m([f()],D.prototype,"language",2),m([f({attribute:!1})],D.prototype,"item",2),m([f({attribute:!1})],D.prototype,"suitcase",2),m([y()],D.prototype,"draft",2),m([y()],D.prototype,"packNow",2),m([y()],D.prototype,"error",2),m([y()],D.prototype,"added",2),m([y()],D.prototype,"catalog",2),m([R("sl-dialog")],D.prototype,"dialog",2),m([R(".name-field")],D.prototype,"nameField",2),D=m([w("sl-item-dialog")],D);var Ci="shared",Ee=class extends O{constructor(){super(...arguments);this.query="";this.search="";this.isAdding=!1}get filters(){let e=new URLSearchParams(this.query);return{remaining:e.get("filter")==="remaining",owner:e.get("owner")}}setFilters(e,t){let r=new URLSearchParams;e&&r.set("filter","remaining"),t&&r.set("owner",t),this.go(r.size?`items?${r.toString()}`:"items",!0)}find(){let{remaining:e,owner:t}=this.filters,r=je(this.search);return this.data.items.filter(s=>(!e||s.remaining>0)&&(!t||(s.owner?.id??Ci)===t)&&(!r||je(s.name).includes(r)))}render(){let{t:e}=this,t=this.data.items.length>0;return d`<div class="page">
        ${t?this.renderList():this.renderEmpty()}
      </div>
      ${this.canWrite&&t?E({className:"add",icon:"plus",label:e("add"),onClick:()=>this.isAdding=!0}):u}
      ${this.isAdding?d`<sl-item-dialog
              .list=${this.list}
              .t=${e}
              .language=${this.hass.language}
              @sl-closed=${()=>this.isAdding=!1}
            ></sl-item-dialog>`:u}`}renderEmpty(){let{t:e}=this;return d`<div class="empty">
      ${P("checkList")}
      <p>${e("itemsEmpty")}</p>
      ${this.canWrite?d`<p class="secondary">${e("itemsEmptyHint")}</p>
              ${E({label:e("add"),icon:"plus",onClick:()=>this.isAdding=!0})}
              ${E({label:e("importText"),look:"plain",onClick:()=>this.go("settings/import")})}`:u}
    </div>`}renderList(){let{t:e}=this,t=this.find(),r=Ht.map(s=>({category:s,items:t.filter(a=>lt(a.categoryKey)===s)})).filter(s=>s.items.length>0);return d`
      ${B({label:e("itemsSearch"),type:"search",value:this.search,onInput:s=>this.search=s})}
      ${this.renderFilters()}
      ${r.length===0?d`<div class="empty">
              ${P("search")}
              <p>${e(this.search?"itemsNotFound":"itemsNoneHere")}</p>
            </div>`:r.map(({category:s,items:a})=>d`<section>
                  <h2 class="section-title">${dt(e,s)}</h2>
                  ${L(d`<ul class="rows">
                      ${a.map(o=>this.renderItem(o))}
                    </ul>`)}
                </section>`)}
    `}renderFilters(){let{t:e}=this,{remaining:t,owner:r}=this.filters,{persons:s}=this.data,a=(o,l)=>V({label:l,selected:r===o,onClick:()=>this.setFilters(t,r===o?null:o)});return d`<div class="chips" role="group" aria-label=${e("itemsFilters")}>
      ${V({label:e("toPack"),selected:t,onClick:()=>this.setFilters(!t,r)})}
      ${s.map(({id:o,name:l})=>a(o,l))}
      ${s.length>0?a(Ci,e("ownerShared")):u}
    </div>`}renderItem(e){let{t}=this,r=e.isLoose?[t("looseTitle")]:e.packed.map(({suitcase:o,quantity:l})=>e.plannedQuantity>1?`${o.name} (${l})`:o.name),s=e.plannedSuitcase,a=e.packed.some(o=>o.suitcase.id===s?.id);return e.remaining>0&&s&&!a&&r.push(t("itemPlannedFor",{suitcase:s.name})),d`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items/${e.id}`)}
      >
        ${ct(e.categoryKey)}
        <span class="text">
          <span class="name">${ut(t,e)}</span>
          <span class="secondary"
            >${[de(t,e),...r].join(" \xB7 ")}</span
          >
          ${gn(t,e)}
        </span>
        ${P("chevron")}
      </button>
    </li>`}};Ee.styles=[z,x`
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `],m([f({attribute:!1})],Ee.prototype,"query",2),m([y()],Ee.prototype,"search",2),m([y()],Ee.prototype,"isAdding",2),Ee=m([w("sl-items")],Ee);var Ue=class extends O{constructor(){super(...arguments);this.isEditing=!1}render(){let{t:e}=this,t=this.data.items.find(r=>r.id===this.itemId);return t?d`<div class="page thin">
        ${this.renderHead(t)}
        <h2 class="section-title">${e("itemWhere")}</h2>
        ${t.isLoose?this.renderLoose(t):this.renderPlaces(t)}
        ${this.renderReminders(t)}
      </div>
      ${this.isEditing?d`<sl-item-dialog
              .list=${this.list}
              .t=${e}
              .language=${this.hass.language}
              .item=${t}
              @sl-closed=${()=>this.isEditing=!1}
            ></sl-item-dialog>`:u}`:d`<div class="empty">
        ${P("search")}
        <p>${e("notFound")}</p>
      </div>`}renderHead(e){let{t}=this,{plannedSuitcase:r,plannedQuantity:s,packedQuantity:a}=e,o=l=>d`<span class="secondary">${l}</span>`;return L(d`<div class="head">
        ${ct(e.categoryKey)}
        <div class="text">
          <h2>${e.name}</h2>
          ${o(`${de(t,e)} \xB7 ${dt(t,e.categoryKey)}`)}
          ${o(t("itemPlannedPacked",{planned:s,packed:a}))}
          ${r?o(t("itemPlannedFor",{suitcase:r.name})):u}
          ${gn(t,e)}
        </div>
        ${this.canWrite?this.renderMenu(e):u}
      </div>`,"menu-card")}renderMenu(e){return J({label:this.t("more"),items:[{label:this.t("edit"),icon:"pencil",onSelect:()=>this.isEditing=!0},{label:this.t("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(e)}]})}renderLoose(e){let{t}=this;return L(d`<div class="loose">
        ${Te({name:t("looseLoaded"),label:t("looseLoaded"),checked:e.remaining===0,disabled:!this.canWrite,onChange:r=>this.pack(e,e.id,r?e.plannedQuantity:0)})}
      </div>`)}renderPlaces(e){let{t}=this,r=this.canWrite?this.data.suitcases:e.packed.map(a=>a.suitcase);if(r.length===0)return d`<p class="secondary">
        ${t(this.canWrite?"itemNoSuitcase":"itemNowhere")}
      </p>`;let s=a=>e.packed.find(o=>o.suitcase.id===a)?.quantity??0;return L(d`<ul class="rows">
        ${r.map(({id:a,name:o,location:l})=>d`<li class="row">
              <button
                type="button"
                class="main"
                @click=${()=>this.go(`suitcases/${a}`)}
              >
                <span class=${s(a)>0?"strong":"muted"}
                  >${P("bagSuitcase")}</span
                >
                <span class="text">
                  <span class="name">${o}</span>
                  ${l?d`<span class="secondary">${l}</span>`:u}
                </span>
              </button>
              ${this.canWrite?d`<sl-stepper
                      .t=${t}
                      .label=${o}
                      .value=${s(a)}
                      @sl-step=${c=>this.pack(e,a,c.detail)}
                    ></sl-stepper>`:d`<span class="count">${s(a)}</span>`}
            </li>`)}
      </ul>`)}renderReminders(e){let t=this.data.reminders.filter(r=>r.items.some(s=>s.id===e.id));return t.length===0?u:d`<h2 class="section-title">${this.t("itemReminders")}</h2>
      ${L(d`<ul class="rows">
          ${t.map(r=>d`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${()=>this.go("reminders")}
                >
                  ${P("bell")}
                  <span class="text">${mt(this.t,r)}</span>
                </button>
              </li>`)}
        </ul>`)}`}pack(e,t,r){this.write(()=>this.list.pack(e.id,t,r))}delete(e){this.write(()=>this.list.deleteItem(e.id),this.t("itemDeleted",{name:e.name}))&&this.leave()}};Ue.styles=[z,x`
      .loose {
        padding: 8px var(--gap);
      }
      .count {
        padding: 0 16px;
      }
    `],m([f({attribute:!1})],Ue.prototype,"itemId",2),m([y()],Ue.prototype,"isEditing",2),Ue=m([w("sl-item")],Ue);function $e(i){return Object.entries(i.states??{}).filter(([n])=>n.startsWith("person.")).map(([n,{attributes:e}])=>({name:(e.friendly_name??n.slice(7)).trim().slice(0,40).trim(),picture:e.entity_picture??null,userId:e.user_id??null})).filter(({name:n})=>n!=="").sort((n,e)=>n.name.localeCompare(e.name,i.language))}var Ft=(i,n)=>Ai(i)===Ai(n),Ai=i=>i.trim().normalize("NFC").toLowerCase();var ce=class extends C{constructor(){super(...arguments);this.hasFailed=!1}get items(){return this.list.snapshot.items.filter(e=>e.owner?.id===this.person.id)}choose(e){let{list:t,person:r,items:s}=this,a=[];try{if(e==="delete")for(let o of s)a.push(t.deleteItem(o.id));if(a.push(t.deletePerson(r.id)),typeof e=="object")for(let{id:o,plannedSuitcase:l,...c}of s)t.saveItem({id:o,name:c.name,nameIsCustom:c.nameIsCustom,catalogKey:c.catalogKey,categoryKey:c.categoryKey,plannedQuantity:c.plannedQuantity,plannedSuitcaseId:l?.id??null,ownerId:e.to})}catch{this.hasFailed=!0;return}this.dispatchEvent(new CustomEvent("sl-toast",{detail:{message:this.t("personDeleted",{name:r.name}),undo:typeof e=="object"?void 0:()=>a.reverse().forEach(o=>o())},bubbles:!0,composed:!0})),this.dialog.close()}render(){let{t:e,person:t}=this,r=this.list.snapshot.persons.filter(a=>a.id!==t.id),s=(a,o,l=!1)=>E({label:a,look:l?"plain":"filled",danger:l,onClick:()=>this.choose(o)});return d`<sl-dialog
      .heading=${e("personDelete",{name:t.name})}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form answers">
        ${this.hasFailed?Pe({type:"error",text:e("notSaved")}):""}
        <p>${e("personQuestion",{count:this.items.length})}</p>
        ${s(e("personShare"),"share")}
        ${r.map(a=>s(e("personGive",{name:a.name}),{to:a.id}))}
        ${s(e("personDeleteItems"),"delete",!0)}
      </div>
      <div slot="footer" class="footer">
        ${E({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
      </div>
    </sl-dialog>`}};ce.styles=[z,x`
      .answers {
        gap: var(--ha-space-3, 12px);
      }
    `],m([f({attribute:!1})],ce.prototype,"list",2),m([f({attribute:!1})],ce.prototype,"t",2),m([f({attribute:!1})],ce.prototype,"person",2),m([y()],ce.prototype,"hasFailed",2),m([R("sl-dialog")],ce.prototype,"dialog",2),ce=m([w("sl-person-delete")],ce);var Z=class extends C{constructor(){super(...arguments);this.chosen=[]}get suggestions(){if(this.person)return[];let{persons:e}=this.list.snapshot;return $e(this.hass).map(({name:t})=>t).filter(t=>!e.some(r=>Ft(r.name,t)))}toggle(e){this.error=void 0,this.chosen=this.chosen.includes(e)?this.chosen.filter(t=>t!==e):[...this.chosen,e]}save(){let e=this.name??this.person?.name??"",t=this.suggestions.filter(r=>this.chosen.includes(r));if(!e.trim()&&t.length===0){this.error=this.t("errorNameBlank");return}try{for(let r of t)this.list.savePerson({name:r,colorKey:null});e.trim()&&!t.some(r=>Ft(r,e))&&this.list.savePerson({id:this.person?.id,name:e,colorKey:this.person?.colorKey??null}),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:e,person:t,suggestions:r}=this;return d`<sl-dialog
      sticky
      .heading=${e(t?"personRename":"personNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div
        class="form"
        @keydown=${s=>{s.key==="Enter"&&!s.isComposing&&this.save()}}
      >
        ${r.length>0?d`<div
                class="chips"
                role="group"
                aria-label=${e("personFromHa")}
              >
                <span class="secondary">${e("personFromHa")}</span>
                ${r.map(s=>V({label:s,selected:this.chosen.includes(s),onClick:()=>this.toggle(s)}))}
              </div>`:u}
        ${B({label:e(r.length>0?"personOther":"personName"),value:this.name??t?.name??"",error:this.error,maxLength:40,autofocus:r.length===0,onInput:s=>{this.name=s,this.error=void 0}})}
      </div>
      <div slot="footer" class="footer">
        ${E({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${E({label:e(t?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}};Z.styles=[z,x`
      .chips .secondary {
        flex-basis: 100%;
      }
    `],m([f({attribute:!1})],Z.prototype,"hass",2),m([f({attribute:!1})],Z.prototype,"list",2),m([f({attribute:!1})],Z.prototype,"t",2),m([f({attribute:!1})],Z.prototype,"person",2),m([y()],Z.prototype,"name",2),m([y()],Z.prototype,"chosen",2),m([y()],Z.prototype,"error",2),m([R("sl-dialog")],Z.prototype,"dialog",2),Z=m([w("sl-person-dialog")],Z);var pt=class extends O{render(){let{t:n}=this,{persons:e,items:t}=this.data,r=()=>this.dialog={kind:"edit"},s=t.some(a=>a.owner===null);return d`<div class="page thin">
        ${e.length===0?d`<div class="empty">
                ${P("people")}
                <p>${n("peopleEmpty")}</p>
                ${this.canWrite?E({label:n("personNew"),onClick:r}):u}
              </div>`:L(d`<ul class="rows">
                  ${e.map(a=>this.renderRow(a))}
                  ${s?this.renderRow(null):u}
                </ul>`,"menu-card")}
      </div>
      ${this.canWrite&&e.length>0?E({className:"add",icon:"plus",label:n("personAdd"),onClick:r}):u}
      ${this.renderDialog()}`}renderRow(n){let{t:e}=this,t=this.data.items.filter(l=>(l.owner?.id??null)===(n?.id??null)),{planned:r,remaining:s}=Dt(t),a=n?.name??e("ownerShared"),o=n&&$e(this.hass).find(l=>Ft(l.name,a))?.picture;return d`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items?owner=${n?.id??"shared"}`)}
      >
        <span class="badge"
          >${P(n?"person":"people")}${o?d`<img
                  src=${o}
                  alt=""
                  @error=${l=>l.currentTarget.hidden=!0}
                />`:u}</span
        >
        <span class="text">
          <span class="name">${a}</span>
          ${r===0?d`<span class="secondary">${e("personNoItem")}</span>`:d`<span class=${s>0?"strong":"secondary"}
                    >${s>0?e("remainingOf",{remaining:s,planned:r}):e("allDone",{count:r})}</span
                  >
                  ${Fe(e("progress"),r-s,r)}`}
        </span>
      </button>
      ${n&&this.canWrite?J({label:e("moreOf",{name:a}),items:[{label:e("edit"),icon:"pencil",onSelect:()=>this.dialog={kind:"edit",person:n}},{label:e("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(n,t.length)}]}):this.canWrite?d`<span class="no-menu"></span>`:u}
    </li>`}delete(n,e){if(e>0){this.dialog={kind:"delete",person:n};return}this.write(()=>this.list.deletePerson(n.id),this.t("personDeleted",{name:n.name}))}renderDialog(){let{dialog:n}=this;if(!n)return u;let e=()=>this.dialog=void 0;return n.kind==="edit"?d`<sl-person-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .person=${n.person}
          @sl-closed=${e}
        ></sl-person-dialog>`:d`<sl-person-delete
          .list=${this.list}
          .t=${this.t}
          .person=${n.person}
          @sl-closed=${e}
        ></sl-person-delete>`}};pt.styles=[z,x`
      /* The bars have the same length on all the rows. */
      .no-menu {
        width: 48px;
      }
      .badge {
        position: relative;
        overflow: hidden;
      }
      /* Over the icon, which stays if the picture cannot be loaded. */
      .badge img {
        position: absolute;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .badge img[hidden] {
        display: none;
      }
    `],m([y()],pt.prototype,"dialog",2),pt=m([w("sl-people")],pt);var zi=i=>new Date(`${i}:00Z`),Fa=i=>i.toISOString().slice(0,16);function _e(i){let n=new Intl.DateTimeFormat("en-CA",{timeZone:i.config.time_zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date),e=t=>n.find(r=>r.type===t).value;return`${e("year")}-${e("month")}-${e("day")}T${e("hour")}:${e("minute")}`}function Li(i,n){return Fa(new Date(zi(i).getTime()+n*6e4))}function Be(i,n){let e=n.startsWith(_e(i).slice(0,4));return new Intl.DateTimeFormat(i.language,{weekday:"long",day:"numeric",month:"long",year:e?void 0:"numeric",hour:"2-digit",minute:"2-digit",hour12:ja(i),timeZone:"UTC"}).format(zi(n))}function ja(i){let{time_format:n}=i.locale;if(n==="12"||n==="24")return n==="12";if(n==="system")return new Intl.DateTimeFormat(void 0,{hour:"numeric"}).resolvedOptions().hour12}var ue=class extends C{save(n){if(n===""){this.error=this.t("reminderDateMissing");return}try{this.list.setDeparture(n),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:n}=this,{departure:e}=this.list.snapshot,t=this.value??e??"";return d`<sl-dialog
      .heading=${n("departure")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${B({label:n("reminderDateTime"),type:"datetime-local",value:t,hint:n("departureHint"),error:this.error,onInput:r=>{this.value=r,this.error=void 0}})}
      </div>
      <div slot="footer" class="footer">
        ${e===null?u:E({label:n("departureRemove"),look:"plain",danger:!0,className:"far",onClick:()=>this.save(null)})}
        ${E({label:n("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${E({label:n("save"),onClick:()=>this.save(t)})}
      </div>
    </sl-dialog>`}};ue.styles=z,m([f({attribute:!1})],ue.prototype,"list",2),m([f({attribute:!1})],ue.prototype,"t",2),m([y()],ue.prototype,"value",2),m([y()],ue.prototype,"error",2),m([R("sl-dialog")],ue.prototype,"dialog",2),ue=m([w("sl-departure-dialog")],ue);function Ve(i,n){return i.scheduledAt!==null?i.scheduledAt:n===null?null:Li(n,-(i.minutesBeforeDeparture??0))}var jt={minutes:1,hours:60,days:1440};function Zn(i){let n=["days","hours"].find(e=>i>0&&i%jt[e]===0)??"minutes";return{count:i/jt[n],unit:n}}function Ni(i,n){if(n===0)return i("reminderAtDeparture");let{count:e,unit:t}=Zn(n);return i({minutes:"reminderMinutes",hours:"reminderHours",days:"reminderDays"}[t],{count:e})}var Ua=["reminderCoolBox","reminderMedicine","reminderPhones","reminderBins"],_a=30*jt.days,Q=class extends C{constructor(){super(...arguments);this.isChecked=!1;this.hasFailed=!1}willUpdate(){if(this.hasUpdated)return;let{reminder:e}=this,t=e?e.minutesBeforeDeparture:30,{count:r,unit:s}=Zn(t??30);this.form={label:e?.label??"",isRelative:t!==null,date:e?.scheduledAt??"",count:String(r),unit:s,onlyIfMissing:e?.onlyIfMissing??!1,itemIds:e?.items.map(a=>a.id)??[],userIds:e?.userIds??[]}}change(e){this.form={...this.form,...e},this.hasFailed=!1}get minutes(){let{count:e,unit:t}=this.form;if(!/^\d+$/.test(e.trim()))return null;let r=Number(e)*jt[t];return r<=_a?r:null}get errors(){let{t:e,form:t}=this,r=t.label.trim()!==""||t.onlyIfMissing||t.itemIds.length>0,s=t.isRelative?this.minutes===null?e("reminderDelayInvalid"):void 0:t.date===""?e("reminderDateMissing"):void 0;return{label:r?void 0:e("reminderLabelMissing"),when:s}}save(){this.isChecked=!0;let{form:e,errors:t}=this;if(!(t.label||t.when))try{this.list.saveReminder({id:this.reminder?.id,label:e.label,scheduledAt:e.isRelative?null:e.date,minutesBeforeDeparture:e.isRelative?this.minutes:null,onlyIfMissing:e.onlyIfMissing,itemIds:e.itemIds,userIds:e.userIds}),this.dialog.close()}catch{this.hasFailed=!0}}render(){let{t:e,form:t,reminder:r}=this,s=this.isChecked?this.errors:{};return d`<sl-dialog
      sticky
      .heading=${e(r?"reminderEdit":"reminderNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${B({label:e("reminderLabel"),value:t.label,maxLength:120,error:s.label,hint:t.itemIds.length>0?e("reminderLabelFromItems"):void 0,autofocus:!r,onInput:a=>this.change({label:a})})}
        ${t.label||r?u:d`<div class="chips">
                ${Ua.map(a=>V({label:e(a),selected:!1,onClick:()=>this.change({label:e(a)})}))}
              </div>`}
        ${this.renderItems()}
        ${It({label:e("reminderOnlyIfMissing"),hint:e(t.itemIds.length>0?"reminderOnlyIfMissingItems":"reminderOnlyIfMissingHint"),checked:t.onlyIfMissing,onChange:a=>this.change({onlyIfMissing:a})})}
        ${this.renderWhen(s.when)} ${this.renderUsers()}
      </div>
      <div slot="footer" class="footer">
        ${this.hasFailed?d`<span class="error far" role="alert">${e("notSaved")}</span>`:u}
        ${E({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${E({label:e(r?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}renderItems(){let{t:e}=this,{itemIds:t}=this.form,{items:r}=this.list.snapshot;if(r.length===0)return u;let s=l=>l.owner?`${l.name} (${l.owner.name})`:l.name,a=r.filter(l=>t.includes(l.id)),o=r.filter(l=>!t.includes(l.id));return d`<div role="group" aria-label=${e("reminderItems")}>
      ${a.map(l=>d`<div class="line">
            <span>${s(l)}</span>
            ${K({icon:"close",label:e("reminderRemoveItem",{item:l.name}),onClick:()=>this.change({itemIds:t.filter(c=>c!==l.id)})})}
          </div>`)}
      ${o.length>0?De({label:e("reminderAddItem"),value:"",options:o.map(l=>({value:l.id,label:s(l)})),onChange:l=>this.change({itemIds:[...t,l]})}):u}
    </div>`}renderUsers(){let{t:e}=this,{userIds:t}=this.form,r=$e(this.hass).filter(a=>a.userId!==null);if(r.length===0)return u;let s=a=>this.change({userIds:t.includes(a)?t.filter(o=>o!==a):[...t,a]});return d`<div class="form" role="group" aria-label=${e("reminderWho")}>
      <div class="chips">
        <span class="secondary">${e("reminderWho")}</span>
        ${V({label:e("reminderEverybody"),selected:t.length===0,onClick:()=>this.change({userIds:[]})})}
        ${r.map(({name:a,userId:o})=>V({label:a,selected:t.includes(o),onClick:()=>s(o)}))}
      </div>
      ${t.length>0?d`<p class="secondary">${e("reminderWhoHint")}</p>`:u}
    </div>`}renderWhen(e){let{t,form:r}=this;return d`<div class="form" role="group" aria-label=${t("reminderWhen")}>
      <div class="chips">
        ${V({label:t("reminderRelative"),selected:r.isRelative,onClick:()=>this.change({isRelative:!0})})}
        ${V({label:t("reminderFixed"),selected:!r.isRelative,onClick:()=>this.change({isRelative:!1})})}
      </div>
      ${r.isRelative?d`<div class="delay">
              ${B({label:t("reminderDelay"),type:"number",value:r.count,min:0,error:e,onInput:s=>this.change({count:s})})}
              ${De({label:t("reminderUnit"),value:r.unit,options:[{value:"minutes",label:t("reminderUnitMinutes")},{value:"hours",label:t("reminderUnitHours")},{value:"days",label:t("reminderUnitDays")}],onChange:s=>this.change({unit:s})})}
            </div>`:B({label:t("reminderDateTime"),type:"datetime-local",value:r.date,error:e,onInput:s=>this.change({date:s})})}
      ${this.renderMoment()}
    </div>`}renderMoment(){let{t:e,form:t,minutes:r}=this;if(t.isRelative?r===null:t.date==="")return u;let s=Ve({scheduledAt:t.isRelative?null:t.date,minutesBeforeDeparture:r},this.list.snapshot.departure);if(s===null)return d`<p class="warn">${e("reminderNeedsDeparture")}</p>`;let a=s<_e(this.hass);return d`<p class=${a?"warn":"secondary"} aria-live="polite">
      ${e(a?"reminderPast":"reminderWillRing",{moment:Be(this.hass,s)})}
    </p>`}};Q.styles=[z,x`
      .chips .secondary {
        flex-basis: 100%;
      }
      .delay {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: start;
        gap: var(--gap);
      }
    `],m([f({attribute:!1})],Q.prototype,"hass",2),m([f({attribute:!1})],Q.prototype,"list",2),m([f({attribute:!1})],Q.prototype,"t",2),m([f({attribute:!1})],Q.prototype,"reminder",2),m([y()],Q.prototype,"form",2),m([y()],Q.prototype,"isChecked",2),m([y()],Q.prototype,"hasFailed",2),m([R("sl-dialog")],Q.prototype,"dialog",2),Q=m([w("sl-reminder-dialog")],Q);var Ri={missed:"reminderMissed",upcoming:"reminderUpcoming",waiting:"reminderWaiting",done:"reminderFinished"},ht=class extends O{connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer)}sectionOf(n,e){if(n.isDone)return"done";let t=Ve(n,this.data.departure);return t===null?"waiting":t<e?"missed":"upcoming"}render(){let{t:n}=this,{reminders:e}=this.data,t=_e(this.hass);return d`<div class="page thin">
        ${this.renderDeparture()}
        ${e.length===0?d`<div class="empty">
                ${P("bell")}
                <p>${n("reminderNone")}</p>
              </div>`:Object.keys(Ri).map(r=>this.renderSection(r,e.filter(s=>this.sectionOf(s,t)===r)))}
        <p class="secondary notice">${n("reminderNotice")}</p>
      </div>
      ${this.canWrite?E({className:"add",icon:"plus",label:n("reminderAdd"),onClick:()=>this.dialog={kind:"edit"}}):u}
      ${this.renderDialog()}`}renderDeparture(){let{departure:n}=this.data,e=d`<span class="badge">${P("car")}</span>
      <span class="text">
        <span class="name">${this.t("departure")}</span>
        <span class="secondary"
          >${n===null?this.t("departureNone"):Be(this.hass,n)}</span
        >
      </span>`;return L(this.canWrite?d`<button
            type="button"
            class="main"
            @click=${()=>this.dialog={kind:"departure"}}
          >
            ${e}${P("pencil")}
          </button>`:d`<div class="main">${e}</div>`)}renderSection(n,e){return e.length===0?u:d`<section>
      <h2 class="section-title">${this.t(Ri[n])}</h2>
      ${L(d`<ul class="rows">
          ${e.map(t=>this.renderReminder(t))}
        </ul>`,"menu-card")}
    </section>`}renderReminder(n){let{t:e}=this,t=mt(e,n),r=Ve(n,this.data.departure),s=n.minutesBeforeDeparture,a=$e(this.hass).filter(({userId:p})=>p&&n.userIds.includes(p)).map(({name:p})=>p),o=[r&&Be(this.hass,r),s!==null&&Ni(e,s),n.onlyIfMissing&&e("reminderIfMissing"),a.length>0&&e("reminderFor",{names:a.join(", ")})].filter(p=>typeof p=="string"),l=d`<span class="text ${n.isDone?"muted":""}">
      <span class="name">${t}</span>
      ${o.map(p=>d`<span class="secondary">${p}</span>`)}
    </span>`,c=()=>this.dialog={kind:"edit",reminder:n};return d`<li class="row">
      <span class="check-space">
        ${Te({name:e("reminderMarkDone",{reminder:t}),checked:n.isDone,disabled:!this.canWrite,onChange:p=>this.setDone(n,p,t)})}
      </span>
      ${this.canWrite?d`<button type="button" class="main" @click=${c}>
                ${l}
              </button>
              ${J({label:e("moreOf",{name:t}),items:[{label:e("edit"),icon:"pencil",onSelect:c},{label:e("delete"),icon:"trash",danger:!0,onSelect:()=>this.write(()=>this.list.deleteReminder(n.id),e("reminderDeleted"))}]})}`:d`<div class="main">${l}</div>`}
    </li>`}setDone(n,e,t){let{list:r}=this;this.write(()=>(r.setReminderDone(n.id,e),()=>r.setReminderDone(n.id,!e)),e?this.t("reminderDone",{reminder:t}):void 0)}renderDialog(){let{dialog:n}=this;if(!n)return u;let e=()=>this.dialog=void 0;return n.kind==="departure"?d`<sl-departure-dialog
          .list=${this.list}
          .t=${this.t}
          @sl-closed=${e}
        ></sl-departure-dialog>`:d`<sl-reminder-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .reminder=${n.reminder}
          @sl-closed=${e}
        ></sl-reminder-dialog>`}};ht.styles=[z,x`
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
      }
      ha-card > .main {
        width: 100%;
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
      .notice {
        padding: 0 4px;
      }
    `],m([y()],ht.prototype,"dialog",2),ht=m([w("sl-reminders")],ht);var Ba=["suitcaseInTrunk","suitcaseInRoofBox","suitcaseUnderSeat","suitcaseOnSeat"],ee=class extends C{constructor(){super(...arguments);this.name="";this.location=""}firstUpdated(){this.name=this.suitcase?.name??"",this.location=this.suitcase?.location??""}save(){if(!this.name.trim()){this.error=this.t("errorNameBlank");return}try{this.list.saveSuitcase({id:this.suitcase?.id,name:this.name,location:this.location.trim()||null}),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:e}=this;return d`<sl-dialog
      sticky
      .heading=${e(this.suitcase?"suitcaseEdit":"suitcaseNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <form
        class="form"
        @submit=${t=>t.preventDefault()}
        @keydown=${t=>{t.key==="Enter"&&!t.isComposing&&this.save()}}
      >
        ${B({label:e("suitcaseName"),value:this.name,error:this.error,maxLength:80,autofocus:!0,onInput:t=>{this.name=t,this.error=void 0}})}
        ${B({label:e("suitcaseLocation"),value:this.location,maxLength:80,onInput:t=>this.location=t})}
        <div class="chips">
          ${Ba.map(t=>{let r=e(t),s=this.location===r;return V({label:r,selected:s,onClick:()=>this.location=s?"":r})})}
        </div>
      </form>
      <div slot="footer" class="footer">
        ${E({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${E({label:e(this.suitcase?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}};ee.styles=z,m([f({attribute:!1})],ee.prototype,"list",2),m([f({attribute:!1})],ee.prototype,"t",2),m([f({attribute:!1})],ee.prototype,"suitcase",2),m([y()],ee.prototype,"name",2),m([y()],ee.prototype,"location",2),m([y()],ee.prototype,"error",2),m([R("sl-dialog")],ee.prototype,"dialog",2),ee=m([w("sl-suitcase-dialog")],ee);var be=class extends O{constructor(){super(...arguments);this.narrow=!1}render(){let{t:e}=this,t=this.data.suitcases.find(p=>p.id===this.suitcaseId);if(!t)return d`<div class="empty">
        ${P("bagSuitcase")}
        <p>${e("notFound")}</p>
      </div>`;let r=vn(this.data,t.id),{inside:s,expected:a,others:o}=r,l={inside:s.length,toPack:a.length+o.length};this.side??=s.length>0?"inside":"toPack";let c=p=>!this.narrow||this.side===p;return d`<div class="page">
        ${this.renderHead(t,r)}
        ${this.narrow?this.renderSides(l):u}
        <div class="columns">
          ${c("inside")?this.renderColumn("inside",l.inside,this.renderInside(t,r)):u}
          ${c("toPack")?this.renderColumn("toPack",l.toPack,this.renderToPack(t,r)):u}
        </div>
      </div>
      ${this.canWrite?E({className:"add",icon:"plus",label:e("add"),onClick:()=>this.dialog="add"}):u}
      ${this.renderDialog(t)}`}renderHead(e,t){let{t:r}=this,{pieces:s,expectedPieces:a}=t,o=s+a;return L(d`<div class="head">
        <span class="badge">${P("bagSuitcase")}</span>
        <div class="text">
          <h2>${e.name}</h2>
          ${e.location?d`<span class="secondary">${e.location}</span>`:u}
          <span class="secondary">${r("pieces",{count:s})}</span>
          ${a>0?d`<span class="strong"
                  >${r("suitcaseExpected",{count:a})}</span
                >`:u}
          ${o>0?Fe(r("progress"),s,o):u}
        </div>
        ${this.canWrite?J({label:r("more"),items:[{label:r("suitcaseInTheTrunk"),icon:"car",onSelect:()=>this.go(`trunk/${e.id}`)},{label:r("edit"),icon:"pencil",onSelect:()=>this.dialog="edit"},{label:r("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(e)}]}):u}
      </div>`,"menu-card")}renderSides(e){let t=(r,s)=>d`<button
        type="button"
        aria-pressed=${r===this.side}
        @click=${()=>this.side=r}
      >
        ${this.t(s)} (${e[r]})
      </button>`;return d`<div class="sides">
      ${t("inside","suitcaseInside")} ${t("toPack","suitcaseToPack")}
    </div>`}renderColumn(e,t,r){let s=e==="inside"?"suitcaseInside":"suitcaseToPack";return d`<section>
      <h2 class=${this.narrow?"visually-hidden":"section-title"}>
        ${this.t(s)} (${t})
      </h2>
      ${r}
    </section>`}renderInside(e,{inside:t}){return t.length===0?d`<div class="empty">
        ${P("bagSuitcase")}
        <p>${this.t("suitcaseEmpty")}</p>
        ${this.canWrite?d`<p class="secondary">${this.t("suitcaseEmptyHint")}</p>`:u}
      </div>`:L(d`<ul class="rows">
        ${t.map(r=>this.renderRow(e,r.item,r.quantity,!0))}
      </ul>`)}renderToPack(e,{inside:t,expected:r,others:s}){if(r.length+s.length===0)return d`<div class="empty">
        ${P("checkCircle")}
        <p>${this.t("suitcaseNothingToPack")}</p>
      </div>`;let a=l=>t.find(c=>c.item.id===l.id)?.quantity??0,o=(l,c)=>c.length===0?u:d`<h3 class="section-title secondary">${this.t(l)}</h3>
            ${L(d`<ul class="rows">
                ${c.map(p=>this.renderRow(e,p,a(p),!1))}
              </ul>`)}`;return d`${o("suitcasePlannedHere",r)}
    ${o("suitcaseNotPlannedHere",s)}`}renderRow(e,t,r,s){let{t:a}=this,o={item:t.name,suitcase:e.name},l=t.plannedQuantity,c=[de(a,t)];r>0&&(l>1||r>1)&&c.push(a("quantityHere",{count:r,planned:l}));let p=t.plannedSuitcase;!s&&p&&p.id!==e.id&&c.push(a("itemPlannedFor",{suitcase:p.name}));let h=s||t.remaining===1?s?ut(a,t):t.name:a("itemTimes",{name:t.name,count:t.remaining});return d`<li class="row">
      <span class="check-space">
        ${Te({name:a(s?"takeOut":"packIn",o),checked:s,disabled:!this.canWrite,onChange:()=>this.write(()=>this.list.pack(t.id,e.id,s?0:r+t.remaining),a(s?"takenOut":"packed",o))})}
      </span>
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items/${t.id}`)}
      >
        <span class="text">
          <span class="name">${h}</span>
          <span class="secondary">${c.join(" \xB7 ")}</span>
        </span>
      </button>
      ${this.canWrite&&(l>1||r>1)?d`<sl-stepper
              .t=${a}
              .label=${t.name}
              .value=${r}
              @sl-step=${g=>this.write(()=>this.list.pack(t.id,e.id,g.detail))}
            ></sl-stepper>`:u}
    </li>`}delete(e){this.write(()=>this.list.deleteSuitcase(e.id),this.t("suitcaseDeleted",{name:e.name}))&&this.leave()}renderDialog(e){let t=()=>this.dialog=void 0;return this.dialog==="edit"?d`<sl-suitcase-dialog
        .list=${this.list}
        .t=${this.t}
        .suitcase=${e}
        @sl-closed=${t}
      ></sl-suitcase-dialog>`:this.dialog==="add"?d`<sl-item-dialog
        .list=${this.list}
        .t=${this.t}
        .language=${this.hass.language}
        .suitcase=${e}
        @sl-closed=${t}
      ></sl-item-dialog>`:u}};be.styles=[z,x`
      .columns {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: start;
        gap: var(--gap);
      }
      :host([narrow]) .columns {
        grid-template-columns: minmax(0, 1fr);
      }
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
        min-width: 0;
      }
      .sides {
        display: flex;
        border-bottom: 1px solid var(--divider-color);
      }
      .sides button {
        flex: 1;
        min-height: 48px;
        border: none;
        border-bottom: 2px solid transparent;
        color: var(--secondary-text-color);
        background: none;
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .sides button[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
    `],m([f({attribute:!1})],be.prototype,"suitcaseId",2),m([f({type:Boolean,reflect:!0})],be.prototype,"narrow",2),m([y()],be.prototype,"side",2),m([y()],be.prototype,"dialog",2),be=m([w("sl-suitcase")],be);var Va={trunk:"numberTrunk",roofBox:"numberRoofBox",car:"numberCar"},ft=class extends O{constructor(){super(...arguments);this.isAdding=!1}render(){let{t:e}=this,{suitcases:t,items:r}=this.data,s=r.filter(o=>o.isLoose),a=t.length===0&&r.length===0;return d`<div class="page">
        ${a?this.renderWelcome():this.renderProgress()}
        ${this.renderReminder()}
        <h2 class="visually-hidden">${e("navSuitcases")}</h2>
        <div class="grid">
          ${t.map(o=>this.renderSuitcase(o))}
        </div>
        ${s.length>0?this.renderLoose(s):u}
      </div>
      ${this.canWrite&&!a?E({className:"add",icon:"plus",label:e("suitcaseAdd"),onClick:()=>this.isAdding=!0}):u}
      ${this.isAdding?d`<sl-suitcase-dialog
              .list=${this.list}
              .t=${e}
              @sl-closed=${()=>this.isAdding=!1}
            ></sl-suitcase-dialog>`:u}`}renderWelcome(){return d`<div class="empty">
      ${P("bagSuitcase")}
      <p>${this.t("suitcasesEmpty")}</p>
      ${this.canWrite?E({label:this.t("suitcaseFirst"),onClick:()=>this.isAdding=!0}):u}
    </div>`}renderProgress(){let{t:e}=this,{planned:t,remaining:r}=Dt(this.data.items);return t===0?u:L(d`<div class="progress">
        <h2>
          ${r>0?e("remainingOf",{remaining:r,planned:t}):e("allDone",{count:t})}
        </h2>
        ${Fe(e("progress"),t-r,t)}
        ${r>0?E({label:e("seeRemaining"),look:"filled",onClick:()=>this.go("items?filter=remaining")}):u}
      </div>`)}renderReminder(){let e=_e(this.hass),{departure:t,reminders:r}=this.data,s=r.filter(a=>!a.isDone).map(a=>({one:a,moment:Ve(a,t)})).filter(({moment:a})=>a!==null&&a>=e).sort((a,o)=>a.moment<o.moment?-1:1)[0];return s?L(d`<button
        type="button"
        class="main"
        @click=${()=>this.go("reminders")}
      >
        <span class="badge">${P("bell")}</span>
        <span class="text">
          <span class="name">${this.t("reminderNext")}</span>
          <span class="secondary">${mt(this.t,s.one)}</span>
          <span class="secondary"
            >${Be(this.hass,s.moment)}</span
          >
        </span>
        ${P("chevron")}
      </button>`):u}renderSuitcase(e){let{t}=this,{inside:r,pieces:s,expectedPieces:a}=vn(this.data,e.id),o=this.data.placements.find(h=>h.suitcase.id===e.id),l=[e.location,o&&t(Va[o.place],{number:o.number})].filter(Boolean),c=[t("suitcaseItems",{count:r.length})];s>r.length&&c.push(t("pieces",{count:s}));let p=s+a;return L(d`<button
        type="button"
        class="main"
        @click=${()=>this.go(`suitcases/${e.id}`)}
      >
        <span class="badge">${P("bagSuitcase")}</span>
        <span class="text">
          <span class="name">${e.name}</span>
          <span class="secondary">${c.join(" \xB7 ")}</span>
          ${l.length>0?d`<span class="secondary">${l.join(" \xB7 ")}</span>`:u}
          ${a>0?d`<span class="strong"
                  >${t("suitcaseExpected",{count:a})}</span
                >`:u}
          ${p>0?Fe(t("progress"),s,p):u}
        </span>
        ${P("chevron")}
      </button>`)}renderLoose(e){let{t}=this;return d`<div class="section-title">
        <h2>${t("looseTitle")}</h2>
        <p class="secondary">${t("looseHint")}</p>
      </div>
      ${L(d`<ul class="rows">
          ${e.map(r=>d`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${()=>this.go(`items/${r.id}`)}
                >
                  ${ct(r.categoryKey)}
                  <span class="text">
                    <span class="name">${ut(t,r)}</span>
                    <span class="secondary">${de(t,r)}</span>
                  </span>
                </button>
                ${Te({name:`${r.name}, ${t("looseLoaded")}`,label:t("looseLoaded"),checked:r.remaining===0,disabled:!this.canWrite,onChange:s=>this.write(()=>this.list.pack(r.id,r.id,s?r.plannedQuantity:0))})}
              </li>`)}
        </ul>`)}`}};ft.styles=[z,x`
      .progress {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-3, 12px);
        padding: var(--gap);
      }
      .progress .bar {
        height: 10px;
        margin: 0;
        border-radius: 5px;
      }
      .progress > :last-child:not(.bar) {
        align-self: flex-end;
      }
      .main {
        width: 100%;
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `],m([y()],ft.prototype,"isAdding",2),ft=m([w("sl-suitcases")],ft);async function Si(i,n){let{path:e}=await i.connection.sendMessagePromise({type:"auth/sign_path",path:`/api/suitcase_list/export?list_id=${encodeURIComponent(n)}`}),t=document.createElement("a");t.href=e,t.target="_blank",t.download="",t.style.display="none",document.body.append(t),t.click(),t.remove()}var Mi=Symbol.for(""),qa=i=>{if(i?.r===Mi)return i?._$litStatic$};var Qn=(i,...n)=>({_$litStatic$:n.reduce((e,t,r)=>e+(s=>{if(s._$litStatic$!==void 0)return s._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${s}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(t)+i[r+1],i[0]),r:Mi}),Oi=new Map,Gn=i=>(n,...e)=>{let t=e.length,r,s,a=[],o=[],l,c=0,p=!1;for(;c<t;){for(l=n[c];c<t&&(s=e[c],(r=qa(s))!==void 0);)l+=r+n[++c],p=!0;c!==t&&o.push(s),a.push(l),c++}if(c===t&&a.push(n[t]),p){let h=a.join("$$lit$$");(n=Oi.get(h))===void 0&&(a.raw=a,Oi.set(h,n=a)),e=o}return i(n,...e)},Ii=Gn(d),lp=Gn(oe),dp=Gn(Yr);function gt(i,n,e,t){let r=new Intl.PluralRules(n).select(t),s=`${e}${r.charAt(0).toUpperCase()}${r.slice(1)}`,a=i(s,{count:t});return a===s?i(`${e}Other`,{count:t}):a}var We=i=>i instanceof $?i.code:"unknown",qe=i=>customElements.get(i)!==void 0,Wa={check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",more:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",edit:"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"},vt=i=>d`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    ${oe`<path d=${Wa[i]}></path>`}
  </svg>`;function Ke(i){let{label:n,onClick:e,isPlain:t=!1,isDanger:r=!1,isDisabled:s=!1}=i,a=i.slot??u;return qe("ha-button")?d`<ha-button
        slot=${a}
        appearance=${t?"plain":"accent"}
        variant=${r?"danger":"brand"}
        .disabled=${s}
        @click=${e}
        >${n}</ha-button
      >`:d`<button
        type="button"
        slot=${a}
        class="button ${t?"plain":""} ${r?"danger":""}"
        ?disabled=${s}
        @click=${e}
      >
        ${n}
      </button>`}function U(i,n){return qe("ha-alert")?d`<ha-alert
        alert-type=${i}
        role=${i==="error"?"alert":"status"}
        >${n}</ha-alert
      >`:d`<p
        class="notice ${i}"
        role=${i==="error"?"alert":"status"}
      >
        ${n}
      </p>`}function Hi(i){let{label:n,value:e,maxLength:t}=i,r=a=>i.onInput(a.currentTarget.value),s=a=>{a.key==="Enter"&&!a.isComposing&&i.onEnter()};return qe("ha-input")?d`<ha-input
        data-focus
        .label=${n}
        .value=${S(e)}
        .maxlength=${t}
        @input=${r}
        @keydown=${s}
      ></ha-input>`:d`<label class="field"
        ><span>${n}</span
        ><input
          data-focus
          type="text"
          maxlength=${t}
          .value=${S(e)}
          @input=${r}
          @keydown=${s}
      /></label>`}var me=class extends C{constructor(){super(...arguments);this.open=!1;this.headerTitle="";this.closeLabel="";this.preventScrimClose=!1}updated(){this.open&&!this.dialog.open?this.dialog.showModal():!this.open&&this.dialog.open&&this.dialog.close()}render(){return d`<dialog
      aria-label=${this.headerTitle}
      @close=${()=>this.dispatchEvent(new Event("closed"))}
      @click=${e=>{e.target===this.dialog&&!this.preventScrimClose&&this.dialog.close()}}
    >
      <div class="surface">
        <header>
          <button
            type="button"
            aria-label=${this.closeLabel}
            @click=${()=>this.dialog.close()}
          >
            ${vt("close")}
          </button>
          <h2>${this.headerTitle}</h2>
        </header>
        <div class="body"><slot></slot></div>
        <slot name="footer"></slot>
      </div>
    </dialog>`}};me.styles=x`
    dialog {
      width: min(580px, calc(100vw - 32px));
      max-height: calc(100dvh - 48px);
      padding: 0;
      border: 0;
      border-radius: var(--ha-dialog-border-radius, 24px);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      overflow: hidden;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 50%);
    }
    .surface {
      display: flex;
      flex-direction: column;
      max-height: inherit;
    }
    header {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 12px 24px 4px 12px;
    }
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    button {
      flex: none;
      width: 48px;
      height: 48px;
      border: 0;
      border-radius: 50%;
      background: none;
      color: inherit;
      cursor: pointer;
    }
    svg {
      width: 24px;
      fill: currentColor;
    }
    .body {
      overflow: auto;
      padding: 8px 24px 16px;
    }
    @media (max-width: 599px) {
      dialog {
        width: 100vw;
        max-width: none;
        height: 100dvh;
        max-height: none;
        border-radius: 0;
      }
      .surface {
        height: 100%;
        box-sizing: border-box;
        padding: var(--safe-area-inset-top, 0) 0
          var(--safe-area-inset-bottom, 0);
      }
      .body {
        flex: 1;
        padding-inline: 16px;
      }
    }
  `,m([f({type:Boolean})],me.prototype,"open",2),m([f()],me.prototype,"headerTitle",2),m([f()],me.prototype,"closeLabel",2),m([f({type:Boolean})],me.prototype,"preventScrimClose",2),m([R("dialog")],me.prototype,"dialog",2),me=m([w("sl-plain-dialog")],me);var pe=class extends C{constructor(){super(...arguments);this.t=e=>e;this.open=!1;this.isPlain=!1;this.isShown=!1}onOpen(){}willUpdate(e){!e.has("open")||!this.open||this.isShown||(this.isShown=!0,this.isPlain=!qe("ha-dialog"),this.onOpen())}onClosed(e){e.target===e.currentTarget&&(this.isShown=!1,this.open=!1,this.requestUpdate(),this.dispatchEvent(new CustomEvent("sl-closed")))}dialog(e){if(!this.isShown)return u;let t=this.isPlain?Qn`sl-plain-dialog`:Qn`ha-dialog`,r=(e.actions??[]).map(s=>Ke({...s,slot:s.isPlain?"secondaryAction":"primaryAction"}));return Ii`<${t}
      .open=${this.open}
      .headerTitle=${e.title}
      .closeLabel=${this.t("transferClose")}
      .preventScrimClose=${e.isSticky??!1}
      @after-show=${()=>{this.focusStep()}}
      @closed=${s=>this.onClosed(s)}
    >
      <div class="content">${e.content}</div>
      ${r.length?qe("ha-dialog-footer")&&!this.isPlain?d`<ha-dialog-footer slot="footer"
                >${r}</ha-dialog-footer
              >`:d`<footer slot="footer">${r}</footer>`:u}
    </${t}>`}async focusStep(){await this.updateComplete,requestAnimationFrame(()=>{this.renderRoot.querySelector("[data-focus]")?.focus()})}toast(e,t){this.dispatchEvent(new CustomEvent("sl-toast",{bubbles:!0,composed:!0,detail:{message:e,...t&&{undo:t}}}))}};m([f({attribute:!1})],pe.prototype,"t",2),m([f({type:Boolean})],pe.prototype,"open",2);var Ce=x`
  :host {
    color: var(--primary-text-color, #212121);
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
    font-size: var(--ha-font-size-m, 14px);
    line-height: 1.45;
  }
  * {
    box-sizing: border-box;
  }
  .content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    color: var(--primary-text-color, #212121);
    overflow-wrap: anywhere;
  }
  p,
  h3,
  ul {
    margin: 0;
    padding: 0;
  }
  h3 {
    font-size: var(--ha-font-size-l, 16px);
    font-weight: 500;
  }
  ul {
    list-style: none;
  }
  .secondary {
    color: var(--secondary-text-color, #727272);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 24px 16px;
  }
  .icon {
    display: block;
    width: 24px;
    height: 24px;
    fill: currentColor;
  }
  button {
    font: inherit;
    color: inherit;
  }
  .icon-button {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--secondary-text-color, #727272);
    cursor: pointer;
  }
  .button {
    min-height: 40px;
    padding: 0 16px;
    border: 0;
    border-radius: 20px;
    background: var(--primary-color, #009ac7);
    color: var(--text-primary-color, #fff);
    font-weight: 500;
    cursor: pointer;
  }
  .button.danger {
    background: var(--error-color, #db4437);
  }
  .button.plain {
    background: none;
    color: var(--primary-color, #009ac7);
  }
  .button.plain.danger {
    color: var(--error-color, #db4437);
  }
  .button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .notice {
    padding: 12px;
    border-radius: 8px;
    border-inline-start: 4px solid var(--notice);
    background: color-mix(in srgb, var(--notice) 12%, transparent);
  }
  .info {
    --notice: var(--info-color, #039be5);
  }
  .warning {
    --notice: var(--warning-color, #ffa600);
  }
  .error {
    --notice: var(--error-color, #db4437);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .field > span {
    color: var(--secondary-text-color, #727272);
    font-size: var(--ha-font-size-s, 12px);
  }
  input:not([type="checkbox"], [type="radio"], [type="file"]),
  select,
  textarea {
    width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid var(--outline-color, rgb(0 0 0 / 24%));
    border-radius: 8px;
    background: var(--card-background-color, #fff);
    color: inherit;
    /* Below 16px, the iPhone zooms on the field. */
    font: 16px/1.4 var(--ha-font-family-body, Roboto, sans-serif);
  }
  input[type="checkbox"],
  input[type="radio"] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--primary-color, #009ac7);
  }
  /* The input itself is there for the keyboard, under its label. */
  .file {
    position: relative;
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    min-height: 48px;
    padding: 0 20px;
    border: 1px solid var(--primary-color, #009ac7);
    border-radius: 24px;
    color: var(--primary-color, #009ac7);
    font-weight: 500;
    cursor: pointer;
  }
  .file input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .file:focus-within {
    outline: 2px solid var(--primary-color, #009ac7);
    outline-offset: 2px;
  }
  .file.disabled {
    opacity: 0.5;
  }
  .choice {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    cursor: pointer;
  }
  :focus-visible {
    outline: 2px solid var(--primary-color, #009ac7);
    outline-offset: 2px;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;var Ae=class{constructor(n){this.host=n;this.onChange=()=>this.host.requestUpdate();n.addController(this)}hostUpdate(){this.listen(this.host.list)}hostConnected(){this.listen(this.host.list)}hostDisconnected(){this.listen(void 0)}listen(n){if(n!==this.listened){for(let e of["change","status"])this.listened?.removeEventListener(e,this.onChange),n?.addEventListener(e,this.onChange);this.listened=n}}};var he=class extends C{constructor(){super();this.t=e=>e;this.hasFailed=!1;this.isBusy=!1;new Ae(this)}async download(){if(!(!this.hass||!this.list||this.isBusy)){this.isBusy=!0,this.hasFailed=!1;try{await Si(this.hass,this.list.info.id),this.dispatchEvent(new CustomEvent("sl-toast",{bubbles:!0,composed:!0,detail:{message:this.t("transferExportStarted")}}))}catch{this.hasFailed=!0}finally{this.isBusy=!1}}}render(){let{t:e,list:t,hass:r}=this;return!t||!r?u:d`<section class="content">
      <h3>${e("transferExportTitle")}</h3>
      <p class="secondary">${e("transferExportHint")}</p>
      ${!t.isOnline||this.hasFailed?U("error",e("transferExportOffline")):t.pending?U("warning",gt(e,r.language,"transferExportPending",t.pending)):u}
      <div>
        ${Ke({label:e(t.pending?"transferExportAnyway":"transferExportAction"),onClick:()=>{this.download()},isDisabled:this.isBusy||!t.isOnline})}
      </div>
    </section>`}};he.styles=[Ce,x`
      :host {
        display: block;
      }
      .content {
        gap: 8px;
      }
    `],m([f({attribute:!1})],he.prototype,"t",2),m([f({attribute:!1})],he.prototype,"hass",2),m([f({attribute:!1})],he.prototype,"list",2),m([y()],he.prototype,"hasFailed",2),m([y()],he.prototype,"isBusy",2),he=m([w("sl-export")],he);var Ka={224:"JFIF\0",226:"ICC_PROFILE\0",238:"Adobe"};function Di(i){if(i.length>921600||i[0]!==255||i[1]!==216)return null;let n=a=>i[a]??0,e=a=>n(a)*256+n(a+1),t=null,r=!1,s=2;for(;s+2<=i.length;){if(n(s)!==255)return null;let a=n(s+1);if(a===217)return r&&s+2===i.length?t:null;let o=a>=192&&a<255&&!(a>=208&&a<=216),l=s+2+e(s+2);if(!o||l<s+4)return null;if(a>=224&&a<=239||a===254){let c=Ka[a],p=s+4;if(!c||![...c].every((h,g)=>n(p+g)===h.charCodeAt(0)))return null}else if(a>=192&&a<=207&&![196,200,204].includes(a)){if(t={height:e(s+5),width:e(s+7)},!t.width||!t.height||Math.max(t.width,t.height)>2048)return null}else if(a===218)for(r=!0;l<i.length&&!(n(l)===255&&n(l+1)!==0&&!(n(l+1)>=208&&n(l+1)<=215));)l++;s=l}return null}var Qa="valise-tracker-export",Fi=1,Yn=16*1024*1024,Ga=2e4,M=class extends Error{constructor(e){super(e);this.issue=e}},ji=i=>typeof i=="object"&&i!==null&&!Array.isArray(i);async function Ui(i){if(i.length>Yn)throw new M("too_large");let n;try{n=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(i))}catch{throw new M("not_an_export")}if(!ji(n)||n.format!==Qa)throw new M("not_an_export");let e=n.version;if(!Number.isInteger(e))throw new M("damaged");if(e>Fi)throw new M("too_recent");if(e!==Fi)throw new M("damaged");let t=typeof n.exportedAt=="string"?Date.parse(n.exportedAt):Number.NaN;if(!(t>0))throw new M("damaged");let r=v=>{let T=n[v];if(!Array.isArray(T)||!T.every(ji))throw new M("damaged");return T},s=[],a=new Set,o=(v,T,I)=>{let q=`${v} ${String(T)}`;if(typeof T!="string"||a.has(q)||!ur(v,T,I))throw new M("damaged");if(a.add(q),s.push({collection:v,id:T,fields:I}),s.length>Ga)throw new M("too_large")};for(let{id:v,name:T,color:I}of r("persons"))o("persons",v,{name:T,colorKey:I});let l=r("suitcases");for(let{id:v,name:T,location:I}of l)o("suitcases",v,{name:T,location:I});let c=r("items"),p=c.filter(v=>v.isLoose===!0);for(let{id:v,name:T}of p)o("suitcases",v,{name:T,location:null});for(let v of c){if(typeof v.isLoose!="boolean")throw new M("damaged");o("items",v.id,{name:v.name,nameIsCustom:v.nameIsCustom,ownerId:v.ownerId,catalogKey:v.catalogKey,categoryKey:v.category,plannedQuantity:v.plannedQuantity,plannedSuitcaseId:v.plannedSuitcaseId})}for(let{itemId:v,suitcaseId:T,quantity:I}of r("packed"))o("itemSuitcases",`${String(v)}_${String(T)}`,{quantity:I});for(let{id:v,loadedQuantity:T}of p)T!==0&&o("itemSuitcases",`${String(v)}_${String(v)}`,{quantity:T});for(let{suitcaseId:v,itemId:T,number:I,x:q,y:H,place:X}of r("placements"))o("trunkPlacements",v??T,{number:I,x:q,y:H,place:X});let h=n.departure??null;if(h!==null){if(!Je(h))throw new M("damaged");o("departures","departure",{leavesAt:h})}let g=r("reminders"),b=g.filter(v=>v.isPersonal!==!0);for(let{id:v,label:T,scheduledAt:I,minutesBeforeDeparture:q,isDone:H,itemIds:X}of b){if(o("reminders",v,{label:T,scheduledAt:I,minutesBeforeDeparture:q,isDone:H}),!Array.isArray(X))throw new M("damaged");for(let Tt of X)o("reminderItems",`${String(v)}_${String(Tt)}`,{})}let k=[],A=n.photos===void 0?[]:r("photos");for(let v of A){if(!Nn(v.place))throw new M("damaged");let T=v.place;if(k.some(q=>q.place===T))throw new M("damaged");let I=await Ya(v);I&&k.push({place:T,image:I})}return{exportedAt:t,rows:s,photos:k,unusablePhotos:A.length-k.length,counts:{suitcases:l.length,items:c.length,persons:r("persons").length,reminders:b.length},departure:h,personalReminders:g.length-b.length}}async function Ya(i){let{data:n,sha256:e}=i;if(typeof n!="string"||n.length>921600*4/3+4)return null;let t;try{t=Uint8Array.from(atob(n),s=>s.charCodeAt(0))}catch{return null}let r=Di(t);if(!r||r.width!==i.width||r.height!==i.height)return null;if(globalThis.crypto.subtle){let s=new Uint8Array(await crypto.subtle.digest("SHA-256",t));if(Array.from(s,o=>o.toString(16).padStart(2,"0")).join("")!==e)return null}return new Blob([t],{type:"image/jpeg"})}var Xa={not_an_export:"transferFileErrorFormat",damaged:"transferFileErrorDamaged",too_recent:"transferFileErrorRecent",too_large:"transferFileErrorLarge"},yn={disconnected:"transferErrorOffline",refused:"transferErrorRefused",access_lost:"transferErrorRefused",too_many:"transferErrorTooMany",invalid:"transferErrorUnknown",unknown:"transferErrorUnknown"},re=class extends pe{constructor(){super();this.file=null;this.summary=null;this.error=null;this.isBusy=!1;this.current=null;new Ae(this)}onOpen(){this.current=null,this.file=null,this.summary=null,this.error=null,this.isBusy=!1}async read(e){let t=e.target,r=t.files?.[0],s=r&&r.size<=Yn?r.arrayBuffer():null;if(t.value="",!r||!this.list)return;this.onOpen();let a=this.current=Symbol();this.isBusy=!0;let o=null;try{if(!s)throw new M("too_large");let l=await Ui(new Uint8Array(await s)),c=await this.list.importRows(l.rows,l.exportedAt,!0);if(this.current!==a)return;this.file=l,this.summary=c}catch(l){o=l instanceof M?Xa[l.issue]:l instanceof DOMException?"transferFileErrorFormat":yn[We(l)]}this.current===a&&(this.error=o,this.isBusy=!1,this.focusStep())}newPhotos(e){return e.photos.filter(({place:t})=>!this.list?.snapshot?.photos[t])}async bringIn(){let{file:e,list:t}=this;if(!e||!t||this.isBusy)return;this.isBusy=!0,this.error=null;try{await t.importRows(e.rows,e.exportedAt)}catch(s){this.error=yn[We(s)],this.isBusy=!1;return}let r="transferFileDone";for(let{place:s,image:a}of this.newPhotos(e))try{await t.setPhoto(s,a,!0)}catch{r="transferFileDoneWithoutPhoto"}this.isBusy=!1,this.toast(this.t(r)),this.open=!1}render(){let{t:e,file:t,summary:r,list:s}=this,a=s?.info.canWrite??!1,o=t?this.newPhotos(t).length:0,l=r!==null&&r.added+r.changed+o>0;return this.dialog({title:e("transferFileTitle"),isSticky:this.isBusy,content:a?d`${t?u:d`<p>${e("transferFileHint")}</p>`}
            <label class="file ${this.isBusy?"disabled":""}">
              <input
                type="file"
                ?disabled=${this.isBusy}
                @change=${c=>{this.read(c)}}
              />
              <span
                >${e(t||this.error?"transferFileOther":"transferFileChoose")}</span
              >
            </label>
            ${this.isBusy&&!t?d`<p class="secondary" role="status">
                    ${e("transferFileReading")}
                  </p>`:u}
            ${this.error?U("error",e(this.error)):u}
            ${t&&r?this.renderPreview(t,r,l):u}`:U("info",e("transferReadOnly")),actions:a?[{label:e(t&&!l?"transferClose":"transferCancel"),onClick:()=>{this.open=!1},isPlain:!0,isDisabled:this.isBusy&&t!==null},...l?[{label:e("transferFileAction"),onClick:()=>{this.bringIn()},isDisabled:this.isBusy}]:[]]:[]})}count(e,t){return t?gt(this.t,this.hass?.language??"en",e,t):null}renderPreview(e,t,r){let{t:s}=this,{counts:a}=e,o=this.newPhotos(e).length,l=g=>d`<ul class="facts">
        ${g.filter(Boolean).map(b=>d`<li>${b}</li>`)}
      </ul>`,{newThings:c,added:p,changed:h}=t;return d`<section>
        <h3 tabindex="-1" data-focus>${s("transferFileIn")}</h3>
        ${l([this.count("transferFileSuitcases",a.suitcases),this.count("transferFileItems",a.items),this.count("transferFilePersons",a.persons),this.count("transferFileReminders",a.reminders),e.departure&&s("transferFileDeparture",{date:this.format(e.departure)}),this.count("transferFilePhotos",e.photos.length)])}
      </section>
      ${[this.count("transferFilePersonal",e.personalReminders),this.count("transferFileBadPhotos",e.unusablePhotos)].map(g=>g?U("warning",g):u)}
      ${r?d`<section>
              <h3>${s("transferFileResult")}</h3>
              ${l([this.count("transferFileNew",c),!c&&p?s("transferFileLinked"):null,this.count("transferFileChanged",h),this.count("transferFileNewPhotos",o)])}
              <p class="secondary">
                ${s("transferFileKept")}
                ${o<e.photos.length?s("transferFileKeptPhotos"):u}
              </p>
            </section>`:U("info",s("transferFileNothing"))}`}format(e){return new Intl.DateTimeFormat(this.hass?.language,{dateStyle:"long",timeStyle:"short",timeZone:"UTC"}).format(new Date(`${e}Z`))}};re.styles=[Ce,x`
      .facts {
        margin: 8px 0;
        padding-inline-start: 20px;
        list-style: disc;
      }
      h3:focus {
        outline: none;
      }
    `],m([f({attribute:!1})],re.prototype,"hass",2),m([f({attribute:!1})],re.prototype,"list",2),m([y()],re.prototype,"file",2),m([y()],re.prototype,"summary",2),m([y()],re.prototype,"error",2),m([y()],re.prototype,"isBusy",2),re=m([w("sl-file-import")],re);var _i=(i,n,e)=>{let t=new Map;for(let r=n;r<=e;r++)t.set(i[r],r);return t},Ze=xe(class extends le{constructor(i){if(super(i),i.type!==te.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,n,e){let t;e===void 0?e=n:n!==void 0&&(t=n);let r=[],s=[],a=0;for(let o of i)r[a]=t?t(o,a):a,s[a]=e(o,a),a++;return{values:s,keys:r}}render(i,n,e){return this.dt(i,n,e).values}update(i,[n,e,t]){let r=si(i),{values:s,keys:a}=this.dt(n,e,t);if(!Array.isArray(r))return this.ut=a,s;let o=this.ut??=[],l=[],c,p,h=0,g=r.length-1,b=0,k=s.length-1;for(;h<=g&&b<=k;)if(r[h]===null)h++;else if(r[g]===null)g--;else if(o[h]===a[b])l[b]=we(r[h],s[b]),h++,b++;else if(o[g]===a[k])l[k]=we(r[g],s[k]),g--,k--;else if(o[h]===a[k])l[k]=we(r[h],s[k]),at(i,l[k+1],r[h]),h++,k--;else if(o[g]===a[b])l[b]=we(r[g],s[b]),at(i,r[h],r[g]),g--,b++;else if(c===void 0&&(c=_i(a,b,k),p=_i(o,h,g)),c.has(o[h]))if(c.has(o[g])){let A=p.get(a[b]),v=A!==void 0?r[A]:null;if(v===null){let T=at(i,r[h]);we(T,s[b]),l[b]=T}else l[b]=we(v,s[b]),at(i,r[h],v),r[A]=null;b++}else hn(r[g]),g--;else hn(r[h]),h++;for(;b<=k;){let A=at(i,l[k+1]);we(A,s[b]),l[b++]=A}for(;h<=g;){let A=r[h++];A!==null&&hn(A)}return this.ut=a,ot(i,l),j}});var W=class extends Error{constructor(e){super(e);this.issue=e}},bn=1024*1024,Ja=/[\u0000-\u0008\u000e-\u001a]/;function Bi(i){if(i.length>bn)throw new W("too_large");let n=eo(i);if(Ja.test(n))throw new W("unreadable");return n}function eo(i){let n=to(i);if(n)return new TextDecoder(n).decode(i);try{return new TextDecoder("utf-8",{fatal:!0}).decode(i)}catch{return new TextDecoder("windows-1252").decode(i)}}function to(i){if(i[0]===255&&i[1]===254)return"utf-16le";if(i[0]===254&&i[1]===255)return"utf-16be";if(i.length<4||i.length%2)return null;let n=i.subarray(0,2e3),e=[0,0];n.forEach((r,s)=>{r===0&&e[s%2]++});let t=n.length*.3;return e[1]>t&&e[0]===0?"utf-16le":e[0]>t&&e[1]===0?"utf-16be":null}function kn(i){return ie(i).split(" ").map(n=>n.length>3?n.replace(/[sx]$/,""):n).join(" ")}function ie(i){return i.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/œ/g,"oe").replace(/[^\p{L}\p{N}]+/gu," ").trim()}function ke(i){return i.replace(/[\p{Cc}\s]+/gu," ").replace(/[\u200b\u2060\ufeff]/g,"").trim()}var yt=i=>[...i].length;var no=[";","	",","];function Vi(i){let n=null,e=0;for(let t of no){let r;try{r=xn(i,t).slice(0,50)}catch{continue}let s=r[0]?.length??0;if(s<2)continue;let a=r.filter(o=>o.length===s).length/r.length;a>e&&([n,e]=[t,a])}return n}function xn(i,n){let e=[],t=[],r="",s=!1,a=()=>{t.push(r),t.some(o=>o.trim())&&e.push(t),t=[],r=""};for(let o=0;o<i.length;o++){let l=i.charAt(o);s?l!=='"'?r+=l:i[o+1]==='"'?(r+='"',o++):s=!1:l==='"'&&!r.trim()?(s=!0,r=""):l===n?(t.push(r),r=""):l===`
`||l==="\r"?(l==="\r"&&i[o+1]===`
`&&o++,a()):r+=l}if(s)throw new W("open_quote");return a(),e}var ro=1e3,wn=999;function Wi(i,n=!1){let e=vo(i,n)??{entries:lo(i),ignoredColumns:0};if(!e.entries.some(t=>t.kind==="item"))throw new W("empty");if(e.entries.length>ro)throw new W("too_many_lines");return e}var io=/^[-–—*•·▪▫◦‣►➤+>]\s+/u,so=/^(?:\[(?<mark>[ xX✓✔]?)\]|(?<sign>[☐☑☒✅✓✔❑❏◻⬜□■▢]))\uFE0F?\s*/u,ao=/[xX✓✔☑☒✅■]/u,oo=/^\d{1,3}[.)]\s+/;function lo(i){let n=[];return i.split(/\r\n|[\n\r\u2028\u2029\u0085]/).forEach((e,t)=>{let r=t+1,s=ke(e),a=/^#{1,6}\s+(.+)$/.exec(s)?.[1];s=(a??s).replace(io,"");let o=so.exec(s);if(o?s=s.slice(o[0].length):s=s.replace(oo,""),s=s.replace(/^(\*\*|__)(.+)\1(\s*:)?$/,"$2$3"),!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(s))return;let l=a?s.replace(/\s*:$/,""):/^(.*\S)\s*:$/.exec(s)?.[1];if(l){n.push({kind:"heading",line:r,name:l});return}let c=ao.test(o?.groups?.mark??o?.groups?.sign??"");n.push({kind:"item",line:r,...Zi(s),checked:c,person:null,suitcase:null})}),n}var bt=String.raw`(?<count>\d{1,3})`,co=new RegExp(`^(?:(?:${["[mcdk]?l|[mk]?g|[mck]?m|mah|[kmgt][bo]|go|mo|to|w|v|h|min|mn","ans?|mois|heures?|jours?|litres?|years?|months?|hours?|days?|liters?","jahre?|monate?|stunden?|tage?|liter|a\xF1os?|mes|meses|horas?|d\xEDas?|litros?","ann[oi]|mes[ei]|or[ae]|giorn[oi]|litr[oi]|jaar|maand(?:en)?|uur|uren|dag(?:en)?","lat|lata|rok|miesi\u0105c(?:e)?|miesi\u0119cy|godz|godzin[ay]?|dni|dzie\u0144|litry|litr\xF3w","anos?|m\xEAs|dias?","en|in|em|e|er|\xE8me|eme|st|nd|rd|th|et|and|und|y|i|\xE0|a|bis|tot|do|ou|or|oder|o|of|lub"].join("|")})(?![\\p{L}\\p{N}])|[%\xB0\u20AC$\xA3/.,:'\u2019+-])`,"iu"),uo=/^(?:(?:paires?|pairs?|pares|par|paia|paio)\s+(?:de\s+|d['’]\s*|of\s+|di\s+)|(?:paare?|paren|pary|par|para(?!\s+(?:el|la|los|las|o|a|os|as)\s))\s+)(?<name>.+)$/iu,Ki=new RegExp(`^${bt}\\s+(?<name>.+)$`,"u"),mo=[new RegExp(`^${bt}\\s*[x\xD7*]\\s+(?<name>.+)$`,"iu"),new RegExp(`^[x\xD7]\\s?${bt}\\s+(?<name>.+)$`,"iu"),new RegExp(`^(?<name>.*\\S)\\s+[x\xD7*]\\s?${bt}$`,"iu"),new RegExp(`^(?<name>.*\\S)\\s*[([]\\s*[x\xD7]?\\s?${bt}\\s*[x\xD7]?\\s*[)\\]]$`,"iu"),new RegExp(`^(?<name>.*[^\\s\\d])\\s*[:=]\\s*${bt}$`,"u"),Ki];function Zi(i){for(let n of mo){let{name:e,count:t}=n.exec(i)?.groups??{};if(!(!e||!Number(t))&&!(n===Ki&&co.test(e)))return{name:po(e),quantity:Number(t)}}return{name:Qi(i),quantity:1}}var po=i=>Qi(uo.exec(i)?.groups?.name??i),Qi=i=>{let[n=""]=i;return/^(?![ei]-)\p{Ll}(?!\p{Lu})/u.test(i)?n.toUpperCase()+i.slice(n.length):i},ho={name:`nom|objet|objets|article|articles|affaire|affaires|libelle|designation
    |name|item|items|thing|things
    |gegenstand|gegenstande|sache|sachen|artikel|bezeichnung
    |objeto|objetos|cosa|cosas|articulo|articulos
    |nome|oggetto|oggetti|cose|articolo|articoli
    |naam|voorwerp|voorwerpen|spullen
    |nazwa|rzecz|rzeczy|przedmiot|przedmioty
    |coisa|coisas|artigo|artigos`,quantity:`quantite|quantites|qte|nb|quantity|qty|count|number|amount
    |menge|anzahl|stuck|stuckzahl|cantidad|cant|numero|quantita|qta
    |aantal|hoeveelheid|ilosc|liczba|sztuk|szt|quantidade|qtd`,person:`personne|personnes|proprietaire|qui|pour qui|a qui|pour
    |person|people|owner|who|for|for whom
    |personen|besitzer|wer|wem|fur|fur wen
    |persona|personas|propietario|quien|para|para quien|de quien
    |persone|proprietario|chi|per|per chi|di chi
    |persoon|eigenaar|wie|voor|voor wie|van wie
    |osoba|osoby|w\u0142asciciel|kto|dla|dla kogo|czyje
    |pessoa|pessoas|dono|quem|para quem|de quem`,suitcase:`valise|valises|bagage|sac|suitcase|suitcases|bag|luggage
    |koffer|gepack|gepackstuck|tasche|rucksack
    |maleta|maletas|equipaje|bolsa|mochila|valigia|valigie|bagaglio|borsa|zaino
    |koffers|tas|rugzak|walizka|walizki|bagaz|torba|plecak|mala|malas|bagagem`,checked:`coche|fait|range|emballe|prepare|checked|done|packed
    |abgehakt|erledigt|gepackt|eingepackt|marcado|marcada|hecho|metido
    |spuntato|spuntata|fatto|aangevinkt|ingepakt|klaar
    |zaznaczone|spakowane|gotowe|feito|arrumado`},fo=new Map(Object.entries(ho).flatMap(([i,n])=>n.split("|").map(e=>[e.trim(),i]))),go=new Set(`x 1 ok oui o vrai fait yes y true done ja j wahr si s verdadero vero waar tak t prawda
  sim verdadeiro`.split(/\s+/));function Xn(i){let n=i.map(t=>fo.get(ie(t))??null),e=n.includes("name")?"quantity":"name";return n.map((t,r)=>ie(i[r]??"")==="nombre"?e:t)}function vo(i,n){let e=Vi(i);if(!e){if(!n)return null;let a=xn(i,";");return a.length?qi(a,Xn(a[0]??[])[0]==="name"):null}let t=xn(i,e),r=Xn(t[0]??[]),s=r.includes("name")&&new Set(r).size>1;return!n&&!s&&e!=="	"?null:qi(t,s||n&&r[0]==="name")}function qi(i,n){let e=Math.max(...i.map(a=>a.length)),t=Array.from({length:e},()=>null);n?Xn(i[0]??[]).forEach((a,o)=>{a&&!t.includes(a)&&(t[o]=a)}):yo(i,t);let r=[];i.forEach((a,o)=>{if(n&&o===0)return;let l=g=>ke(a[t.indexOf(g)]??""),c=l("quantity"),{name:p,quantity:h}=t.includes("quantity")?{name:l("name"),quantity:c?bo(c):1}:Zi(l("name"));p&&r.push({kind:"item",line:o+1,name:p,quantity:h,checked:go.has(ie(l("checked")))||/[✓✔☑✅]/u.test(l("checked")),person:l("person")||null,suitcase:l("suitcase")||null})});let s=i.some(a=>a.length>1)?t:["name"];return{entries:r,ignoredColumns:s.filter(a=>!a).length}}function yo(i,n){let e=(s,a)=>i.filter(o=>a.test(o[s]?.trim()??"")).length/i.length,t=n.findIndex((s,a)=>e(a,/\p{L}/u)>.5);n[Math.max(t,0)]="name";let r=n.findIndex((s,a)=>!s&&e(a,/^\d{1,3}$/)>.5);r>=0&&(n[r]="quantity")}function bo(i){return/^\d{1,9}(?:[.,]0+)?$/.test(i)?Number.parseInt(i,10):Number.NaN}var Gi=80,ko=40,xo="other";function ze(i,n){let e=ie(i),t=n.find(r=>ie(r.name)===e);return t?{id:t.id,name:t.name}:{id:null,name:i}}var wo=new RegExp(`\\b(?:${["valises?|sacs?|bagages?|trolley|suitcases?|bags?|backpacks?|luggage","[a-z]*koffers?|(?:reise|hand|sport)?taschen?|rucksack|(?:hand)?gepack","maletas?|mochilas?|bolsas?|bolsos?|equipaje|valigi[ae]|zain[oi]|bors[ae]|borsone","(?:reis|hand|sport)?tas|rugzak|handbagage|walizk[ai]|plecak|torba|malas?|sacos?"].join("|")})\\b`),To=/^(?:(?:pour|affaires\s+de|for|für|sachen\s+von|para|cosas\s+de|per|cose\s+di|voor|spullen\s+van|(?<polish>dla)|coisas\s+d[eao])\s+|affaires\s+d['’]\s*)(?<name>.+)$/iu,Po=/^(?:l['’]|(?:le|la|les|une?|the|an?|der|die|das|den|dem|eine?n?|el|los|las|una|il|lo|gli|i|het|de|een|o|os|as|uma?)\s)/iu;function Xi(i,n){let{name:e,polish:t}=To.exec(i)?.groups??{};if(!e)return null;let r=ze(e,n);if(r.id||!t)return r;let s=Yi(e),a=n.filter(l=>Yi(l.name)===s),[o]=a;return o&&a.length===1?{id:o.id,name:o.name}:r}var Yi=i=>ie(i).replace(/[aeiouy]+$/,"");function Eo(i,n){let e=ze(i,n.suitcases);if(e.id)return{meaning:"suitcase",target:e};let t=Xi(i,n.persons),r=t??ze(i,n.persons);return r.id?{meaning:"person",target:r}:wo.test(ie(i))?{meaning:"suitcase",target:e}:{meaning:t!==null&&!Po.test(t.name)?"person":"title",target:r}}function Ji(i,n){return i.entries.map(e=>e.kind==="heading"?{...e,...Eo(e.name,n)}:{kind:"item",line:e.line,name:e.name,quantity:e.quantity,packed:e.checked,...e.person&&{person:ze(e.person,n.persons)},...e.suitcase&&{suitcase:ze(e.suitcase,n.suitcases)},separate:!1})}function es(i,n,e){let{suitcases:t,persons:r}=e,s=n==="suitcase"?ze(i.name,t):Xi(i.name,r)??ze(i.name,r);return{...i,meaning:n,target:s}}var Jn=i=>i?i.id??`new ${ie(i.name)}`:"";function Tn(i,n){if(!i)return null;let e=n.find(t=>t.id===i.id);return e?{id:e.id,name:e.name}:ze(i.name,n)}function ts(i,n){let e=new Map;for(let a of n.items){let o=`${a.owner?.id??""}|${kn(a.name)}`;e.has(o)||e.set(o,a)}let t=new Map,r=null,s=null;return i.map(a=>{if(a.kind==="heading"&&a.meaning!=="item")return a.meaning==="person"?r=Tn(a.target,n.persons):a.meaning==="suitcase"?s=Tn(a.target,n.suitcases):r=s=null,{kind:"heading",draft:a};let o=a.kind==="item"?a:{...a,kind:"item",quantity:1,packed:!1,separate:!1},l=o.person===void 0?r:Tn(o.person,n.persons),c=o.suitcase===void 0?s:Tn(o.suitcase,n.suitcases),p=ke(o.name),h=Jn(l),g=e.get(`${h}|${kn(p)}`)??null,b=o.selected??!g,k=[h,Jn(c),kn(p)].join("|"),A=g?null:t.get(k)??null;return b&&!g&&A===null&&!o.separate&&t.set(k,o.line),{kind:"line",draft:a,line:o.line,name:p,quantity:o.quantity,packed:o.packed&&c!==null,person:l,suitcase:c,selected:b,problem:$o(p,o.quantity,l,c),existing:g,twin:A,separate:o.separate}})}function $o(i,n,e,t){return i?yt(i)>Gi?"name_long":yt(e?.name??"")>ko||yt(t?.name??"")>Gi?"target_long":!Number.isInteger(n)||n<1||n>wn?"quantity":null:"name_missing"}var er=i=>i.filter(n=>n.kind==="line"&&n.selected);function ns(i,n){let e=i.snapshot,t=er(n);if(!e||t.some(a=>a.problem))throw new Error("not ready");let r=[],s=()=>{for(let a of r.reverse())a();r.length=0};try{Co(i,t,r)}catch(a){throw s(),a}return{count:t.length,undo:s}}function Co(i,n,e){let t=new Map,r=(a,o)=>{if(!o||o.id)return o?.id??null;let l=`${a} ${Jn(o)}`,c=t.get(l);if(!c){let p=o.name;if(a==="person"){let h=c=i.savePerson({name:p,colorKey:null});e.push(()=>i.deletePerson(h))}else{let h=c=i.saveSuitcase({name:p,location:null});e.push(()=>i.deleteSuitcase(h))}t.set(l,c)}return c},s=new Map;for(let a of n){let o=a.separate?null:a.existing,l=a.separate?a.line:a.twin??a.line,c=o?o.id:`line ${l}`,p=s.get(c)??{item:o,lines:[]};p.lines.push(a),s.set(c,p)}for(let{item:a,lines:o}of s.values()){let l=o[0];if(!l)continue;let c=o.reduce((v,T)=>v+T.quantity,0),p=r("person",l.person),h=a?.isLoose??!1,g=v=>h?null:r("suitcase",v.suitcase),b=o.map(g).find(Boolean)??null,k;if(a){let v={id:a.id,name:a.name,nameIsCustom:a.nameIsCustom,catalogKey:a.catalogKey,categoryKey:a.categoryKey,ownerId:a.owner?.id??null,plannedQuantity:a.plannedQuantity,plannedSuitcaseId:a.plannedSuitcase?.id??null};k=i.saveItem({...v,plannedQuantity:a.plannedQuantity+c,plannedSuitcaseId:v.plannedSuitcaseId??b}),e.push(()=>i.saveItem(v))}else{let v=k=i.saveItem({name:l.name,nameIsCustom:!0,catalogKey:null,categoryKey:xo,ownerId:p,plannedQuantity:c,plannedSuitcaseId:b});e.push(()=>i.deleteItem(v))}let A=new Map;for(let v of o){let T=v.packed?g(v):null;T&&A.set(T,(A.get(T)??0)+v.quantity)}for(let[v,T]of A){let I=a?.packed.find(H=>H.suitcase.id===v)?.quantity??0,q=i.pack(k,v,I+T);a&&e.push(q)}}}var rs={empty:"transferTextErrorEmpty",too_large:"transferTextErrorTooLarge",too_many_lines:"transferTextErrorTooManyLines",unreadable:"transferTextErrorUnreadable",open_quote:"transferTextErrorOpenQuote"},Ao={name_missing:"transferTextProblemName",name_long:"transferTextProblemLong",target_long:"transferTextProblemTarget",quantity:"transferTextProblemQuantity"},zo=[["title","transferTextIsTitle"],["person","transferTextIsPerson"],["suitcase","transferTextIsSuitcase"],["item","transferTextIsItem"]],G=class extends pe{constructor(){super();this.text="";this.draft=null;this.ignoredColumns=0;this.withTicked=!0;this.edited=null;this.error=null;new Ae(this)}onOpen(){this.error=null,this.draftList!==this.list&&(this.draft=null)}check(e,t=!1){let r=this.list?.snapshot;if(r){this.error=null;try{if(e.length>bn)throw new W("too_large");let s=Wi(e,t);this.draft=Ji(s,r),this.draftList=this.list,this.ignoredColumns=s.ignoredColumns,this.withTicked=!0,this.edited=null}catch(s){this.error=rs[s instanceof W?s.issue:"unreadable"]}this.focusStep()}}async read(e){let t=e.target,r=t.files?.[0];if(r)try{if(r.size>bn)throw new W("too_large");let s=Bi(new Uint8Array(await r.arrayBuffer())),a=/\.(csv|tsv|tab)$/i.test(r.name);a||(this.text=s),this.check(s,a)}catch(s){this.error=rs[s instanceof W?s.issue:"unreadable"]}finally{t.value=""}}change(e,t){this.draft=this.draft?.map(r=>r.line===e?t(r):r)??null}changeLine(e,t){this.change(e.line,r=>r.kind==="item"?{...r,...t}:{kind:"item",line:r.line,name:r.name,quantity:1,packed:!1,separate:!1,...t})}chooseTicked(e){this.withTicked=e;let t=e?void 0:!1;this.draft=this.draft?.map(r=>r.kind==="item"&&r.packed?{...r,selected:t}:r)??null}submit(e){if(this.list){this.error=null;try{let{count:t,undo:r}=ns(this.list,e);this.toast(this.count("transferTextDone",t),r)}catch(t){this.error=yn[We(t)];return}this.draft=null,this.text="",this.open=!1}}count(e,t){return gt(this.t,this.hass?.language??"en",e,t)}render(){let{t:e,list:t,draft:r}=this,s=t?.snapshot;return!t?.info.canWrite||!s?this.dialog({title:e("transferTextTitle"),content:t&&s?U("info",e("transferReadOnly")):u}):r?this.renderCheck(r,s):this.renderSource()}renderSource(){let{t:e}=this,t=r=>{this.text=r.currentTarget.value,this.error=null};return this.dialog({title:e("transferTextTitle"),isSticky:this.text!=="",content:d`<p>${e("transferTextIntro")}</p>
        ${this.error?U("error",e(this.error)):u}
        ${qe("ha-textarea")?d`<ha-textarea
                data-focus
                .label=${e("transferTextLabel")}
                .placeholder=${e("transferTextExample")}
                .rows=${8}
                .value=${S(this.text)}
                @input=${t}
              ></ha-textarea>`:d`<label class="field"
                ><span>${e("transferTextLabel")}</span
                ><textarea
                  data-focus
                  rows="8"
                  placeholder=${e("transferTextExample")}
                  .value=${S(this.text)}
                  @input=${t}
                ></textarea>
              </label>`}
        <label class="file">
          <input
            type="file"
            @change=${r=>{this.read(r)}}
          />
          <span>${e("transferTextFile")}</span>
        </label>`,actions:[{label:e("transferCancel"),onClick:()=>{this.open=!1},isPlain:!0},{label:e("transferTextCheck"),onClick:()=>this.check(this.text),isDisabled:!this.text.trim()}]})}renderCheck(e,t){let{t:r}=this,s=ts(e,t),a=er(s),o=a.filter(h=>h.problem).length,l=s.filter(h=>h.kind==="line"&&h.existing&&!h.selected).length,c=e.filter(h=>h.kind==="item"&&h.packed).length,p=new Set(a.flatMap(({person:h,suitcase:g})=>[h,g].flatMap(b=>b&&!b.id?[b.name]:[])));return this.dialog({title:r("transferTextCheckTitle"),isSticky:!0,content:d`<div class="summary" tabindex="-1" data-focus>
          ${this.error?U("error",r(this.error)):u}
          ${o?U("warning",this.count("transferTextProblems",o)):u}
          ${l?d`<p>${this.count("transferTextExisting",l)}</p>`:u}
          ${this.ignoredColumns?d`<p>
                  ${this.count("transferTextIgnored",this.ignoredColumns)}
                </p>`:u}
          ${p.size?d`<p>
                  ${r("transferTextCreates",{names:[...p].join(", ")})}
                </p>`:u}
          ${c||!this.withTicked?d`<label class="choice"
                  ><input
                    type="checkbox"
                    .checked=${S(this.withTicked)}
                    @change=${h=>this.chooseTicked(h.target.checked)}
                  /><span
                    >${r("transferTextTicked",{count:c})}<br /><span
                      class="secondary"
                      >${r("transferTextTickedHint")}</span
                    ></span
                  ></label
                >`:u}
        </div>
        <ul class="lines">
          ${Ze(s,h=>h.draft.line,h=>h.kind==="heading"?this.renderHeading(h.draft,t):this.renderLine(h,t))}
        </ul>`,actions:[{label:r("transferBack"),onClick:()=>{this.draft=null,this.error=null,this.focusStep()},isPlain:!0},{label:this.count("transferTextSubmit",a.length),onClick:()=>this.submit(s),isDisabled:a.length===0||o>0}]})}renderMeaning(e,t){let{t:r}=this;return d`<select
      aria-label=${r("transferTextHeading",{name:e.name})}
      @change=${s=>{let a=s.target.value;this.change(e.line,()=>es(e,a,t))}}
    >
      ${zo.map(([s,a])=>d`<option value=${s} ?selected=${s===e.meaning}>
            ${r(a)}
          </option>`)}
    </select>`}renderHeading(e,t){return d`<li class="heading">
      <strong
        >${e.meaning==="title"?e.name:this.nameOf(e.target)}</strong
      >
      ${this.renderMeaning(e,t)}
    </li>`}nameOf(e){return e.id?e.name:this.t("transferTextNew",{name:e.name})}renderLine(e,t){let{t:r}=this,s=this.edited===e.line,a=e.name||"\u2026",o=[e.person&&this.nameOf(e.person),e.suitcase&&this.nameOf(e.suitcase),e.packed&&r("transferTextPacked")].filter(Boolean),l=e.existing?r("transferTextExists")+(e.selected?` \xB7 ${r(e.separate?"transferTextSeparate":"transferTextAdd")}`:""):e.twin!==null&&e.selected&&!e.separate?r("transferTextTwin",{number:e.twin}):null;return d`<li class="line ${e.selected?"":"left-out"}">
      <div class="row">
        <label class="take">
          <input
            type="checkbox"
            aria-label=${r("transferTextTake",{name:a})}
            .checked=${S(e.selected)}
            @change=${c=>this.changeLine(e,{selected:c.target.checked})}
          />
        </label>
        <button
          type="button"
          class="shown"
          aria-expanded=${s}
          aria-label=${r("transferTextEdit",{name:a})}
          @click=${()=>{this.edited=s?null:e.line}}
        >
          <span class="texts">
            <span
              >${Number.isNaN(e.quantity)?"? \xD7 ":e.quantity===1?"":`${String(e.quantity)} \xD7 `}${a}</span
            >
            ${o.length?d`<span class="secondary">${o.join(" \xB7 ")}</span>`:u}
            ${l?d`<span class="flag">${l}</span>`:u}
            ${e.selected&&e.problem?d`<span class="problem"
                    >${r(Ao[e.problem])}</span
                  >`:u}
          </span>
          ${vt("edit")}
        </button>
      </div>
      ${s?this.renderEditor(e,t):u}
    </li>`}renderEditor(e,t){let{t:r}=this;return d`<div class="editor">
      ${e.draft.kind==="heading"?d`<div class="wide">
              ${this.renderMeaning(e.draft,t)}
            </div>`:u}
      <label class="field wide"
        ><span>${r("transferTextName")}</span
        ><input
          type="text"
          .value=${S(e.draft.name)}
          @input=${s=>this.changeLine(e,{name:s.target.value})}
      /></label>
      ${this.renderTarget(e,"person",t.persons)}
      ${this.renderTarget(e,"suitcase",t.suitcases)}
      <label class="field"
        ><span>${r("transferTextQuantity")}</span
        ><input
          type="number"
          inputmode="numeric"
          min="1"
          max=${wn}
          .value=${S(Number.isNaN(e.quantity)?"":String(e.quantity))}
          @input=${s=>this.changeLine(e,{quantity:s.target.valueAsNumber})}
      /></label>
      ${e.suitcase?d`<label class="choice"
              ><input
                type="checkbox"
                .checked=${S(e.packed)}
                @change=${s=>this.changeLine(e,{packed:s.target.checked})}
              />${r("transferTextPacked")}</label
            >`:u}
      ${e.existing||e.twin!==null?d`<label class="field wide"
              ><span>${r("transferTextWhenExists")}</span
              ><select
                @change=${s=>this.changeLine(e,{selected:!0,separate:s.target.value==="separate"})}
              >
                <option value="add" ?selected=${!e.separate}>
                  ${r("transferTextAdd")}
                </option>
                <option value="separate" ?selected=${e.separate}>
                  ${r("transferTextSeparate")}
                </option>
              </select></label
            >`:u}
    </div>`}renderTarget(e,t,r){let{t:s}=this,a=e[t],o=new Map(r.map(p=>[p.id,p]));for(let p of this.draft??[]){let h=p.kind==="item"?p[t]:p.meaning===t?p.target:null;h&&!h.id&&o.set(`new ${h.name}`,h)}a&&!a.id&&o.set(`new ${a.name}`,a);let l=a?a.id??`new ${a.name}`:"",c=t==="person";return d`<label class="field"
      ><span
        >${s(c?"transferTextPerson":"transferTextSuitcase")}</span
      ><select
        @change=${p=>{let h=o.get(p.target.value)??null;this.changeLine(e,c?{person:h}:{suitcase:h})}}
      >
        <option value="" ?selected=${!a}>
          ${s(c?"transferTextNobody":"transferTextNoSuitcase")}
        </option>
        ${[...o].map(([p,h])=>d`<option value=${p} ?selected=${p===l}>
              ${this.nameOf(h)}
            </option>`)}
      </select></label
    >`}};G.styles=[Ce,x`
      textarea {
        resize: vertical;
      }
      .summary {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .summary:focus {
        outline: none;
      }
      .lines > li {
        border-top: 1px solid var(--divider-color, #e0e0e0);
        /* A thousand lines stay smooth. */
        content-visibility: auto;
        contain-intrinsic-size: auto 56px;
      }
      .heading {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
      }
      .heading strong {
        flex: 1;
        min-width: 0;
        font-weight: 500;
        color: var(--primary-color, #009ac7);
      }
      .heading select {
        width: auto;
        max-width: 50%;
      }
      .row {
        display: flex;
        align-items: stretch;
      }
      .take {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        margin-inline-start: -12px;
        cursor: pointer;
      }
      .shown {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        min-height: 56px;
        padding: 8px 4px;
        border: 0;
        background: none;
        text-align: start;
        cursor: pointer;
      }
      .shown .icon {
        flex: none;
        width: 20px;
        height: 20px;
        color: var(--secondary-text-color, #727272);
      }
      .texts {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .texts > :first-child {
        font-size: var(--ha-font-size-l, 16px);
      }
      .left-out .texts > :first-child {
        color: var(--secondary-text-color, #727272);
        text-decoration: line-through;
      }
      .flag {
        font-weight: 500;
      }
      .problem {
        color: var(--error-color, #db4437);
        font-weight: 500;
      }
      .editor {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        padding: 4px 0 16px 32px;
        align-items: end;
      }
      .wide {
        grid-column: 1 / -1;
      }
      @media (max-width: 599px) {
        .editor {
          padding-inline-start: 0;
        }
      }
    `],m([f({attribute:!1})],G.prototype,"hass",2),m([f({attribute:!1})],G.prototype,"list",2),m([y()],G.prototype,"text",2),m([y()],G.prototype,"draft",2),m([y()],G.prototype,"ignoredColumns",2),m([y()],G.prototype,"withTicked",2),m([y()],G.prototype,"edited",2),m([y()],G.prototype,"error",2),G=m([w("sl-text-import")],G);var kt=class extends O{constructor(){super(...arguments);this.overlay=null;this.onClosed=()=>{this.dispatchEvent(new CustomEvent("sl-closed"))}}render(){let{hass:e,list:t,t:r,overlay:s}=this;return d`<div class="page thin">
        <h2 class="section-title">${r("transfers")}</h2>
        ${this.canWrite?L(d`<ul class="rows">
                  ${this.renderRow("listImport","importText","import")}
                  ${this.renderRow("upload","importFile","file")}
                </ul>`):u}
        ${L(d`<sl-export .hass=${e} .list=${t} .t=${r}></sl-export>`)}
      </div>
      ${this.canWrite?d`<sl-text-import
                .hass=${e}
                .list=${t}
                .t=${r}
                .open=${s==="import"}
                @sl-closed=${this.onClosed}
              ></sl-text-import>
              <sl-file-import
                .hass=${e}
                .list=${t}
                .t=${r}
                .open=${s==="file"}
                @sl-closed=${this.onClosed}
              ></sl-file-import>`:u}`}renderRow(e,t,r){return d`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`settings/${r}`)}
      >
        <span class="badge">${P(e)}</span>
        <span class="text">
          <span class="name">${this.t(t)}</span>
          <span class="secondary">${this.t(`${t}Hint`)}</span>
        </span>
        ${P("chevron")}
      </button>
    </li>`}};kt.styles=[z,x`
      sl-export {
        padding: var(--gap);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `],m([f({attribute:!1})],kt.prototype,"overlay",2),kt=m([w("sl-settings")],kt);var Lo=7e3,Qe=class extends C{constructor(){super(...arguments);this.current=null;this.wait=()=>{clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.hide(),Lo)};this.hold=()=>clearTimeout(this.timer);this.undo=()=>{this.current?.undo?.(),this.hide()}}show(e){this.current=e,this.hidePopover?.(),this.showPopover?.(),this.wait()}hide(){this.current=null,this.isConnected&&this.hidePopover?.(),clearTimeout(this.timer)}connectedCallback(){super.connectedCallback(),this.setAttribute("popover","manual")}disconnectedCallback(){super.disconnectedCallback(),this.hide()}render(){let e=this.current;return d`<div role="status" aria-live="polite">
      ${e?d`<div
              class="toast"
              @mouseenter=${this.hold}
              @mouseleave=${this.wait}
              @focusin=${this.hold}
              @focusout=${this.wait}
            >
              <span>${e.message}</span>
              ${e.undo?d`<button type="button" @click=${this.undo}>
                      ${this.t("undo")}
                    </button>`:u}
            </div>`:u}
    </div>`}};Qe.styles=x`
    :host {
      position: fixed;
      z-index: 2;
      inset: auto;
      inset-inline-end: 0;
      bottom: calc(var(--sl-bottom, 0px) + 8px);
      display: flex;
      justify-content: center;
      width: var(--sl-width, 100%);
      margin: 0;
      padding: 0;
      border: none;
      overflow: visible;
      color: inherit;
      background: none;
      pointer-events: none;
    }
    /* Above the button that adds, on a phone. */
    @media (max-width: 870px) {
      :host {
        bottom: calc(var(--sl-bottom, 0px) + 80px);
      }
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 16px;
      min-height: 48px;
      margin: 0 8px;
      padding: 0 8px 0 16px;
      border-radius: var(--ha-border-radius-md, 8px);
      /* The colors of the page the other way round, as the messages of Home Assistant. */
      color: var(--primary-background-color);
      background: var(--primary-text-color);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      font-size: var(--ha-font-size-m, 14px);
      pointer-events: auto;
    }
    span {
      padding: 12px 8px 12px 0;
    }
    button {
      min-width: 48px;
      min-height: 48px;
      padding: 0 12px;
      border: none;
      color: inherit;
      background: none;
      font: inherit;
      font-weight: 700;
      text-decoration: underline;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: -4px;
    }
  `,m([f({attribute:!1})],Qe.prototype,"t",2),m([y()],Qe.prototype,"current",2),Qe=m([w("sl-toast")],Qe);var is=60,No={disconnected:"listsErrorOffline",refused:"listsErrorRefused",access_lost:"listsErrorLost",too_many:"listsErrorTooMany",invalid:"listsErrorName",unknown:"listsErrorUnknown"},_=class extends pe{constructor(){super(...arguments);this.step={kind:"all"};this.expanded=null;this.name="";this.isRestricted=!1;this.users=null;this.roles=new Map;this.error=null;this.isBusy=!1;this.onChange=()=>this.requestUpdate()}willUpdate(e){super.willUpdate(e),e.has("lists")&&this.listen(this.lists)}connectedCallback(){super.connectedCallback(),this.listen(this.lists)}disconnectedCallback(){super.disconnectedCallback(),this.listen(void 0)}listen(e){this.listened!==e&&(this.listened?.removeEventListener("change",this.onChange),e?.addEventListener("change",this.onChange),this.listened=e)}onOpen(){this.show({kind:"all"})}nameOf(e){return e.name??this.t("listsFirst")}show(e){if(this.step=e,this.expanded=null,this.error=null,this.name="",this.isRestricted=!1,this.users=null,e.kind==="rename"||e.kind==="access"){let t=this.lists?.all?.find(r=>r.id===e.id);this.name=t?this.nameOf(t):"",this.isRestricted=t?.isRestricted??!1}e.kind==="access"&&this.loadUsers(e),this.focusStep()}openList(e){this.open=!1,e!==this.list?.info.id&&this.dispatchEvent(new CustomEvent("sl-navigate",{bubbles:!0,composed:!0,detail:{path:`?list=${encodeURIComponent(e)}`}}))}async run(e,t=!1){if(!(!this.lists||this.isBusy)){this.isBusy=!0,this.error=null;try{await e(this.lists)}catch(r){let s=We(r),a=t&&(s==="refused"||s==="invalid");this.error=a?"listsErrorDelete":No[s]}finally{this.isBusy=!1}}}checkedName(){let e=ke(this.name);return e&&yt(e)<=is?e:(this.error="listsErrorName",null)}create(){let e=this.checkedName();e&&this.run(async t=>{let r=await t.create(e,this.isRestricted);this.toast(this.t("listsCreated",{name:e})),this.isRestricted&&t.all?.some(s=>s.id===r)?this.show({kind:"access",id:r}):this.openList(r)})}rename(e){let t=this.checkedName();t&&this.run(async r=>{await r.rename(e,t),this.show({kind:"all"})})}removeList(e){this.run(async t=>{await t.remove(e.id),this.toast(this.t("listsDeleted",{name:this.nameOf(e)})),this.show({kind:"all"})},!0)}loadUsers(e){return this.run(async t=>{let{users:r,editors:s,viewers:a}=await t.users(e.id);if(this.step!==e)return;let o=l=>s.includes(l)?"editor":a.includes(l)?"viewer":"none";this.roles=new Map(r.map(({id:l})=>[l,o(l)])),this.users=r})}saveAccess(e){let t=r=>[...this.roles].filter(([,s])=>s===r).map(([s])=>s);this.run(async r=>{await r.setAccess(e,this.isRestricted,t("editor"),t("viewer")),this.toast(this.t("listsAccessSaved")),this.show({kind:"all"})})}render(){let{step:e,t}=this,r=this.error?U("error",t(this.error)):u,s={label:t("listsCancel"),onClick:()=>this.show({kind:"all"}),isPlain:!0,isDisabled:this.isBusy};if(e.kind==="all")return this.renderAll();if(e.kind==="create")return this.dialog({title:t("listsNew"),isSticky:this.name!=="",content:d`${this.renderName(()=>this.create())}
          <label class="choice">
            <input
              type="checkbox"
              .checked=${this.isRestricted}
              @change=${l=>{this.isRestricted=l.target.checked}}
            />
            <span
              >${t("listsRestrict")}<br /><span class="secondary"
                >${t("listsRestrictHint")}</span
              ></span
            >
          </label>
          ${r}`,actions:[s,{label:t("listsCreate"),onClick:()=>this.create(),isDisabled:this.isBusy||!ke(this.name)}]});let a=this.lists?.all?.find(l=>l.id===e.id),o=e.kind==="rename"?a?.canWrite:a?.canManage;return!a||!o?this.dialog({title:t("listsTitle"),content:U("error",t(a?"listsErrorRefused":"listsErrorLost")),actions:[{...s,label:t("listsTitle")}]}):e.kind==="rename"?this.dialog({title:t("listsRenameTitle"),isSticky:!0,content:d`${this.renderName(()=>this.rename(e.id))} ${r}`,actions:[s,{label:t("listsSave"),onClick:()=>this.rename(e.id),isDisabled:this.isBusy||!ke(this.name)}]}):e.kind==="delete"?this.dialog({title:t("listsDeleteTitle",{name:this.nameOf(a)}),content:d`<p>${t("listsDeleteBody")}</p>
          ${r}`,actions:[s,{label:t("listsDelete"),onClick:()=>this.removeList(a),isDanger:!0,isDisabled:this.isBusy}]}):this.dialog({title:t("listsAccess"),isSticky:!0,content:d`${this.renderAccess(a)} ${r}`,actions:[s,this.users?{label:t("listsSave"),onClick:()=>this.saveAccess(e.id),isDisabled:this.isBusy}:{label:t("listsRetry"),onClick:()=>this.show({kind:"access",id:e.id}),isDisabled:this.isBusy}]})}renderAll(){let{t:e}=this,t=this.lists?.all;return this.dialog({title:e("listsTitle"),content:t?t.length===0?d`<p>${e("listsNone")}</p>`:d`<ul class="lists">
              ${Ze(t,r=>r.id,r=>this.renderList(r))}
            </ul>`:d`<p class="secondary" role="status">${e("listsLoading")}</p>`,actions:this.lists?.canCreate?[{label:e("listsNew"),onClick:()=>this.show({kind:"create"})}]:[]})}renderList(e){let{t}=this,{id:r}=e,s=r===this.list?.info.id,a=this.expanded===r,o=[s&&t("listsOpened"),e.isRestricted&&t("listsRestricted"),!e.canWrite&&t("listsReadOnly")].filter(Boolean);return d`<li class=${s?"opened":""}>
      <div class="row">
        <button
          type="button"
          class="open"
          aria-current=${s?"true":u}
          @click=${()=>this.openList(r)}
        >
          <span class="mark">${s?vt("check"):u}</span>
          <span
            >${this.nameOf(e)}${o.length?d`<br /><span class="secondary"
                      >${o.join(" \xB7 ")}</span
                    >`:u}</span
          >
        </button>
        ${e.canWrite||e.canManage?d`<button
                type="button"
                class="icon-button"
                aria-label=${t("listsMore",{name:this.nameOf(e)})}
                aria-expanded=${a}
                @click=${()=>{this.expanded=a?null:r}}
              >
                ${vt("more")}
              </button>`:u}
      </div>
      ${a?d`<div class="actions">
              ${e.canWrite?Ke({label:t("listsRename"),onClick:()=>this.show({kind:"rename",id:r}),isPlain:!0}):u}
              ${e.canManage?d`${Ke({label:t("listsAccess"),onClick:()=>this.show({kind:"access",id:r}),isPlain:!0})}
                    ${Ke({label:t("listsDelete"),onClick:()=>this.show({kind:"delete",id:r}),isPlain:!0,isDanger:!0})}`:u}
            </div>`:u}
    </li>`}renderName(e){return Hi({label:this.t("listsName"),value:this.name,maxLength:is,onInput:t=>{this.name=t,this.error=null},onEnter:e})}renderAccess(e){let{t,users:r}=this,s=(a,o)=>d`<label class="choice"
        ><input
          type="radio"
          name="access"
          .checked=${this.isRestricted===a}
          @change=${()=>{this.isRestricted=a}}
        />${o}</label
      >`;return d`<h3>${this.nameOf(e)}</h3>
      <div role="radiogroup" aria-label=${t("listsAccess")}>
        ${s(!1,t("listsAccessAll"))}
        ${s(!0,t("listsAccessSome"))}
      </div>
      ${this.isRestricted?r?d`${r.length===0?d`<p>${t("listsNoUsers")}</p>`:d`<ul class="users">
                        ${Ze(r,a=>a.id,a=>this.renderUser(a))}
                      </ul>`}
                <p class="secondary">${t("listsAccessNote")}</p>`:this.error?u:d`<p class="secondary" role="status">
                  ${t("listsLoading")}
                </p>`:u}`}renderUser({id:e,name:t,canWrite:r}){let{t:s}=this,a=this.roles.get(e)??"none",o=a==="editor"&&!r?"viewer":a,l=[["none",s("listsRoleNone")],["viewer",s("listsRoleViewer")]];return r&&l.push(["editor",s("listsRoleEditor")]),d`<li>
      <label class="user">
        <span
          >${t}${r?u:d`<br /><span class="secondary"
                    >${s("listsOnlyViewer")}</span
                  >`}</span
        >
        <select
          @change=${c=>{let p=c.target.value;this.roles=new Map(this.roles).set(e,p)}}
        >
          ${l.map(([c,p])=>d`<option value=${c} ?selected=${c===o}>
                ${p}
              </option>`)}
        </select>
      </label>
    </li>`}};_.styles=[Ce,x`
      .lists > li {
        border-radius: 12px;
      }
      .lists > li + li {
        margin-top: 4px;
      }
      .opened {
        background: color-mix(
          in srgb,
          var(--primary-color, #009ac7) 12%,
          transparent
        );
      }
      .row {
        display: flex;
        align-items: center;
      }
      .open {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
        min-height: 56px;
        padding: 8px 12px;
        border: 0;
        border-radius: 12px;
        background: none;
        font-size: var(--ha-font-size-l, 16px);
        text-align: start;
        cursor: pointer;
      }
      .open .secondary {
        font-size: var(--ha-font-size-m, 14px);
      }
      .mark {
        flex: none;
        width: 24px;
        color: var(--primary-color, #009ac7);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 0 8px 8px 40px;
      }
      .user {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
      }
      .user > span {
        flex: 1;
        min-width: 0;
      }
      .user select {
        width: auto;
        max-width: 55%;
      }
    `],m([f({attribute:!1})],_.prototype,"hass",2),m([f({attribute:!1})],_.prototype,"lists",2),m([f({attribute:!1})],_.prototype,"list",2),m([y()],_.prototype,"step",2),m([y()],_.prototype,"expanded",2),m([y()],_.prototype,"name",2),m([y()],_.prototype,"isRestricted",2),m([y()],_.prototype,"users",2),m([y()],_.prototype,"roles",2),m([y()],_.prototype,"error",2),m([y()],_.prototype,"isBusy",2),_=m([w("sl-lists-dialog")],_);var ss={fr:{listsTitle:"Listes",listsFirst:"Liste principale",listsNone:"Vous n'avez pas encore de liste.",listsLoading:"Chargement\u2026",listsOpened:"Ouverte",listsRestricted:"Acc\xE8s limit\xE9",listsReadOnly:"Lecture seule",listsMore:"Autres actions pour \xAB {name} \xBB",listsNew:"Nouvelle liste",listsName:"Nom de la liste",listsRestrict:"Limiter l'acc\xE8s",listsRestrictHint:"Vous choisirez ensuite qui peut l'ouvrir.",listsCreate:"Cr\xE9er",listsCreated:"\xAB {name} \xBB est cr\xE9\xE9e.",listsRename:"Renommer",listsRenameTitle:"Renommer la liste",listsSave:"Enregistrer",listsCancel:"Annuler",listsDelete:"Supprimer",listsDeleteTitle:"Supprimer \xAB {name} \xBB ?",listsDeleteBody:"Ses valises, ses affaires, ses personnes et ses rappels seront supprim\xE9s pour tout le monde. C'est d\xE9finitif.",listsDeleted:"\xAB {name} \xBB est supprim\xE9e.",listsAccess:"Qui peut l'ouvrir",listsAccessAll:"Tous ceux qui ont acc\xE8s \xE0 Valises",listsAccessSome:"Seulement certaines personnes",listsAccessNote:"Les administrateurs et la personne qui a cr\xE9\xE9 la liste y ont toujours acc\xE8s.",listsAccessSaved:"Acc\xE8s enregistr\xE9.",listsNoUsers:"Il n'y a pas d'autre utilisateur \xE0 choisir.",listsRoleNone:"Aucun acc\xE8s",listsRoleViewer:"Peut consulter",listsRoleEditor:"Peut modifier",listsOnlyViewer:"Les r\xE9glages de l'int\xE9gration ne lui permettent que de consulter.",listsRetry:"R\xE9essayer",listsErrorName:"Donnez un nom \xE0 la liste, de 60 caract\xE8res au maximum.",listsErrorOffline:"Home Assistant ne r\xE9pond pas. R\xE9essayez plus tard.",listsErrorRefused:"Home Assistant a refus\xE9 : vous n'en avez plus le droit, ou la liste a chang\xE9 entre-temps.",listsErrorDelete:"Home Assistant a refus\xE9. La derni\xE8re liste ne peut pas \xEAtre supprim\xE9e, et seuls les administrateurs et la personne qui l'a cr\xE9\xE9e peuvent supprimer une liste.",listsErrorLost:"Cette liste a \xE9t\xE9 supprim\xE9e, ou vous n'y avez plus acc\xE8s.",listsErrorTooMany:"Il y a d\xE9j\xE0 trop de listes. Supprimez-en une d'abord.",listsErrorUnknown:"Home Assistant n'a pas pu le faire. R\xE9essayez."},en:{listsTitle:"Lists",listsFirst:"Main list",listsNone:"You do not have a list yet.",listsLoading:"Loading\u2026",listsOpened:"Open",listsRestricted:"Restricted access",listsReadOnly:"Read only",listsMore:"More actions for \u201C{name}\u201D",listsNew:"New list",listsName:"Name of the list",listsRestrict:"Restrict access",listsRestrictHint:"You then choose who can open it.",listsCreate:"Create",listsCreated:"\u201C{name}\u201D is created.",listsRename:"Rename",listsRenameTitle:"Rename the list",listsSave:"Save",listsCancel:"Cancel",listsDelete:"Delete",listsDeleteTitle:"Delete \u201C{name}\u201D?",listsDeleteBody:"Its suitcases, items, people and reminders will be deleted for everyone. This cannot be undone.",listsDeleted:"\u201C{name}\u201D is deleted.",listsAccess:"Who can open it",listsAccessAll:"Everyone who has access to Suitcase List",listsAccessSome:"Only some people",listsAccessNote:"The administrators and the person who created the list always have access.",listsAccessSaved:"Access saved.",listsNoUsers:"There is no other user to choose.",listsRoleNone:"No access",listsRoleViewer:"Can view",listsRoleEditor:"Can edit",listsOnlyViewer:"The settings of the integration only let them view.",listsRetry:"Try again",listsErrorName:"Give the list a name, of 60 characters at most.",listsErrorOffline:"Home Assistant is not responding. Try again later.",listsErrorRefused:"Home Assistant refused: you no longer have the right to do this, or the list changed in the meantime.",listsErrorDelete:"Home Assistant refused. The last list cannot be deleted, and only the administrators and the person who created a list can delete it.",listsErrorLost:"This list was deleted, or you no longer have access to it.",listsErrorTooMany:"There are already too many lists. Delete one first.",listsErrorUnknown:"Home Assistant could not do it. Try again."},de:{listsTitle:"Listen",listsFirst:"Hauptliste",listsNone:"Du hast noch keine Liste.",listsLoading:"Wird geladen\u2026",listsOpened:"Ge\xF6ffnet",listsRestricted:"Beschr\xE4nkter Zugriff",listsReadOnly:"Nur lesen",listsMore:"Weitere Aktionen f\xFCr \u201E{name}\u201C",listsNew:"Neue Liste",listsName:"Name der Liste",listsRestrict:"Zugriff beschr\xE4nken",listsRestrictHint:"Danach w\xE4hlst du, wer sie \xF6ffnen kann.",listsCreate:"Erstellen",listsCreated:"\u201E{name}\u201C wurde erstellt.",listsRename:"Umbenennen",listsRenameTitle:"Liste umbenennen",listsSave:"Speichern",listsCancel:"Abbrechen",listsDelete:"L\xF6schen",listsDeleteTitle:"\u201E{name}\u201C l\xF6schen?",listsDeleteBody:"Ihre Koffer, Sachen, Personen und Erinnerungen werden f\xFCr alle gel\xF6scht. Das ist endg\xFCltig.",listsDeleted:"\u201E{name}\u201C wurde gel\xF6scht.",listsAccess:"Wer sie \xF6ffnen kann",listsAccessAll:"Alle, die Zugriff auf Suitcase List haben",listsAccessSome:"Nur bestimmte Personen",listsAccessNote:"Administratoren und die Person, die die Liste erstellt hat, haben immer Zugriff.",listsAccessSaved:"Zugriff gespeichert.",listsNoUsers:"Es gibt keinen anderen Benutzer zur Auswahl.",listsRoleNone:"Kein Zugriff",listsRoleViewer:"Darf ansehen",listsRoleEditor:"Darf bearbeiten",listsOnlyViewer:"Die Einstellungen der Integration erlauben hier nur das Ansehen.",listsRetry:"Erneut versuchen",listsErrorName:"Gib der Liste einen Namen mit h\xF6chstens 60 Zeichen.",listsErrorOffline:"Home Assistant antwortet nicht. Versuche es sp\xE4ter erneut.",listsErrorRefused:"Home Assistant hat abgelehnt: Du darfst das nicht mehr, oder die Liste wurde inzwischen ge\xE4ndert.",listsErrorDelete:"Home Assistant hat abgelehnt. Die letzte Liste kann nicht gel\xF6scht werden, und nur Administratoren und die Person, die eine Liste erstellt hat, k\xF6nnen sie l\xF6schen.",listsErrorLost:"Diese Liste wurde gel\xF6scht oder du hast keinen Zugriff mehr darauf.",listsErrorTooMany:"Es gibt schon zu viele Listen. L\xF6sche zuerst eine.",listsErrorUnknown:"Home Assistant konnte das nicht ausf\xFChren. Versuche es noch einmal."},es:{listsTitle:"Listas",listsFirst:"Lista principal",listsNone:"Todav\xEDa no tienes ninguna lista.",listsLoading:"Cargando\u2026",listsOpened:"Abierta",listsRestricted:"Acceso limitado",listsReadOnly:"Solo lectura",listsMore:"M\xE1s acciones para \xAB{name}\xBB",listsNew:"Nueva lista",listsName:"Nombre de la lista",listsRestrict:"Limitar el acceso",listsRestrictHint:"Despu\xE9s eliges qui\xE9n puede abrirla.",listsCreate:"Crear",listsCreated:"\xAB{name}\xBB se ha creado.",listsRename:"Cambiar el nombre",listsRenameTitle:"Cambiar el nombre de la lista",listsSave:"Guardar",listsCancel:"Cancelar",listsDelete:"Eliminar",listsDeleteTitle:"\xBFEliminar \xAB{name}\xBB?",listsDeleteBody:"Sus maletas, cosas, personas y recordatorios se eliminar\xE1n para todos. Es definitivo.",listsDeleted:"\xAB{name}\xBB se ha eliminado.",listsAccess:"Qui\xE9n puede abrirla",listsAccessAll:"Todos los que tienen acceso a Suitcase List",listsAccessSome:"Solo algunas personas",listsAccessNote:"Los administradores y la persona que cre\xF3 la lista siempre tienen acceso.",listsAccessSaved:"Acceso guardado.",listsNoUsers:"No hay otro usuario que elegir.",listsRoleNone:"Sin acceso",listsRoleViewer:"Puede ver",listsRoleEditor:"Puede modificar",listsOnlyViewer:"Los ajustes de la integraci\xF3n solo le permiten ver.",listsRetry:"Reintentar",listsErrorName:"Pon un nombre a la lista, de 60 caracteres como m\xE1ximo.",listsErrorOffline:"Home Assistant no responde. Int\xE9ntalo m\xE1s tarde.",listsErrorRefused:"Home Assistant lo ha rechazado: ya no tienes permiso o la lista ha cambiado mientras tanto.",listsErrorDelete:"Home Assistant lo ha rechazado. La \xFAltima lista no se puede eliminar, y solo los administradores y la persona que cre\xF3 una lista pueden eliminarla.",listsErrorLost:"Esta lista se ha eliminado o ya no tienes acceso a ella.",listsErrorTooMany:"Ya hay demasiadas listas. Elimina una primero.",listsErrorUnknown:"Home Assistant no ha podido hacerlo. Int\xE9ntalo de nuevo."},it:{listsTitle:"Liste",listsFirst:"Lista principale",listsNone:"Non hai ancora una lista.",listsLoading:"Caricamento\u2026",listsOpened:"Aperta",listsRestricted:"Accesso limitato",listsReadOnly:"Sola lettura",listsMore:"Altre azioni per \xAB{name}\xBB",listsNew:"Nuova lista",listsName:"Nome della lista",listsRestrict:"Limita l'accesso",listsRestrictHint:"Poi scegli chi pu\xF2 aprirla.",listsCreate:"Crea",listsCreated:"\xAB{name}\xBB \xE8 stata creata.",listsRename:"Rinomina",listsRenameTitle:"Rinomina la lista",listsSave:"Salva",listsCancel:"Annulla",listsDelete:"Elimina",listsDeleteTitle:"Eliminare \xAB{name}\xBB?",listsDeleteBody:"Le sue valigie, cose, persone e promemoria saranno eliminati per tutti. \xC8 definitivo.",listsDeleted:"\xAB{name}\xBB \xE8 stata eliminata.",listsAccess:"Chi pu\xF2 aprirla",listsAccessAll:"Tutti quelli che hanno accesso a Suitcase List",listsAccessSome:"Solo alcune persone",listsAccessNote:"Gli amministratori e la persona che ha creato la lista hanno sempre accesso.",listsAccessSaved:"Accesso salvato.",listsNoUsers:"Non ci sono altri utenti da scegliere.",listsRoleNone:"Nessun accesso",listsRoleViewer:"Pu\xF2 consultare",listsRoleEditor:"Pu\xF2 modificare",listsOnlyViewer:"Le impostazioni dell'integrazione permettono solo di consultare.",listsRetry:"Riprova",listsErrorName:"Dai un nome alla lista, di 60 caratteri al massimo.",listsErrorOffline:"Home Assistant non risponde. Riprova pi\xF9 tardi.",listsErrorRefused:"Home Assistant ha rifiutato: non ne hai pi\xF9 il diritto, oppure la lista \xE8 cambiata nel frattempo.",listsErrorDelete:"Home Assistant ha rifiutato. L'ultima lista non pu\xF2 essere eliminata, e solo gli amministratori e la persona che ha creato una lista possono eliminarla.",listsErrorLost:"Questa lista \xE8 stata eliminata o non vi hai pi\xF9 accesso.",listsErrorTooMany:"Ci sono gi\xE0 troppe liste. Prima eliminane una.",listsErrorUnknown:"Home Assistant non \xE8 riuscito a farlo. Riprova."},nl:{listsTitle:"Lijsten",listsFirst:"Hoofdlijst",listsNone:"Je hebt nog geen lijst.",listsLoading:"Laden\u2026",listsOpened:"Geopend",listsRestricted:"Beperkte toegang",listsReadOnly:"Alleen lezen",listsMore:"Meer acties voor \u201C{name}\u201D",listsNew:"Nieuwe lijst",listsName:"Naam van de lijst",listsRestrict:"Toegang beperken",listsRestrictHint:"Daarna kies je wie de lijst kan openen.",listsCreate:"Aanmaken",listsCreated:"\u201C{name}\u201D is aangemaakt.",listsRename:"Hernoemen",listsRenameTitle:"Lijst hernoemen",listsSave:"Opslaan",listsCancel:"Annuleren",listsDelete:"Verwijderen",listsDeleteTitle:"\u201C{name}\u201D verwijderen?",listsDeleteBody:"De koffers, spullen, personen en herinneringen worden voor iedereen verwijderd. Dit is definitief.",listsDeleted:"\u201C{name}\u201D is verwijderd.",listsAccess:"Wie de lijst kan openen",listsAccessAll:"Iedereen met toegang tot Suitcase List",listsAccessSome:"Alleen bepaalde personen",listsAccessNote:"Beheerders en de persoon die de lijst heeft gemaakt, hebben altijd toegang.",listsAccessSaved:"Toegang opgeslagen.",listsNoUsers:"Er is geen andere gebruiker om te kiezen.",listsRoleNone:"Geen toegang",listsRoleViewer:"Kan bekijken",listsRoleEditor:"Kan wijzigen",listsOnlyViewer:"De instellingen van de integratie staan alleen bekijken toe.",listsRetry:"Opnieuw proberen",listsErrorName:"Geef de lijst een naam van maximaal 60 tekens.",listsErrorOffline:"Home Assistant reageert niet. Probeer het later opnieuw.",listsErrorRefused:"Home Assistant heeft geweigerd: je mag dit niet meer, of de lijst is intussen gewijzigd.",listsErrorDelete:"Home Assistant heeft geweigerd. De laatste lijst kan niet worden verwijderd, en alleen beheerders en de persoon die een lijst heeft gemaakt, kunnen die verwijderen.",listsErrorLost:"Deze lijst is verwijderd, of je hebt er geen toegang meer toe.",listsErrorTooMany:"Er zijn al te veel lijsten. Verwijder er eerst een.",listsErrorUnknown:"Home Assistant kon dit niet doen. Probeer het opnieuw."},pl:{listsTitle:"Listy",listsFirst:"Lista g\u0142\xF3wna",listsNone:"Nie masz jeszcze \u017Cadnej listy.",listsLoading:"Wczytywanie\u2026",listsOpened:"Otwarta",listsRestricted:"Ograniczony dost\u0119p",listsReadOnly:"Tylko odczyt",listsMore:"Wi\u0119cej dzia\u0142a\u0144 dla \u201E{name}\u201D",listsNew:"Nowa lista",listsName:"Nazwa listy",listsRestrict:"Ogranicz dost\u0119p",listsRestrictHint:"Potem wybierzesz, kto mo\u017Ce j\u0105 otworzy\u0107.",listsCreate:"Utw\xF3rz",listsCreated:"Utworzono list\u0119 \u201E{name}\u201D.",listsRename:"Zmie\u0144 nazw\u0119",listsRenameTitle:"Zmie\u0144 nazw\u0119 listy",listsSave:"Zapisz",listsCancel:"Anuluj",listsDelete:"Usu\u0144",listsDeleteTitle:"Usun\u0105\u0107 \u201E{name}\u201D?",listsDeleteBody:"Jej walizki, rzeczy, osoby i przypomnienia zostan\u0105 usuni\u0119te dla wszystkich. Tego nie mo\u017Cna cofn\u0105\u0107.",listsDeleted:"Usuni\u0119to list\u0119 \u201E{name}\u201D.",listsAccess:"Kto mo\u017Ce j\u0105 otworzy\u0107",listsAccessAll:"Wszyscy, kt\xF3rzy maj\u0105 dost\u0119p do Suitcase List",listsAccessSome:"Tylko wybrane osoby",listsAccessNote:"Administratorzy i osoba, kt\xF3ra utworzy\u0142a list\u0119, zawsze maj\u0105 dost\u0119p.",listsAccessSaved:"Dost\u0119p zapisany.",listsNoUsers:"Nie ma innego u\u017Cytkownika do wyboru.",listsRoleNone:"Brak dost\u0119pu",listsRoleViewer:"Mo\u017Ce przegl\u0105da\u0107",listsRoleEditor:"Mo\u017Ce zmienia\u0107",listsOnlyViewer:"Ustawienia integracji pozwalaj\u0105 tej osobie tylko przegl\u0105da\u0107.",listsRetry:"Spr\xF3buj ponownie",listsErrorName:"Nadaj li\u015Bcie nazw\u0119, maksymalnie 60 znak\xF3w.",listsErrorOffline:"Home Assistant nie odpowiada. Spr\xF3buj p\xF3\u017Aniej.",listsErrorRefused:"Home Assistant odm\xF3wi\u0142: nie masz ju\u017C do tego prawa albo lista zmieni\u0142a si\u0119 w mi\u0119dzyczasie.",listsErrorDelete:"Home Assistant odm\xF3wi\u0142. Ostatniej listy nie mo\u017Cna usun\u0105\u0107, a list\u0119 mog\u0105 usun\u0105\u0107 tylko administratorzy i osoba, kt\xF3ra j\u0105 utworzy\u0142a.",listsErrorLost:"Ta lista zosta\u0142a usuni\u0119ta albo nie masz ju\u017C do niej dost\u0119pu.",listsErrorTooMany:"Jest ju\u017C za du\u017Co list. Najpierw usu\u0144 jedn\u0105 z nich.",listsErrorUnknown:"Home Assistant nie m\xF3g\u0142 tego zrobi\u0107. Spr\xF3buj ponownie."},pt:{listsTitle:"Listas",listsFirst:"Lista principal",listsNone:"Ainda n\xE3o tem nenhuma lista.",listsLoading:"A carregar\u2026",listsOpened:"Aberta",listsRestricted:"Acesso limitado",listsReadOnly:"S\xF3 leitura",listsMore:"Mais a\xE7\xF5es para \xAB{name}\xBB",listsNew:"Nova lista",listsName:"Nome da lista",listsRestrict:"Limitar o acesso",listsRestrictHint:"Depois escolhe quem a pode abrir.",listsCreate:"Criar",listsCreated:"\xAB{name}\xBB foi criada.",listsRename:"Mudar o nome",listsRenameTitle:"Mudar o nome da lista",listsSave:"Guardar",listsCancel:"Cancelar",listsDelete:"Eliminar",listsDeleteTitle:"Eliminar \xAB{name}\xBB?",listsDeleteBody:"As suas malas, coisas, pessoas e lembretes ser\xE3o eliminados para todos. \xC9 definitivo.",listsDeleted:"\xAB{name}\xBB foi eliminada.",listsAccess:"Quem a pode abrir",listsAccessAll:"Todos os que t\xEAm acesso a Suitcase List",listsAccessSome:"S\xF3 algumas pessoas",listsAccessNote:"Os administradores e a pessoa que criou a lista t\xEAm sempre acesso.",listsAccessSaved:"Acesso guardado.",listsNoUsers:"N\xE3o h\xE1 outro utilizador para escolher.",listsRoleNone:"Sem acesso",listsRoleViewer:"Pode consultar",listsRoleEditor:"Pode alterar",listsOnlyViewer:"As defini\xE7\xF5es da integra\xE7\xE3o s\xF3 lhe permitem consultar.",listsRetry:"Tentar novamente",listsErrorName:"D\xEA um nome \xE0 lista, com 60 caracteres no m\xE1ximo.",listsErrorOffline:"O Home Assistant n\xE3o responde. Tente mais tarde.",listsErrorRefused:"O Home Assistant recusou: j\xE1 n\xE3o tem esse direito ou a lista mudou entretanto.",listsErrorDelete:"O Home Assistant recusou. A \xFAltima lista n\xE3o pode ser eliminada, e s\xF3 os administradores e a pessoa que criou uma lista a podem eliminar.",listsErrorLost:"Esta lista foi eliminada ou j\xE1 n\xE3o tem acesso a ela.",listsErrorTooMany:"J\xE1 h\xE1 demasiadas listas. Elimine uma primeiro.",listsErrorUnknown:"O Home Assistant n\xE3o conseguiu faz\xEA-lo. Tente novamente."}};var as={fr:{transferClose:"Fermer",transferCancel:"Annuler",transferBack:"Retour",transferReadOnly:"Vous pouvez consulter cette liste, pas la modifier.",transferErrorOffline:"Home Assistant ne r\xE9pond pas : rien n'a \xE9t\xE9 repris. R\xE9essayez plus tard.",transferErrorRefused:"Home Assistant a refus\xE9. Vous n'avez peut-\xEAtre plus le droit de modifier cette liste.",transferErrorTooMany:"Il n'y a plus assez de place dans cette liste.",transferErrorUnknown:"Home Assistant n'a pas pu le faire. R\xE9essayez.",transferTextTitle:"Importer une liste \xE9crite",transferTextIntro:"Collez une liste, par exemple une note de Google Keep, ou ouvrez un fichier .txt ou .csv. Vous v\xE9rifiez tout avant l'ajout.",transferTextLabel:"Votre liste, un objet par ligne",transferTextExample:`Valise bleue :
5 t-shirts
3 paires de chaussettes
[ ] passeport
[x] chargeur`,transferTextFile:"Ouvrir un fichier",transferTextCheck:"V\xE9rifier la liste",transferTextErrorEmpty:"Aucun objet trouv\xE9. \xC9crivez un objet par ligne.",transferTextErrorTooLarge:"Cette liste est trop lourde : 1 Mo au maximum. Coupez-la en plusieurs.",transferTextErrorTooManyLines:"Cette liste est trop longue : 1 000 lignes au maximum. Coupez-la en plusieurs.",transferTextErrorUnreadable:"Ce fichier est illisible. Choisissez un fichier .txt ou .csv. Un fichier Excel doit d'abord \xEAtre enregistr\xE9 au format CSV.",transferTextErrorOpenQuote:"Un guillemet n'est jamais ferm\xE9 dans ce fichier. Corrigez-le, puis r\xE9essayez.",transferTextCheckTitle:"V\xE9rifier la liste",transferTextIgnoredOne:"{count} colonne inconnue n'est pas reprise.",transferTextIgnoredOther:"{count} colonnes inconnues ne sont pas reprises.",transferTextExistingOne:"{count} objet existe d\xE9j\xE0 pour la m\xEAme personne. Il est d\xE9coch\xE9.",transferTextExistingOther:"{count} objets existent d\xE9j\xE0 pour les m\xEAmes personnes. Ils sont d\xE9coch\xE9s.",transferTextTicked:"Reprendre aussi les cases d\xE9j\xE0 coch\xE9es ({count})",transferTextTickedHint:"Avec une valise, ces objets comptent comme rang\xE9s.",transferTextCreates:"\xC0 cr\xE9er : {names}.",transferTextProblemsOne:"{count} ligne est \xE0 corriger.",transferTextProblemsOther:"{count} lignes sont \xE0 corriger.",transferTextSubmitOne:"Importer {count} ligne",transferTextSubmitOther:"Importer {count} lignes",transferTextDoneOne:"{count} ligne import\xE9e.",transferTextDoneOther:"{count} lignes import\xE9es.",transferTextTake:"Importer \xAB {name} \xBB",transferTextEdit:"Modifier \xAB {name} \xBB",transferTextName:"Nom",transferTextQuantity:"Quantit\xE9",transferTextPerson:"Pour qui ?",transferTextNobody:"Tout le monde",transferTextSuitcase:"Valise",transferTextNoSuitcase:"Aucune valise",transferTextNew:"{name} (\xE0 cr\xE9er)",transferTextPacked:"D\xE9j\xE0 dans la valise",transferTextExists:"Existe d\xE9j\xE0",transferTextTwin:"Comme la ligne {number} : les quantit\xE9s s'ajoutent",transferTextWhenExists:"Cet objet existe d\xE9j\xE0",transferTextAdd:"Ajouter la quantit\xE9",transferTextSeparate:"Cr\xE9er un objet \xE0 part",transferTextHeading:"Titre \xAB {name} \xBB",transferTextIsTitle:"Simple titre",transferTextIsPerson:"Une personne",transferTextIsSuitcase:"Une valise",transferTextIsItem:"Un objet",transferTextProblemName:"Il manque le nom.",transferTextProblemLong:"Le nom est trop long : 80 caract\xE8res au maximum.",transferTextProblemTarget:"Le nom de la personne ou de la valise est trop long.",transferTextProblemQuantity:"La quantit\xE9 va de 1 \xE0 999.",transferExportTitle:"Exporter toutes les donn\xE9es",transferExportHint:"Un fichier \xE0 garder, ou \xE0 reprendre ici ou dans un autre Home Assistant. Qui l'obtient peut le lire.",transferExportAction:"Exporter",transferExportAnyway:"Exporter quand m\xEAme",transferExportPendingOne:"{count} changement n'est pas encore envoy\xE9 : il manquera dans le fichier.",transferExportPendingOther:"{count} changements ne sont pas encore envoy\xE9s : ils manqueront dans le fichier.",transferExportStarted:"Le t\xE9l\xE9chargement commence.",transferExportOffline:"Home Assistant ne r\xE9pond pas : rien n'a \xE9t\xE9 export\xE9. R\xE9essayez plus tard.",transferFileTitle:"Importer un fichier export\xE9",transferFileHint:"Un fichier cr\xE9\xE9 avec \xAB Exporter toutes les donn\xE9es \xBB, ici ou dans un autre Home Assistant.",transferFileChoose:"Choisir le fichier",transferFileOther:"Choisir un autre fichier",transferFileReading:"Lecture du fichier\u2026",transferFileIn:"Dans le fichier",transferFileSuitcasesOne:"{count} valise",transferFileSuitcasesOther:"{count} valises",transferFileItemsOne:"{count} objet",transferFileItemsOther:"{count} objets",transferFilePersonsOne:"{count} personne",transferFilePersonsOther:"{count} personnes",transferFileRemindersOne:"{count} rappel",transferFileRemindersOther:"{count} rappels",transferFileDeparture:"D\xE9part : {date}",transferFilePhotosOne:"{count} photo",transferFilePhotosOther:"{count} photos",transferFilePersonalOne:"{count} rappel personnel est laiss\xE9 de c\xF4t\xE9 : ici, tout le monde le verrait.",transferFilePersonalOther:"{count} rappels personnels sont laiss\xE9s de c\xF4t\xE9 : ici, tout le monde les verrait.",transferFileBadPhotosOne:"{count} photo est illisible et sera laiss\xE9e de c\xF4t\xE9.",transferFileBadPhotosOther:"{count} photos sont illisibles et seront laiss\xE9es de c\xF4t\xE9.",transferFileKeptPhotos:"La photo du coffre d\xE9j\xE0 ici est gard\xE9e.",transferFileResult:"Dans cette liste",transferFileNewOne:"{count} \xE9l\xE9ment pas encore ici",transferFileNewOther:"{count} \xE9l\xE9ments pas encore ici",transferFileChangedOne:"{count} changement, pour redevenir comme dans le fichier",transferFileChangedOther:"{count} changements, pour redevenir comme dans le fichier",transferFileLinked:"Des affaires rang\xE9es ou plac\xE9es comme dans le fichier",transferFileNewPhotosOne:"{count} photo ajout\xE9e",transferFileNewPhotosOther:"{count} photos ajout\xE9es",transferFileKept:"Le reste de la liste ne change pas, ni ce qui a \xE9t\xE9 modifi\xE9 ici apr\xE8s la cr\xE9ation du fichier.",transferFileNothing:"Tout ce que contient ce fichier est d\xE9j\xE0 ici.",transferFileAction:"Reprendre",transferFileDone:"Le contenu du fichier est repris.",transferFileDoneWithoutPhoto:"Le contenu du fichier est repris, sauf la photo. R\xE9essayez pour la photo.",transferFileErrorFormat:"Ce n'est pas un fichier cr\xE9\xE9 avec \xAB Exporter toutes les donn\xE9es \xBB.",transferFileErrorDamaged:"Ce fichier est ab\xEEm\xE9 ou a \xE9t\xE9 modifi\xE9 : rien n'a \xE9t\xE9 repris.",transferFileErrorRecent:"Ce fichier vient d'une version plus r\xE9cente. Mettez \xE0 jour \xAB Suitcase List \xBB dans Home Assistant.",transferFileErrorLarge:"Ce fichier est trop lourd pour \xEAtre un export."},en:{transferClose:"Close",transferCancel:"Cancel",transferBack:"Back",transferReadOnly:"You can view this list, but not change it.",transferErrorOffline:"Home Assistant is not responding: nothing was brought in. Try again later.",transferErrorRefused:"Home Assistant refused. You may no longer have the right to change this list.",transferErrorTooMany:"There is not enough room left in this list.",transferErrorUnknown:"Home Assistant could not do it. Try again.",transferTextTitle:"Import a written list",transferTextIntro:"Paste a list, for example a Google Keep note, or open a .txt or .csv file. You check everything before it is added.",transferTextLabel:"Your list, one item per line",transferTextExample:`Blue suitcase:
5 t-shirts
3 pairs of socks
[ ] passport
[x] charger`,transferTextFile:"Open a file",transferTextCheck:"Check the list",transferTextErrorEmpty:"No item found. Write one item per line.",transferTextErrorTooLarge:"This list is too large: 1 MB at most. Split it.",transferTextErrorTooManyLines:"This list is too long: 1,000 lines at most. Split it.",transferTextErrorUnreadable:"This file cannot be read. Choose a .txt or .csv file. An Excel file must first be saved as CSV.",transferTextErrorOpenQuote:"A quotation mark is never closed in this file. Correct it, then try again.",transferTextCheckTitle:"Check the list",transferTextIgnoredOne:"{count} unknown column is not imported.",transferTextIgnoredOther:"{count} unknown columns are not imported.",transferTextExistingOne:"{count} item already exists for the same person. It is unticked.",transferTextExistingOther:"{count} items already exist for the same people. They are unticked.",transferTextTicked:"Also import the boxes already ticked ({count})",transferTextTickedHint:"With a suitcase, these items count as packed.",transferTextCreates:"To create: {names}.",transferTextProblemsOne:"{count} line needs a correction.",transferTextProblemsOther:"{count} lines need a correction.",transferTextSubmitOne:"Import {count} line",transferTextSubmitOther:"Import {count} lines",transferTextDoneOne:"{count} line imported.",transferTextDoneOther:"{count} lines imported.",transferTextTake:"Import \u201C{name}\u201D",transferTextEdit:"Edit \u201C{name}\u201D",transferTextName:"Name",transferTextQuantity:"Quantity",transferTextPerson:"For whom?",transferTextNobody:"Everyone",transferTextSuitcase:"Suitcase",transferTextNoSuitcase:"No suitcase",transferTextNew:"{name} (to create)",transferTextPacked:"Already in the suitcase",transferTextExists:"Already exists",transferTextTwin:"Same as line {number}: the quantities add up",transferTextWhenExists:"This item already exists",transferTextAdd:"Add the quantity",transferTextSeparate:"Create a separate item",transferTextHeading:"Title \u201C{name}\u201D",transferTextIsTitle:"Only a title",transferTextIsPerson:"A person",transferTextIsSuitcase:"A suitcase",transferTextIsItem:"An item",transferTextProblemName:"The name is missing.",transferTextProblemLong:"The name is too long: 80 characters at most.",transferTextProblemTarget:"The name of the person or of the suitcase is too long.",transferTextProblemQuantity:"The quantity goes from 1 to 999.",transferExportTitle:"Export all data",transferExportHint:"A file to keep, or to bring in here or in another Home Assistant. Anyone who has it can read it.",transferExportAction:"Export",transferExportAnyway:"Export anyway",transferExportPendingOne:"{count} change has not been sent yet: it will be missing from the file.",transferExportPendingOther:"{count} changes have not been sent yet: they will be missing from the file.",transferExportStarted:"The download is starting.",transferExportOffline:"Home Assistant is not responding: nothing was exported. Try again later.",transferFileTitle:"Bring in an exported file",transferFileHint:"A file made with \u201CExport all data\u201D, here or in another Home Assistant.",transferFileChoose:"Choose the file",transferFileOther:"Choose another file",transferFileReading:"Reading the file\u2026",transferFileIn:"In the file",transferFileSuitcasesOne:"{count} suitcase",transferFileSuitcasesOther:"{count} suitcases",transferFileItemsOne:"{count} item",transferFileItemsOther:"{count} items",transferFilePersonsOne:"{count} person",transferFilePersonsOther:"{count} people",transferFileRemindersOne:"{count} reminder",transferFileRemindersOther:"{count} reminders",transferFileDeparture:"Departure: {date}",transferFilePhotosOne:"{count} photo",transferFilePhotosOther:"{count} photos",transferFilePersonalOne:"{count} personal reminder is left out: everybody would see it here.",transferFilePersonalOther:"{count} personal reminders are left out: everybody would see them here.",transferFileBadPhotosOne:"{count} photo cannot be read and will be left out.",transferFileBadPhotosOther:"{count} photos cannot be read and will be left out.",transferFileKeptPhotos:"The photo of the trunk already here is kept.",transferFileResult:"In this list",transferFileNewOne:"{count} element not here yet",transferFileNewOther:"{count} elements not here yet",transferFileChangedOne:"{count} change, to become as in the file again",transferFileChangedOther:"{count} changes, to become as in the file again",transferFileLinked:"Items packed or placed as in the file",transferFileNewPhotosOne:"{count} photo added",transferFileNewPhotosOther:"{count} photos added",transferFileKept:"The rest of the list does not change, nor what was changed here after the file was made.",transferFileNothing:"Everything in this file is already here.",transferFileAction:"Bring in",transferFileDone:"The content of the file is here.",transferFileDoneWithoutPhoto:"The content of the file is here, except the photo. Try again for the photo.",transferFileErrorFormat:"This is not a file made with \u201CExport all data\u201D.",transferFileErrorDamaged:"This file is damaged or was modified: nothing was brought in.",transferFileErrorRecent:"This file comes from a newer version. Update \u201CSuitcase List\u201D in Home Assistant.",transferFileErrorLarge:"This file is too large to be an export."},de:{transferClose:"Schlie\xDFen",transferCancel:"Abbrechen",transferBack:"Zur\xFCck",transferReadOnly:"Du kannst diese Liste ansehen, aber nicht \xE4ndern.",transferErrorOffline:"Home Assistant antwortet nicht: Es wurde nichts \xFCbernommen. Versuche es sp\xE4ter erneut.",transferErrorRefused:"Home Assistant hat abgelehnt. Vielleicht darfst du diese Liste nicht mehr \xE4ndern.",transferErrorTooMany:"In dieser Liste ist nicht mehr genug Platz.",transferErrorUnknown:"Home Assistant konnte das nicht ausf\xFChren. Versuche es noch einmal.",transferTextTitle:"Geschriebene Liste importieren",transferTextIntro:"F\xFCge eine Liste ein, zum Beispiel eine Notiz aus Google Keep, oder \xF6ffne eine .txt- oder .csv-Datei. Du pr\xFCfst alles, bevor es hinzugef\xFCgt wird.",transferTextLabel:"Deine Liste, ein Gegenstand pro Zeile",transferTextExample:`Blauer Koffer:
5 T-Shirts
3 Paar Socken
[ ] Reisepass
[x] Ladeger\xE4t`,transferTextFile:"Datei \xF6ffnen",transferTextCheck:"Liste pr\xFCfen",transferTextErrorEmpty:"Kein Gegenstand gefunden. Schreibe einen Gegenstand pro Zeile.",transferTextErrorTooLarge:"Diese Liste ist zu gro\xDF: h\xF6chstens 1 MB. Teile sie auf.",transferTextErrorTooManyLines:"Diese Liste ist zu lang: h\xF6chstens 1.000 Zeilen. Teile sie auf.",transferTextErrorUnreadable:"Diese Datei ist nicht lesbar. W\xE4hle eine .txt- oder .csv-Datei. Eine Excel-Datei muss zuerst als CSV gespeichert werden.",transferTextErrorOpenQuote:"In dieser Datei wird ein Anf\xFChrungszeichen nie geschlossen. Korrigiere es und versuche es erneut.",transferTextCheckTitle:"Liste pr\xFCfen",transferTextIgnoredOne:"{count} unbekannte Spalte wird nicht importiert.",transferTextIgnoredOther:"{count} unbekannte Spalten werden nicht importiert.",transferTextExistingOne:"{count} Gegenstand gibt es f\xFCr dieselbe Person schon. Er ist nicht ausgew\xE4hlt.",transferTextExistingOther:"{count} Gegenst\xE4nde gibt es f\xFCr dieselben Personen schon. Sie sind nicht ausgew\xE4hlt.",transferTextTicked:"Auch schon Abgehaktes importieren ({count})",transferTextTickedHint:"Mit Koffer gelten diese Gegenst\xE4nde als eingepackt.",transferTextCreates:"Neu: {names}.",transferTextProblemsOne:"{count} Zeile muss korrigiert werden.",transferTextProblemsOther:"{count} Zeilen m\xFCssen korrigiert werden.",transferTextSubmitOne:"{count} Zeile importieren",transferTextSubmitOther:"{count} Zeilen importieren",transferTextDoneOne:"{count} Zeile importiert.",transferTextDoneOther:"{count} Zeilen importiert.",transferTextTake:"\u201E{name}\u201C importieren",transferTextEdit:"\u201E{name}\u201C bearbeiten",transferTextName:"Name",transferTextQuantity:"Menge",transferTextPerson:"F\xFCr wen?",transferTextNobody:"Alle",transferTextSuitcase:"Koffer",transferTextNoSuitcase:"Kein Koffer",transferTextNew:"{name} (neu)",transferTextPacked:"Schon im Koffer",transferTextExists:"Schon vorhanden",transferTextTwin:"Wie Zeile {number}: Die Mengen werden addiert",transferTextWhenExists:"Diesen Gegenstand gibt es schon",transferTextAdd:"Menge addieren",transferTextSeparate:"Getrennt anlegen",transferTextHeading:"\xDCberschrift \u201E{name}\u201C",transferTextIsTitle:"Einfache \xDCberschrift",transferTextIsPerson:"Eine Person",transferTextIsSuitcase:"Ein Koffer",transferTextIsItem:"Ein Gegenstand",transferTextProblemName:"Der Name fehlt.",transferTextProblemLong:"Der Name ist zu lang: h\xF6chstens 80 Zeichen.",transferTextProblemTarget:"Der Name der Person oder des Koffers ist zu lang.",transferTextProblemQuantity:"Die Menge geht von 1 bis 999.",transferExportTitle:"Alle Daten exportieren",transferExportHint:"Eine Datei zum Aufbewahren oder zum \xDCbernehmen, hier oder in einem anderen Home Assistant. Wer sie hat, kann sie lesen.",transferExportAction:"Exportieren",transferExportAnyway:"Trotzdem exportieren",transferExportPendingOne:"{count} \xC4nderung ist noch nicht gesendet: Sie wird in der Datei fehlen.",transferExportPendingOther:"{count} \xC4nderungen sind noch nicht gesendet: Sie werden in der Datei fehlen.",transferExportStarted:"Der Download beginnt.",transferExportOffline:"Home Assistant antwortet nicht: Es wurde nichts exportiert. Versuche es sp\xE4ter erneut.",transferFileTitle:"Exportierte Datei \xFCbernehmen",transferFileHint:"Eine Datei aus \u201EAlle Daten exportieren\u201C, von hier oder aus einem anderen Home Assistant.",transferFileChoose:"Datei w\xE4hlen",transferFileOther:"Andere Datei w\xE4hlen",transferFileReading:"Datei wird gelesen\u2026",transferFileIn:"In der Datei",transferFileSuitcasesOne:"{count} Koffer",transferFileSuitcasesOther:"{count} Koffer",transferFileItemsOne:"{count} Gegenstand",transferFileItemsOther:"{count} Gegenst\xE4nde",transferFilePersonsOne:"{count} Person",transferFilePersonsOther:"{count} Personen",transferFileRemindersOne:"{count} Erinnerung",transferFileRemindersOther:"{count} Erinnerungen",transferFileDeparture:"Abreise: {date}",transferFilePhotosOne:"{count} Foto",transferFilePhotosOther:"{count} Fotos",transferFilePersonalOne:"{count} pers\xF6nliche Erinnerung wird ausgelassen: Hier w\xFCrden alle sie sehen.",transferFilePersonalOther:"{count} pers\xF6nliche Erinnerungen werden ausgelassen: Hier w\xFCrden alle sie sehen.",transferFileBadPhotosOne:"{count} Foto ist nicht lesbar und wird ausgelassen.",transferFileBadPhotosOther:"{count} Fotos sind nicht lesbar und werden ausgelassen.",transferFileKeptPhotos:"Das Foto vom Kofferraum, das schon hier ist, bleibt.",transferFileResult:"In dieser Liste",transferFileNewOne:"{count} Eintrag noch nicht hier",transferFileNewOther:"{count} Eintr\xE4ge noch nicht hier",transferFileChangedOne:"{count} \xC4nderung, damit es wieder wie in der Datei ist",transferFileChangedOther:"{count} \xC4nderungen, damit es wieder wie in der Datei ist",transferFileLinked:"Sachen, die wie in der Datei eingepackt oder platziert sind",transferFileNewPhotosOne:"{count} neues Foto",transferFileNewPhotosOther:"{count} neue Fotos",transferFileKept:"Der Rest der Liste bleibt unver\xE4ndert, ebenso was hier nach dem Erstellen der Datei ge\xE4ndert wurde.",transferFileNothing:"Alles aus dieser Datei ist schon hier.",transferFileAction:"\xDCbernehmen",transferFileDone:"Der Inhalt der Datei wurde \xFCbernommen.",transferFileDoneWithoutPhoto:"Der Inhalt der Datei wurde \xFCbernommen, au\xDFer dem Foto. Versuche es f\xFCr das Foto noch einmal.",transferFileErrorFormat:"Das ist keine Datei aus \u201EAlle Daten exportieren\u201C.",transferFileErrorDamaged:"Diese Datei ist besch\xE4digt oder wurde ver\xE4ndert: Es wurde nichts \xFCbernommen.",transferFileErrorRecent:"Diese Datei stammt aus einer neueren Version. Aktualisiere \u201ESuitcase List\u201C in Home Assistant.",transferFileErrorLarge:"Diese Datei ist zu gro\xDF f\xFCr einen Export."},es:{transferClose:"Cerrar",transferCancel:"Cancelar",transferBack:"Volver",transferReadOnly:"Puedes ver esta lista, pero no modificarla.",transferErrorOffline:"Home Assistant no responde: no se ha tra\xEDdo nada. Int\xE9ntalo m\xE1s tarde.",transferErrorRefused:"Home Assistant lo ha rechazado. Puede que ya no tengas permiso para modificar esta lista.",transferErrorTooMany:"No queda espacio suficiente en esta lista.",transferErrorUnknown:"Home Assistant no ha podido hacerlo. Int\xE9ntalo de nuevo.",transferTextTitle:"Importar una lista escrita",transferTextIntro:"Pega una lista, por ejemplo una nota de Google Keep, o abre un archivo .txt o .csv. Lo compruebas todo antes de a\xF1adirlo.",transferTextLabel:"Tu lista, un objeto por l\xEDnea",transferTextExample:`Maleta azul:
5 camisetas
3 pares de calcetines
[ ] pasaporte
[x] cargador`,transferTextFile:"Abrir un archivo",transferTextCheck:"Comprobar la lista",transferTextErrorEmpty:"No se ha encontrado ning\xFAn objeto. Escribe un objeto por l\xEDnea.",transferTextErrorTooLarge:"Esta lista ocupa demasiado: 1 MB como m\xE1ximo. Div\xEDdela.",transferTextErrorTooManyLines:"Esta lista es demasiado larga: 1000 l\xEDneas como m\xE1ximo. Div\xEDdela.",transferTextErrorUnreadable:"No se puede leer este archivo. Elige un archivo .txt o .csv. Un archivo de Excel debe guardarse antes en formato CSV.",transferTextErrorOpenQuote:"En este archivo hay unas comillas sin cerrar. Corr\xEDgelo y vuelve a intentarlo.",transferTextCheckTitle:"Comprobar la lista",transferTextIgnoredOne:"{count} columna desconocida no se importar\xE1.",transferTextIgnoredOther:"{count} columnas desconocidas no se importar\xE1n.",transferTextExistingOne:"{count} objeto ya existe para la misma persona. Est\xE1 desmarcado.",transferTextExistingOther:"{count} objetos ya existen para las mismas personas. Est\xE1n desmarcados.",transferTextTicked:"Importar tambi\xE9n las casillas ya marcadas ({count})",transferTextTickedHint:"Si tienen maleta, estos objetos cuentan como metidos.",transferTextCreates:"Se crear\xE1n: {names}.",transferTextProblemsOne:"Hay {count} l\xEDnea por corregir.",transferTextProblemsOther:"Hay {count} l\xEDneas por corregir.",transferTextSubmitOne:"Importar {count} l\xEDnea",transferTextSubmitOther:"Importar {count} l\xEDneas",transferTextDoneOne:"{count} l\xEDnea importada.",transferTextDoneOther:"{count} l\xEDneas importadas.",transferTextTake:"Importar \xAB{name}\xBB",transferTextEdit:"Modificar \xAB{name}\xBB",transferTextName:"Nombre",transferTextQuantity:"Cantidad",transferTextPerson:"\xBFPara qui\xE9n?",transferTextNobody:"Todos",transferTextSuitcase:"Maleta",transferTextNoSuitcase:"Ninguna maleta",transferTextNew:"{name} (por crear)",transferTextPacked:"Ya en la maleta",transferTextExists:"Ya existe",transferTextTwin:"Igual que la l\xEDnea {number}: las cantidades se suman",transferTextWhenExists:"Este objeto ya existe",transferTextAdd:"Sumar la cantidad",transferTextSeparate:"Crear aparte",transferTextHeading:"T\xEDtulo \xAB{name}\xBB",transferTextIsTitle:"Simple t\xEDtulo",transferTextIsPerson:"Una persona",transferTextIsSuitcase:"Una maleta",transferTextIsItem:"Un objeto",transferTextProblemName:"Falta el nombre.",transferTextProblemLong:"El nombre es demasiado largo: 80 caracteres como m\xE1ximo.",transferTextProblemTarget:"El nombre de la persona o de la maleta es demasiado largo.",transferTextProblemQuantity:"La cantidad va de 1 a 999.",transferExportTitle:"Exportar todos los datos",transferExportHint:"Un archivo para guardar, o para traer aqu\xED o a otro Home Assistant. Quien lo tenga puede leerlo.",transferExportAction:"Exportar",transferExportAnyway:"Exportar de todos modos",transferExportPendingOne:"{count} cambio todav\xEDa no se ha enviado: faltar\xE1 en el archivo.",transferExportPendingOther:"{count} cambios todav\xEDa no se han enviado: faltar\xE1n en el archivo.",transferExportStarted:"Comienza la descarga.",transferExportOffline:"Home Assistant no responde: no se export\xF3 nada. Int\xE9ntalo m\xE1s tarde.",transferFileTitle:"Importar un archivo exportado",transferFileHint:"Un archivo creado con \xABExportar todos los datos\xBB, aqu\xED o en otro Home Assistant.",transferFileChoose:"Elegir el archivo",transferFileOther:"Elegir otro archivo",transferFileReading:"Leyendo el archivo\u2026",transferFileIn:"En el archivo",transferFileSuitcasesOne:"{count} maleta",transferFileSuitcasesOther:"{count} maletas",transferFileItemsOne:"{count} objeto",transferFileItemsOther:"{count} objetos",transferFilePersonsOne:"{count} persona",transferFilePersonsOther:"{count} personas",transferFileRemindersOne:"{count} recordatorio",transferFileRemindersOther:"{count} recordatorios",transferFileDeparture:"Salida: {date}",transferFilePhotosOne:"{count} foto",transferFilePhotosOther:"{count} fotos",transferFilePersonalOne:"{count} recordatorio personal se deja fuera: aqu\xED todos lo ver\xEDan.",transferFilePersonalOther:"{count} recordatorios personales se dejan fuera: aqu\xED todos los ver\xEDan.",transferFileBadPhotosOne:"{count} foto no se puede leer y se dejar\xE1 fuera.",transferFileBadPhotosOther:"{count} fotos no se pueden leer y se dejar\xE1n fuera.",transferFileKeptPhotos:"La foto del maletero que ya est\xE1 aqu\xED se conserva.",transferFileResult:"En esta lista",transferFileNewOne:"{count} elemento que a\xFAn no est\xE1 aqu\xED",transferFileNewOther:"{count} elementos que a\xFAn no est\xE1n aqu\xED",transferFileChangedOne:"{count} cambio, para quedar como en el archivo",transferFileChangedOther:"{count} cambios, para quedar como en el archivo",transferFileLinked:"Cosas metidas o colocadas como en el archivo",transferFileNewPhotosOne:"{count} foto a\xF1adida",transferFileNewPhotosOther:"{count} fotos a\xF1adidas",transferFileKept:"El resto de la lista no cambia, ni lo que se modific\xF3 aqu\xED despu\xE9s de crear el archivo.",transferFileNothing:"Todo lo que contiene este archivo ya est\xE1 aqu\xED.",transferFileAction:"Traer",transferFileDone:"El contenido del archivo ya est\xE1 aqu\xED.",transferFileDoneWithoutPhoto:"El contenido del archivo ya est\xE1 aqu\xED, salvo la foto. Int\xE9ntalo de nuevo para la foto.",transferFileErrorFormat:"No es un archivo creado con \xABExportar todos los datos\xBB.",transferFileErrorDamaged:"Este archivo est\xE1 da\xF1ado o se ha modificado: no se ha tra\xEDdo nada.",transferFileErrorRecent:"Este archivo procede de una versi\xF3n m\xE1s reciente. Actualiza \xABSuitcase List\xBB en Home Assistant.",transferFileErrorLarge:"Este archivo es demasiado grande para ser una exportaci\xF3n."},it:{transferClose:"Chiudi",transferCancel:"Annulla",transferBack:"Indietro",transferReadOnly:"Puoi consultare questa lista, ma non modificarla.",transferErrorOffline:"Home Assistant non risponde: non \xE8 stato ripreso nulla. Riprova pi\xF9 tardi.",transferErrorRefused:"Home Assistant ha rifiutato. Forse non hai pi\xF9 il diritto di modificare questa lista.",transferErrorTooMany:"In questa lista non c'\xE8 pi\xF9 abbastanza spazio.",transferErrorUnknown:"Home Assistant non \xE8 riuscito a farlo. Riprova.",transferTextTitle:"Importa una lista scritta",transferTextIntro:"Incolla una lista, per esempio una nota di Google Keep, oppure apri un file .txt o .csv. Controlli tutto prima di aggiungere.",transferTextLabel:"La tua lista, un oggetto per riga",transferTextExample:`Valigia blu:
5 T-shirt
3 paia di calzini
[ ] passaporto
[x] caricabatterie`,transferTextFile:"Apri un file",transferTextCheck:"Controlla la lista",transferTextErrorEmpty:"Nessun oggetto trovato. Scrivi un oggetto per riga.",transferTextErrorTooLarge:"Questa lista \xE8 troppo pesante: massimo 1 MB. Dividila.",transferTextErrorTooManyLines:"Questa lista \xE8 troppo lunga: massimo 1000 righe. Dividila.",transferTextErrorUnreadable:"Impossibile leggere questo file. Scegli un file .txt o .csv. Un file Excel va prima salvato in formato CSV.",transferTextErrorOpenQuote:"In questo file una virgoletta non \xE8 mai chiusa. Correggila, poi riprova.",transferTextCheckTitle:"Controlla la lista",transferTextIgnoredOne:"{count} colonna sconosciuta non verr\xE0 importata.",transferTextIgnoredOther:"{count} colonne sconosciute non verranno importate.",transferTextExistingOne:"{count} oggetto esiste gi\xE0 per la stessa persona. Non \xE8 selezionato.",transferTextExistingOther:"{count} oggetti esistono gi\xE0 per le stesse persone. Non sono selezionati.",transferTextTicked:"Importa anche le caselle gi\xE0 spuntate ({count})",transferTextTickedHint:"Se hanno una valigia, questi oggetti contano come gi\xE0 dentro.",transferTextCreates:"Da creare: {names}.",transferTextProblemsOne:"{count} riga \xE8 da correggere.",transferTextProblemsOther:"{count} righe sono da correggere.",transferTextSubmitOne:"Importa {count} riga",transferTextSubmitOther:"Importa {count} righe",transferTextDoneOne:"{count} riga importata.",transferTextDoneOther:"{count} righe importate.",transferTextTake:"Importa \xAB{name}\xBB",transferTextEdit:"Modifica \xAB{name}\xBB",transferTextName:"Nome",transferTextQuantity:"Quantit\xE0",transferTextPerson:"Per chi?",transferTextNobody:"Tutti",transferTextSuitcase:"Valigia",transferTextNoSuitcase:"Nessuna valigia",transferTextNew:"{name} (da creare)",transferTextPacked:"Gi\xE0 nella valigia",transferTextExists:"Esiste gi\xE0",transferTextTwin:"Come la riga {number}: le quantit\xE0 si sommano",transferTextWhenExists:"Questo oggetto esiste gi\xE0",transferTextAdd:"Somma la quantit\xE0",transferTextSeparate:"Crea a parte",transferTextHeading:"Titolo \xAB{name}\xBB",transferTextIsTitle:"Semplice titolo",transferTextIsPerson:"Una persona",transferTextIsSuitcase:"Una valigia",transferTextIsItem:"Un oggetto",transferTextProblemName:"Manca il nome.",transferTextProblemLong:"Il nome \xE8 troppo lungo: massimo 80 caratteri.",transferTextProblemTarget:"Il nome della persona o della valigia \xE8 troppo lungo.",transferTextProblemQuantity:"La quantit\xE0 va da 1 a 999.",transferExportTitle:"Esporta tutti i dati",transferExportHint:"Un file da conservare, o da riprendere qui o in un altro Home Assistant. Chi lo ha pu\xF2 leggerlo.",transferExportAction:"Esporta",transferExportAnyway:"Esporta comunque",transferExportPendingOne:"{count} modifica non \xE8 ancora stata inviata: mancher\xE0 nel file.",transferExportPendingOther:"{count} modifiche non sono ancora state inviate: mancheranno nel file.",transferExportStarted:"Il download sta iniziando.",transferExportOffline:"Home Assistant non risponde: non \xE8 stato esportato nulla. Riprova pi\xF9 tardi.",transferFileTitle:"Importa un file esportato",transferFileHint:"Un file creato con \xABEsporta tutti i dati\xBB, qui o in un altro Home Assistant.",transferFileChoose:"Scegli il file",transferFileOther:"Scegli un altro file",transferFileReading:"Lettura del file\u2026",transferFileIn:"Nel file",transferFileSuitcasesOne:"{count} valigia",transferFileSuitcasesOther:"{count} valigie",transferFileItemsOne:"{count} oggetto",transferFileItemsOther:"{count} oggetti",transferFilePersonsOne:"{count} persona",transferFilePersonsOther:"{count} persone",transferFileRemindersOne:"{count} promemoria",transferFileRemindersOther:"{count} promemoria",transferFileDeparture:"Partenza: {date}",transferFilePhotosOne:"{count} foto",transferFilePhotosOther:"{count} foto",transferFilePersonalOne:"{count} promemoria personale viene escluso: qui lo vedrebbero tutti.",transferFilePersonalOther:"{count} promemoria personali vengono esclusi: qui li vedrebbero tutti.",transferFileBadPhotosOne:"{count} foto \xE8 illeggibile e verr\xE0 esclusa.",transferFileBadPhotosOther:"{count} foto sono illeggibili e verranno escluse.",transferFileKeptPhotos:"La foto del bagagliaio gi\xE0 presente qui resta.",transferFileResult:"In questa lista",transferFileNewOne:"{count} elemento non ancora qui",transferFileNewOther:"{count} elementi non ancora qui",transferFileChangedOne:"{count} modifica, per tornare come nel file",transferFileChangedOther:"{count} modifiche, per tornare come nel file",transferFileLinked:"Cose messe in valigia o posizionate come nel file",transferFileNewPhotosOne:"{count} foto aggiunta",transferFileNewPhotosOther:"{count} foto aggiunte",transferFileKept:"Il resto della lista non cambia, n\xE9 ci\xF2 che \xE8 stato modificato qui dopo la creazione del file.",transferFileNothing:"Tutto ci\xF2 che contiene questo file \xE8 gi\xE0 qui.",transferFileAction:"Riprendi",transferFileDone:"Il contenuto del file \xE8 stato ripreso.",transferFileDoneWithoutPhoto:"Il contenuto del file \xE8 stato ripreso, tranne la foto. Riprova per la foto.",transferFileErrorFormat:"Non \xE8 un file creato con \xABEsporta tutti i dati\xBB.",transferFileErrorDamaged:"Questo file \xE8 danneggiato o \xE8 stato modificato: non \xE8 stato ripreso nulla.",transferFileErrorRecent:"Questo file proviene da una versione pi\xF9 recente. Aggiorna \xABSuitcase List\xBB in Home Assistant.",transferFileErrorLarge:"Questo file \xE8 troppo grande per essere un'esportazione."},nl:{transferClose:"Sluiten",transferCancel:"Annuleren",transferBack:"Terug",transferReadOnly:"Je kunt deze lijst bekijken, maar niet wijzigen.",transferErrorOffline:"Home Assistant reageert niet: er is niets overgenomen. Probeer het later opnieuw.",transferErrorRefused:"Home Assistant heeft geweigerd. Misschien mag je deze lijst niet meer wijzigen.",transferErrorTooMany:"Er is niet genoeg ruimte meer in deze lijst.",transferErrorUnknown:"Home Assistant kon dit niet doen. Probeer het opnieuw.",transferTextTitle:"Geschreven lijst importeren",transferTextIntro:"Plak een lijst, bijvoorbeeld een notitie uit Google Keep, of open een .txt- of .csv-bestand. Je controleert alles voordat het wordt toegevoegd.",transferTextLabel:"Je lijst, \xE9\xE9n item per regel",transferTextExample:`Blauwe koffer:
5 T-shirts
3 paar sokken
[ ] paspoort
[x] oplader`,transferTextFile:"Bestand openen",transferTextCheck:"Lijst controleren",transferTextErrorEmpty:"Geen item gevonden. Zet \xE9\xE9n item op elke regel.",transferTextErrorTooLarge:"Deze lijst is te groot: maximaal 1 MB. Splits hem op.",transferTextErrorTooManyLines:"Deze lijst is te lang: maximaal 1.000 regels. Splits hem op.",transferTextErrorUnreadable:"Dit bestand kan niet worden gelezen. Kies een .txt- of .csv-bestand. Een Excel-bestand moet eerst als CSV worden opgeslagen.",transferTextErrorOpenQuote:"In dit bestand ontbreekt een sluitend aanhalingsteken. Verbeter het en probeer het opnieuw.",transferTextCheckTitle:"Lijst controleren",transferTextIgnoredOne:"{count} onbekende kolom wordt niet ge\xEFmporteerd.",transferTextIgnoredOther:"{count} onbekende kolommen worden niet ge\xEFmporteerd.",transferTextExistingOne:"{count} item bestaat al voor dezelfde persoon. Het is niet aangevinkt.",transferTextExistingOther:"{count} items bestaan al voor dezelfde personen. Ze zijn niet aangevinkt.",transferTextTicked:"Ook al aangevinkte vakjes importeren ({count})",transferTextTickedHint:"Met een koffer tellen deze items als ingepakt.",transferTextCreates:"Nieuw: {names}.",transferTextProblemsOne:"{count} regel moet worden verbeterd.",transferTextProblemsOther:"{count} regels moeten worden verbeterd.",transferTextSubmitOne:"{count} regel importeren",transferTextSubmitOther:"{count} regels importeren",transferTextDoneOne:"{count} regel ge\xEFmporteerd.",transferTextDoneOther:"{count} regels ge\xEFmporteerd.",transferTextTake:"\u201C{name}\u201D importeren",transferTextEdit:"\u201C{name}\u201D wijzigen",transferTextName:"Naam",transferTextQuantity:"Aantal",transferTextPerson:"Voor wie?",transferTextNobody:"Iedereen",transferTextSuitcase:"Koffer",transferTextNoSuitcase:"Geen koffer",transferTextNew:"{name} (nieuw)",transferTextPacked:"Al in de koffer",transferTextExists:"Bestaat al",transferTextTwin:"Hetzelfde als regel {number}: de aantallen worden opgeteld",transferTextWhenExists:"Dit item bestaat al",transferTextAdd:"Aantal optellen",transferTextSeparate:"Apart aanmaken",transferTextHeading:"Titel \u201C{name}\u201D",transferTextIsTitle:"Gewone titel",transferTextIsPerson:"Een persoon",transferTextIsSuitcase:"Een koffer",transferTextIsItem:"Een item",transferTextProblemName:"De naam ontbreekt.",transferTextProblemLong:"De naam is te lang: maximaal 80 tekens.",transferTextProblemTarget:"De naam van de persoon of van de koffer is te lang.",transferTextProblemQuantity:"Het aantal gaat van 1 tot 999.",transferExportTitle:"Alle gegevens exporteren",transferExportHint:"Een bestand om te bewaren, of om hier of in een andere Home Assistant over te nemen. Wie het heeft, kan het lezen.",transferExportAction:"Exporteren",transferExportAnyway:"Toch exporteren",transferExportPendingOne:"{count} wijziging is nog niet verzonden: die ontbreekt in het bestand.",transferExportPendingOther:"{count} wijzigingen zijn nog niet verzonden: die ontbreken in het bestand.",transferExportStarted:"De download begint.",transferExportOffline:"Home Assistant reageert niet: er is niets ge\xEBxporteerd. Probeer het later opnieuw.",transferFileTitle:"Ge\xEBxporteerd bestand overnemen",transferFileHint:"Een bestand gemaakt met \u201CAlle gegevens exporteren\u201D, hier of in een andere Home Assistant.",transferFileChoose:"Bestand kiezen",transferFileOther:"Ander bestand kiezen",transferFileReading:"Bestand wordt gelezen\u2026",transferFileIn:"In het bestand",transferFileSuitcasesOne:"{count} koffer",transferFileSuitcasesOther:"{count} koffers",transferFileItemsOne:"{count} item",transferFileItemsOther:"{count} items",transferFilePersonsOne:"{count} persoon",transferFilePersonsOther:"{count} personen",transferFileRemindersOne:"{count} herinnering",transferFileRemindersOther:"{count} herinneringen",transferFileDeparture:"Vertrek: {date}",transferFilePhotosOne:"{count} foto",transferFilePhotosOther:"{count} foto's",transferFilePersonalOne:"{count} persoonlijke herinnering wordt overgeslagen: hier zou iedereen die zien.",transferFilePersonalOther:"{count} persoonlijke herinneringen worden overgeslagen: hier zou iedereen ze zien.",transferFileBadPhotosOne:"{count} foto kan niet worden gelezen en wordt overgeslagen.",transferFileBadPhotosOther:"{count} foto's kunnen niet worden gelezen en worden overgeslagen.",transferFileKeptPhotos:"De foto van de kofferbak die hier al is, blijft.",transferFileResult:"In deze lijst",transferFileNewOne:"{count} element nog niet hier",transferFileNewOther:"{count} elementen nog niet hier",transferFileChangedOne:"{count} wijziging, zodat het weer is zoals in het bestand",transferFileChangedOther:"{count} wijzigingen, zodat het weer is zoals in het bestand",transferFileLinked:"Spullen ingepakt of geplaatst zoals in het bestand",transferFileNewPhotosOne:"{count} foto toegevoegd",transferFileNewPhotosOther:"{count} foto's toegevoegd",transferFileKept:"De rest van de lijst verandert niet, net als wat hier is gewijzigd nadat het bestand is gemaakt.",transferFileNothing:"Alles uit dit bestand is al hier.",transferFileAction:"Overnemen",transferFileDone:"De inhoud van het bestand is overgenomen.",transferFileDoneWithoutPhoto:"De inhoud van het bestand is overgenomen, behalve de foto. Probeer het opnieuw voor de foto.",transferFileErrorFormat:"Dit is geen bestand gemaakt met \u201CAlle gegevens exporteren\u201D.",transferFileErrorDamaged:"Dit bestand is beschadigd of gewijzigd: er is niets overgenomen.",transferFileErrorRecent:"Dit bestand komt van een nieuwere versie. Werk \u201CSuitcase List\u201D bij in Home Assistant.",transferFileErrorLarge:"Dit bestand is te groot om een export te zijn."},pl:{transferClose:"Zamknij",transferCancel:"Anuluj",transferBack:"Wstecz",transferReadOnly:"Mo\u017Cesz przegl\u0105da\u0107 t\u0119 list\u0119, ale nie mo\u017Cesz jej zmienia\u0107.",transferErrorOffline:"Home Assistant nie odpowiada: nic nie przeniesiono. Spr\xF3buj p\xF3\u017Aniej.",transferErrorRefused:"Home Assistant odm\xF3wi\u0142. By\u0107 mo\u017Ce nie masz ju\u017C prawa zmienia\u0107 tej listy.",transferErrorTooMany:"Na tej li\u015Bcie nie ma ju\u017C do\u015B\u0107 miejsca.",transferErrorUnknown:"Home Assistant nie m\xF3g\u0142 tego zrobi\u0107. Spr\xF3buj ponownie.",transferTextTitle:"Importuj zapisan\u0105 list\u0119",transferTextIntro:"Wklej list\u0119, na przyk\u0142ad notatk\u0119 z Google Keep, albo otw\xF3rz plik .txt lub .csv. Sprawdzasz wszystko, zanim zostanie dodane.",transferTextLabel:"Twoja lista, jedna rzecz w wierszu",transferTextExample:`Niebieska walizka:
5 T-shirt\xF3w
3 pary skarpet
[ ] paszport
[x] \u0142adowarka`,transferTextFile:"Otw\xF3rz plik",transferTextCheck:"Sprawd\u017A list\u0119",transferTextErrorEmpty:"Nie znaleziono rzeczy. Wpisz jedn\u0105 rzecz w ka\u017Cdym wierszu.",transferTextErrorTooLarge:"Ta lista jest za du\u017Ca: maksymalnie 1 MB. Podziel j\u0105.",transferTextErrorTooManyLines:"Ta lista jest za d\u0142uga: maksymalnie 1000 wierszy. Podziel j\u0105.",transferTextErrorUnreadable:"Nie mo\u017Cna odczyta\u0107 tego pliku. Wybierz plik .txt lub .csv. Plik Excela trzeba najpierw zapisa\u0107 jako CSV.",transferTextErrorOpenQuote:"W tym pliku brakuje zamykaj\u0105cego cudzys\u0142owu. Popraw plik i spr\xF3buj ponownie.",transferTextCheckTitle:"Sprawd\u017A list\u0119",transferTextIgnoredOne:"{count} nieznana kolumna nie zostanie zaimportowana.",transferTextIgnoredFew:"{count} nieznane kolumny nie zostan\u0105 zaimportowane.",transferTextIgnoredMany:"{count} nieznanych kolumn nie zostanie zaimportowanych.",transferTextIgnoredOther:"{count} nieznanej kolumny nie zostanie zaimportowane.",transferTextExistingOne:"{count} rzecz ju\u017C istnieje dla tej samej osoby. Nie jest zaznaczona.",transferTextExistingFew:"{count} rzeczy ju\u017C istniej\u0105 dla tych samych os\xF3b. Nie s\u0105 zaznaczone.",transferTextExistingMany:"{count} rzeczy ju\u017C istnieje dla tych samych os\xF3b. Nie s\u0105 zaznaczone.",transferTextExistingOther:"{count} rzeczy ju\u017C istnieje dla tych samych os\xF3b. Nie s\u0105 zaznaczone.",transferTextTicked:"Importuj te\u017C ju\u017C zaznaczone pola ({count})",transferTextTickedHint:"Je\u015Bli maj\u0105 walizk\u0119, te rzeczy licz\u0105 si\u0119 jako spakowane.",transferTextCreates:"Do utworzenia: {names}.",transferTextProblemsOne:"{count} wiersz wymaga poprawy.",transferTextProblemsFew:"{count} wiersze wymagaj\u0105 poprawy.",transferTextProblemsMany:"{count} wierszy wymaga poprawy.",transferTextProblemsOther:"{count} wiersza wymaga poprawy.",transferTextSubmitOne:"Importuj {count} wiersz",transferTextSubmitFew:"Importuj {count} wiersze",transferTextSubmitMany:"Importuj {count} wierszy",transferTextSubmitOther:"Importuj {count} wiersza",transferTextDoneOne:"Zaimportowano {count} wiersz.",transferTextDoneFew:"Zaimportowano {count} wiersze.",transferTextDoneMany:"Zaimportowano {count} wierszy.",transferTextDoneOther:"Zaimportowano {count} wiersza.",transferTextTake:"Importuj \u201E{name}\u201D",transferTextEdit:"Zmie\u0144 \u201E{name}\u201D",transferTextName:"Nazwa",transferTextQuantity:"Ilo\u015B\u0107",transferTextPerson:"Dla kogo?",transferTextNobody:"Wszyscy",transferTextSuitcase:"Walizka",transferTextNoSuitcase:"Bez walizki",transferTextNew:"{name} (do utworzenia)",transferTextPacked:"Ju\u017C w walizce",transferTextExists:"Ju\u017C istnieje",transferTextTwin:"Tak samo jak wiersz {number}: ilo\u015Bci si\u0119 sumuj\u0105",transferTextWhenExists:"Ta rzecz ju\u017C istnieje",transferTextAdd:"Dodaj ilo\u015B\u0107",transferTextSeparate:"Utw\xF3rz osobno",transferTextHeading:"Tytu\u0142 \u201E{name}\u201D",transferTextIsTitle:"Zwyk\u0142y tytu\u0142",transferTextIsPerson:"Osoba",transferTextIsSuitcase:"Walizka",transferTextIsItem:"Rzecz",transferTextProblemName:"Brakuje nazwy.",transferTextProblemLong:"Nazwa jest za d\u0142uga: maksymalnie 80 znak\xF3w.",transferTextProblemTarget:"Nazwa osoby lub walizki jest za d\u0142uga.",transferTextProblemQuantity:"Ilo\u015B\u0107 wynosi od 1 do 999.",transferExportTitle:"Eksportuj wszystkie dane",transferExportHint:"Plik do zachowania albo do przeniesienia tutaj lub do innego Home Assistant. Ka\u017Cdy, kto go ma, mo\u017Ce go przeczyta\u0107.",transferExportAction:"Eksportuj",transferExportAnyway:"Eksportuj mimo to",transferExportPendingOne:"{count} zmiana nie zosta\u0142a jeszcze wys\u0142ana: zabraknie jej w pliku.",transferExportPendingFew:"{count} zmiany nie zosta\u0142y jeszcze wys\u0142ane: zabraknie ich w pliku.",transferExportPendingMany:"{count} zmian nie zosta\u0142o jeszcze wys\u0142anych: zabraknie ich w pliku.",transferExportPendingOther:"{count} zmiany nie zosta\u0142o jeszcze wys\u0142ane: zabraknie ich w pliku.",transferExportStarted:"Pobieranie si\u0119 rozpoczyna.",transferExportOffline:"Home Assistant nie odpowiada: nic nie wyeksportowano. Spr\xF3buj p\xF3\u017Aniej.",transferFileTitle:"Wczytaj wyeksportowany plik",transferFileHint:"Plik utworzony przez \u201EEksportuj wszystkie dane\u201D, tutaj lub w innym Home Assistant.",transferFileChoose:"Wybierz plik",transferFileOther:"Wybierz inny plik",transferFileReading:"Odczytywanie pliku\u2026",transferFileIn:"W pliku",transferFileSuitcasesOne:"{count} walizka",transferFileSuitcasesFew:"{count} walizki",transferFileSuitcasesMany:"{count} walizek",transferFileSuitcasesOther:"{count} walizki",transferFileItemsOne:"{count} rzecz",transferFileItemsFew:"{count} rzeczy",transferFileItemsMany:"{count} rzeczy",transferFileItemsOther:"{count} rzeczy",transferFilePersonsOne:"{count} osoba",transferFilePersonsFew:"{count} osoby",transferFilePersonsMany:"{count} os\xF3b",transferFilePersonsOther:"{count} osoby",transferFileRemindersOne:"{count} przypomnienie",transferFileRemindersFew:"{count} przypomnienia",transferFileRemindersMany:"{count} przypomnie\u0144",transferFileRemindersOther:"{count} przypomnienia",transferFileDeparture:"Wyjazd: {date}",transferFilePhotosOne:"{count} zdj\u0119cie",transferFilePhotosFew:"{count} zdj\u0119cia",transferFilePhotosMany:"{count} zdj\u0119\u0107",transferFilePhotosOther:"{count} zdj\u0119cia",transferFilePersonalOne:"{count} osobiste przypomnienie zostanie pomini\u0119te: tutaj wszyscy by je widzieli.",transferFilePersonalFew:"{count} osobiste przypomnienia zostan\u0105 pomini\u0119te: tutaj wszyscy by je widzieli.",transferFilePersonalMany:"{count} osobistych przypomnie\u0144 zostanie pomini\u0119tych: tutaj wszyscy by je widzieli.",transferFilePersonalOther:"{count} osobistego przypomnienia zostanie pomini\u0119te: tutaj wszyscy by je widzieli.",transferFileBadPhotosOne:"{count} zdj\u0119cia nie mo\u017Cna odczyta\u0107 i zostanie pomini\u0119te.",transferFileBadPhotosFew:"{count} zdj\u0119\u0107 nie mo\u017Cna odczyta\u0107 i zostan\u0105 pomini\u0119te.",transferFileBadPhotosMany:"{count} zdj\u0119\u0107 nie mo\u017Cna odczyta\u0107 i zostan\u0105 pomini\u0119te.",transferFileBadPhotosOther:"{count} zdj\u0119cia nie mo\u017Cna odczyta\u0107 i zostanie pomini\u0119te.",transferFileKeptPhotos:"Zdj\u0119cie baga\u017Cnika, kt\xF3re ju\u017C tu jest, pozostaje.",transferFileResult:"Na tej li\u015Bcie",transferFileNewOne:"{count} element, kt\xF3rego jeszcze tu nie ma",transferFileNewFew:"{count} elementy, kt\xF3rych jeszcze tu nie ma",transferFileNewMany:"{count} element\xF3w, kt\xF3rych jeszcze tu nie ma",transferFileNewOther:"{count} elementu, kt\xF3rego jeszcze tu nie ma",transferFileChangedOne:"{count} zmiana, aby by\u0142o znowu jak w pliku",transferFileChangedFew:"{count} zmiany, aby by\u0142o znowu jak w pliku",transferFileChangedMany:"{count} zmian, aby by\u0142o znowu jak w pliku",transferFileChangedOther:"{count} zmiany, aby by\u0142o znowu jak w pliku",transferFileLinked:"Rzeczy spakowane lub umieszczone jak w pliku",transferFileNewPhotosOne:"{count} dodane zdj\u0119cie",transferFileNewPhotosFew:"{count} dodane zdj\u0119cia",transferFileNewPhotosMany:"{count} dodanych zdj\u0119\u0107",transferFileNewPhotosOther:"{count} dodanego zdj\u0119cia",transferFileKept:"Reszta listy si\u0119 nie zmienia, podobnie jak to, co zmieniono tutaj po utworzeniu pliku.",transferFileNothing:"Wszystko z tego pliku ju\u017C tu jest.",transferFileAction:"Przenie\u015B",transferFileDone:"Zawarto\u015B\u0107 pliku zosta\u0142a przeniesiona.",transferFileDoneWithoutPhoto:"Zawarto\u015B\u0107 pliku zosta\u0142a przeniesiona, opr\xF3cz zdj\u0119cia. Spr\xF3buj ponownie dla zdj\u0119cia.",transferFileErrorFormat:"To nie jest plik utworzony przez \u201EEksportuj wszystkie dane\u201D.",transferFileErrorDamaged:"Ten plik jest uszkodzony lub zosta\u0142 zmieniony: nic nie przeniesiono.",transferFileErrorRecent:"Ten plik pochodzi z nowszej wersji. Zaktualizuj \u201ESuitcase List\u201D w Home Assistant.",transferFileErrorLarge:"Ten plik jest za du\u017Cy jak na eksport."},pt:{transferClose:"Fechar",transferCancel:"Cancelar",transferBack:"Voltar",transferReadOnly:"Pode consultar esta lista, mas n\xE3o alter\xE1-la.",transferErrorOffline:"O Home Assistant n\xE3o responde: nada foi trazido. Tente mais tarde.",transferErrorRefused:"O Home Assistant recusou. Talvez j\xE1 n\xE3o tenha o direito de alterar esta lista.",transferErrorTooMany:"J\xE1 n\xE3o h\xE1 espa\xE7o suficiente nesta lista.",transferErrorUnknown:"O Home Assistant n\xE3o conseguiu faz\xEA-lo. Tente novamente.",transferTextTitle:"Importar uma lista escrita",transferTextIntro:"Cole uma lista, por exemplo uma nota do Google Keep, ou abra um ficheiro .txt ou .csv. Verifica tudo antes de adicionar.",transferTextLabel:"A sua lista, um objeto por linha",transferTextExample:`Mala azul:
5 T-shirts
3 pares de meias
[ ] passaporte
[x] carregador`,transferTextFile:"Abrir um ficheiro",transferTextCheck:"Verificar a lista",transferTextErrorEmpty:"Nenhum objeto encontrado. Escreva um objeto por linha.",transferTextErrorTooLarge:"Esta lista \xE9 demasiado pesada: m\xE1ximo 1 MB. Divida-a.",transferTextErrorTooManyLines:"Esta lista \xE9 demasiado longa: m\xE1ximo 1000 linhas. Divida-a.",transferTextErrorUnreadable:"N\xE3o \xE9 poss\xEDvel ler este ficheiro. Escolha um ficheiro .txt ou .csv. Um ficheiro Excel tem de ser guardado primeiro em formato CSV.",transferTextErrorOpenQuote:"Neste ficheiro h\xE1 umas aspas que nunca fecham. Corrija-as e tente novamente.",transferTextCheckTitle:"Verificar a lista",transferTextIgnoredOne:"{count} coluna desconhecida n\xE3o ser\xE1 importada.",transferTextIgnoredOther:"{count} colunas desconhecidas n\xE3o ser\xE3o importadas.",transferTextExistingOne:"{count} objeto j\xE1 existe para a mesma pessoa. Est\xE1 desmarcado.",transferTextExistingOther:"{count} objetos j\xE1 existem para as mesmas pessoas. Est\xE3o desmarcados.",transferTextTicked:"Importar tamb\xE9m as caixas j\xE1 marcadas ({count})",transferTextTickedHint:"Se tiverem mala, estes objetos contam como arrumados.",transferTextCreates:"A criar: {names}.",transferTextProblemsOne:"{count} linha precisa de corre\xE7\xE3o.",transferTextProblemsOther:"{count} linhas precisam de corre\xE7\xE3o.",transferTextSubmitOne:"Importar {count} linha",transferTextSubmitOther:"Importar {count} linhas",transferTextDoneOne:"{count} linha importada.",transferTextDoneOther:"{count} linhas importadas.",transferTextTake:"Importar \xAB{name}\xBB",transferTextEdit:"Alterar \xAB{name}\xBB",transferTextName:"Nome",transferTextQuantity:"Quantidade",transferTextPerson:"Para quem?",transferTextNobody:"Todos",transferTextSuitcase:"Mala",transferTextNoSuitcase:"Nenhuma mala",transferTextNew:"{name} (a criar)",transferTextPacked:"J\xE1 na mala",transferTextExists:"J\xE1 existe",transferTextTwin:"Igual \xE0 linha {number}: as quantidades somam-se",transferTextWhenExists:"Este objeto j\xE1 existe",transferTextAdd:"Somar a quantidade",transferTextSeparate:"Criar \xE0 parte",transferTextHeading:"T\xEDtulo \xAB{name}\xBB",transferTextIsTitle:"Simples t\xEDtulo",transferTextIsPerson:"Uma pessoa",transferTextIsSuitcase:"Uma mala",transferTextIsItem:"Um objeto",transferTextProblemName:"Falta o nome.",transferTextProblemLong:"O nome \xE9 demasiado longo: m\xE1ximo 80 caracteres.",transferTextProblemTarget:"O nome da pessoa ou da mala \xE9 demasiado longo.",transferTextProblemQuantity:"A quantidade vai de 1 a 999.",transferExportTitle:"Exportar todos os dados",transferExportHint:"Um ficheiro para guardar, ou para trazer para aqui ou para outro Home Assistant. Quem o tiver pode l\xEA-lo.",transferExportAction:"Exportar",transferExportAnyway:"Exportar mesmo assim",transferExportPendingOne:"{count} altera\xE7\xE3o ainda n\xE3o foi enviada: faltar\xE1 no ficheiro.",transferExportPendingOther:"{count} altera\xE7\xF5es ainda n\xE3o foram enviadas: faltar\xE3o no ficheiro.",transferExportStarted:"A transfer\xEAncia vai come\xE7ar.",transferExportOffline:"O Home Assistant n\xE3o responde: nada foi exportado. Tente mais tarde.",transferFileTitle:"Trazer um ficheiro exportado",transferFileHint:"Um ficheiro criado com \xABExportar todos os dados\xBB, aqui ou noutro Home Assistant.",transferFileChoose:"Escolher o ficheiro",transferFileOther:"Escolher outro ficheiro",transferFileReading:"A ler o ficheiro\u2026",transferFileIn:"No ficheiro",transferFileSuitcasesOne:"{count} mala",transferFileSuitcasesOther:"{count} malas",transferFileItemsOne:"{count} objeto",transferFileItemsOther:"{count} objetos",transferFilePersonsOne:"{count} pessoa",transferFilePersonsOther:"{count} pessoas",transferFileRemindersOne:"{count} lembrete",transferFileRemindersOther:"{count} lembretes",transferFileDeparture:"Partida: {date}",transferFilePhotosOne:"{count} foto",transferFilePhotosOther:"{count} fotos",transferFilePersonalOne:"{count} lembrete pessoal fica de fora: aqui todos o veriam.",transferFilePersonalOther:"{count} lembretes pessoais ficam de fora: aqui todos os veriam.",transferFileBadPhotosOne:"{count} foto n\xE3o pode ser lida e ficar\xE1 de fora.",transferFileBadPhotosOther:"{count} fotos n\xE3o podem ser lidas e ficar\xE3o de fora.",transferFileKeptPhotos:"A foto da bagageira que j\xE1 est\xE1 aqui mant\xE9m-se.",transferFileResult:"Nesta lista",transferFileNewOne:"{count} elemento que ainda n\xE3o est\xE1 aqui",transferFileNewOther:"{count} elementos que ainda n\xE3o est\xE3o aqui",transferFileChangedOne:"{count} altera\xE7\xE3o, para voltar a ficar como no ficheiro",transferFileChangedOther:"{count} altera\xE7\xF5es, para voltar a ficar como no ficheiro",transferFileLinked:"Coisas arrumadas ou colocadas como no ficheiro",transferFileNewPhotosOne:"{count} foto adicionada",transferFileNewPhotosOther:"{count} fotos adicionadas",transferFileKept:"O resto da lista n\xE3o muda, nem o que foi alterado aqui depois de criar o ficheiro.",transferFileNothing:"Tudo o que este ficheiro cont\xE9m j\xE1 est\xE1 aqui.",transferFileAction:"Trazer",transferFileDone:"O conte\xFAdo do ficheiro foi trazido.",transferFileDoneWithoutPhoto:"O conte\xFAdo do ficheiro foi trazido, exceto a foto. Tente novamente para a foto.",transferFileErrorFormat:"N\xE3o \xE9 um ficheiro criado com \xABExportar todos os dados\xBB.",transferFileErrorDamaged:"Este ficheiro est\xE1 danificado ou foi alterado: nada foi trazido.",transferFileErrorRecent:"Este ficheiro vem de uma vers\xE3o mais recente. Atualize \xABSuitcase List\xBB no Home Assistant.",transferFileErrorLarge:"Este ficheiro \xE9 demasiado grande para ser uma exporta\xE7\xE3o."}};var os=1600/1200,ls=x`
  .drawing {
    --body: var(--primary-color, #009ac7);
    --shade: color-mix(in srgb, var(--body) 72%, #000);
    --shine: color-mix(in srgb, var(--body) 78%, #fff);
    --line: color-mix(in srgb, var(--body) 50%, #000);
    --sky: color-mix(
      in srgb,
      var(--primary-color, #009ac7) 12%,
      var(--card-background-color, #fff)
    );
    --ground: color-mix(
      in srgb,
      var(--primary-text-color, #212121) 16%,
      var(--card-background-color, #fff)
    );
    --shadow: color-mix(in srgb, #000 24%, var(--ground));
    --inside: #2a323b;
    --floor: #3b4651;
    --seat: #4c5966;
    --edge: #66757f;
    --rubber: #171b20;
    --glass: #9db6c6;
    --metal: #c9d1d7;
    display: block;
    width: 100%;
    height: 100%;
  }
  .drawing .stroke {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`,Ro=oe`
  <rect width="1600" height="1200" fill="var(--sky)" />
  <rect y="985" width="1600" height="215" fill="var(--ground)" />
  <ellipse cx="800" cy="1112" rx="700" ry="42" fill="var(--shadow)" />
  <rect x="205" y="960" width="190" height="160" rx="42" fill="var(--rubber)" />
  <rect x="1205" y="960" width="190" height="160" rx="42" fill="var(--rubber)" />
  <!-- Tailgate, open above the trunk. -->
  <path d="M330 176 L402 60 Q414 40 440 40 H1160 Q1186 40 1198 60 L1270 176 Z" fill="var(--shade)" />
  <path d="M420 150 L466 78 H1134 L1180 150 Z" fill="var(--glass)" />
  <path d="M560 150 L606 78 H690 L644 150 Z" fill="#fff" opacity=".28" />
  <!-- Body. -->
  <path d="M150 1010 V360 Q150 168 342 168 H1258 Q1450 168 1450 360 V1010 Z" fill="var(--body)" />
  <path d="M182 420 V366 Q182 200 348 200 H560" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <!-- Opening. -->
  <rect x="222" y="226" width="1156" height="676" rx="96" fill="var(--rubber)" />
  <rect x="244" y="248" width="1112" height="632" rx="78" fill="var(--inside)" />
  <!-- Back seats seen from behind. -->
  <g fill="var(--seat)" stroke="var(--edge)" stroke-width="5">
    <rect x="455" y="268" width="150" height="70" rx="26" />
    <rect x="725" y="268" width="150" height="70" rx="26" />
    <rect x="995" y="268" width="150" height="70" rx="26" />
    <path d="M372 372 Q372 322 422 322 H668 V694 H352 Z" />
    <path d="M668 322 H932 V694 H668 Z" />
    <path d="M932 322 H1178 Q1228 322 1228 372 L1248 694 H932 Z" />
  </g>
  <!-- Floor, larger towards us. -->
  <path d="M352 694 H1248 L1338 850 Q1322 880 1278 880 H322 Q278 880 262 850 Z" fill="var(--floor)" />
  <path d="M352 694 H1248 M620 694 L572 880 M980 694 L1028 880" class="stroke" stroke="var(--edge)" stroke-width="5" />
  <path d="M296 806 H1304" class="stroke" stroke="var(--edge)" stroke-width="5" stroke-dasharray="26 22" />
  <!-- Lights. -->
  <g>
    <rect x="164" y="450" width="48" height="250" rx="22" fill="#c62828" />
    <rect x="164" y="632" width="48" height="68" rx="22" fill="#ffb74d" />
    <rect x="1388" y="450" width="48" height="250" rx="22" fill="#c62828" />
    <rect x="1388" y="632" width="48" height="68" rx="22" fill="#ffb74d" />
  </g>
  <!-- Bumper. -->
  <rect x="112" y="918" width="1376" height="142" rx="58" fill="var(--shade)" />
  <path d="M176 944 H1424" class="stroke" stroke="var(--body)" stroke-width="12" />
  <rect x="642" y="954" width="316" height="72" rx="14" fill="#f4f6f7" />
  <path d="M690 990 H770 M800 990 H910" class="stroke" stroke="#55616b" stroke-width="14" />
`,Ut=(i,n,e)=>oe`
  <g fill="var(--seat)" stroke="var(--edge)" stroke-width="5">
    <rect x=${i+26} y=${n} width="184" height=${e} rx="38" />
    <rect x=${i} y=${n-4} width="66" height=${e+8} rx="30" />
    <rect x=${i-12} y=${n+e*.24} width="38" height=${e*.52} rx="17" />
  </g>
`,Pn=(i,n)=>oe`<rect x=${i} y=${n} width="214" height="92" rx="34" fill="var(--rubber)" />`,So=oe`
  <rect width="1600" height="1200" fill="var(--ground)" />
  <path d="M0 74 H1600 M0 1126 H1600" class="stroke" stroke="var(--sky)" stroke-width="16" stroke-dasharray="120 90" />
  <rect x="60" y="214" width="1500" height="838" rx="220" fill="var(--shadow)" />
  ${Pn(208,158)}${Pn(1136,158)}${Pn(208,950)}${Pn(1136,950)}
  <path d="M1030 200 L1012 128 Q1010 112 1028 112 H1058 Q1078 112 1080 134 L1086 200 Z" fill="var(--shade)" />
  <path d="M1030 1000 L1012 1072 Q1010 1088 1028 1088 H1058 Q1078 1088 1080 1066 L1086 1000 Z" fill="var(--shade)" />
  <!-- Body: the front, on the right, is rounder. -->
  <path
    d="M158 188 H1236 C1452 188 1548 330 1548 600 S1452 1012 1236 1012 H158 Q52 1012 52 890 V310 Q52 188 158 188 Z"
    fill="var(--body)"
  />
  <path d="M1218 316 Q1386 336 1452 404 M1218 884 Q1386 864 1452 796" class="stroke" stroke="var(--shade)" stroke-width="9" />
  <path d="M1262 226 Q1400 236 1466 348" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <path d="M1452 268 Q1508 318 1524 402 L1484 380 Q1470 322 1428 288 Z" fill="#ffe9ae" />
  <path d="M1452 932 Q1508 882 1524 798 L1484 820 Q1470 878 1428 912 Z" fill="#ffe9ae" />
  <rect x="60" y="256" width="26" height="150" rx="13" fill="#c62828" />
  <rect x="60" y="794" width="26" height="150" rx="13" fill="#c62828" />
  <!-- Windshield. -->
  <path d="M1086 258 L1168 288 Q1236 600 1168 912 L1086 942 Z" fill="var(--glass)" />
  <path d="M1112 330 L1168 350 Q1184 420 1190 500 L1112 470 Z" fill="#fff" opacity=".28" />
  <!-- Inside, without the roof. -->
  <rect x="98" y="236" width="1024" height="728" rx="66" fill="var(--rubber)" />
  <rect x="116" y="254" width="988" height="692" rx="50" fill="var(--inside)" />
  <rect x="138" y="288" width="266" height="624" rx="30" fill="var(--floor)" stroke="var(--edge)" stroke-width="5" />
  <path d="M204 332 V868 M271 332 V868 M338 332 V868" class="stroke" stroke="var(--edge)" stroke-width="5" />
  ${Ut(450,284,198)}${Ut(450,501,198)}${Ut(450,718,198)}
  ${Ut(762,292,246)}${Ut(762,662,246)}
  <!-- Between the front seats, then the dashboard and the wheel. -->
  <rect x="794" y="568" width="258" height="64" rx="24" fill="var(--floor)" />
  <circle cx="852" cy="600" r="19" fill="var(--rubber)" />
  <circle cx="906" cy="600" r="19" fill="var(--rubber)" />
  <path d="M978 600 H1010" class="stroke" stroke="var(--metal)" stroke-width="16" />
  <path d="M1104 304 V896 Q1104 928 1080 928 Q1048 928 1048 880 V320 Q1048 272 1080 272 Q1104 272 1104 304 Z" fill="var(--floor)" />
  <ellipse cx="1024" cy="415" rx="22" ry="72" class="stroke" stroke="var(--metal)" stroke-width="13" />
  <path d="M1026 415 H1062" class="stroke" stroke="var(--metal)" stroke-width="13" />
`,Oo=oe`
  <rect width="1600" height="1200" fill="var(--ground)" />
  <!-- Roof of the car, its windows and the two bars. -->
  <path d="M0 118 H1236 Q1428 118 1428 330 V870 Q1428 1082 1236 1082 H0 Z" fill="var(--shadow)" />
  <path d="M0 132 H1226 Q1410 132 1410 336 V864 Q1410 1068 1226 1068 H0 Z" fill="var(--metal)" />
  <path d="M0 166 H1232 Q1290 166 1318 212 H0 Z M0 1034 H1232 Q1290 1034 1318 988 H0 Z" fill="var(--glass)" />
  <path d="M430 166 h24 v46 h-24 Z M870 166 h24 v46 h-24 Z M430 988 h24 v46 h-24 Z M870 988 h24 v46 h-24 Z" fill="var(--metal)" />
  <rect x="398" y="236" width="62" height="728" rx="28" fill="var(--rubber)" />
  <rect x="998" y="236" width="62" height="728" rx="28" fill="var(--rubber)" />
  <!-- Box, pointed at the front. -->
  <path
    d="M222 326 H1084 C1340 326 1512 440 1512 600 S1340 874 1084 874 H222 Q88 874 88 740 V460 Q88 326 222 326 Z"
    fill="var(--body)"
  />
  <path d="M112 470 Q112 350 232 350 H1080 C1240 350 1380 402 1446 480" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <path
    d="M230 372 H1080 C1312 372 1466 470 1466 600 S1312 828 1080 828 H230 Q134 828 134 732 V468 Q134 372 230 372 Z"
    fill="var(--rubber)"
  />
  <path
    d="M236 388 H1078 C1300 388 1448 480 1448 600 S1300 812 1078 812 H236 Q150 812 150 726 V474 Q150 388 236 388 Z"
    fill="var(--inside)"
  />
  <path
    d="M256 432 H1066 C1250 432 1386 510 1386 600 S1250 768 1066 768 H256 Q198 768 198 710 V490 Q198 432 256 432 Z"
    fill="var(--floor)"
  />
  <path d="M264 516 H1200 M264 600 H1300 M264 684 H1200" class="stroke" stroke="var(--edge)" stroke-width="6" />
  <!-- Straps and lock. -->
  <path d="M520 432 V768 M940 432 V768" class="stroke" stroke="var(--seat)" stroke-width="26" />
  <rect x="502" y="580" width="36" height="42" rx="8" fill="var(--metal)" />
  <rect x="922" y="580" width="36" height="42" rx="8" fill="var(--metal)" />
  <rect x="690" y="840" width="110" height="20" rx="10" fill="var(--shade)" />
`,ds={trunk:Ro,car:So,roofBox:Oo};var Ge=["trunk","car","roofBox"];function En(i){return Math.round(Math.min(1,Math.max(0,i))*1e4)/1e4}function tr(i,n,e){return e.width>0&&e.height>0?{x:En((i-e.left)/e.width),y:En((n-e.top)/e.height)}:null}var Mo={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};function cs(i,n,e){let t=Mo[n];if(!t)return null;let r=e?.05:.01;return{x:En(i.x+t[0]*r),y:En(i.y+t[1]*r)}}function us(i,n,e){return{id:i.suitcase.id,pointerId:n.pointerId,startX:n.clientX,startY:n.clientY,offsetX:e.left+i.x*e.width-n.clientX,offsetY:e.top+i.y*e.height-n.clientY,at:{x:i.x,y:i.y},moved:!1}}function ms(i,n,e,t){let r=Math.hypot(n-i.startX,e-i.startY)>=6;if(!i.moved&&!r)return i;let s=tr(n+i.offsetX,e+i.offsetY,t);return s?{...i,at:s,moved:!0}:i}function xt(i,n){return i.placements.filter(e=>e.place===n).sort((e,t)=>e.number-t.number)}function wt(i,n){return i.placements.find(e=>e.suitcase.id===n)}function Ye(i){return[...i.suitcases,...i.loose??[]]}function _t(i){return Ye(i).filter(({id:n})=>!wt(i,n))}function ps(i){let n=i.map(e=>e.number);return[...new Set(n.filter((e,t)=>n.indexOf(e)!==t))]}function hs(i,n){let e=t=>{let r=i.indexOf(t.suitcase.id);return r<0?i.length:r};return[...n].sort((t,r)=>e(t)-e(r))}var Y={kind:"idle"};function fs(i,n,e,t){switch(i.kind){case"idle":return i;case"selected":return wt(n,i.id)?.place===e?i:Y;case"placing":return t&&Ye(n).some(r=>r.id===i.id)?i:Y}}function nr(i,n,e){return wt(i,n)?.place===e}var gs=[2e3,4e3,8e3,15e3,3e4],vs={kind:"none"},$n=class{constructor(n,e=URL){this.onChange=n;this.urls=e;this.current=vs;this.list=null;this.id=null;this.attempt=0;this.isLoading=!1}get state(){return this.current}show(n,e){n===this.list&&e===this.id||(this.release(),this.list=n,this.id=e,this.attempt=0,this.isLoading=!1,this.set(e===null?vs:{kind:"coming",isLate:!1}),e!==null&&this.load())}retry(){this.current.kind==="coming"&&!this.isLoading&&this.load()}fail(n){this.current.kind!=="ready"||this.current.url!==n||(this.release(),this.set({kind:"unreadable"}))}stop(){this.show(null,null)}async load(){let{list:n,id:e}=this;if(!n||e===null)return;clearTimeout(this.timer),this.isLoading=!0;let t=await n.photo(e).catch(()=>null);if(n!==this.list||e!==this.id)return;if(this.isLoading=!1,t){this.set({kind:"ready",url:this.urls.createObjectURL(t)});return}let r=gs[Math.min(this.attempt,gs.length-1)];this.attempt+=1,this.set({kind:"coming",isLate:this.attempt>2}),this.timer=setTimeout(()=>{this.load()},r)}release(){clearTimeout(this.timer),this.current.kind==="ready"&&this.urls.revokeObjectURL(this.current.url)}set(n){this.current=n,this.onChange()}},Io=50*1024*1024,Bt=class extends Error{constructor(e){super(e);this.code=e}};async function ys(i,n){if(i.size>Io)throw new Bt("tooLarge");let e=new Image;e.src=n;try{await e.decode()}catch{throw new Bt("unreadable")}}function rr(i){if(i instanceof Bt)return i.code;if(!(i instanceof $))return"notSent";switch(i.code){case"invalid":return"unreadable";case"refused":case"access_lost":case"too_many":return"refused";default:return"notSent"}}var bs=[ls,x`
    :host {
      display: block;
      -webkit-tap-highlight-color: transparent;
      color: var(--primary-text-color, #212121);
      /* A number at the edge of the picture is a little outside it. */
      overflow-x: clip;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      font-size: var(--ha-font-size-m, 14px);
      line-height: 1.45;
      --card: var(--ha-card-background, var(--card-background-color, #fff));
      --radius: var(--ha-card-border-radius, 12px);
      --border: var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      --secondary: var(--secondary-text-color, #727272);
      --accent: var(--primary-color, #009ac7);
      --tint: color-mix(in srgb, var(--accent) 16%, transparent);
      --ha-button-height: 48px;
      --ha-icon-button-size: 48px;
    }
    * {
      box-sizing: border-box;
    }
    .page {
      container-type: inline-size;
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px;
    }
    h2 {
      margin: 24px 0 8px;
      font-size: var(--ha-font-size-l, 16px);
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .right > h2:first-child {
      margin-top: 0;
    }
    p {
      margin: 8px 0;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      cursor: pointer;
    }
    :focus {
      outline: none;
    }
    :focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }
    .secondary,
    .hint {
      color: var(--secondary);
    }
    .hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .loading {
      display: flex;
      justify-content: center;
      padding: 64px;
    }

    .places {
      display: flex;
      gap: 4px;
      padding: 4px;
      margin-bottom: 16px;
      border-radius: 28px;
      background: color-mix(
        in srgb,
        var(--primary-text-color, #212121) 8%,
        transparent
      );
    }
    .places button {
      flex: 1;
      min-width: 0;
      min-height: 48px;
      padding: 4px;
      border-radius: 24px;
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .places [aria-checked="true"] {
      background: color-mix(in srgb, var(--accent) 26%, var(--card));
      box-shadow: 0 1px 3px rgb(0 0 0 / 28%);
    }
    .count {
      display: inline-block;
      min-width: 20px;
      margin-inline-start: 2px;
      padding: 0 6px;
      border-radius: 10px;
      font-size: 12px;
      line-height: 20px;
      background: color-mix(in srgb, var(--accent) 26%, transparent);
    }

    .picture {
      position: relative;
      /* The whole picture, whatever its shape: never cut, never larger than the screen. */
      width: min(100%, calc(66vh * var(--ratio)));
      aspect-ratio: var(--ratio);
      margin: 0 auto;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    /* Two fingers are for the zoom, one still scrolls the page. */
    .picture {
      touch-action: pan-x pan-y;
    }
    .sheet {
      position: relative;
      width: calc(100% * var(--scale));
      aspect-ratio: var(--ratio);
    }
    .picture.zoomed {
      overflow: auto;
      scrollbar-width: none;
      border-radius: var(--radius);
    }
    .picture.zoomed::-webkit-scrollbar {
      display: none;
    }
    .tools {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      margin-top: 4px;
    }
    .level {
      min-width: 72px;
      min-height: 48px;
      border-radius: 24px;
      font-variant-numeric: tabular-nums;
    }
    .level:disabled,
    .icon-button:disabled {
      color: var(--disabled-text-color, #9e9e9e);
      cursor: default;
    }
    .full-button {
      margin-inline-start: 16px;
    }

    .stage[popover] {
      position: fixed;
      inset: 0;
      display: flex;
      flex-direction: column;
      width: 100%;
      max-width: none;
      height: 100%;
      max-height: none;
      margin: 0;
      padding: var(--safe-area-inset-top, 0px) var(--safe-area-inset-right, 0px)
        var(--safe-area-inset-bottom, 0px) var(--safe-area-inset-left, 0px);
      border: 0;
      color: inherit;
      background: var(--primary-background-color, #fafafa);
      overflow: hidden;
    }
    [popover] .frame {
      flex: 1;
      min-height: 0;
      container-type: size;
    }
    [popover] .picture {
      display: grid;
      place-content: safe center;
      width: 100%;
      height: 100%;
      padding: 24px;
      aspect-ratio: auto;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      border-radius: 0;
    }
    [popover] .picture.placing {
      box-shadow: inset 0 0 0 4px var(--accent);
    }
    [popover] .sheet {
      width: calc(
        min(100cqw - 48px, (100cqh - 48px) * var(--ratio)) * var(--scale)
      );
    }
    [popover] .banner {
      margin: 0;
      border-radius: 0;
    }
    [popover] .hint {
      margin: 0 16px 12px;
    }
    [popover] .selected-card {
      width: min(560px, 100% - 16px);
      margin: 4px auto 8px;
    }

    .picture.editable:not(.waiting) {
      cursor: pointer;
    }
    .picture.placing {
      cursor: crosshair;
      border-radius: var(--radius);
      box-shadow: 0 0 0 4px var(--accent);
    }
    .drawing,
    .photo,
    .message {
      border-radius: var(--radius);
      overflow: hidden;
    }
    .photo {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 100%;
      padding: 24px;
      text-align: center;
      background: var(--card);
      border: 1px dashed var(--border);
    }

    .marker {
      position: absolute;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      padding: 0;
      margin: -24px 0 0 -24px;
      border-radius: 50%;
      z-index: 1;
    }
    .editable .marker {
      cursor: grab;
      /* Only here: the page scrolls from everywhere else. */
      touch-action: none;
    }
    .placing .marker {
      cursor: inherit;
      opacity: 0.6;
      touch-action: auto;
    }
    .number {
      flex: none;
      display: grid;
      place-items: center;
      min-width: 34px;
      height: 34px;
      padding: 0 6px;
      border-radius: 17px;
      font-size: 16px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #fff;
      background: #16222e;
      border: 2px solid #fff;
      box-shadow:
        0 0 0 1px rgb(0 0 0 / 45%),
        0 2px 6px rgb(0 0 0 / 45%);
      transition:
        transform 120ms,
        background-color 120ms;
    }
    .marker.selected {
      z-index: 2;
    }
    .marker.selected .number {
      color: #16222e;
      background: #ffd54f;
      transform: scale(1.18);
    }
    .marker.dragged {
      z-index: 3;
      cursor: grabbing;
    }
    .marker.dragged .number {
      transform: scale(1.35);
    }
    .marker:focus-visible {
      outline: 3px solid #fff;
      outline-offset: -1px;
      box-shadow: 0 0 0 6px #16222e;
    }

    .alert,
    ha-alert {
      display: block;
      margin: 12px 0;
    }
    .alert {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 8px 8px 16px;
      border-radius: var(--radius);
      background: color-mix(
        in srgb,
        var(--warning-color, #ffa600) 20%,
        transparent
      );
    }
    .alert.error {
      background: color-mix(
        in srgb,
        var(--error-color, #db4437) 18%,
        transparent
      );
    }
    .banner,
    .busy {
      margin: 12px 0;
      padding: 8px 8px 8px 16px;
      border-radius: var(--radius);
    }
    .banner {
      margin-top: 0;
      background: var(--tint);
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .banner .actions {
      padding: 0;
    }
    .banner > span {
      display: block;
      padding-top: 8px;
    }
    .busy {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .busy {
      min-height: 48px;
      background: var(--tint);
    }
    .hint {
      text-align: center;
    }

    .card {
      overflow: hidden;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .selected-card {
      margin-top: 12px;
    }
    .card li + li {
      border-top: 1px solid var(--border);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 56px;
      padding: 4px 8px 4px 16px;
      text-align: start;
    }
    button.row:focus-visible {
      outline-offset: -3px;
    }
    .row.current {
      background: var(--tint);
    }
    .row .text {
      flex: 1;
      min-width: 0;
    }
    .name,
    .text .secondary {
      display: block;
      overflow-wrap: anywhere;
    }
    .name {
      font-size: var(--ha-font-size-l, 16px);
    }
    .icon-button {
      flex: none;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      padding: 0;
      border-radius: 50%;
    }
    .icon {
      width: 24px;
      height: 24px;
      fill: currentColor;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 4px 8px;
      padding: 4px 8px 8px;
    }
    .actions.start {
      justify-content: center;
      padding: 0;
    }
    .photo-actions {
      margin-top: 16px;
      text-align: center;
    }
    /* Without a touch screen, "take" would only open the files. */
    @media not all and (any-pointer: coarse) {
      .camera-only {
        display: none;
      }
    }

    .button {
      min-height: 48px;
      padding: 0 16px;
      border-radius: 24px;
      font-weight: var(--ha-font-weight-medium, 500);
      /* Darker or lighter than the accent: readable on every card. */
      color: color-mix(
        in srgb,
        var(--accent) 68%,
        var(--primary-text-color, #212121)
      );
    }
    .button.accent {
      color: var(--text-primary-color, #fff);
      background: color-mix(in srgb, var(--accent) 82%, #000);
    }
    .button.danger {
      color: #fff;
      background: color-mix(in srgb, var(--error-color, #db4437) 86%, #000);
    }
    .button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    @media (hover: hover) {
      .button.plain:not(:disabled):hover,
      .icon-button:not(:disabled):hover,
      .level:not(:disabled):hover,
      button.row:not(.current):hover {
        background: color-mix(in srgb, var(--accent) 10%, transparent);
      }
    }

    .choices {
      margin: 0 -8px;
    }
    .choices .row {
      border-radius: var(--radius);
    }
    .preview {
      display: block;
      max-width: 100%;
      max-height: 36vh;
      margin: 0 auto 12px;
      border-radius: var(--radius);
    }

    .spinner {
      flex: none;
      width: 24px;
      height: 24px;
      border: 3px solid var(--tint);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: turn 1s linear infinite;
    }
    @keyframes turn {
      to {
        transform: rotate(1turn);
      }
    }

    @container (min-width: 760px) {
      .places {
        max-width: 480px;
      }
      .columns {
        display: grid;
        grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr);
        grid-template-rows: auto 1fr;
        column-gap: 24px;
        align-items: start;
      }
      .right {
        grid-column: 2;
        grid-row: 1 / span 2;
      }
    }
    @container (max-width: 759px) {
      .right > h2:first-child {
        margin-top: 24px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .number {
        transition: none;
      }
      .spinner {
        animation-duration: 6s;
      }
    }
  `];function Ho(i){return i>1.04?Math.min(6,i):1}function Do(i,n){let e=n===0?i:i*16;return Math.exp(-Math.max(-60,Math.min(60,e))/150)}function ks(i,n){return{clientX:(i.clientX+n.clientX)/2,clientY:(i.clientY+n.clientY)/2,distance:Math.hypot(i.clientX-n.clientX,i.clientY-n.clientY)}}function xs(i,n){return{x:n.width>0?(i.clientX-n.left)/n.width:.5,y:n.height>0?(i.clientY-n.top)/n.height:.5}}function Fo(i,n,e){return{left:e.left+n.x*e.width-i.clientX,top:e.top+n.y*e.height-i.clientY}}var Cn=class{constructor(n,e){this.host=n;this.onPinch=e;this.scale=1;this.endedAt=-1/0;this.anchor=null;this.pinch=null;this.pan=null;this.onWheel=n=>{n.ctrlKey&&(n.preventDefault(),this.by(Do(n.deltaY,n.deltaMode),n))};this.onTouchStart=n=>{let[e,t]=n.touches,{sheet:r}=this;if(n.touches.length!==2||!e||!t||!r){this.pinch=null;return}n.cancelable&&n.preventDefault(),this.onPinch();let s=ks(e,t);this.pinch={distance:Math.max(1,s.distance),scale:this.scale,part:xs(s,r.getBoundingClientRect())}};this.onTouchMove=n=>{let[e,t]=n.touches,{pinch:r}=this;if(!r||!e||!t)return;n.cancelable&&n.preventDefault();let s=ks(e,t);this.set(r.scale*s.distance/r.distance,s,r.part)};this.onTouchEnd=n=>{this.pinch&&(this.pinch=null,this.endedAt=n.timeStamp)};this.onPointerDown=n=>{n.pointerType!=="mouse"||n.button!==0||this.scale!==1&&(this.pan={pointerId:n.pointerId,x:n.clientX,y:n.clientY,moved:!1})};this.onPointerMove=n=>{let{pan:e,window:t}=this;if(!t||e?.pointerId!==n.pointerId)return;let r=e.x-n.clientX,s=e.y-n.clientY;if(!e.moved){if(Math.hypot(r,s)<6)return;t.setPointerCapture(n.pointerId),e.moved=!0}t.scrollBy({left:r,top:s,behavior:"instant"}),e.x=n.clientX,e.y=n.clientY};this.onPointerEnd=n=>{this.pan?.pointerId===n.pointerId&&(this.pan.moved&&(this.endedAt=n.timeStamp),this.pan=null)}}get window(){return this.host.renderRoot.querySelector(".picture")}get sheet(){return this.host.renderRoot.querySelector(".sheet")}reset(){this.scale=1,this.anchor=this.pinch=this.pan=null}by(n,e){let{window:t,sheet:r}=this;if(!t||!r)return;let s=t.getBoundingClientRect(),a=e??{clientX:s.left+s.width/2,clientY:s.top+s.height/2};this.set(this.scale*n,a,xs(a,r.getBoundingClientRect()))}set(n,e,t){this.scale=Ho(n),this.anchor={at:e,part:t},this.host.requestUpdate()}updated(){let{anchor:n,window:e,sheet:t}=this;this.anchor=null,!(!n||!e||!t)&&e.scrollBy({...Fo(n.at,n.part,t.getBoundingClientRect()),behavior:"instant"})}};var zn={trunk:"trunkPlaceTrunk",car:"trunkPlaceCar",roofBox:"trunkPlaceRoofBox"},Uo={trunk:"trunkDrawingTrunk",car:"trunkDrawingCar",roofBox:"trunkDrawingRoofBox"},_o={tooLarge:"trunkErrorTooLarge",unreadable:"trunkErrorUnreadable",refused:"trunkErrorRefused",notSent:"trunkErrorNotSent",notDeleted:"trunkErrorNotDeleted"},Bo={preparing:"trunkPhotoPreparing",sending:"trunkPhotoSending",deleting:"trunkPhotoDeleting"},Vo="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z",qo="M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z",Wo=600,Ko=100,ir=class extends C{constructor(){super();this.photo=new $n(()=>this.requestUpdate());this.zoom=new Cn(this,()=>this.drag=null);this.photoId=null;this.order=[];this.dragEndedAt=-1/0;this.wantsFocus=null;this.onChange=()=>{this.photo.retry(),this.requestUpdate()};this.onEscape=e=>{if(!(e.key!=="Escape"||this.dialog)){if(this.drag)this.drag=null;else if(this.nudge)this.dropNudge();else if(this.mode.kind!=="idle")this.mode=Y;else if(this.isFull)this.leaveFull();else return;e.stopPropagation()}};this.onTabKey=e=>{let t={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!t)return;e.preventDefault();let r=(Ge.indexOf(this.place)+t+Ge.length)%Ge.length;this.show(Ge[r]??"trunk"),this.updateComplete.then(()=>this.renderRoot.querySelector("[role=radio][aria-checked=true]")?.focus())};this.onPictureClick=e=>{if(!this.canWrite||this.isAfterMove(e))return;if(!e.target.closest(".sheet")){this.mode.kind==="selected"&&(this.mode=Y);return}let t=this.box,r=t&&tr(e.clientX,e.clientY,t);r&&(this.mode.kind==="placing"?this.put(this.mode.id,r,!1):this.mode.kind==="selected"?this.mode=Y:this.snapshot&&_t(this.snapshot).length>0&&this.openDialog({kind:"choose",at:r}))};this.onPictureKey=e=>{if(!(e.ctrlKey||e.metaKey||e.altKey)){if(e.key==="+"||e.key==="=")this.zoom.by(1.5);else if(e.key==="-")this.zoom.by(1/1.5);else if(e.key==="0")this.zoom.by(0);else return;e.preventDefault()}};this.onPointerMove=e=>{let{box:t,drag:r}=this;!t||r?.pointerId!==e.pointerId||(this.drag=ms(r,e.clientX,e.clientY,t))};this.onPointerUp=e=>{this.onPointerMove(e);let{drag:t}=this;t?.pointerId===e.pointerId&&(t.moved&&(this.dragEndedAt=e.timeStamp,this.write(r=>r.place(t.id,this.place,t.at.x,t.at.y))),this.drag=null)};this.onPointerLost=e=>{this.drag?.pointerId===e.pointerId&&(this.drag=null)};this.sendNudge=()=>{let{nudge:e}=this;this.dropNudge(),e&&this.write(t=>t.place(e.id,this.place,e.at.x,e.at.y))};this.onDialogClosed=()=>{let e=this.afterDialog;this.closeDialog(),e?.()};this.onBack=()=>{ws()||this.leaveFull()};this.t=e=>e,this.place="trunk",this.mode=Y,this.drag=null,this.nudge=null,this.busy=null,this.error=null,this.dialog=null,this.ratio=null,this.announcement="",this.isFull=!1}static{this.styles=bs}static{this.properties={hass:{attribute:!1},list:{attribute:!1},lists:{attribute:!1},t:{attribute:!1},suitcaseId:{attribute:!1},place:{state:!0},mode:{state:!0},drag:{state:!0},nudge:{state:!0},busy:{state:!0},error:{state:!0},dialog:{state:!0},ratio:{state:!0},announcement:{state:!0},isFull:{state:!0}}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.onEscape),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.onEscape),this.leaveFull(),this.sendNudge(),this.closeDialog(),this.drag=null,this.zoom.reset(),this.listen(void 0),this.photo.stop(),this.photoId=null}get snapshot(){return this.list?.snapshot??null}get canWrite(){return this.list?.info.canWrite??!1}listen(e){this.listened?.removeEventListener("change",this.onChange),this.listened?.removeEventListener("status",this.onChange),this.listened=e,e?.addEventListener("change",this.onChange),e?.addEventListener("status",this.onChange)}willUpdate(e){this.isConnected&&this.listened!==this.list&&(this.listened&&(this.sendNudge(),this.closeDialog(),this.mode=Y,this.drag=null,this.busy=null,this.error=null,this.shown=void 0,this.zoom.reset()),this.listen(this.list));let{snapshot:t}=this;if(t){if(e.has("suitcaseId")&&(this.shown=void 0),this.suitcaseId&&this.shown!==this.suitcaseId){this.shown=this.suitcaseId;let r=wt(t,this.suitcaseId);r?(this.show(r.place),this.mode={kind:"selected",id:this.suitcaseId}):this.canWrite&&(this.mode={kind:"placing",id:this.suitcaseId})}if(this.mode=fs(this.mode,t,this.place,this.canWrite),this.drag&&!(this.canWrite&&nr(t,this.drag.id,this.place))&&(this.drag=null),this.nudge&&!(this.canWrite&&nr(t,this.nudge.id,this.place))&&this.dropNudge(),this.dialog&&!this.canWrite&&this.closeDialog(),this.isConnected){let r=(this.place==="trunk"?t.photos.trunk?.id:null)??null;r!==this.photoId&&(this.photoId=r,this.ratio=null,this.zoom.reset()),this.photo.show(this.list??null,r)}}}updated(){if(this.updateFull(),this.zoom.updated(),this.wantsFocus&&this.markerOf(this.wantsFocus)){let e=this.markerOf(this.wantsFocus);this.wantsFocus=null,e?.focus()}this.nudge&&this.reveal(this.nudge.id)}show(e){e!==this.place&&(this.sendNudge(),this.drag=null,this.mode.kind==="selected"&&(this.mode=Y),this.place=e,this.error=null,this.zoom.reset())}markerOf(e){return[...this.renderRoot.querySelectorAll(".marker")].find(t=>t.dataset.id===e)}reveal(e){this.zoom.scale>1&&this.markerOf(e)?.scrollIntoView({block:"nearest",inline:"nearest"})}startPlacing(e){this.sendNudge(),this.mode={kind:"placing",id:e},this.updateComplete.then(()=>{this.renderRoot.querySelector(".banner")?.focus({preventScroll:!0}),this.renderRoot.querySelector(".picture")?.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})})}put(e,t,r){let{snapshot:s}=this,a=s&&Ye(s).find(o=>o.id===e);!a||!this.canWrite||this.write(o=>o.place(e,this.place,t.x,t.y))&&(this.mode={kind:"selected",id:e},this.announcement=this.t("trunkDone",{name:a.name}),r&&(this.wantsFocus=e))}unplace(e){let{list:t}=this;if(!t||!this.canWrite)return;let{suitcase:r,place:s,x:a,y:o}=e;if(this.dropNudge(),!this.write(()=>t.unplace(r.id)))return;this.mode=Y;let l=this.t("trunkRemoved",{name:r.name});this.announcement=l,this.toast({message:l,undo:()=>{this.write(()=>t.place(r.id,s,a,o))}}),this.updateComplete.then(()=>this.renderRoot.querySelector(".picture")?.focus({preventScroll:!0}))}write(e){if(!this.listened)return!1;try{return e(this.listened),!0}catch(t){if(!(t instanceof $))throw t;return this.toast({message:this.t("trunkErrorNotSaved")}),!1}}toast(e){this.leaveFull(),this.fire("sl-toast",e)}select(e){this.mode={kind:"selected",id:e},this.reveal(e)}open(e){let t=this.snapshot?.loose?.some(r=>r.id===e);this.fire("sl-navigate",{path:`${t?"items":"suitcases"}/${e}`})}fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}get box(){return this.renderRoot.querySelector(".sheet")?.getBoundingClientRect()??null}isAfterMove(e){let t=Math.max(this.dragEndedAt,this.zoom.endedAt);return e.timeStamp-t<Ko}onMarkerClick(e,t){this.mode.kind!=="placing"&&(e.stopPropagation(),!(e.detail>0&&this.isAfterMove(e))&&(this.mode.kind==="selected"&&this.mode.id===t?this.mode=Y:this.select(t)))}onPointerDown(e,t){let{box:r}=this;!r||!this.canWrite||this.drag||!e.isPrimary||e.button!==0||this.mode.kind!=="placing"&&(this.sendNudge(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId),this.drag=us(t,e,r))}onMarkerKey(e,t){if(!this.canWrite||this.drag||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault(),this.unplace(t);return}let{id:r,name:s}=t.suitcase;this.nudge&&this.nudge.id!==r&&this.sendNudge();let a=cs(this.nudge?.at??t,e.key,e.shiftKey);a&&(e.preventDefault(),this.nudge={id:r,at:a},this.announcement=this.t("trunkPosition",{name:s,x:Math.round(a.x*100),y:Math.round(a.y*100)}),clearTimeout(this.nudgeTimer),this.nudgeTimer=setTimeout(()=>this.sendNudge(),Wo))}dropNudge(){clearTimeout(this.nudgeTimer),this.nudge=null}positionOf(e){let{id:t}=e.suitcase;return this.drag?.id===t?this.drag.at:this.nudge?.id===t?this.nudge.at:e}pick(e){this.renderRoot.querySelector(`#${e}`)?.click()}async onFile(e){let t=e.target,r=t.files?.[0];t.value="";let{list:s}=this;if(!r||!s||this.busy)return;this.busy="preparing",this.error=null;let a=URL.createObjectURL(r),o=!1;try{if(await ys(r,a),s!==this.list||!this.isConnected)return;let{snapshot:l}=this;l&&xt(l,"trunk").length>0?(this.openDialog({kind:"keep",photo:r,preview:a}),o=!0):await this.send(r,!0)}catch(l){s===this.list&&(this.error=rr(l))}finally{o||URL.revokeObjectURL(a),s===this.list&&this.busy==="preparing"&&(this.busy=null)}}async send(e,t){await this.run("sending",rr,r=>r.setPhoto("trunk",e,t))}async deletePhoto(){await this.run("deleting",()=>"notDeleted",e=>e.deletePhoto("trunk"))}async run(e,t,r){let{list:s}=this;if(!(!s||!this.canWrite)){this.busy=e,this.error=null;try{await r(s)}catch(a){s===this.list&&(this.error=t(a))}finally{s===this.list&&(this.busy=null)}}}openDialog(e){this.closeDialog(),this.dialog=e}closeDialog(){this.dialog?.kind==="keep"&&URL.revokeObjectURL(this.dialog.preview),this.dialog=null,this.afterDialog=void 0}answer(e){this.afterDialog=e,this.renderRoot.querySelector("sl-dialog")?.close()}enterFull(){this.isFull||(this.isFull=!0,history.pushState({...history.state,slTrunkFull:!0},""),window.addEventListener("popstate",this.onBack))}leaveFull(){this.isFull&&(this.isFull=!1,window.removeEventListener("popstate",this.onBack),ws()&&history.back())}updateFull(){let e=this.renderRoot.querySelector(".stage");!e||e.hasAttribute("popover")===this.isFull||(this.zoom.reset(),this.isFull?(e.setAttribute("popover","manual"),e.showPopover()):e.removeAttribute("popover"),this.requestUpdate(),e.querySelector(".full-button")?.focus({preventScroll:!0}))}render(){let{snapshot:e}=this;if(!e)return d`<div class="loading">${this.spinner()}</div>`;let t=xt(e,this.place),{kind:r}=this.photo.state,s=r==="coming"||r==="unreadable";return d`
      <div class="page">
        <div ?inert=${this.isFull}>${this.renderPlaces(e)}</div>
        <div class="columns">
          <section class="left" aria-label=${this.t(zn[this.place])}>
            <div class="stage">
              ${this.renderBanner(e)}
              <div class="frame">${this.renderPicture(t)}</div>
              ${this.renderTools()} ${this.renderSelected(e)}
              <div class="hidden" role="status">${this.announcement}</div>
            </div>
            ${this.renderPhotoStatus()}
            ${s?this.renderPhotoActions(e):u}
          </section>
          <section class="right" ?inert=${this.isFull}>
            ${this.renderLists(e,t)}
          </section>
          ${s?u:this.renderPhotoActions(e)}
        </div>
        ${this.renderDialog(e)}
      </div>
    `}spinner(){return N("ha-spinner")?d`<ha-spinner size="small"></ha-spinner>`:d`<span class="spinner"></span>`}button(e,t,r={}){let{kind:s="plain",name:a,disabled:o=!1,slot:l}=r;if(!a)return E({label:e,onClick:t,look:s==="plain"?"plain":"accent",danger:s==="danger",disabled:o,...l&&{slot:l}});let c=d`<span aria-hidden="true">${e}</span
      ><span class="hidden">${a}</span>`;return N("ha-button")?d`<ha-button
          .appearance=${"plain"}
          .variant=${"brand"}
          .disabled=${o}
          @click=${t}
          >${c}</ha-button
        >`:d`<button
          type="button"
          class="button plain"
          ?disabled=${o}
          @click=${t}
        >
          ${c}
        </button>`}renderPlaces(e){return d`<div
      class="places"
      role="radiogroup"
      aria-label=${this.t("trunkPlaces")}
      @keydown=${this.onTabKey}
    >
      ${Ge.map(t=>{let r=xt(e,t).length,s=t===this.place;return d`<button
          type="button"
          role="radio"
          aria-checked=${s}
          tabindex=${s?0:-1}
          @click=${()=>this.show(t)}
        >
          ${this.t(zn[t])}${r?d` <span class="count">${r}</span>`:u}
        </button>`})}
    </div>`}renderBanner(e){let{mode:t}=this;if(t.kind!=="placing")return u;let r=Ye(e).find(s=>s.id===t.id);return r?d`<div
      class="banner"
      role="group"
      tabindex="-1"
      aria-labelledby="putting"
    >
      <span id="putting"
        >${this.t("trunkPutting",{name:r.name})}</span
      >
      <div class="actions">
        ${this.button(this.t("trunkCancel"),()=>this.mode=Y)}
        ${this.isPictureReady?this.button(this.t("trunkPutMiddle"),()=>this.put(r.id,{x:.5,y:.5},!0)):u}
      </div>
    </div>`:u}get isPictureReady(){let{kind:e}=this.photo.state;return e==="none"||e==="ready"&&this.ratio!==null}renderPicture(e){let{state:t}=this.photo,r=this.isPictureReady,s=this.drag?hs(this.order,e):e;this.order=s.map(o=>o.suitcase.id);let a=t.kind==="ready"&&this.ratio||os;return d`<div
      class=${He({picture:!0,placing:this.mode.kind==="placing",waiting:!r,zoomed:this.zoom.scale>1,editable:this.canWrite})}
      style="--ratio: ${a}; --scale: ${this.zoom.scale}"
      role="group"
      tabindex="-1"
      aria-label=${this.t("trunkPicture",{place:this.t(zn[this.place])})}
      @click=${r?this.onPictureClick:u}
      @keydown=${r?this.onPictureKey:u}
      @wheel=${r?this.zoom.onWheel:u}
      @touchstart=${r?this.zoom.onTouchStart:u}
      @touchmove=${this.zoom.onTouchMove}
      @touchend=${this.zoom.onTouchEnd}
      @touchcancel=${this.zoom.onTouchEnd}
      @pointerdown=${this.zoom.onPointerDown}
      @pointermove=${this.zoom.onPointerMove}
      @pointerup=${this.zoom.onPointerEnd}
      @pointercancel=${this.zoom.onPointerEnd}
    >
      <div class="sheet">
        ${this.renderBackground()}
        ${r?Ze(s,o=>o.suitcase.id,o=>this.renderMarker(o)):u}
        <span id="help" hidden>${this.t("trunkMarkerHelp")}</span>
      </div>
    </div>`}renderTools(){if(!this.isPictureReady)return u;let{scale:e}=this.zoom,t=this.t(this.isFull?"trunkFullExit":"trunkFull"),r=this.isFull?qo:Vo,s=()=>this.isFull?this.leaveFull():this.enterFull();return d`<div class="tools">
      ${K({icon:"minus",label:this.t("trunkZoomOut"),disabled:e===1,onClick:()=>this.zoom.by(1/1.5)})}
      <button
        type="button"
        class="level"
        title=${this.t("trunkZoomReset")}
        ?disabled=${e===1}
        @click=${()=>this.zoom.by(0)}
      >
        <span class="hidden">${this.t("trunkZoomReset")}, </span>${this.t("trunkZoomLevel",{percent:Math.round(e*100)})}
      </button>
      ${K({icon:"plus",label:this.t("trunkZoomIn"),disabled:e>=6,onClick:()=>this.zoom.by(1.5)})}
      ${N("ha-icon-button")?d`<ha-icon-button
              class="full-button"
              .path=${r}
              .label=${t}
              @click=${s}
            ></ha-icon-button>`:d`<button
              type="button"
              class="icon-button full-button"
              title=${t}
              aria-label=${t}
              @click=${s}
            >
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d=${r} />
              </svg>
            </button>`}
    </div>`}renderBackground(){let{state:e}=this.photo;switch(e.kind){case"none":return d`<svg
          class="drawing"
          viewBox="0 0 1600 1200"
          role="img"
          aria-label=${this.t(Uo[this.place])}
        >
          ${ds[this.place]}
        </svg>`;case"ready":return d`<img
          class="photo"
          src=${e.url}
          alt=${this.t("trunkPhoto")}
          draggable="false"
          @load=${t=>{let r=t.target;this.ratio=r.naturalWidth/r.naturalHeight||null}}
          @error=${()=>this.photo.fail(e.url)}
        />`;case"coming":return d`<div class="message" role="status">
          ${this.spinner()}
          <strong>${this.t("trunkPhotoComing")}</strong>
          ${e.isLate?d`<span
                  >${this.t(this.canWrite?"trunkPhotoLate":"trunkPhotoLateReader")}</span
                >`:u}
        </div>`;case"unreadable":return d`<div class="message" role="status">
          <strong>${this.t("trunkPhotoBroken")}</strong>
          ${this.canWrite?d`<span>${this.t("trunkPhotoBrokenHint")}</span>`:u}
        </div>`}}renderMarker(e){let{suitcase:t,number:r}=e,{x:s,y:a}=this.positionOf(e),o=this.mode.kind==="selected"&&this.mode.id===t.id;return d`<button
      type="button"
      class=${He({marker:!0,selected:o,dragged:this.drag?.id===t.id&&this.drag.moved})}
      data-id=${t.id}
      style="left: ${s*100}%; top: ${a*100}%"
      aria-label=${this.t("trunkMarker",{number:r,name:t.name})}
      aria-pressed=${o}
      aria-describedby=${this.canWrite?"help":u}
      @click=${l=>this.onMarkerClick(l,t.id)}
      @pointerdown=${l=>this.onPointerDown(l,e)}
      @pointermove=${this.onPointerMove}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerLost}
      @lostpointercapture=${this.onPointerLost}
      @keydown=${l=>this.onMarkerKey(l,e)}
      @blur=${this.sendNudge}
    >
      <span class="number">${r}</span>
    </button>`}renderSelected(e){let{mode:t}=this,r=t.kind==="selected"?wt(e,t.id):void 0;if(!r){if(!this.canWrite||!this.isPictureReady||t.kind==="placing"||!Ye(e).length)return u;let c=xt(e,this.place).length===0;return c&&_t(e).length===0?u:d`<p class="hint">
        ${this.t(c?"trunkHint":"trunkHintMove")}
      </p>`}let{suitcase:s,number:a}=r,o=e.loose?.some(({id:c})=>c===s.id)??!1,l=e.items.flatMap(c=>c.packed).filter(c=>c.suitcase.id===s.id).reduce((c,p)=>c+p.quantity,0);return d`<div
      class="card selected-card"
      role="group"
      aria-label=${s.name}
    >
      <div class="row">
        <span class="number" aria-hidden="true">${a}</span>
        <span class="text">
          <span class="name">${s.name}</span>
          ${o?u:d`<span class="secondary"
                  >${l?this.t("trunkContents",{count:l}):this.t("trunkEmpty")}</span
                >`}
        </span>
        ${K({icon:"close",label:this.t("trunkClose"),onClick:()=>this.mode=Y})}
      </div>
      <div class="actions">
        ${this.canWrite?d`${this.button(this.t("trunkRemove"),()=>this.unplace(r))}
              ${this.button(this.t("trunkMove"),()=>this.startPlacing(s.id),{disabled:!this.isPictureReady})}`:u}
        ${this.button(this.t(o?"trunkOpenLoose":"trunkOpen"),()=>this.open(s.id),{kind:"main"})}
      </div>
    </div>`}renderPhotoStatus(){return this.place!=="trunk"?u:d`
      ${this.error?Pe({type:"error",text:this.t(_o[this.error]),action:this.button(this.t("trunkClose"),()=>this.error=null,{slot:"action"})}):u}
      ${this.busy?d`<div class="busy" role="status">
              ${this.spinner()} ${this.t(Bo[this.busy])}
            </div>`:u}
    `}renderPhotoActions(e){if(this.place!=="trunk")return u;let t=e.photos.trunk!==void 0,r=this.busy!==null;return d`
      ${this.canWrite?d`<div class="photo-actions" ?inert=${this.isFull}>
              ${t?u:d`<p>${this.t("trunkPhotoOffer")}</p>`}
              <div class="actions start">
                <span class="camera-only"
                  >${this.button(this.t(t?"trunkPhotoTakeNew":"trunkPhotoTake"),()=>this.pick("camera"),{disabled:r})}</span
                >
                ${this.button(this.t(t?"trunkPhotoPickNew":"trunkPhotoPick"),()=>this.pick("library"),{disabled:r})}
                ${t?this.button(this.t("trunkPhotoDelete"),()=>this.openDialog({kind:"delete"}),{disabled:r}):u}
              </div>
              ${t?u:d`<p class="secondary">
                      ${this.t(this.list?.info.isRestricted?"trunkPhotoRestricted":"trunkPhotoEveryone")}
                    </p>`}
              <input
                id="camera"
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                @change=${s=>{this.onFile(s)}}
              />
              <input
                id="library"
                type="file"
                accept="image/*"
                hidden
                @change=${s=>{this.onFile(s)}}
              />
            </div>`:u}
    `}renderLists(e,t){if(!Ye(e).length)return d`<p class="hint">${this.t("trunkNoSuitcase")}</p>`;let r=_t(e),s=Ge.filter(a=>a!==this.place).flatMap(a=>xt(e,a));return d`
      <h2>${this.t("trunkPlaced")}</h2>
      ${ps(t).map(a=>Pe({type:"warning",text:this.t("trunkDuplicate",{number:a})}))}
      ${t.length?d`<ul class="card">
              ${t.map(({suitcase:a,number:o})=>{let l=this.mode.kind==="selected"&&this.mode.id===a.id;return d`<li>
                  <button
                    type="button"
                    class=${He({row:!0,current:l})}
                    aria-label=${this.t("trunkShow",{number:o,name:a.name})}
                    aria-pressed=${l}
                    @click=${()=>this.select(a.id)}
                  >
                    <span class="number">${o}</span>
                    <span class="text"
                      ><span class="name">${a.name}</span></span
                    >
                  </button>
                </li>`})}
            </ul>`:d`<p class="secondary">${this.t("trunkNonePlaced")}</p>`}
      <h2>${this.t("trunkUnplaced")}</h2>
      ${r.length?d`<ul class="card">
              ${r.map(a=>this.renderOther(a,a.location,"trunkPut","trunkPutLabel"))}
            </ul>`:d`<p class="secondary">${this.t("trunkAllPlaced")}</p>`}
      ${s.length?d`<h2>${this.t("trunkElsewhere")}</h2>
              <ul class="card">
                ${s.map(({suitcase:a,place:o,number:l})=>this.renderOther(a,this.t("trunkNumberIn",{place:this.t(zn[o]),number:l}),"trunkPutHere","trunkPutHereLabel"))}
              </ul>`:u}
    `}renderOther(e,t,r,s){let{id:a,name:o}=e,l=this.mode.kind==="placing"&&this.mode.id===a;return d`<li class=${He({row:!0,current:l})}>
      <span class="text">
        <span class="name">${o}</span>
        ${t?d`<span class="secondary">${t}</span>`:u}
      </span>
      ${this.canWrite?this.button(this.t(r),()=>this.startPlacing(a),{name:this.t(s,{name:o}),disabled:!this.isPictureReady}):u}
    </li>`}renderDialog(e){let{dialog:t}=this;if(!t)return u;let{heading:r,content:s,buttons:a}=this.dialogParts(t,e);return d`<sl-dialog
      .heading=${this.t(r)}
      @sl-closed=${this.onDialogClosed}
    >
      ${s}
      <div slot="footer" class="actions">
        ${this.button(this.t("trunkCancel"),()=>this.answer())} ${a}
      </div>
    </sl-dialog>`}dialogParts(e,t){switch(e.kind){case"choose":return{heading:"trunkChoose",content:d`<ul class="choices">
            ${_t(t).map(({id:r,name:s})=>d`<li>
                  <button
                    type="button"
                    class="row"
                    @click=${()=>this.answer(()=>this.put(r,e.at,!0))}
                  >
                    <span class="text"><span class="name">${s}</span></span>
                  </button>
                </li>`)}
          </ul>`,buttons:u};case"keep":{let r=s=>()=>this.answer(()=>{this.send(e.photo,s)});return{heading:"trunkKeepTitle",content:d`<img
              class="preview"
              src=${e.preview}
              alt=${this.t("trunkKeepPreview")}
            />
            <p>${this.t("trunkKeepBody")}</p>`,buttons:d`${this.button(this.t("trunkKeepNo"),r(!1))}
          ${this.button(this.t("trunkKeepYes"),r(!0),{kind:"main"})}`}}case"delete":return{heading:"trunkDeleteTitle",content:d`<p>${this.t("trunkDeleteBody")}</p>`,buttons:this.button(this.t("trunkDeleteYes"),()=>this.answer(()=>{this.deletePhoto()}),{kind:"danger"})}}}},ws=()=>history.state?.slTrunkFull===!0;customElements.get("sl-trunk")||customElements.define("sl-trunk",ir);var Ts={trunkPlaceTrunk:"Kofferraum",trunkPlaceCar:"Auto",trunkPlaceRoofBox:"Dachbox",trunkPlaces:"Wo sind die Koffer?",trunkDrawingTrunk:"Zeichnung eines offenen Kofferraums von hinten",trunkDrawingCar:"Zeichnung eines Autos von oben, vorne ist rechts",trunkDrawingRoofBox:"Zeichnung einer offenen Dachbox von oben, vorne ist rechts",trunkPhoto:"Foto vom Kofferraum",trunkPicture:"Pl\xE4tze: {place}",trunkHint:"Tippe im Bild auf den Platz eines Koffers.",trunkHintMove:"Ziehe eine Nummer, um sie zu verschieben.",trunkMarker:"Nummer {number}, {name}",trunkMarkerHelp:"Eingabetaste: Koffer ansehen. Pfeiltasten: verschieben, mit Umschalttaste schneller. Entf: entfernen.",trunkPlaced:"Hier platziert",trunkUnplaced:"Noch nicht platziert",trunkElsewhere:"Woanders platziert",trunkNonePlaced:"Hier ist noch kein Koffer.",trunkAllPlaced:"Alle Koffer haben einen Platz.",trunkNoSuitcase:"Kein Koffer in dieser Liste.",trunkNumberIn:"{place}, Nr. {number}",trunkPut:"Platzieren",trunkPutLabel:"\u201E{name}\u201C platzieren",trunkPutHere:"Hier platzieren",trunkPutHereLabel:"\u201E{name}\u201C hier platzieren",trunkPutting:"Tippe im Bild auf den Platz von \u201E{name}\u201C.",trunkPutMiddle:"In die Mitte setzen",trunkMove:"Platz \xE4ndern",trunkRemove:"Entfernen",trunkOpen:"Koffer \xF6ffnen",trunkOpenLoose:"Gegenstand ansehen",trunkShow:"Nummer {number} zeigen, {name}",trunkClose:"Schlie\xDFen",trunkCancel:"Abbrechen",trunkContents:"Eingepackte Teile: {count}",trunkEmpty:"Leer",trunkChoose:"Was kommt hierhin?",trunkDone:"\u201E{name}\u201C hat einen Platz.",trunkRemoved:"\u201E{name}\u201C hat keinen Platz mehr.",trunkPosition:"{name}: {x} % von links, {y} % von oben.",trunkDuplicate:"Die Nummer {number} ist mehrfach vergeben. Entferne einen dieser Koffer und platziere ihn neu.",trunkPhotoOffer:"Lieber ein echtes Foto?",trunkPhotoTake:"Foto aufnehmen",trunkPhotoPick:"Foto ausw\xE4hlen",trunkPhotoTakeNew:"Neues Foto aufnehmen",trunkPhotoPickNew:"Anderes Foto ausw\xE4hlen",trunkPhotoDelete:"Foto l\xF6schen",trunkPhotoEveryone:"Alle Benutzer dieses Home Assistant werden es sehen k\xF6nnen.",trunkPhotoRestricted:"Nur wer Zugriff auf diese Liste hat, sieht es.",trunkPhotoPreparing:"Foto wird vorbereitet \u2026",trunkPhotoSending:"Foto wird gesendet \u2026",trunkPhotoDeleting:"Foto wird gel\xF6scht \u2026",trunkPhotoComing:"Das Foto wird geladen \u2026",trunkPhotoLate:"Es erscheint nicht? Nimm ein neues: Die Nummern bleiben erhalten.",trunkPhotoLateReader:"Es kommt vielleicht von einem Ger\xE4t ohne Verbindung.",trunkPhotoBroken:"Dieses Foto kann nicht angezeigt werden.",trunkPhotoBrokenHint:"Nimm ein neues: Die Nummern bleiben erhalten.",trunkErrorTooLarge:"Dieses Foto ist zu gro\xDF: h\xF6chstens 50 MB.",trunkErrorUnreadable:"Dieses Foto ist nicht lesbar. W\xE4hle ein anderes.",trunkErrorRefused:"Home Assistant hat das Foto abgelehnt.",trunkErrorNotSent:"Das Foto wurde nicht gesendet. Pr\xFCfe die Verbindung und versuche es erneut.",trunkErrorNotDeleted:"Das Foto wurde nicht gel\xF6scht. Versuche es erneut.",trunkErrorNotSaved:"\xC4nderung nicht gespeichert. Versuche es sp\xE4ter erneut.",trunkKeepTitle:"Nummern behalten?",trunkKeepBody:"Sie bleiben an denselben Stellen, passen aber vielleicht nicht mehr zum neuen Foto.",trunkKeepPreview:"Neues Foto",trunkKeepYes:"Nummern behalten",trunkKeepNo:"Nummern entfernen",trunkDeleteTitle:"Foto l\xF6schen?",trunkDeleteBody:"Das ist endg\xFCltig. Stattdessen erscheint die Zeichnung, und die Nummern bleiben erhalten.",trunkDeleteYes:"L\xF6schen",trunkZoomIn:"Vergr\xF6\xDFern",trunkZoomOut:"Verkleinern",trunkZoomLevel:"{percent} %",trunkZoomReset:"Normale Gr\xF6\xDFe",trunkFull:"Ganzer Bildschirm",trunkFullExit:"Ganzen Bildschirm verlassen"};var Ps={trunkPlaceTrunk:"Maletero",trunkPlaceCar:"Coche",trunkPlaceRoofBox:"Cofre de techo",trunkPlaces:"\xBFD\xF3nde est\xE1n las maletas?",trunkDrawingTrunk:"Dibujo de un maletero abierto visto desde atr\xE1s",trunkDrawingCar:"Dibujo de un coche visto desde arriba, con la parte delantera a la derecha",trunkDrawingRoofBox:"Dibujo de un cofre de techo abierto visto desde arriba, con la parte delantera a la derecha",trunkPhoto:"Foto del maletero",trunkPicture:"Sitios: {place}",trunkHint:"Toca la imagen donde va una maleta.",trunkHintMove:"Arrastra un n\xFAmero para moverlo.",trunkMarker:"N\xFAmero {number}, {name}",trunkMarkerHelp:"Intro para ver la maleta, flechas para mover, May\xFAs y flechas para ir m\xE1s r\xE1pido, Supr para quitar.",trunkPlaced:"Colocadas aqu\xED",trunkUnplaced:"Todav\xEDa sin colocar",trunkElsewhere:"Colocadas en otro sitio",trunkNonePlaced:"Todav\xEDa no hay ninguna maleta aqu\xED.",trunkAllPlaced:"Todas las maletas tienen un sitio.",trunkNoSuitcase:"No hay ninguna maleta en esta lista.",trunkNumberIn:"{place}, n.\xBA {number}",trunkPut:"Colocar",trunkPutLabel:"Colocar \xAB{name}\xBB",trunkPutHere:"Colocar aqu\xED",trunkPutHereLabel:"Colocar \xAB{name}\xBB aqu\xED",trunkPutting:"Toca el sitio de \xAB{name}\xBB en la imagen.",trunkPutMiddle:"Poner en el centro",trunkMove:"Cambiar de sitio",trunkRemove:"Quitar",trunkOpen:"Abrir la maleta",trunkOpenLoose:"Ver el objeto",trunkShow:"Mostrar el n\xFAmero {number}, {name}",trunkClose:"Cerrar",trunkCancel:"Cancelar",trunkContents:"Unidades guardadas: {count}",trunkEmpty:"Vac\xEDa",trunkChoose:"\xBFQu\xE9 va aqu\xED?",trunkDone:"\xAB{name}\xBB tiene su sitio.",trunkRemoved:"\xAB{name}\xBB ya no tiene sitio.",trunkPosition:"{name}: {x} % desde la izquierda, {y} % desde arriba.",trunkDuplicate:"El n\xFAmero {number} se usa varias veces. Quita una de estas maletas y vuelve a colocarla.",trunkPhotoOffer:"\xBFPrefieres una foto de verdad?",trunkPhotoTake:"Hacer una foto",trunkPhotoPick:"Elegir una foto",trunkPhotoTakeNew:"Hacer otra foto",trunkPhotoPickNew:"Elegir otra foto",trunkPhotoDelete:"Eliminar la foto",trunkPhotoEveryone:"Todos los usuarios de este Home Assistant podr\xE1n verla.",trunkPhotoRestricted:"Solo la ver\xE1n las personas con acceso a esta lista.",trunkPhotoPreparing:"Preparando la foto\u2026",trunkPhotoSending:"Enviando la foto\u2026",trunkPhotoDeleting:"Eliminando la foto\u2026",trunkPhotoComing:"La foto est\xE1 llegando\u2026",trunkPhotoLate:"\xBFNo aparece? Pon otra: los n\xFAmeros se conservan.",trunkPhotoLateReader:"Puede que venga de un dispositivo sin conexi\xF3n.",trunkPhotoBroken:"No se puede mostrar esta foto.",trunkPhotoBrokenHint:"Pon otra: los n\xFAmeros se conservan.",trunkErrorTooLarge:"Esta foto ocupa demasiado: 50 MB como m\xE1ximo.",trunkErrorUnreadable:"No se puede leer esta foto. Elige otra.",trunkErrorRefused:"Home Assistant ha rechazado la foto.",trunkErrorNotSent:"La foto no se ha enviado. Comprueba la conexi\xF3n y vuelve a intentarlo.",trunkErrorNotDeleted:"La foto no se ha eliminado. Vuelve a intentarlo.",trunkErrorNotSaved:"Cambio no guardado. Vuelve a intentarlo m\xE1s tarde.",trunkKeepTitle:"\xBFConservar los n\xFAmeros?",trunkKeepBody:"Se quedan en los mismos sitios, que quiz\xE1 ya no coincidan con la nueva foto.",trunkKeepPreview:"Nueva foto",trunkKeepYes:"Conservar los n\xFAmeros",trunkKeepNo:"Quitar los n\xFAmeros",trunkDeleteTitle:"\xBFEliminar la foto?",trunkDeleteBody:"Es definitivo. El dibujo ocupa su lugar y los n\xFAmeros se conservan.",trunkDeleteYes:"Eliminar",trunkZoomIn:"Acercar",trunkZoomOut:"Alejar",trunkZoomLevel:"{percent} %",trunkZoomReset:"Tama\xF1o normal",trunkFull:"Pantalla completa",trunkFullExit:"Salir de la pantalla completa"};var Es={trunkPlaceTrunk:"Bagagliaio",trunkPlaceCar:"Auto",trunkPlaceRoofBox:"Box da tetto",trunkPlaces:"Dove sono le valigie?",trunkDrawingTrunk:"Disegno di un bagagliaio aperto visto da dietro",trunkDrawingCar:"Disegno di un'auto vista dall'alto, con la parte anteriore a destra",trunkDrawingRoofBox:"Disegno di un box da tetto aperto visto dall'alto, con la parte anteriore a destra",trunkPhoto:"Foto del bagagliaio",trunkPicture:"Posti: {place}",trunkHint:"Tocca l'immagine nel posto di una valigia.",trunkHintMove:"Trascina un numero per spostarlo.",trunkMarker:"Numero {number}, {name}",trunkMarkerHelp:"Invio per vedere la valigia, frecce per spostare, Maiusc e frecce per andare pi\xF9 veloce, Canc per togliere.",trunkPlaced:"Posizionate qui",trunkUnplaced:"Non ancora posizionate",trunkElsewhere:"Posizionate altrove",trunkNonePlaced:"Ancora nessuna valigia qui.",trunkAllPlaced:"Tutte le valigie hanno un posto.",trunkNoSuitcase:"Nessuna valigia in questa lista.",trunkNumberIn:"{place}, n. {number}",trunkPut:"Posiziona",trunkPutLabel:"Posiziona \xAB{name}\xBB",trunkPutHere:"Posiziona qui",trunkPutHereLabel:"Posiziona \xAB{name}\xBB qui",trunkPutting:"Tocca il posto di \xAB{name}\xBB sull'immagine.",trunkPutMiddle:"Metti al centro",trunkMove:"Cambia posto",trunkRemove:"Togli",trunkOpen:"Apri la valigia",trunkOpenLoose:"Vedi l'oggetto",trunkShow:"Mostra il numero {number}, {name}",trunkClose:"Chiudi",trunkCancel:"Annulla",trunkContents:"Pezzi gi\xE0 dentro: {count}",trunkEmpty:"Vuota",trunkChoose:"Cosa va qui?",trunkDone:"\xAB{name}\xBB ha il suo posto.",trunkRemoved:"\xAB{name}\xBB non ha pi\xF9 un posto.",trunkPosition:"{name}: {x}% da sinistra, {y}% dall'alto.",trunkDuplicate:"Il numero {number} \xE8 usato pi\xF9 volte. Togli una di queste valigie, poi posizionala di nuovo.",trunkPhotoOffer:"Preferisci una foto vera?",trunkPhotoTake:"Scatta una foto",trunkPhotoPick:"Scegli una foto",trunkPhotoTakeNew:"Scatta un'altra foto",trunkPhotoPickNew:"Scegli un'altra foto",trunkPhotoDelete:"Elimina la foto",trunkPhotoEveryone:"Tutti gli utenti di questo Home Assistant potranno vederla.",trunkPhotoRestricted:"La vedr\xE0 solo chi ha accesso a questa lista.",trunkPhotoPreparing:"Preparazione della foto\u2026",trunkPhotoSending:"Invio della foto\u2026",trunkPhotoDeleting:"Eliminazione della foto\u2026",trunkPhotoComing:"La foto sta arrivando\u2026",trunkPhotoLate:"Non compare? Mettine un'altra: i numeri restano.",trunkPhotoLateReader:"Forse viene da un dispositivo non connesso.",trunkPhotoBroken:"Impossibile mostrare questa foto.",trunkPhotoBrokenHint:"Mettine un'altra: i numeri restano.",trunkErrorTooLarge:"Questa foto \xE8 troppo pesante: massimo 50 MB.",trunkErrorUnreadable:"Impossibile leggere questa foto. Scegline un'altra.",trunkErrorRefused:"Home Assistant ha rifiutato la foto.",trunkErrorNotSent:"La foto non \xE8 stata inviata. Controlla la connessione e riprova.",trunkErrorNotDeleted:"La foto non \xE8 stata eliminata. Riprova.",trunkErrorNotSaved:"Modifica non salvata. Riprova pi\xF9 tardi.",trunkKeepTitle:"Mantenere i numeri?",trunkKeepBody:"Restano negli stessi posti, che potrebbero non corrispondere pi\xF9 alla nuova foto.",trunkKeepPreview:"Nuova foto",trunkKeepYes:"Mantieni i numeri",trunkKeepNo:"Togli i numeri",trunkDeleteTitle:"Eliminare la foto?",trunkDeleteBody:"L'eliminazione \xE8 definitiva. Al suo posto torna il disegno e i numeri restano.",trunkDeleteYes:"Elimina",trunkZoomIn:"Ingrandisci",trunkZoomOut:"Rimpicciolisci",trunkZoomLevel:"{percent}%",trunkZoomReset:"Dimensione normale",trunkFull:"Schermo intero",trunkFullExit:"Esci dallo schermo intero"};var $s={trunkPlaceTrunk:"Kofferbak",trunkPlaceCar:"Auto",trunkPlaceRoofBox:"Dakkoffer",trunkPlaces:"Waar zijn de koffers?",trunkDrawingTrunk:"Tekening van een open kofferbak, van achteren gezien",trunkDrawingCar:"Tekening van een auto, van boven gezien, met de voorkant rechts",trunkDrawingRoofBox:"Tekening van een open dakkoffer, van boven gezien, met de voorkant rechts",trunkPhoto:"Foto van de kofferbak",trunkPicture:"Plekken: {place}",trunkHint:"Tik in de afbeelding op de plek van een koffer.",trunkHintMove:"Sleep een nummer om het te verplaatsen.",trunkMarker:"Nummer {number}, {name}",trunkMarkerHelp:"Enter om de koffer te bekijken, pijltjes om te verplaatsen, Shift en pijltjes om sneller te gaan, Delete om weg te halen.",trunkPlaced:"Hier geplaatst",trunkUnplaced:"Nog niet geplaatst",trunkElsewhere:"Ergens anders geplaatst",trunkNonePlaced:"Hier staat nog geen koffer.",trunkAllPlaced:"Alle koffers hebben een plek.",trunkNoSuitcase:"Geen koffer in deze lijst.",trunkNumberIn:"{place}, nr. {number}",trunkPut:"Plaatsen",trunkPutLabel:"\u201C{name}\u201D plaatsen",trunkPutHere:"Hier plaatsen",trunkPutHereLabel:"\u201C{name}\u201D hier plaatsen",trunkPutting:"Tik in de afbeelding op de plek van \u201C{name}\u201D.",trunkPutMiddle:"In het midden zetten",trunkMove:"Plek wijzigen",trunkRemove:"Weghalen",trunkOpen:"Koffer openen",trunkOpenLoose:"Voorwerp bekijken",trunkShow:"Nummer {number} tonen, {name}",trunkClose:"Sluiten",trunkCancel:"Annuleren",trunkContents:"Ingepakte stuks: {count}",trunkEmpty:"Leeg",trunkChoose:"Wat komt hier?",trunkDone:"\u201C{name}\u201D heeft een plek.",trunkRemoved:"\u201C{name}\u201D heeft geen plek meer.",trunkPosition:"{name}: {x}% van links, {y}% van boven.",trunkDuplicate:"Nummer {number} is meerdere keren gebruikt. Haal een van deze koffers weg en plaats hem opnieuw.",trunkPhotoOffer:"Liever een echte foto?",trunkPhotoTake:"Foto maken",trunkPhotoPick:"Foto kiezen",trunkPhotoTakeNew:"Nieuwe foto maken",trunkPhotoPickNew:"Andere foto kiezen",trunkPhotoDelete:"Foto verwijderen",trunkPhotoEveryone:"Alle gebruikers van deze Home Assistant kunnen hem zien.",trunkPhotoRestricted:"Alleen wie toegang heeft tot deze lijst ziet hem.",trunkPhotoPreparing:"Foto voorbereiden\u2026",trunkPhotoSending:"Foto versturen\u2026",trunkPhotoDeleting:"Foto verwijderen\u2026",trunkPhotoComing:"De foto komt eraan\u2026",trunkPhotoLate:"Verschijnt hij niet? Voeg een nieuwe toe: de nummers blijven bewaard.",trunkPhotoLateReader:"Misschien komt hij van een apparaat zonder verbinding.",trunkPhotoBroken:"Deze foto kan niet worden getoond.",trunkPhotoBrokenHint:"Voeg een nieuwe toe: de nummers blijven bewaard.",trunkErrorTooLarge:"Deze foto is te groot: maximaal 50 MB.",trunkErrorUnreadable:"Deze foto kan niet worden gelezen. Kies een andere.",trunkErrorRefused:"Home Assistant heeft de foto geweigerd.",trunkErrorNotSent:"De foto is niet verstuurd. Controleer de verbinding en probeer het opnieuw.",trunkErrorNotDeleted:"De foto is niet verwijderd. Probeer het opnieuw.",trunkErrorNotSaved:"Wijziging niet opgeslagen. Probeer het later opnieuw.",trunkKeepTitle:"Nummers houden?",trunkKeepBody:"Ze blijven op dezelfde plek, maar kloppen misschien niet meer met de nieuwe foto.",trunkKeepPreview:"Nieuwe foto",trunkKeepYes:"Nummers houden",trunkKeepNo:"Nummers weghalen",trunkDeleteTitle:"Foto verwijderen?",trunkDeleteBody:"Dit kan niet ongedaan worden gemaakt. De tekening komt ervoor in de plaats en de nummers blijven bewaard.",trunkDeleteYes:"Verwijderen",trunkZoomIn:"Inzoomen",trunkZoomOut:"Uitzoomen",trunkZoomLevel:"{percent}%",trunkZoomReset:"Normale grootte",trunkFull:"Volledig scherm",trunkFullExit:"Volledig scherm sluiten"};var Cs={trunkPlaceTrunk:"Baga\u017Cnik",trunkPlaceCar:"Samoch\xF3d",trunkPlaceRoofBox:"Box dachowy",trunkPlaces:"Gdzie s\u0105 walizki?",trunkDrawingTrunk:"Rysunek otwartego baga\u017Cnika widzianego z ty\u0142u",trunkDrawingCar:"Rysunek samochodu widzianego z g\xF3ry, prz\xF3d po prawej",trunkDrawingRoofBox:"Rysunek otwartego boxu dachowego widzianego z g\xF3ry, prz\xF3d po prawej",trunkPhoto:"Zdj\u0119cie baga\u017Cnika",trunkPicture:"Miejsca: {place}",trunkHint:"Dotknij obrazu w miejscu walizki.",trunkHintMove:"Przeci\u0105gnij numer, aby go przesun\u0105\u0107.",trunkMarker:"Numer {number}, {name}",trunkMarkerHelp:"Enter: zobacz walizk\u0119. Strza\u0142ki: przesu\u0144, z klawiszem Shift szybciej. Delete: usu\u0144 z miejsca.",trunkPlaced:"Umieszczone tutaj",trunkUnplaced:"Jeszcze bez miejsca",trunkElsewhere:"Umieszczone gdzie indziej",trunkNonePlaced:"Nie ma tu jeszcze \u017Cadnej walizki.",trunkAllPlaced:"Wszystkie walizki maj\u0105 swoje miejsce.",trunkNoSuitcase:"Brak walizek na tej li\u015Bcie.",trunkNumberIn:"{place}, nr {number}",trunkPut:"Umie\u015B\u0107",trunkPutLabel:"Umie\u015B\u0107 \u201E{name}\u201D",trunkPutHere:"Umie\u015B\u0107 tutaj",trunkPutHereLabel:"Umie\u015B\u0107 \u201E{name}\u201D tutaj",trunkPutting:"Dotknij na obrazie miejsca \u201E{name}\u201D.",trunkPutMiddle:"Umie\u015B\u0107 na \u015Brodku",trunkMove:"Zmie\u0144 miejsce",trunkRemove:"Usu\u0144 z miejsca",trunkOpen:"Otw\xF3rz walizk\u0119",trunkOpenLoose:"Zobacz rzecz",trunkShow:"Poka\u017C numer {number}, {name}",trunkClose:"Zamknij",trunkCancel:"Anuluj",trunkContents:"Spakowane sztuki: {count}",trunkEmpty:"Pusta",trunkChoose:"Co tu umie\u015Bci\u0107?",trunkDone:"\u201E{name}\u201D ma swoje miejsce.",trunkRemoved:"\u201E{name}\u201D nie ma ju\u017C miejsca.",trunkPosition:"{name}: {x}% od lewej, {y}% od g\xF3ry.",trunkDuplicate:"Numer {number} jest u\u017Cyty kilka razy. Usu\u0144 z miejsca jedn\u0105 z tych walizek, a potem umie\u015B\u0107 j\u0105 ponownie.",trunkPhotoOffer:"Wolisz prawdziwe zdj\u0119cie?",trunkPhotoTake:"Zr\xF3b zdj\u0119cie",trunkPhotoPick:"Wybierz zdj\u0119cie",trunkPhotoTakeNew:"Zr\xF3b nowe zdj\u0119cie",trunkPhotoPickNew:"Wybierz inne zdj\u0119cie",trunkPhotoDelete:"Usu\u0144 zdj\u0119cie",trunkPhotoEveryone:"Zobacz\u0105 je wszyscy u\u017Cytkownicy tego Home Assistanta.",trunkPhotoRestricted:"Zobacz\u0105 je tylko osoby z dost\u0119pem do tej listy.",trunkPhotoPreparing:"Przygotowywanie zdj\u0119cia\u2026",trunkPhotoSending:"Wysy\u0142anie zdj\u0119cia\u2026",trunkPhotoDeleting:"Usuwanie zdj\u0119cia\u2026",trunkPhotoComing:"Zdj\u0119cie jest pobierane\u2026",trunkPhotoLate:"Nie pojawia si\u0119? Dodaj nowe: numery s\u0105 zachowane.",trunkPhotoLateReader:"Mo\u017Ce pochodzi z urz\u0105dzenia bez po\u0142\u0105czenia.",trunkPhotoBroken:"Nie mo\u017Cna pokaza\u0107 tego zdj\u0119cia.",trunkPhotoBrokenHint:"Dodaj nowe: numery s\u0105 zachowane.",trunkErrorTooLarge:"To zdj\u0119cie jest za du\u017Ce: maksymalnie 50 MB.",trunkErrorUnreadable:"Nie mo\u017Cna odczyta\u0107 tego zdj\u0119cia. Wybierz inne.",trunkErrorRefused:"Home Assistant odrzuci\u0142 zdj\u0119cie.",trunkErrorNotSent:"Zdj\u0119cie nie zosta\u0142o wys\u0142ane. Sprawd\u017A po\u0142\u0105czenie i spr\xF3buj ponownie.",trunkErrorNotDeleted:"Zdj\u0119cie nie zosta\u0142o usuni\u0119te. Spr\xF3buj ponownie.",trunkErrorNotSaved:"Zmiana nie zosta\u0142a zapisana. Spr\xF3buj ponownie p\xF3\u017Aniej.",trunkKeepTitle:"Zostawi\u0107 numery?",trunkKeepBody:"Zostan\u0105 w tych samych miejscach, ale mog\u0105 ju\u017C nie pasowa\u0107 do nowego zdj\u0119cia.",trunkKeepPreview:"Nowe zdj\u0119cie",trunkKeepYes:"Zostaw numery",trunkKeepNo:"Usu\u0144 numery",trunkDeleteTitle:"Usun\u0105\u0107 zdj\u0119cie?",trunkDeleteBody:"Tego nie mo\u017Cna cofn\u0105\u0107. Zamiast zdj\u0119cia pojawi si\u0119 rysunek, a numery zostan\u0105 zachowane.",trunkDeleteYes:"Usu\u0144",trunkZoomIn:"Powi\u0119ksz",trunkZoomOut:"Pomniejsz",trunkZoomLevel:"{percent}%",trunkZoomReset:"Normalny rozmiar",trunkFull:"Pe\u0142ny ekran",trunkFullExit:"Zamknij pe\u0142ny ekran"};var As={trunkPlaceTrunk:"Bagageira",trunkPlaceCar:"Carro",trunkPlaceRoofBox:"Caixa de tejadilho",trunkPlaces:"Onde est\xE3o as malas?",trunkDrawingTrunk:"Desenho de uma bagageira aberta vista de tr\xE1s",trunkDrawingCar:"Desenho de um carro visto de cima, com a frente \xE0 direita",trunkDrawingRoofBox:"Desenho de uma caixa de tejadilho aberta vista de cima, com a frente \xE0 direita",trunkPhoto:"Foto da bagageira",trunkPicture:"Lugares: {place}",trunkHint:"Toque na imagem, no lugar de uma mala.",trunkHintMove:"Arraste um n\xFAmero para o mover.",trunkMarker:"N\xFAmero {number}, {name}",trunkMarkerHelp:"Enter para ver a mala, setas para mover, Shift e setas para ir mais depressa, Delete para retirar.",trunkPlaced:"Colocadas aqui",trunkUnplaced:"Ainda por colocar",trunkElsewhere:"Colocadas noutro lugar",trunkNonePlaced:"Ainda n\xE3o h\xE1 nenhuma mala aqui.",trunkAllPlaced:"Todas as malas t\xEAm um lugar.",trunkNoSuitcase:"Nenhuma mala nesta lista.",trunkNumberIn:"{place}, n.\xBA {number}",trunkPut:"Colocar",trunkPutLabel:"Colocar \xAB{name}\xBB",trunkPutHere:"Colocar aqui",trunkPutHereLabel:"Colocar \xAB{name}\xBB aqui",trunkPutting:"Toque no lugar de \xAB{name}\xBB na imagem.",trunkPutMiddle:"P\xF4r no meio",trunkMove:"Mudar de lugar",trunkRemove:"Retirar",trunkOpen:"Abrir a mala",trunkOpenLoose:"Ver o objeto",trunkShow:"Mostrar o n\xFAmero {number}, {name}",trunkClose:"Fechar",trunkCancel:"Cancelar",trunkContents:"Unidades arrumadas: {count}",trunkEmpty:"Vazia",trunkChoose:"O que vai aqui?",trunkDone:"\xAB{name}\xBB tem o seu lugar.",trunkRemoved:"\xAB{name}\xBB j\xE1 n\xE3o tem lugar.",trunkPosition:"{name}: {x}% a partir da esquerda, {y}% a partir de cima.",trunkDuplicate:"O n\xFAmero {number} \xE9 usado v\xE1rias vezes. Retire uma destas malas e volte a coloc\xE1-la.",trunkPhotoOffer:"Prefere uma foto verdadeira?",trunkPhotoTake:"Tirar uma foto",trunkPhotoPick:"Escolher uma foto",trunkPhotoTakeNew:"Tirar outra foto",trunkPhotoPickNew:"Escolher outra foto",trunkPhotoDelete:"Eliminar a foto",trunkPhotoEveryone:"Todos os utilizadores deste Home Assistant poder\xE3o v\xEA-la.",trunkPhotoRestricted:"S\xF3 as pessoas com acesso a esta lista a ver\xE3o.",trunkPhotoPreparing:"A preparar a foto\u2026",trunkPhotoSending:"A enviar a foto\u2026",trunkPhotoDeleting:"A eliminar a foto\u2026",trunkPhotoComing:"A foto est\xE1 a chegar\u2026",trunkPhotoLate:"N\xE3o aparece? Adicione outra: os n\xFAmeros s\xE3o mantidos.",trunkPhotoLateReader:"Talvez venha de um dispositivo sem liga\xE7\xE3o.",trunkPhotoBroken:"N\xE3o \xE9 poss\xEDvel mostrar esta foto.",trunkPhotoBrokenHint:"Adicione outra: os n\xFAmeros s\xE3o mantidos.",trunkErrorTooLarge:"Esta foto \xE9 demasiado pesada: m\xE1ximo 50 MB.",trunkErrorUnreadable:"N\xE3o \xE9 poss\xEDvel ler esta foto. Escolha outra.",trunkErrorRefused:"O Home Assistant recusou a foto.",trunkErrorNotSent:"A foto n\xE3o foi enviada. Verifique a liga\xE7\xE3o e tente novamente.",trunkErrorNotDeleted:"A foto n\xE3o foi eliminada. Tente novamente.",trunkErrorNotSaved:"Altera\xE7\xE3o n\xE3o guardada. Tente novamente mais tarde.",trunkKeepTitle:"Manter os n\xFAmeros?",trunkKeepBody:"Ficam nos mesmos lugares, que podem j\xE1 n\xE3o corresponder \xE0 nova foto.",trunkKeepPreview:"Nova foto",trunkKeepYes:"Manter os n\xFAmeros",trunkKeepNo:"Retirar os n\xFAmeros",trunkDeleteTitle:"Eliminar a foto?",trunkDeleteBody:"Esta a\xE7\xE3o \xE9 definitiva. O desenho ocupa o lugar dela e os n\xFAmeros s\xE3o mantidos.",trunkDeleteYes:"Eliminar",trunkZoomIn:"Ampliar",trunkZoomOut:"Reduzir",trunkZoomLevel:"{percent}%",trunkZoomReset:"Tamanho normal",trunkFull:"Ecr\xE3 inteiro",trunkFullExit:"Sair do ecr\xE3 inteiro"};var Zo={trunkPlaceTrunk:"Coffre",trunkPlaceCar:"Voiture",trunkPlaceRoofBox:"Coffre de toit",trunkPlaces:"O\xF9 sont les valises ?",trunkDrawingTrunk:"Dessin d'un coffre ouvert, vu de derri\xE8re",trunkDrawingCar:"Dessin d'une voiture vue de dessus, l'avant \xE0 droite",trunkDrawingRoofBox:"Dessin d'un coffre de toit ouvert, vu de dessus, l'avant \xE0 droite",trunkPhoto:"Photo du coffre",trunkPicture:"Emplacements : {place}",trunkHint:"Touchez l'image l\xE0 o\xF9 va une valise.",trunkHintMove:"Faites glisser un num\xE9ro pour le d\xE9placer.",trunkMarker:"Num\xE9ro {number}, {name}",trunkMarkerHelp:"Entr\xE9e pour voir la valise, fl\xE8ches pour d\xE9placer, Majuscule et fl\xE8ches pour aller plus vite, Suppr pour retirer.",trunkPlaced:"Plac\xE9es ici",trunkUnplaced:"Pas encore plac\xE9es",trunkElsewhere:"Plac\xE9es ailleurs",trunkNonePlaced:"Aucune valise ici pour l'instant.",trunkAllPlaced:"Toutes les valises ont une place.",trunkNoSuitcase:"Aucune valise dans cette liste.",trunkNumberIn:"{place}, n\xB0 {number}",trunkPut:"Placer",trunkPutLabel:"Placer \xAB {name} \xBB",trunkPutHere:"Placer ici",trunkPutHereLabel:"Placer \xAB {name} \xBB ici",trunkPutting:"Touchez la place de \xAB {name} \xBB sur l'image.",trunkPutMiddle:"Mettre au milieu",trunkMove:"Changer de place",trunkRemove:"Retirer",trunkOpen:"Ouvrir la valise",trunkOpenLoose:"Voir l'objet",trunkShow:"Montrer le num\xE9ro {number}, {name}",trunkClose:"Fermer",trunkCancel:"Annuler",trunkContents:"Pi\xE8ces rang\xE9es : {count}",trunkEmpty:"Vide",trunkChoose:"Qu'est-ce qui va ici ?",trunkDone:"\xAB {name} \xBB a sa place.",trunkRemoved:"\xAB {name} \xBB n'a plus de place.",trunkPosition:"{name} : {x} % depuis la gauche, {y} % depuis le haut.",trunkDuplicate:"Le num\xE9ro {number} est donn\xE9 plusieurs fois. Retirez une de ces valises, puis placez-la de nouveau.",trunkPhotoOffer:"Vous pr\xE9f\xE9rez une vraie photo ?",trunkPhotoTake:"Prendre une photo",trunkPhotoPick:"Choisir une photo",trunkPhotoTakeNew:"Reprendre une photo",trunkPhotoPickNew:"Choisir une autre photo",trunkPhotoDelete:"Supprimer la photo",trunkPhotoEveryone:"Elle sera visible par tous les utilisateurs de ce Home Assistant.",trunkPhotoRestricted:"Seules les personnes qui ont acc\xE8s \xE0 cette liste la verront.",trunkPhotoPreparing:"Pr\xE9paration de la photo\u2026",trunkPhotoSending:"Envoi de la photo\u2026",trunkPhotoDeleting:"Suppression de la photo\u2026",trunkPhotoComing:"La photo arrive\u2026",trunkPhotoLate:"Elle n'arrive pas ? Mettez-en une nouvelle : les num\xE9ros sont gard\xE9s.",trunkPhotoLateReader:"Elle vient peut-\xEAtre d'un appareil hors ligne.",trunkPhotoBroken:"Cette photo ne peut pas \xEAtre affich\xE9e.",trunkPhotoBrokenHint:"Mettez-en une nouvelle : les num\xE9ros sont gard\xE9s.",trunkErrorTooLarge:"Cette photo est trop lourde : 50 Mo au maximum.",trunkErrorUnreadable:"Cette photo ne peut pas \xEAtre lue. Choisissez-en une autre.",trunkErrorRefused:"Home Assistant a refus\xE9 la photo.",trunkErrorNotSent:"La photo n'est pas partie. V\xE9rifiez la connexion, puis r\xE9essayez.",trunkErrorNotDeleted:"La photo n'a pas \xE9t\xE9 supprim\xE9e. R\xE9essayez.",trunkErrorNotSaved:"Changement non enregistr\xE9. R\xE9essayez plus tard.",trunkKeepTitle:"Garder les num\xE9ros ?",trunkKeepBody:"Ils restent aux m\xEAmes places, qui ne correspondent peut-\xEAtre plus \xE0 la nouvelle photo.",trunkKeepPreview:"Nouvelle photo",trunkKeepYes:"Garder les num\xE9ros",trunkKeepNo:"Effacer les num\xE9ros",trunkDeleteTitle:"Supprimer la photo ?",trunkDeleteBody:"C'est d\xE9finitif. Le dessin prend sa place et les num\xE9ros sont gard\xE9s.",trunkDeleteYes:"Supprimer",trunkZoomIn:"Agrandir",trunkZoomOut:"R\xE9duire",trunkZoomLevel:"{percent} %",trunkZoomReset:"Taille normale",trunkFull:"Plein \xE9cran",trunkFullExit:"Quitter le plein \xE9cran"},Qo={trunkPlaceTrunk:"Trunk",trunkPlaceCar:"Car",trunkPlaceRoofBox:"Roof box",trunkPlaces:"Where are the suitcases?",trunkDrawingTrunk:"Drawing of an open trunk, seen from behind",trunkDrawingCar:"Drawing of a car seen from above, front on the right",trunkDrawingRoofBox:"Drawing of an open roof box seen from above, front on the right",trunkPhoto:"Photo of the trunk",trunkPicture:"Places: {place}",trunkHint:"Touch the picture where a suitcase goes.",trunkHintMove:"Drag a number to move it.",trunkMarker:"Number {number}, {name}",trunkMarkerHelp:"Enter to see the suitcase, arrows to move, Shift and arrows to move faster, Delete to remove.",trunkPlaced:"Placed here",trunkUnplaced:"Not placed yet",trunkElsewhere:"Placed elsewhere",trunkNonePlaced:"No suitcase here yet.",trunkAllPlaced:"Every suitcase has a place.",trunkNoSuitcase:"No suitcase in this list.",trunkNumberIn:"{place}, no. {number}",trunkPut:"Place",trunkPutLabel:"Place \u201C{name}\u201D",trunkPutHere:"Place here",trunkPutHereLabel:"Place \u201C{name}\u201D here",trunkPutting:"Touch the place of \u201C{name}\u201D on the picture.",trunkPutMiddle:"Put in the middle",trunkMove:"Change its place",trunkRemove:"Remove",trunkOpen:"Open the suitcase",trunkOpenLoose:"See the item",trunkShow:"Show number {number}, {name}",trunkClose:"Close",trunkCancel:"Cancel",trunkContents:"Pieces packed: {count}",trunkEmpty:"Empty",trunkChoose:"What goes here?",trunkDone:"\u201C{name}\u201D has its place.",trunkRemoved:"\u201C{name}\u201D no longer has a place.",trunkPosition:"{name}: {x}% from the left, {y}% from the top.",trunkDuplicate:"Number {number} is given several times. Remove one of these suitcases, then place it again.",trunkPhotoOffer:"Would you rather use a real photo?",trunkPhotoTake:"Take a photo",trunkPhotoPick:"Choose a photo",trunkPhotoTakeNew:"Take a new photo",trunkPhotoPickNew:"Choose another photo",trunkPhotoDelete:"Delete the photo",trunkPhotoEveryone:"All the users of this Home Assistant will be able to see it.",trunkPhotoRestricted:"Only people with access to this list will see it.",trunkPhotoPreparing:"Preparing the photo\u2026",trunkPhotoSending:"Sending the photo\u2026",trunkPhotoDeleting:"Deleting the photo\u2026",trunkPhotoComing:"The photo is on its way\u2026",trunkPhotoLate:"Not arriving? Add a new one: the numbers are kept.",trunkPhotoLateReader:"It may come from a device that is offline.",trunkPhotoBroken:"This photo cannot be shown.",trunkPhotoBrokenHint:"Add a new one: the numbers are kept.",trunkErrorTooLarge:"This photo is too heavy: 50 MB at most.",trunkErrorUnreadable:"This photo cannot be read. Choose another one.",trunkErrorRefused:"Home Assistant refused the photo.",trunkErrorNotSent:"The photo was not sent. Check the connection, then try again.",trunkErrorNotDeleted:"The photo was not deleted. Try again.",trunkErrorNotSaved:"Change not saved. Try again later.",trunkKeepTitle:"Keep the numbers?",trunkKeepBody:"They stay in the same places, which may no longer match the new photo.",trunkKeepPreview:"New photo",trunkKeepYes:"Keep the numbers",trunkKeepNo:"Remove the numbers",trunkDeleteTitle:"Delete the photo?",trunkDeleteBody:"This cannot be undone. The drawing takes its place and the numbers are kept.",trunkDeleteYes:"Delete",trunkZoomIn:"Zoom in",trunkZoomOut:"Zoom out",trunkZoomLevel:"{percent}%",trunkZoomReset:"Normal size",trunkFull:"Full screen",trunkFullExit:"Leave full screen"},zs={fr:Zo,en:Qo,de:Ts,es:Ps,it:Es,nl:$s,pl:Cs,pt:As};var Go={suitcases:{icon:"bagSuitcase",label:"navSuitcases"},items:{icon:"checkList",label:"navItems"},people:{icon:"people",label:"navPeople"},trunk:{icon:"trunk",label:"navTrunk"},reminders:{icon:"bell",label:"navReminders"}},Ls="suitcase_list.last_list",F=class extends C{constructor(){super();this.narrow=!1;this.isReady=!1;this.hasFailed=!1;this.list=null;this.hasTried=!1;this.depth=0;this.path=location.pathname;this.onAddress=()=>{this.path=location.pathname,this.requestUpdate(),this.lists.all&&this.location.query.has("list")&&this.chooseList()};this.onLists=()=>{this.chooseList(),this.requestUpdate()};this.onList=()=>this.requestUpdate();this.onRefused=()=>this.toaster.show({message:this.t("notSaved")});this.onPop=()=>{this.requestUpdate(),location.pathname!==this.path&&(this.path=location.pathname,this.depth=Math.max(0,this.depth-1))};this.onKey=e=>{if(e.key.length>1||e.ctrlKey||e.metaKey)return;e.composedPath().some(r=>/^(input|textarea|dialog|sl-dialog|ha-dialog)$/.test(r.localName))&&e.stopPropagation()};vi().then(()=>this.isReady=!0),this.addEventListener("keydown",this.onKey),this.addEventListener("sl-navigate",e=>{let{path:t,replace:r}=e.detail;this.go(t,r)}),this.addEventListener("sl-back",()=>this.goBack()),this.addEventListener("sl-toast",e=>{this.toaster.show(e.detail)})}connectedCallback(){super.connectedCallback(),window.addEventListener("location-changed",this.onAddress),window.addEventListener("popstate",this.onPop),this.hasUpdated&&this.startLists()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("location-changed",this.onAddress),window.removeEventListener("popstate",this.onPop),this.lists.removeEventListener("change",this.onLists),this.lists.stop(),this.close()}firstUpdated(){this.startLists()}shouldUpdate(e){let t=e.get("hass");return e.size>1||!t?!0:["language","locale","user","config"].some(r=>t[r]!==this.hass[r])}willUpdate(e){e.get("hass")?.language!==this.hass.language&&(this.t=gi(this.hass.language,[zs,ss,as])),e.has("route")&&this.lists.all&&this.chooseList()}updated(e){let t=e.get("route");t&&t.path!==this.route?.path&&this.main?.scrollTo(0,0)}startLists(){this.hasFailed=!1,this.lists.addEventListener("change",this.onLists),this.lists.start().then(this.onLists,()=>this.hasFailed=!0)}chooseList(){let e=this.lists.all??[],{query:t}=this.location,r=t.get("list");if(r!==null){t.delete("list");let o=t.size?`?${t.toString()}`:"";history.replaceState(history.state,"",location.pathname+o)}let s=o=>e.find(l=>l.id===o),a=s(r)??this.list?.info??s(localStorage.getItem(Ls))??e[0];a&&a.id!==this.list?.info.id&&this.open(a)}open(e){this.close(),localStorage.setItem(Ls,e.id);let t=this.lists.open(e.id);t.addEventListener("change",this.onList),t.addEventListener("status",this.onList),t.addEventListener("error",this.onRefused),this.list=t,this.hasTried=!1,t.start().then(()=>{this.list===t&&(this.hasTried=!0)})}close(){let e=this.list;e&&(e.removeEventListener("change",this.onList),e.removeEventListener("status",this.onList),e.removeEventListener("error",this.onRefused),e.stop(),this.list=null)}nameOf(e){return e.name??this.t("listMain")}get location(){return xi(this.route??{prefix:"",path:""},location.search)}pathTo(e){let t=e.startsWith("/")||e.startsWith("?")?"":"/";return`${this.route?.prefix??""}${t}${e}`}go(e,t=this.isOverlay){t||this.depth++,wi(this.parentElement??this,this.pathTo(e),{replace:t})}goBack(){this.depth>0?history.back():this.go(this.location.page,!0)}get isOverlay(){let{page:e,id:t}=this.location;return e==="settings"&&t!==null}closeOverlay(){this.isOverlay&&this.goBack()}onTab(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button||(e.preventDefault(),this.go(t))}render(){return this.isReady?d`
      ${this.renderHeader()}
      <main tabindex="-1">${this.renderContent()}</main>
      ${this.narrow&&this.canShowPages?this.renderTabs():u}
      ${this.renderLists()}
      <sl-toast .t=${this.t}></sl-toast>
    `:u}get canShowPages(){return!!this.list?.snapshot&&!this.list?.lost}renderHeader(){let{page:e,id:t}=this.location,r=this.canShowPages&&(t!==null||!Yo(e)),s=this.narrow||this.hass.dockedSidebar==="always_hidden";return d`<header>
      ${r?K({icon:"back",label:this.t("back"),onClick:()=>this.goBack()}):s?this.renderMenuButton():u}
      <h1>${this.renderTitle()}</h1>
      ${!this.narrow&&this.canShowPages?this.renderTabs():u}
      <div class="end">${this.renderMenu()}</div>
    </header>`}renderMenuButton(){return N("ha-menu-button")?d`<ha-menu-button
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>`:K({icon:"menu",label:this.hass.localize("ui.sidebar.sidebar_toggle")||"Menu",onClick:()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))})}renderTitle(){let e=this.lists.all??[],t=this.list?.info;if(!t)return this.t("appTitle");if(e.length<2&&!this.lists.canCreate)return this.nameOf(t);let r=e.map(o=>({label:this.nameOf(o),icon:o.isRestricted?"lock":"checkList",selected:o.id===t.id,onSelect:()=>{this.open(o),this.go("suitcases")}}));r.push({label:this.t("listManage"),icon:"pencil",onSelect:()=>this.go("settings/lists")});let s=this.nameOf(t);if(!N("ha-dropdown"))return d`<span class="title">
        <span>${s}</span>${J({label:this.t("listChange"),items:r})}
      </span>`;let a=d`<button
      slot="trigger"
      type="button"
      class="title"
      title=${this.t("listChange")}
    >
      <span>${s}</span>${P("chevronDown")}
    </button>`;return J({label:this.t("listChange"),items:r,trigger:a})}renderMenu(){if(!this.lists.all)return u;let e=[];return(this.lists.canCreate||this.lists.all.length>1)&&e.push({label:this.t("listManage"),icon:"checkList",onSelect:()=>this.go("settings/lists")}),this.canShowPages&&e.push({label:this.t("transfers"),icon:"swap",onSelect:()=>this.go("settings")}),e.length>0?J({label:this.t("listMenu"),items:e}):u}renderLists(){let{page:e,id:t}=this.location;return d`<sl-lists-dialog
      .hass=${this.hass}
      .lists=${this.lists}
      .list=${this.list??void 0}
      .t=${this.t}
      .open=${e==="settings"&&t==="lists"}
      @sl-closed=${()=>this.closeOverlay()}
    ></sl-lists-dialog>`}renderTabs(){let{page:e}=this.location;return d`<nav aria-label=${this.t("navMain")}>
      ${fn.map(t=>{let r=Go[t];return d`<a
          href=${this.pathTo(t)}
          class=${He({active:t===e})}
          aria-current=${t===e?"page":"false"}
          @click=${s=>this.onTab(s,t)}
          >${P(r.icon)}<span>${this.t(r.label)}</span></a
        >`})}
    </nav>`}renderContent(){let{list:e,lists:t}=this;return this.hasFailed?this.renderMessage("offline","loadFailed",{label:"retry",onClick:()=>this.startLists()}):e?.lost?this.renderMessage("lock","listLost",{label:"listSee",onClick:()=>{this.close(),this.chooseList(),this.go("suitcases",!0)}}):t.all?.length===0&&!e?this.renderMessage("lock",t.canCreate?"listNone":"noAccess",t.canCreate?{label:"listCreate",onClick:()=>this.go("settings/lists")}:void 0):e?.snapshot?d`
      ${this.renderNotices(e)}
      ${ai(e,this.renderPage(e))}
    `:d`<div class="empty">${ki(this.t("loading"))}</div>`}renderMessage(e,t,r){return d`<div class="empty">
      ${P(e)}
      <p>${this.t(t)}</p>
      ${r?E({label:this.t(r.label),onClick:r.onClick}):u}
    </div>`}renderNotices(e){let{pending:t,info:r}=e,s=e.isOnline||!this.hasTried;if(s&&r.canWrite)return u;let a=t?` ${this.t("pending",{count:t})}`:"";return d`<div class="notices">
      ${s?u:Pe({type:"warning",text:this.t("offline")+a})}
      ${r.canWrite?u:Pe({text:this.t("readOnly")})}
    </div>`}renderPage(e){let{hass:t,lists:r,t:s}=this,{page:a,id:o,query:l}=this.location;switch(a){case"suitcases":return o?d`<sl-suitcase
              .hass=${t}
              .lists=${r}
              .list=${e}
              .t=${s}
              .suitcaseId=${o}
              .narrow=${this.narrow}
            ></sl-suitcase>`:d`<sl-suitcases
              .hass=${t}
              .lists=${r}
              .list=${e}
              .t=${s}
            ></sl-suitcases>`;case"items":return o?d`<sl-item
              .hass=${t}
              .lists=${r}
              .list=${e}
              .t=${s}
              .itemId=${o}
            ></sl-item>`:d`<sl-items
              .hass=${t}
              .lists=${r}
              .list=${e}
              .t=${s}
              .query=${l.toString()}
            ></sl-items>`;case"people":return d`<sl-people
          .hass=${t}
          .lists=${r}
          .list=${e}
          .t=${s}
        ></sl-people>`;case"reminders":return d`<sl-reminders
          .hass=${t}
          .lists=${r}
          .list=${e}
          .t=${s}
        ></sl-reminders>`;case"trunk":return d`<sl-trunk
          .hass=${t}
          .lists=${r}
          .list=${e}
          .t=${s}
          .suitcaseId=${o??void 0}
        ></sl-trunk>`;case"settings":return d`<sl-settings
          .hass=${t}
          .lists=${r}
          .list=${e}
          .t=${s}
          .overlay=${o}
          @sl-closed=${()=>this.closeOverlay()}
        ></sl-settings>`}}};F.styles=[z,x`
      :host {
        --bar: var(--header-height, 56px);
        display: flex;
        flex-direction: column;
        height: 100vh;
        height: 100dvh;
        background: var(--primary-background-color);
      }
      :host([narrow]) {
        --sl-bottom: calc(var(--bar) + var(--safe-area-inset-bottom, 0px));
      }
      header {
        display: flex;
        flex: none;
        align-items: center;
        height: calc(var(--bar) + var(--safe-area-inset-top, 0px));
        padding: var(--safe-area-inset-top, 0px) 4px 0;
        padding-right: calc(4px + var(--safe-area-inset-right, 0px));
        border-bottom: 1px solid var(--divider-color);
        color: var(--sidebar-text-color, var(--primary-text-color));
        background: var(--sidebar-background-color, #fff);
      }
      :host([narrow]) header {
        padding-left: calc(4px + var(--safe-area-inset-left, 0px));
      }
      h1 {
        flex: 1 1 auto;
        min-width: 0;
        margin: 0 8px;
        overflow: hidden;
        font-size: var(--ha-font-size-xl, 20px);
        font-weight: var(--ha-font-weight-normal, 400);
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .title {
        display: flex;
        align-items: center;
        max-width: 100%;
        min-height: 48px;
        padding: 0 8px;
        border: none;
        border-radius: 8px;
        color: inherit;
        background: none;
        font: inherit;
        font-size: var(--ha-font-size-xl, 20px);
        cursor: pointer;
      }
      .title span {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      main {
        flex: 1;
        min-height: 0;
        overflow: auto;
        padding-right: var(--safe-area-inset-right, 0px);
        outline: none;
      }
      :host([narrow]) main {
        padding-left: var(--safe-area-inset-left, 0px);
      }
      .notices {
        display: grid;
        gap: 8px;
        max-width: 1040px;
        margin: 0 auto;
        padding: 16px 16px 0;
      }
      nav {
        display: flex;
      }
      nav a {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: var(--bar);
        padding: 0 16px;
        border-bottom: 2px solid transparent;
        color: inherit;
        text-decoration: none;
      }
      nav a.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      nav a:hover {
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04);
      }
      :host([narrow]) nav {
        flex: none;
        padding: 0 var(--safe-area-inset-right, 0px)
          var(--safe-area-inset-bottom, 0px) var(--safe-area-inset-left, 0px);
        border-top: 1px solid var(--divider-color);
        background: var(--sidebar-background-color, #fff);
      }
      :host([narrow]) nav a {
        flex: 1;
        flex-direction: column;
        gap: 0;
        min-width: 0;
        padding: 0 2px;
        border: none;
        font-size: var(--ha-font-size-s, 12px);
      }
      :host([narrow]) nav a span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host(:not([narrow])) h1 {
        margin-inline-start: 16px;
      }
      /* The space goes to the name first, then around the tabs. */
      :host(:not([narrow])) .end {
        display: flex;
        flex: 1 0 48px;
        justify-content: flex-end;
      }
    `],m([f({attribute:!1})],F.prototype,"hass",2),m([f({attribute:!1})],F.prototype,"lists",2),m([f({attribute:!1})],F.prototype,"route",2),m([f({type:Boolean,reflect:!0})],F.prototype,"narrow",2),m([y()],F.prototype,"isReady",2),m([y()],F.prototype,"hasFailed",2),m([y()],F.prototype,"list",2),m([y()],F.prototype,"hasTried",2),m([R("sl-toast")],F.prototype,"toaster",2),m([R("main")],F.prototype,"main",2),F=m([w("sl-shell")],F);function Yo(i){return fn.includes(i)}var sr=class extends HTMLElement{constructor(){super(...arguments);this.shell=new F}set hass(e){this.shell.hass=e,this.lists??=Ir(e),this.shell.lists=this.lists}set narrow(e){this.shell.narrow=e}set route(e){this.shell.route=e}connectedCallback(){this.replaceChildren(this.shell)}};customElements.get("suitcase-list-page")||customElements.define("suitcase-list-page",sr);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
@lit/reactive-element/decorators/custom-element.js:
@lit/reactive-element/decorators/property.js:
@lit/reactive-element/decorators/state.js:
@lit/reactive-element/decorators/event-options.js:
@lit/reactive-element/decorators/base.js:
@lit/reactive-element/decorators/query.js:
@lit/reactive-element/decorators/query-all.js:
@lit/reactive-element/decorators/query-async.js:
@lit/reactive-element/decorators/query-assigned-nodes.js:
lit-html/directive.js:
lit-html/directives/repeat.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-assigned-elements.js:
lit-html/directives/keyed.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/class-map.js:
lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
lit-html/directives/live.js:
lit-html/static.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
