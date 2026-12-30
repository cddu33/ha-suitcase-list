import{a as u}from"./texts/chunk.js";var nr=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,rr=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/;var si=n=>typeof n=="string"&&nr.test(n),or=(n,s,e)=>Number.isInteger(n)&&n>=s&&n<=e,Gs=String.raw`[\s\x1c-\x1f\x85]`,ar=new RegExp(`^${Gs}|${Gs}$`,"u"),xt=(n=80,s=!1)=>e=>typeof e=="string"&&(e===""?s:[...e].length<=n&&!ar.test(e)),je=n=>s=>s===null||n(s),Cs=n=>typeof n=="string"&&n!==""&&[...n].length<=64&&!n.includes("\0"),Js=n=>typeof n=="boolean",ei=je(si),Dt=(n=1,s=1e9)=>e=>or(e,n,s),ti=n=>typeof n=="number"&&n>=0&&n<=1,Ls=n=>n==="trunk"||n==="roofBox"||n==="car",Ze=n=>{let s=typeof n=="string"?rr.exec(n):null;if(!s)return!1;let[e,t,i,r,o]=s.slice(1).map(Number);if(e<1||t<1||t>12||r>23||o>59)return!1;let a=new Date(0);return a.setUTCFullYear(e,t,0),i>=1&&i<=a.getUTCDate()},lr={persons:{name:xt(40),colorKey:je(Cs)},suitcases:{name:xt(),location:je(xt())},items:{name:xt(),nameIsCustom:Js,ownerId:ei,catalogKey:je(Cs),categoryKey:Cs,plannedQuantity:Dt(),plannedSuitcaseId:ei},itemSuitcases:{quantity:Dt()},trunkPlacements:{number:Dt(),x:ti,y:ti,place:Ls},departures:{leavesAt:Ze},reminders:{label:xt(120,!0),scheduledAt:je(Ze),minutesBeforeDeparture:je(Dt(0,43200)),isDone:Js},reminderItems:{}};function ii(n,s,e){let t=s.split("_"),i=n==="itemSuitcases"||n==="reminderItems"?2:1;if(!(n==="departures"?s==="departure":t.length===i&&t.every(si)))return!1;let o=lr[n];return Object.entries(o).every(([a,l])=>l(e[a]))?n==="items"?e.nameIsCustom===!0||e.catalogKey!==null:n==="reminders"?e.scheduledAt===null!=(e.minutesBeforeDeparture===null):!0:!1}var E=class extends Error{constructor(e){super(e);this.code=e}};var wt=["persons","suitcases","items","itemSuitcases","trunkPhotos","trunkPlacements","departures","reminders","reminderItems","reminderUsers"];function ni(n){return wt.includes(n)}var Es=["trunk","roofBox","car"],kt="departure";function Xe(n,s){return n.updatedAt===s.updatedAt?n.deviceId>s.deviceId:n.updatedAt>s.updatedAt}var hr={persons:{name:""},suitcases:{name:"",location:null},items:{name:""},itemSuitcases:{},trunkPhotos:{place:"trunk"},trunkPlacements:{place:"trunk"},departures:{leavesAt:null},reminders:{label:""},reminderItems:{},reminderUsers:{}};function ri(n,s){return{...s,...hr[n]}}function $t(n,s){return`${n}_${s}`}function ae(n){let[s="",e=""]=n.split("_");return[s,e]}function oi(n){return n.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,"$1-$2-$3-$4-$5")}function ai(n){return n.replaceAll("-","")}function le(){let n=crypto.getRandomValues(new Uint8Array(16));n[6]=n[6]&15|64,n[8]=n[8]&63|128;let s=Array.from(n,e=>e.toString(16).padStart(2,"0"));return[s.slice(0,4),s.slice(4,6),s.slice(6,8),s.slice(8,10),s.slice(10)].map(e=>e.join("")).join("-")}function Bt(n){return n[14]==="8"}function li(n){let s=le();return n?`${s.slice(0,14)}8${s.slice(15)}`:s}function Ye(n){if(!n)throw new E("invalid")}function Ge(n,{max:s=80,canBeEmpty:e=!1}={}){let t=n.replace(/[\u0000-\u001f\u007f-\u009f]+/g," ").trim();return Ye(Array.from(t).length<=s&&(e||t!=="")),t}function Ft(n){return Ye(n.length>=1&&n.length<=64&&!n.includes("\0")),n}function Ts(n,s=1){return Ye(Number.isInteger(n)&&n>=s&&n<=1e9),n}function ci(n){return Ye(Number.isInteger(n)&&n>=0&&n<=43200),n}function As(n){let s=n.slice(0,16);return Ye(Ze(s)&&/^(:[\d.]+)?$/.test(n.slice(16))),s}function Ps(n){return Ye(Number.isFinite(n)),Math.min(1,Math.max(0,n))}var hi="suitcase_list/",di=`${hi}device`,ur=1e6,pr=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,qt=class{constructor(s){this.storage=s}#i=le();#e=null;get deviceId(){if(this.#e===null){let s=this.#c(di);this.#e=s&&pr.test(s)?s:le(),s!==this.#e&&this.#n(di,this.#e)}return this.#e}savePending(s,e,t,i){let r=`${Vt(s,e)}${this.#i}`,o=[...i],a="";for(;o.length>0&&(a=JSON.stringify({spaceId:t,changes:o}),!(a.length<=ur));)o.length=Math.floor(o.length/2);return o.length===0?(this.#s(r),i.length===0):this.#n(r,a)&&o.length===i.length}takePending(s,e,t){let i=[],r=0;for(let o of this.#t(Vt(s,e))){let a=mr(this.#c(o),t);this.#s(o);let l=r;for(let h of a){let p=r+h.group;l=Math.max(l,p+1),i.push({...h,group:p})}r=l}return i}forgetPending(s,e){for(let t of this.#t(Vt(s,e)))this.#s(t)}forgetOtherLists(s,e){let t=Vt(s);for(let i of this.#t(t)){let[r=""]=i.slice(t.length).split("/");e.has(r)||this.#s(i)}}#t(s){try{let{storage:e}=this;return e?Array.from({length:e.length},(t,i)=>e.key(i)).filter(t=>t!==null).filter(t=>t.startsWith(s)):[]}catch{return[]}}#c(s){try{return this.storage?.getItem(s)??null}catch{return null}}#n(s,e){try{return this.storage?.setItem(s,e),!0}catch{return!1}}#s(s){try{this.storage?.removeItem(s)}catch{}}};function Vt(n,s){let e=`${hi}pending/${n}/`;return s===void 0?e:`${e}${s}/`}function mr(n,s){try{let e=JSON.parse(n??"null");return e?.spaceId!==s||!Array.isArray(e.changes)?[]:e.changes.filter(fr)}catch{return[]}}function fr(n){return n!==null&&ni(n.collection)&&typeof n.id=="string"&&typeof n.group=="number"&&typeof n.data?.updatedAt=="number"}function zt(){try{return new qt(globalThis.localStorage??null)}catch{return new qt(null)}}var gr={items:{ownerId:"persons",plannedSuitcaseId:"suitcases"}},vr={itemSuitcases:["items","suitcases"],trunkPlacements:["suitcases"],reminderItems:["reminders","items"]},ui=["suitcases","items","persons","reminders"];function pi(n,s,e,t){let i=Math.min(s,t),r=new Map,o=new Set,a=new Set,l=0,h=0,p=(m,g)=>r.has(`${m} ${g}`)||e(m,g)?.deletedAt===null;for(let{collection:m,id:g,fields:b}of n){let x=e(m,g),P=(vr[m]??[]).map((U,G)=>[U,g.split("_")[G]??""]);if(!P.every(([U,G])=>p(U,G)))continue;let v={...b};for(let[U,G]of Object.entries(gr[m]??{})){let bt=v[U];typeof bt=="string"&&!p(G,bt)&&(v[U]=null)}let C=x!==void 0&&x.deletedAt!==null;if(x&&!C&&Object.keys(v).every(U=>x[U]===v[U]))continue;let O=C&&(ui.includes(m)||P.some(([U,G])=>o.has(`${U} ${G}`)));if(x&&x.updatedAt>=i&&!O)continue;let K=x?Math.max(i,x.updatedAt+1):i;r.set(`${m} ${g}`,{collection:m,id:g,data:{...v,createdAt:Math.min(x?.createdAt??K,K),updatedAt:K,deletedAt:null}}),C&&o.add(`${m} ${g}`),x&&!C?h++:(l++,ui.includes(m)&&a.add(g))}return{rows:[...r.values()],summary:{added:l,changed:h,newThings:a.size}}}function Rs(n){let s=1;for(;n.has(s);)s++;return s}function mi(n,s){let e=l=>l.collection==="trunkPlacements",t=new Set(n.filter(l=>l.collection==="suitcases").map(l=>l.id)),i=new Set(n.filter(e).map(l=>l.id)),r=new Map,o=l=>{let h=r.get(l)??new Set;return r.set(l,h),h};for(let[l,{place:h,number:p}]of s.active("trunkPlacements"))i.has(l)||(t.has(l)||s.getActive("suitcases",l))&&o(h).add(p);let a=new Set;for(let l of n){if(!e(l))continue;let h=o(l.data.place);h.has(l.data.number)?a.add(l):h.add(l.data.number)}return n.map(l=>{if(!a.has(l))return l;let h=o(l.data.place),p=Rs(h);return h.add(p),{...l,data:{...l.data,number:p}}})}var Kt=class{constructor(s,e,t,i){this.replica=s;this.now=e;this.deviceId=t;this.group=i;this.changes=[]}write(s,e,t,i=!1){let r=this.replica.get(s,e),o=Math.max(this.now,(r?.updatedAt??0)+1),a={...t,createdAt:r?.createdAt??o,updatedAt:o,deviceId:this.deviceId,deletedAt:i?o:null};this.replica.put({collection:s,id:e,data:a,group:this.group}),this.changes.push({collection:s,id:e,before:r,after:a})}save(s,e,t){let i=this.replica.getActive(s,e);(!i||!gi(i,t))&&this.write(s,e,t)}patch(s,e,t){let i=this.replica.getActive(s,e);i&&this.save(s,e,{...i,...t})}remove(s,e){let t=this.replica.getActive(s,e);t&&this.write(s,e,ri(s,t),!0)}removeLinks(s,e,t){for(let i of this.replica.active(s).keys())ae(i)[e]===t&&this.remove(s,i)}setLinks(s,e,t){for(let i of this.replica.active(s).keys()){let[r,o]=ae(i);r===e&&!t.has(o)&&this.remove(s,i)}for(let i of t)this.save(s,$t(e,i),{})}require(s,e){let t=this.replica.getActive(s,e);if(!t)throw new E("refused");return t}known(s,e){return this.replica.getActive(s,e)?e:null}savePerson(s){let e={name:Ge(s.name,{max:40}),colorKey:s.colorKey?Ft(s.colorKey):null};s.id!==void 0&&this.require("persons",s.id);let t=s.id??le();return this.save("persons",t,e),t}deletePerson(s){for(let[e,t]of this.replica.active("items"))t.ownerId===s&&this.patch("items",e,{ownerId:null});this.remove("persons",s)}saveSuitcase(s){let e={name:Ge(s.name),location:Ge(s.location??"",{canBeEmpty:!0})||null};s.id!==void 0&&this.require("suitcases",s.id);let t=s.id??le();return this.save("suitcases",t,e),t}deleteSuitcase(s){this.removeLinks("itemSuitcases",1,s);for(let[e,t]of this.replica.active("items"))t.plannedSuitcaseId===s&&this.patch("items",e,{plannedSuitcaseId:null});this.remove("trunkPlacements",s),this.remove("suitcases",s)}saveItem(s){let e=s.catalogKey?Ft(s.catalogKey):null;if(!s.nameIsCustom&&e===null)throw new E("invalid");let t=s.id!==void 0&&this.known("suitcases",s.id)!==null,i=s.isLoose??t,r={name:Ge(s.name),nameIsCustom:s.nameIsCustom,ownerId:this.known("persons",s.ownerId),catalogKey:e,categoryKey:Ft(s.categoryKey),plannedQuantity:Ts(s.plannedQuantity),plannedSuitcaseId:i?null:this.known("suitcases",s.plannedSuitcaseId)};s.id!==void 0&&this.require("items",s.id);let o=s.id??le();return i?(this.save("suitcases",o,{name:r.name,location:null}),t||this.unpackInto(o)):t&&(this.remove("itemSuitcases",$t(o,o)),this.remove("trunkPlacements",o),this.remove("suitcases",o)),this.save("items",o,r),o}unpackInto(s){let e=0;for(let[t,i]of this.replica.active("itemSuitcases")){let[r,o]=ae(t);r===s&&(this.known("suitcases",o)&&(e+=i.quantity),this.remove("itemSuitcases",t))}e>0&&this.save("itemSuitcases",$t(s,s),{quantity:e})}deleteItem(s){this.removeLinks("itemSuitcases",0,s),this.removeLinks("reminderItems",1,s),this.replica.getActive("items",s)&&(this.remove("trunkPlacements",s),this.remove("suitcases",s)),this.remove("items",s)}pack(s,e,t){let i=$t(s,e);if(Ts(t,0)===0){this.remove("itemSuitcases",i);return}this.require("items",s),this.require("suitcases",e),this.save("itemSuitcases",i,{quantity:t})}saveReminder(s){let{scheduledAt:e,minutesBeforeDeparture:t,onlyIfMissing:i}=s;if(e===null==(t===null))throw new E("invalid");let r=new Set(s.itemIds.filter(m=>this.replica.getActive("items",m))),o={scheduledAt:e===null?null:As(e),minutesBeforeDeparture:t===null?null:ci(t)},a=Ge(s.label,{max:120,canBeEmpty:i||s.itemIds.length>0}),l=s.id===void 0?void 0:this.require("reminders",s.id),h=l!==void 0&&l.isDone&&vi(l,o),p=s.id;return(p===void 0||Bt(p)!==i)&&(p!==void 0&&this.deleteReminder(p),p=li(i)),this.save("reminders",p,{label:a,...o,isDone:h}),this.setLinks("reminderItems",p,r),this.setLinks("reminderUsers",p,new Set(s.userIds.map(oi))),p}setReminderDone(s,e){this.require("reminders",s),this.patch("reminders",s,{isDone:e})}deleteReminder(s){this.removeLinks("reminderItems",0,s),this.removeLinks("reminderUsers",0,s),this.remove("reminders",s)}setDeparture(s){s===null?this.remove("departures",kt):this.save("departures",kt,{leavesAt:As(s)})}place(s,e,t,i){let r={x:Ps(t),y:Ps(i)};this.require("suitcases",s);let o=this.replica.getActive("trunkPlacements",s),a=o?.place===e?o.number:this.freeNumber(e,s);this.save("trunkPlacements",s,{number:a,...r,place:e})}usedNumbers(s,e){let t=new Set;for(let[i,r]of this.replica.active("trunkPlacements"))i!==e&&r.place===s&&this.known("suitcases",i)&&t.add(r.number);return t}freeNumber(s,e){return Rs(this.usedNumbers(s,e))}unplace(s){this.remove("trunkPlacements",s)}setPhoto(s,e,t){if(this.deletePhoto(e),!t)for(let[i,r]of this.replica.active("trunkPlacements"))r.place===e&&this.unplace(i);this.save("trunkPhotos",s,{place:e})}deletePhoto(s){for(let[e,t]of this.replica.active("trunkPhotos"))t.place===s&&this.remove("trunkPhotos",e)}revert(s){let e=[...s].sort((t,i)=>fi(t.collection)-fi(i.collection));for(let t of e)this.revertRow(t)}revertRow({collection:s,id:e,before:t,after:i}){let r=this.replica.get(s,e);if(r){if(i.deletedAt!==null)r.deletedAt!==null&&t&&this.restore(s,e,t);else if(t?.deletedAt!==null)r.deletedAt===null&&gi(r,Je(i))&&this.remove(s,e);else if(r.deletedAt===null){let o={},[a,l,h]=[t,i,r].map(p=>Je(p));for(let p of Object.keys(a))a[p]!==l[p]&&h[p]===l[p]&&(o[p]=a[p]);this.restore(s,e,{...r,...o})}}}restore(s,e,t){switch(s){case"items":{let i=Je(t);this.save(s,e,{...i,ownerId:this.known("persons",i.ownerId),plannedSuitcaseId:this.known("suitcases",i.plannedSuitcaseId)});return}case"itemSuitcases":{let[i,r]=ae(e);if(!this.replica.getActive("items",i)||!this.known("suitcases",r))return;break}case"reminderItems":{let[i,r]=ae(e);if(!this.replica.getActive("reminders",i)||!this.replica.getActive("items",r))return;break}case"reminderUsers":if(!this.replica.getActive("reminders",ae(e)[0]))return;break;case"trunkPlacements":{if(!this.known("suitcases",e))return;let i=Je(t),o=this.usedNumbers(i.place,e).has(i.number)?this.freeNumber(i.place,e):i.number;this.save(s,e,{...i,number:o});return}}this.save(s,e,Je(t))}};function fi(n){switch(n){case"persons":case"suitcases":return 0;case"itemSuitcases":case"reminderItems":case"reminderUsers":case"trunkPlacements":return 2;default:return 1}}function Je(n){let{createdAt:s,updatedAt:e,deviceId:t,deletedAt:i,...r}=n;return r}function vi(n,s){return Object.entries(s).every(([e,t])=>n[e]===t)}function gi(n,s){return vi(n,Je(s))}var yr=2048,yi=900*1024,Ms=[.85,.75,.65],br=256;async function Wt(n){let s=await xr(n),e=document.createElement("canvas");try{return await wr(s.width,s.height,async(t,i,r)=>{e.width=t,e.height=i;let o=e.getContext("2d");if(!o)throw new E("unknown");o.fillStyle="#fff",o.fillRect(0,0,t,i),o.imageSmoothingQuality="high",o.drawImage(s.image,0,0,t,i);let a=await new Promise(l=>{e.toBlob(l,"image/jpeg",r)});if(!a)throw new E("invalid");return new Uint8Array(await a.arrayBuffer())})}finally{s.close(),e.width=e.height=0}}async function xr(n){let s=URL.createObjectURL(n),e=new Image;try{e.src=s,await e.decode()}catch{throw URL.revokeObjectURL(s),new E("invalid")}let{naturalWidth:t,naturalHeight:i}=e;if(t===0||i===0)throw URL.revokeObjectURL(s),new E("invalid");return{image:e,width:t,height:i,close:()=>URL.revokeObjectURL(s)}}async function wr(n,s,e){let t=Math.max(n,s),i=Math.min(yr,t),r=0;for(;i>=Math.min(br,t);){let o=h=>Math.max(1,Math.round(h*i/t)),a=Ms[Math.min(r,Ms.length-1)],l=$r(await e(o(n),o(s),a));if(l.length<=yi)return l;if(r++,r>=Ms.length){let h=Math.min(.9,Math.sqrt(yi/l.length));i=Math.floor(i*h)}}throw new E("invalid")}var kr={224:"JFIF\0",226:"ICC_PROFILE\0",238:"Adobe"};function $r(n){if(n[0]!==255||n[1]!==216)throw new E("invalid");let s=[n.subarray(0,2)],e=2;for(;e+4<=n.length&&n[e]===255;){let t=n[e+1];if(t===255){e++;continue}let i=e+2+(n[e+2]<<8|n[e+3]);t===218&&(i=Cr(n,i));let r=t>=224&&t<=239;if(t!==254&&(!r||Lr(n,e+4,kr[t]))&&s.push(n.subarray(e,i)),e=i,n[e]===255&&n[e+1]===217)return s.push(n.subarray(e,e+2)),Er(s)}throw new E("invalid")}function Cr(n,s){let e=n.indexOf(255,s);for(;e>=0&&e+1<n.length;){let t=n[e+1];if(t!==0&&(t<208||t>215))return e;e=n.indexOf(255,e+2)}return n.length}function Lr(n,s,e){return e!==void 0&&Array.from(e).every((t,i)=>n[s+i]===t.charCodeAt(0))}function Er(n){let s=new Uint8Array(n.reduce((t,i)=>t+i.length,0)),e=0;for(let t of n)s.set(t,e),e+=t.length;return s}function bi(n){let s="";for(let e=0;e<n.length;e+=32768)s+=String.fromCharCode(...n.subarray(e,e+32768));return btoa(s)}function xi(n){return Uint8Array.from(atob(n),s=>s.charCodeAt(0))}var wi=3e4,ki=3;function Ae(n){return n instanceof E?n:new E($i(n))}function $i(n){if(n===ki)return"disconnected";if(typeof n!="object"||n===null)return"unknown";if("error"in n)return $i(n.error);let{code:s,message:e}=n;switch(s){case ki:case"not_loaded":case"unknown_command":return"disconnected";case"unauthorized":return"access_lost";case"invalid_format":return"invalid";case"refused":{let t=typeof e=="string"?e:"";return t.includes("too many")?"too_many":t==="wrong name"?"invalid":"refused"}default:return"unknown"}}var et=class{constructor(s,e,t){this.connection=s;this.onReady=e;this.onDrop=t}#i=!0;#e=!0;#t=new Set;get isUp(){return this.#i}open(){this.#e&&(this.#e=!1,this.#i=this.connection.connected!==!1,this.connection.addEventListener("ready",this.#c),this.connection.addEventListener("disconnected",this.#n))}close(){this.#e=!0,this.connection.removeEventListener("ready",this.#c),this.connection.removeEventListener("disconnected",this.#n)}#c=()=>{this.#i=!0,this.onReady()};#n=()=>{this.#i=!1;for(let s of this.#t)s(new E("disconnected"));this.#t.clear(),this.onDrop()};call(s,e={},t=wi){return this.#s(()=>this.connection.sendMessagePromise({type:`suitcase_list/${s}`,...e}),t)}async subscribe(s,e,t){let i=!0,r=this.connection.subscribeMessage(a=>{i&&t(a)},{type:`suitcase_list/${s}`,...e},{resubscribe:!1}),o=()=>{i=!1,r.then(a=>a()).catch(()=>{})};try{await this.#s(()=>r,wi)}catch(a){throw o(),a}return o}#s(s,e){return this.#i?new Promise((t,i)=>{let r=a=>{clearTimeout(o),this.#t.delete(r),i(Ae(a))},o=setTimeout(()=>r(new E("disconnected")),e);this.#t.add(r),s().then(a=>{clearTimeout(o),this.#t.delete(r),t(a)},r)}):Promise.reject(new E("disconnected"))}};function jt(){return{persons:new Map,suitcases:new Map,items:new Map,itemSuitcases:new Map,trunkPhotos:new Map,trunkPlacements:new Map,departures:new Map,reminders:new Map,reminderItems:new Map,reminderUsers:new Map}}var Tr=300*1e3,Zt=class{#i=jt();#e=new Map;get pending(){return[...this.#e.values()]}get(s,e){return this.#e.get(Qt(s,e))?.data??this.#i[s].get(e)}getActive(s,e){let t=e===null?void 0:this.get(s,e);return t?.deletedAt===null?t:void 0}active(s){let e=new Map(this.#i[s]);for(let{collection:t,id:i,data:r}of this.#e.values())t===s&&e.set(i,r);for(let[t,i]of e)i.deletedAt!==null&&e.delete(t);return e}put(s){let e=Qt(s.collection,s.id),t=this.get(s.collection,s.id);t&&!Xe(s.data,t)||(this.#e.delete(e),this.#e.set(e,s))}confirm(s,e){this.receive(s.collection,s.id,e??s.data)}drop(s){for(let e of s){let t=Qt(e.collection,e.id);this.#e.get(t)===e&&this.#e.delete(t)}}fixFutureDates(s){for(let[e,t]of this.#e){let{collection:i,id:r,data:o}=t,a=this.#i[i].get(r)?.updatedAt??0;if(o.updatedAt<=Math.max(s+Tr,a+1))continue;let l=Math.max(s,a+1);this.#e.set(e,{...t,data:{...o,updatedAt:l,createdAt:Math.min(o.createdAt,l),deletedAt:o.deletedAt===null?null:l}})}}receive(s,e,t){let i=this.#i[s],r=i.get(e);(!r||Xe(t,r))&&i.set(e,t);let o=Qt(s,e),a=this.#e.get(o);return a?Xe(a.data,t)?!1:(this.#e.delete(o),!0):!r||Xe(t,r)}reset(s){this.#i=s;for(let[e,{collection:t,id:i,data:r}]of this.#e){let o=s[t].get(i);o&&!Xe(r,o)&&this.#e.delete(e)}}clear(){this.#i=jt(),this.#e.clear()}};function Qt(n,s){return`${n}/${s}`}function Li(n){let s={numeric:!0,sensitivity:"base"};try{return new Intl.Collator(n,s).compare}catch{return new Intl.Collator(void 0,s).compare}}function Ar(n){return(s,e)=>n(s.name,e.name)||(s.id<e.id?-1:1)}function Ei(n,s){let e=new Map;for(let[m,{name:g,colorKey:b}]of n.active("persons"))e.set(m,{id:m,name:g,colorKey:b});let t=n.active("items"),i=[],r=[],o=new Map;for(let[m,{name:g,location:b}]of n.active("suitcases")){let x=t.has(m);if(!x&&n.get("items",m))continue;let P={id:m,name:g,location:b};o.set(m,P),(x?r:i).push(P)}let a=new Map;for(let[m,{quantity:g}]of n.active("itemSuitcases")){let[b,x]=ae(m),P=o.get(x);if(!P)continue;let v=a.get(b)??[];v.push({suitcase:P,quantity:g}),a.set(b,v)}let l=Ar(s),h=[...t].map(([m,g])=>{let b=(a.get(m)??[]).sort((P,v)=>l(P.suitcase,v.suitcase)),x=b.reduce((P,v)=>P+v.quantity,0);return{id:m,name:g.name,nameIsCustom:g.nameIsCustom,catalogKey:g.catalogKey,categoryKey:g.categoryKey,owner:e.get(g.ownerId??"")??null,plannedQuantity:g.plannedQuantity,plannedSuitcase:o.get(g.plannedSuitcaseId??"")??null,packed:b,packedQuantity:x,remaining:Math.max(0,g.plannedQuantity-x),isLoose:o.has(m)}});h.sort(l);let p=n.getActive("departures",kt)?.leavesAt??null;return{persons:[...e.values()].sort(l),suitcases:i.sort(l),loose:r.sort(l),items:h,reminders:Pr(n,h,p,s),placements:Mr(n,o),photos:Ir(n),departure:p}}function Pr(n,s,e,t){let i=Ci(n,"reminderItems"),r=Ci(n,"reminderUsers"),o=[...n.active("reminders")].map(([l,h])=>({id:l,label:h.label,scheduledAt:h.scheduledAt,minutesBeforeDeparture:h.minutesBeforeDeparture,isDone:h.isDone,onlyIfMissing:Bt(l),items:s.filter(p=>i.get(l)?.has(p.id)),userIds:[...r.get(l)??[]].map(ai)})),a=new Map(o.map(l=>[l.id,Rr(l,e)]));return o.sort((l,h)=>a.get(l.id)-a.get(h.id)||t(l.label,h.label)||(l.id<h.id?-1:1))}function Ci(n,s){let e=new Map;for(let t of n.active(s).keys()){let[i,r]=ae(t);e.set(i,(e.get(i)??new Set).add(r))}return e}function Rr(n,s){return n.scheduledAt!==null?Date.parse(`${n.scheduledAt}Z`):(s===null?864e13:Date.parse(`${s}Z`))-(n.minutesBeforeDeparture??0)*6e4}function Mr(n,s){let e=[];for(let[t,i]of n.active("trunkPlacements")){let{number:r,x:o,y:a,place:l}=i,h=s.get(t);h&&e.push({suitcase:h,number:r,x:o,y:a,place:l})}return e.sort((t,i)=>Es.indexOf(t.place)-Es.indexOf(i.place)||t.number-i.number||(t.suitcase.id<i.suitcase.id?-1:1))}function Ir(n){let s=[...n.active("trunkPhotos")].sort(([t,i],[r,o])=>i.createdAt-o.createdAt||(t<r?-1:1)),e={};for(let[t,{place:i}]of s)e[i]={id:t};return e}var Sr=1,_r=200,Hr=1e3,Or=3e4,Nr=5*6e4,Ti=12e4,Ur=6,Xt=class extends EventTarget{constructor(e,t,i={store:zt(),reduce:Wt}){super();this.tools=i;this.#s=t,this.#i=e.user.id,this.#c=Li(e.language),this.#e=new et(e.connection,()=>this.#W(),()=>this.#Q())}#i;#e;#t=new Zt;#c;#n=new Map;#s;#h=null;#f=!1;#a=null;#u=null;#g="";#r=null;#p=null;#y=new Map;#L=0;#b=0;#o=!1;#$=null;#x=null;#l=!0;#S=!1;#w=!1;#_=!1;#N=Promise.resolve();#E=0;#P;#U;get info(){return this.#s}get snapshot(){return this.#h}get isOnline(){return this.#f}get pending(){return new Set(this.#t.pending.map(e=>e.group)).size}get lost(){return this.#a}setInfo(e){this.#s={...e,canWrite:this.#u??e.canWrite},this.#m(),this.#a&&this.#o&&this.#C()}start(){return this.#o||(this.#o=!0,this.#e.open(),this.#U=setInterval(()=>this.#C(),Nr),typeof document<"u"&&document.addEventListener("visibilitychange",this.#D),this.#C()),this.#N}stop(){this.#o&&(this.#o=!1,clearTimeout(this.#P),clearInterval(this.#U),typeof document<"u"&&document.removeEventListener("visibilitychange",this.#D),this.#R(),this.#e.close(),this.#f=!1,this.#m())}#D=()=>{document.visibilityState==="visible"&&this.#C()};#W(){this.#E=0,this.#_=!0,this.#C()}#Q(){this.#R(),this.#f=!1,this.#m()}#R(){this.#$?.(),this.#$=null,this.#x=null}#C(){this.#l=!0,this.#M()}#M(){this.#w=!0,!this.#S&&(this.#S=!0,this.#N=this.#j())}async#j(){for(clearTimeout(this.#P);this.#w;){this.#w=this.#_=!1;try{this.#l&&this.#o&&await this.#X(),await this.#ee(),this.#E=0,this.#o&&(this.#f=this.#e.isUp),this.#B()&&(this.#l=this.#w=!0)}catch(e){this.#Z(Ae(e).code)}this.#m()}this.#S=!1}#Z(e){if(this.#l=!0,this.#f=!1,!this.#o||!this.#e.isUp||this.#_)return;if(e==="access_lost"&&this.#E===0){this.#E++,this.#w=!0;return}let t=Math.min(Hr*2**this.#E++,Or);clearTimeout(this.#P),this.#P=setTimeout(()=>this.#M(),t),this.#w=!1}#T(e,t={},i){let r=this.#s.id;return this.#e.call(e,{list_id:r,...t},i)}async#X(){this.#l=!1;let e;try{this.#$||await this.#Y(),e=await this.#T("info")}catch(i){if(Ae(i).code!=="access_lost")throw i;this.#q("access_lost");return}if(e.protocol!==Sr){this.#z("unknown"),this.#r=null;return}if(this.#x&&this.#x!==e.instance_id){this.#R(),this.#l=this.#w=!0;return}if(this.#p=e,!e.can_read){this.#q("access_lost");return}this.#L=Math.round(e.server_time/1e3)-Date.now(),this.#a=null;let t=this.#r?.space_id===e.space_id&&this.#r.instance_id===e.instance_id;this.#u=e.can_write,this.#s.canWrite!==e.can_write&&(this.#s={...this.#s,canWrite:e.can_write}),t?await this.#G(e):await this.#J(e),this.#r=e,e.can_write||this.#se()}async#Y(){this.#$=await this.#e.subscribe("subscribe",{list_id:this.#s.id},e=>{this.#p=e,this.#x=this.#p.instance_id,this.#B()&&this.#C()}),(!this.#o||!this.#e.isUp)&&this.#R()}#B(){let[e,t]=[this.#p,this.#r];return!e||!this.#o?!1:t?e.can_read!==t.can_read||e.can_write!==t.can_write||e.instance_id!==t.instance_id||e.space_id!==t.space_id||wt.some(i=>e.changes[i]!==t.changes[i]):e.can_read&&this.#a==="access_lost"}async#G(e){let t=!1;try{for(let i of wt){if(e.changes[i]===this.#r?.changes[i])continue;let r=this.#y.get(i)??null,o=await this.#F(i,r);for(let[a,l]of Object.entries(o))this.#t.receive(i,a,l)&&(t=!0)}}finally{t&&(this.#v(),this.#k())}}async#J(e){let t=this.#r?.space_id===e.space_id;this.#y.clear();let i=jt();for(let a of wt){if(e.changes[a]===void 0)continue;let l=await this.#F(a,null),h=i[a];for(let[p,m]of Object.entries(l))h.set(p,m)}this.#r&&!t&&this.#t.clear(),this.#t.reset(i);let{store:r}=this.tools,o=r.takePending(this.#i,this.#s.id,e.space_id);for(let a of o){let l=this.#b+1+a.group;this.#t.put({...a,group:l})}this.#b+=1+Math.max(0,...o.map(a=>a.group)),this.#r=e,this.#v(),this.#k()}async#F(e,t){let{rows:i,latest:r}=await this.#T("fetch",{collection:e,after:t});return r!==null&&this.#y.set(e,r),i}async#ee(){for(;this.#r&&this.#u&&this.#t.pending.length>0;)this.#t.fixFutureDates(this.#H()),await this.#V(this.#t.pending.slice(0,_r))}async#V(e){let t;try{({kept:t}=await this.#T("push",{records:e.map(({collection:i,id:r,data:o})=>({collection:i,id:r,data:o}))}))}catch(i){let r=Ae(i);if(!["refused","too_many","invalid"].includes(r.code))throw r;await this.#te(e,r);return}e.forEach((i,r)=>{this.#t.confirm(i,t[r]??null)}),this.#v(),this.#m(),t.some(i=>i!==null)&&this.#k()}async#te(e,t){let i=new Set(e.map(o=>o.group));if(i.size>1){for(let o of i)await this.#V(e.filter(a=>a.group===o));return}let[r]=i;this.#t.drop(this.#t.pending.filter(o=>o.group===r)),this.#v(),this.#k(),this.#m(),this.#K(t)}#H(){return Date.now()+this.#L}#se(){let{pending:e}=this.#t;e.length!==0&&(this.#t.drop(e),this.#v(),this.#k(),this.#K(new E("refused")))}#q(e){this.#r=this.#p=null,this.#t.clear(),this.#n.clear(),this.tools.store.forgetPending(this.#i,this.#s.id),this.#h&&(this.#h=null,this.dispatchEvent(new Event("change"))),this.#z(e)}#z(e){this.#a=e,this.#m()}#v(e=this.#t.pending){return this.#r?this.tools.store.savePending(this.#i,this.#s.id,this.#r.space_id,e):!1}#k(){this.#h=Ei(this.#t,this.#c),this.dispatchEvent(new Event("change"))}#m(){let{isOnline:e,pending:t,lost:i}=this,r=JSON.stringify([e,t,i,this.#s]);r!==this.#g&&(this.#g=r,this.dispatchEvent(new Event("status")))}#K(e){this.dispatchEvent(new CustomEvent("error",{detail:e}))}#I(){if(this.#a)throw new E(this.#a);if(!this.#h)throw new E("disconnected");if(!this.#u)throw new E("refused")}#d(e){this.#I();let t=new Kt(this.#t,this.#H(),this.tools.store.deviceId,++this.#b),i=e(t);return t.changes.length>0&&(this.#v(),this.#k(),this.#m(),this.#M()),{result:i,changes:t.changes}}#A(e){let{changes:t}=this.#d(e),i=!1;return()=>{i||(this.#d(r=>r.revert(t)),i=!0)}}savePerson(e){return this.#d(t=>t.savePerson(e)).result}deletePerson(e){return this.#A(t=>t.deletePerson(e))}saveSuitcase(e){return this.#d(t=>t.saveSuitcase(e)).result}deleteSuitcase(e){return this.#A(t=>t.deleteSuitcase(e))}saveItem(e){return this.#d(t=>t.saveItem(e)).result}deleteItem(e){return this.#A(t=>t.deleteItem(e))}pack(e,t,i){return this.#A(r=>r.pack(e,t,i))}saveReminder(e){return this.#d(t=>t.saveReminder(e)).result}setReminderDone(e,t){this.#d(i=>i.setReminderDone(e,t))}deleteReminder(e){return this.#A(t=>t.deleteReminder(e))}setDeparture(e){this.#d(t=>t.setDeparture(e))}place(e,t,i,r){this.#d(o=>o.place(e,t,i,r))}unplace(e){this.#d(t=>t.unplace(e))}async importRows(e,t,i=!1){this.#I();let r=pi(e,t,(h,p)=>this.#t.get(h,p),this.#H());if(i||r.rows.length===0)return r.summary;let o=++this.#b,{deviceId:a}=this.tools.store,l=mi(r.rows,this.#t).map(({collection:h,id:p,data:m})=>({collection:h,id:p,data:{...m,deviceId:a},group:o}));if(!this.#v([...this.#t.pending,...l]))throw this.#v(),new E("too_many");for(let h of l)this.#t.put(h);return this.#k(),this.#m(),this.#M(),r.summary}async photo(e){let t=this.#n.get(e);if(t)return this.#O(e,t),t;let{data:i}=await this.#T("get_photo",{photo_id:e},Ti);if(i===null)return null;let r=new Blob([xi(i)],{type:"image/jpeg"});return this.#h&&this.#O(e,r),r}#O(e,t){this.#n.delete(e),this.#n.set(e,t);for(let i of this.#n.keys()){if(this.#n.size<=Ur)break;this.#n.delete(i)}}async setPhoto(e,t,i){this.#I();let r=await this.tools.reduce(t),o=le();await this.#T("put_photo",{photo_id:o,data:bi(r)},Ti),this.#I(),this.#O(o,new Blob([r.slice()],{type:"image/jpeg"})),this.#d(a=>a.setPhoto(o,e,i))}async deletePhoto(e){this.#d(t=>t.deletePhoto(e))}};var Dr=1e3,Br=3e4,Fr=5*6e4,Yt=class extends EventTarget{#i;#e;#t;#c;#n=new Map;#s=null;#h=null;#f=!1;#a=!1;#u=null;#g=0;#r=()=>{};#p=0;#y;#L;constructor(s,e){super(),this.#i=s,this.#c=e??{store:zt(),reduce:Wt},this.#t=this.#c.store,this.#e=new et(s.connection,()=>{this.#p=0,this.#o()},()=>this.#b())}get all(){return this.#h}get canCreate(){return this.#f}async start(){this.#a||(this.#a=!0,this.#e.open(),this.#L=setInterval(()=>{this.#o()},Fr),await this.#o())}stop(){this.#a=!1,clearTimeout(this.#y),clearInterval(this.#L),this.#b(),this.#e.close();for(let s of this.#n.values())s.stop()}#b(){this.#g++,this.#r(),this.#u?.(),this.#u=null}async#o(){clearTimeout(this.#y);let s=++this.#g;this.#r();let e=this.#u;this.#u=null;try{let t=new Promise(r=>{this.#r=r}),i=await this.#e.subscribe("lists",{},r=>{s===this.#g&&this.#$(r),this.#r()});if(s!==this.#g||!this.#a){i();return}this.#u=i,this.#p=0,await t}catch{if(s!==this.#g||!this.#a||!this.#e.isUp)return;let t=Math.min(Dr*2**this.#p++,Br);this.#y=setTimeout(()=>{this.#o()},t)}finally{e?.()}}#$({lists:s,can_create:e}){this.#s=s,this.#f=e,this.#x(),this.#t.forgetOtherLists(this.#i.user.id,new Set(s.map(t=>t.id)));for(let t of this.#h??[])this.#n.get(t.id)?.setInfo(t)}#x(){this.#h=(this.#s??[]).map(s=>({id:s.id,name:s.name,isRestricted:s.is_restricted,canWrite:s.can_write,canManage:s.can_manage})),this.dispatchEvent(new Event("change"))}open(s){let e=this.#n.get(s);if(!e){let t=this.#h?.find(i=>i.id===s)??{id:s,name:null,isRestricted:!1,canWrite:!1,canManage:!1};e=new Xt(this.#i,t,this.#c),this.#n.set(s,e)}return e}async#l(s,e){try{return await this.#e.call(s,e)}catch(t){let i=Ae(t);throw i.code==="access_lost"?new E("refused"):i}}async create(s,e){let t=await this.#l("create_list",{name:s,is_restricted:e});return this.#s&&!this.#s.some(i=>i.id===t.id)&&(this.#s=[...this.#s,t],this.#x()),t.id}async rename(s,e){await this.#l("rename_list",{list_id:s,name:e})}async reset(s){await this.#l("reset_list",{list_id:s})}async remove(s){await this.#l("delete_list",{list_id:s}),this.#n.get(s)?.stop(),this.#n.delete(s)}async users(s){let{users:e}=await this.#l("list_users",{list_id:s}),t=this.#s?.find(i=>i.id===s);return{users:e.map(i=>({id:i.id,name:i.name,canWrite:i.can_write})),editors:t?.editors??[],viewers:t?.viewers??[]}}async setAccess(s,e,t,i){await this.#l("set_list_access",{list_id:s,is_restricted:e,editors:t,viewers:i})}};var Gt=globalThis,Jt=Gt.ShadowRoot&&(Gt.ShadyCSS===void 0||Gt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Is=Symbol(),Ai=new WeakMap,Ct=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==Is)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(Jt&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=Ai.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&Ai.set(e,s))}return s}toString(){return this.cssText}},Pi=n=>new Ct(typeof n=="string"?n:n+"",void 0,Is),k=(n,...s)=>{let e=n.length===1?n[0]:s.reduce((t,i,r)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+n[r+1],n[0]);return new Ct(e,n,Is)},Ri=(n,s)=>{if(Jt)n.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),i=Gt.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,n.appendChild(t)}},Ss=Jt?n=>n:n=>n instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return Pi(e)})(n):n;var{is:Vr,defineProperty:qr,getOwnPropertyDescriptor:zr,getOwnPropertyNames:Kr,getOwnPropertySymbols:Wr,getPrototypeOf:Qr}=Object,es=globalThis,Mi=es.trustedTypes,jr=Mi?Mi.emptyScript:"",Zr=es.reactiveElementPolyfillSupport,Lt=(n,s)=>n,Et={toAttribute(n,s){switch(s){case Boolean:n=n?jr:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,s){let e=n;switch(s){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},ts=(n,s)=>!Vr(n,s),Ii={attribute:!0,type:String,converter:Et,reflect:!1,useDefault:!1,hasChanged:ts};Symbol.metadata??=Symbol("metadata"),es.litPropertyMetadata??=new WeakMap;var ge=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=Ii){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(s,t,e);i!==void 0&&qr(this.prototype,s,i)}}static getPropertyDescriptor(s,e,t){let{get:i,set:r}=zr(this.prototype,s)??{get(){return this[e]},set(o){this[e]=o}};return{get:i,set(o){let a=i?.call(this);r?.call(this,o),this.requestUpdate(s,a,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Ii}static _$Ei(){if(this.hasOwnProperty(Lt("elementProperties")))return;let s=Qr(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(Lt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Lt("properties"))){let e=this.properties,t=[...Kr(e),...Wr(e)];for(let i of t)this.createProperty(i,e[i])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let i of t)e.unshift(Ss(i))}else s!==void 0&&e.push(Ss(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ri(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,t);if(i!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:Et).toAttribute(e,t.type);this._$Em=s,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(s,e){let t=this.constructor,i=t._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let r=t.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Et;this._$Em=i;let a=o.fromAttribute(e,r.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(s,e,t,i=!1,r){if(s!==void 0){let o=this.constructor;if(i===!1&&(r=this[s]),t??=o.getPropertyOptions(s),!((t.hasChanged??ts)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(o._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:i,wrapped:r},o){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,o??e??this[s]),r!==!0||o!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,r]of t){let{wrapped:o}=r,a=this[i];o!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,r,a)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};ge.elementStyles=[],ge.shadowRootOptions={mode:"open"},ge[Lt("elementProperties")]=new Map,ge[Lt("finalized")]=new Map,Zr?.({ReactiveElement:ge}),(es.reactiveElementVersions??=[]).push("2.1.2");var Hs=globalThis,Si=n=>n,ss=Hs.trustedTypes,_i=ss?ss.createPolicy("lit-html",{createHTML:n=>n}):void 0,Os="$lit$",ve=`lit$${Math.random().toFixed(9).slice(2)}$`,Ns="?"+ve,Xr=`<${Ns}>`,Me=document,At=()=>Me.createComment(""),Pt=n=>n===null||typeof n!="object"&&typeof n!="function",Us=Array.isArray,Bi=n=>Us(n)||typeof n?.[Symbol.iterator]=="function",_s=`[ 	
\f\r]`,Tt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Hi=/-->/g,Oi=/>/g,Pe=RegExp(`>|${_s}(?:([^\\s"'>=/]+)(${_s}*=${_s}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ni=/'/g,Ui=/"/g,Fi=/^(?:script|style|textarea|title)$/i,Ds=n=>(s,...e)=>({_$litType$:n,strings:s,values:e}),c=Ds(1),st=Ds(2),ol=Ds(3),F=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),Di=new WeakMap,Re=Me.createTreeWalker(Me,129);function Vi(n,s){if(!Us(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return _i!==void 0?_i.createHTML(s):s}var qi=(n,s)=>{let e=n.length-1,t=[],i,r=s===2?"<svg>":s===3?"<math>":"",o=Tt;for(let a=0;a<e;a++){let l=n[a],h,p,m=-1,g=0;for(;g<l.length&&(o.lastIndex=g,p=o.exec(l),p!==null);)g=o.lastIndex,o===Tt?p[1]==="!--"?o=Hi:p[1]!==void 0?o=Oi:p[2]!==void 0?(Fi.test(p[2])&&(i=RegExp("</"+p[2],"g")),o=Pe):p[3]!==void 0&&(o=Pe):o===Pe?p[0]===">"?(o=i??Tt,m=-1):p[1]===void 0?m=-2:(m=o.lastIndex-p[2].length,h=p[1],o=p[3]===void 0?Pe:p[3]==='"'?Ui:Ni):o===Ui||o===Ni?o=Pe:o===Hi||o===Oi?o=Tt:(o=Pe,i=void 0);let b=o===Pe&&n[a+1].startsWith("/>")?" ":"";r+=o===Tt?l+Xr:m>=0?(t.push(h),l.slice(0,m)+Os+l.slice(m)+ve+b):l+ve+(m===-2?a:b)}return[Vi(n,r+(n[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},Rt=class n{constructor({strings:s,_$litType$:e},t){let i;this.parts=[];let r=0,o=0,a=s.length-1,l=this.parts,[h,p]=qi(s,e);if(this.el=n.createElement(h,t),Re.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(i=Re.nextNode())!==null&&l.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let m of i.getAttributeNames())if(m.endsWith(Os)){let g=p[o++],b=i.getAttribute(m).split(ve),x=/([.?@])?(.*)/.exec(g);l.push({type:1,index:r,name:x[2],strings:b,ctor:x[1]==="."?ns:x[1]==="?"?rs:x[1]==="@"?os:Se}),i.removeAttribute(m)}else m.startsWith(ve)&&(l.push({type:6,index:r}),i.removeAttribute(m));if(Fi.test(i.tagName)){let m=i.textContent.split(ve),g=m.length-1;if(g>0){i.textContent=ss?ss.emptyScript:"";for(let b=0;b<g;b++)i.append(m[b],At()),Re.nextNode(),l.push({type:2,index:++r});i.append(m[g],At())}}}else if(i.nodeType===8)if(i.data===Ns)l.push({type:2,index:r});else{let m=-1;for(;(m=i.data.indexOf(ve,m+1))!==-1;)l.push({type:7,index:r}),m+=ve.length-1}r++}}static createElement(s,e){let t=Me.createElement("template");return t.innerHTML=s,t}};function Ie(n,s,e=n,t){if(s===F)return s;let i=t!==void 0?e._$Co?.[t]:e._$Cl,r=Pt(s)?void 0:s._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(n),i._$AT(n,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(s=Ie(n,i._$AS(n,s.values),i,t)),s}var is=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,i=(s?.creationScope??Me).importNode(e,!0);Re.currentNode=i;let r=Re.nextNode(),o=0,a=0,l=t[0];for(;l!==void 0;){if(o===l.index){let h;l.type===2?h=new tt(r,r.nextSibling,this,s):l.type===1?h=new l.ctor(r,l.name,l.strings,this,s):l.type===6&&(h=new as(r,this,s)),this._$AV.push(h),l=t[++a]}o!==l?.index&&(r=Re.nextNode(),o++)}return Re.currentNode=Me,i}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},tt=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=Ie(this,s,e),Pt(s)?s===d||s==null||s===""?(this._$AH!==d&&this._$AR(),this._$AH=d):s!==this._$AH&&s!==F&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):Bi(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==d&&Pt(this._$AH)?this._$AA.nextSibling.data=s:this.T(Me.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,i=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=Rt.createElement(Vi(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new is(i,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(s){let e=Di.get(s.strings);return e===void 0&&Di.set(s.strings,e=new Rt(s)),e}k(s){Us(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let r of s)i===e.length?e.push(t=new n(this.O(At()),this.O(At()),this,this.options)):t=e[i],t._$AI(r),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=Si(s).nextSibling;Si(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},Se=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,i,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=s,this.name=e,this._$AM=i,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=d}_$AI(s,e=this,t,i){let r=this.strings,o=!1;if(r===void 0)s=Ie(this,s,e,0),o=!Pt(s)||s!==this._$AH&&s!==F,o&&(this._$AH=s);else{let a=s,l,h;for(s=r[0],l=0;l<r.length-1;l++)h=Ie(this,a[t+l],e,l),h===F&&(h=this._$AH[l]),o||=!Pt(h)||h!==this._$AH[l],h===d?s=d:s!==d&&(s+=(h??"")+r[l+1]),this._$AH[l]=h}o&&!i&&this.j(s)}j(s){s===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ns=class extends Se{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===d?void 0:s}},rs=class extends Se{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==d)}},os=class extends Se{constructor(s,e,t,i,r){super(s,e,t,i,r),this.type=5}_$AI(s,e=this){if((s=Ie(this,s,e,0)??d)===F)return;let t=this._$AH,i=s===d&&t!==d||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,r=s!==d&&(t===d||i);i&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},as=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){Ie(this,s)}},zi={M:Os,P:ve,A:Ns,C:1,L:qi,R:is,D:Bi,V:Ie,I:tt,H:Se,N:rs,U:os,B:ns,F:as},Yr=Hs.litHtmlPolyfillSupport;Yr?.(Rt,tt),(Hs.litHtmlVersions??=[]).push("3.3.3");var Ki=(n,s,e)=>{let t=e?.renderBefore??s,i=t._$litPart$;if(i===void 0){let r=e?.renderBefore??null;t._$litPart$=i=new tt(s.insertBefore(At(),r),r,void 0,e??{})}return i._$AI(n),i};var Bs=globalThis,A=class extends ge{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Ki(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};A._$litElement$=!0,A.finalized=!0,Bs.litElementHydrateSupport?.({LitElement:A});var Gr=Bs.litElementPolyfillSupport;Gr?.({LitElement:A});(Bs.litElementVersions??=[]).push("4.2.2");var L=n=>(s,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(n,s)}):customElements.define(n,s)};var Jr={attribute:!0,type:String,converter:Et,reflect:!1,hasChanged:ts},eo=(n=Jr,s,e)=>{let{kind:t,metadata:i}=e,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),t==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(e.name,n),t==="accessor"){let{name:o}=e;return{set(a){let l=s.get.call(this);s.set.call(this,a),this.requestUpdate(o,l,n,!0,a)},init(a){return a!==void 0&&this.C(o,void 0,n,a),a}}}if(t==="setter"){let{name:o}=e;return function(a){let l=this[o];s.call(this,a),this.requestUpdate(o,l,n,!0,a)}}throw Error("Unsupported decorator location: "+t)};function f(n){return(s,e)=>typeof e=="object"?eo(n,s,e):((t,i,r)=>{let o=i.hasOwnProperty(r);return i.constructor.createProperty(r,t),o?Object.getOwnPropertyDescriptor(i,r):void 0})(n,s,e)}function y(n){return f({...n,state:!0,attribute:!1})}var _e=(n,s,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof s!="object"&&Object.defineProperty(n,s,e),e);function S(n,s){return(e,t,i)=>{let r=o=>o.renderRoot?.querySelector(n)??null;if(s){let{get:o,set:a}=typeof t=="object"?e:i??(()=>{let l=Symbol();return{get(){return this[l]},set(h){this[l]=h}}})();return _e(e,t,{get(){let l=o.call(this);return l===void 0&&(l=r(this),(l!==null||this.hasUpdated)&&a.call(this,l)),l}})}return _e(e,t,{get(){return r(this)}})}}var se={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ke=n=>(...s)=>({_$litDirective$:n,values:s}),ce=class{constructor(s){}get _$AU(){return this._$AM._$AU}_$AT(s,e,t){this._$Ct=s,this._$AM=e,this._$Ci=t}_$AS(s,e){return this.update(s,e)}update(s,e){return this.render(...e)}};var He=ke(class extends ce{constructor(n){if(super(n),n.type!==se.ATTRIBUTE||n.name!=="class"||n.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(n){return" "+Object.keys(n).filter(s=>n[s]).join(" ")+" "}update(n,[s]){if(this.st===void 0){this.st=new Set,n.strings!==void 0&&(this.nt=new Set(n.strings.join(" ").split(/\s/).filter(t=>t!=="")));for(let t in s)s[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(s)}let e=n.element.classList;for(let t of this.st)t in s||(e.remove(t),this.st.delete(t));for(let t in s){let i=!!s[t];i===this.st.has(t)||this.nt?.has(t)||(i?(e.add(t),this.st.add(t)):(e.remove(t),this.st.delete(t)))}return F}});var{I:to}=zi,Wi=n=>n;var ji=n=>n.strings===void 0,Qi=()=>document.createComment(""),it=(n,s,e)=>{let t=n._$AA.parentNode,i=s===void 0?n._$AB:s._$AA;if(e===void 0){let r=t.insertBefore(Qi(),i),o=t.insertBefore(Qi(),i);e=new to(r,o,n,n.options)}else{let r=e._$AB.nextSibling,o=e._$AM,a=o!==n;if(a){let l;e._$AQ?.(n),e._$AM=n,e._$AP!==void 0&&(l=n._$AU)!==o._$AU&&e._$AP(l)}if(r!==i||a){let l=e._$AA;for(;l!==r;){let h=Wi(l).nextSibling;Wi(t).insertBefore(l,i),l=h}}}return e},$e=(n,s,e=n)=>(n._$AI(s,e),n),so={},nt=(n,s=so)=>n._$AH=s,Zi=n=>n._$AH,ls=n=>{n._$AR(),n._$AA.remove()};var Xi=ke(class extends ce{constructor(){super(...arguments),this.key=d}render(n,s){return this.key=n,s}update(n,[s,e]){return s!==this.key&&(nt(n),this.key=s),e}});var Yi={appTitle:"Suitcase List",navSuitcases:"Suitcases",navItems:"Items",navPeople:"People",navTrunk:"Trunk",navReminders:"Reminders",navMain:"Pages of the list",listMain:"Main list",listChange:"Change list",listManage:"Manage the lists",listMenu:"Lists and options",listNone:"You do not have a list yet.",listCreate:"Create a list",readOnly:"You can view this list, but not change it.",offline:"Home Assistant is not responding. Your changes will be sent later.",pending:{one:"One change not sent yet.",other:"{count} changes not sent yet."},loading:"Loading\u2026",loadFailed:"The data could not be read.",noAccess:"You do not have access to these lists. An administrator of Home Assistant can give it to you.",listLost:"This list was deleted, or you no longer have access to it.",listSee:"See my lists",notSaved:"The change was refused, or could not be saved.",importText:"Import a list",importTextHint:"A list that is already written, pasted or in a file.",importFile:"Bring in an exported file",importFileHint:"A file made with \u201CExport all data\u201D, here or in another Home Assistant.",transfers:"Import and export",cancel:"Cancel",close:"Close",save:"Save",add:"Add",edit:"Edit",delete:"Delete",undo:"Undo",retry:"Try again",back:"Back",more:"More actions",moreOf:"More actions: {name}",less:"One less: {label}",moreOne:"One more: {label}",errorNameBlank:"Type a name.",notFound:"This no longer exists. It may have been deleted.",remainingOf:"{remaining} of {planned} still to pack",allDone:{one:"All packed: {count} piece",other:"All packed: {count} pieces"},progress:"Progress",seeRemaining:"See what remains",toPack:"Still to pack",remaining:"{count} to pack",packedAll:"All packed",excess:"{count} more than planned",pieces:{one:"{count} piece",other:"{count} pieces"},suitcaseFirst:"Create my first suitcase",suitcasesEmpty:"Know what is in each suitcase.",suitcaseAdd:"Suitcase",suitcaseNew:"New suitcase",suitcaseEdit:"Edit the suitcase",suitcaseName:"Name, for example \u201CBlue suitcase\u201D",suitcaseLocation:"Location (optional)",suitcaseInRoofBox:"Roof box",suitcaseInTrunk:"Car trunk",suitcaseUnderSeat:"Under the back seat",suitcaseOnSeat:"On the back seat",suitcaseDeleted:"\u201C{name}\u201D deleted",suitcaseItems:{zero:"Empty",one:"{count} item",other:"{count} items"},suitcaseExpected:{one:"{count} piece to pack here",other:"{count} pieces to pack here"},suitcaseInside:"Inside",suitcaseToPack:"To pack here",suitcaseEmpty:"Nothing in this suitcase yet",suitcaseEmptyHint:"Choose items in \u201CTo pack here\u201D, or add new ones.",suitcaseNothingToPack:"Nothing else to pack.",suitcasePlannedHere:"Planned here",suitcaseNotPlannedHere:"Not planned here",suitcaseInTheTrunk:"See in the trunk",numberTrunk:"No. {number} in the trunk",numberRoofBox:"No. {number} in the roof box",numberCar:"No. {number} in the car",looseTitle:"Without a suitcase",looseHint:"Goes straight into the car: stroller, folding bed\u2026",looseLoaded:"Loaded",packIn:"Pack \u201C{item}\u201D in \u201C{suitcase}\u201D",takeOut:"Take \u201C{item}\u201D out of \u201C{suitcase}\u201D",packed:"\u201C{item}\u201D: packed",takenOut:"\u201C{item}\u201D: taken out",quantityHere:"{count} here out of {planned}",itemsSearch:"Search",itemsNotFound:"No item with this name",itemsNoneHere:"No item with these filters",itemsEmpty:"No items yet",itemsEmptyHint:"Add what you are taking.",itemsFilters:"Filters",itemTimes:"{name} \xD7 {count}",itemNew:"New item",itemEdit:"Edit the item",itemName:"Name of the item",itemCategory:"Category",itemOwner:"Whose is it?",itemPlanned:"Planned quantity",itemPlannedSuitcase:"Planned suitcase",itemPlannedHint:"A guide only: the item is not packed yet.",itemPlannedNone:"None",itemPlannedFor:"Planned for \u201C{suitcase}\u201D",itemPlannedPacked:"Planned: {planned} \xB7 packed: {packed}",itemPackNow:"Already in \u201C{suitcase}\u201D",itemWhere:"Where is it?",itemNowhere:"Not in a suitcase yet.",itemNoSuitcase:"Create a suitcase first.",itemAddNext:"Add another",itemAdded:"\u201C{name}\u201D: added",itemAlready:"Already in the list: {owners}",itemDeleted:"\u201C{name}\u201D deleted",itemLoose:"Goes without a suitcase",itemReminders:"Reminders of this item",ownerShared:"Shared",personAdd:"Person",personNew:"Add a person",personRename:"Rename the person",personName:"First name or nickname",personFromHa:"From Home Assistant",personOther:"Someone else (first name or nickname)",peopleEmpty:"Add the travelers to know whose each item is. It is optional.",personNoItem:"No items",personDelete:"Delete \u201C{name}\u201D?",personQuestion:{one:"What about the item?",other:"What about the {count} items?"},personShare:"Move them to \u201CShared\u201D",personGive:"Give them to {name}",personDeleteItems:"Delete them too",personDeleted:"\u201C{name}\u201D deleted",reminderAdd:"Reminder",reminderNone:"No reminder yet. For example: fill the cool box before leaving.",reminderNext:"Next reminder",reminderUpcoming:"Upcoming",reminderWaiting:"Waiting for a departure date",reminderMissed:"Missed or not done yet",reminderFinished:"Done",reminderNotice:"Notifications arrive on the phones that have the Home Assistant app. To choose which ones: \u201CSettings\u201D, \u201CDevices & services\u201D, \u201CSuitcase List\u201D, then the gear.",reminderAtDeparture:"At the time of departure",reminderMinutes:{one:"{count} minute before departure",other:"{count} minutes before departure"},reminderHours:{one:"{count} hour before departure",other:"{count} hours before departure"},reminderDays:{one:"{count} day before departure",other:"{count} days before departure"},reminderTake:"Take: {items}",reminderMissingName:"Things to pack",reminderUnnamed:"Reminder about a deleted item",reminderIfMissing:"If something is still to pack",reminderMarkDone:"Mark as done: {reminder}",reminderDone:"\u201C{reminder}\u201D: done",reminderDeleted:"Reminder deleted",reminderNew:"New reminder",reminderEdit:"Edit reminder",reminderLabel:"What to remember",reminderLabelFromItems:"Without a text, the reminder is named after its items.",reminderLabelMissing:"Type a text or choose an item.",reminderCoolBox:"Fill the cool box",reminderMedicine:"Take the medicines",reminderPhones:"Charge the phones",reminderBins:"Take out the bins",reminderItems:"Items to take",reminderAddItem:"Add an item",reminderRemoveItem:"Remove {item}",reminderOnlyIfMissing:"Only if something is still to pack",reminderOnlyIfMissingHint:"The whole list is checked at that time. If everything is packed, the reminder does not ring.",reminderOnlyIfMissingItems:"Only the chosen items are checked. If they are packed, the reminder does not ring.",reminderWho:"Who to notify",reminderEverybody:"Everyone",reminderWhoHint:"On their phones. If none of them has a linked phone or access to the list, everyone is notified.",reminderFor:"For {names}",reminderWhen:"When",reminderFixed:"On a date and at a time",reminderRelative:"Before departure",reminderDateTime:"Date and time",reminderDelay:"Delay",reminderUnit:"Unit",reminderUnitMinutes:"minutes",reminderUnitHours:"hours",reminderUnitDays:"days",reminderDelayInvalid:"Type a number: 30 days at most.",reminderDateMissing:"Choose a date and a time.",reminderPast:"This time has already passed: {moment}.",reminderWillRing:"Will ring: {moment}",reminderNeedsDeparture:"Set the departure date so that this reminder can ring.",departure:"Departure",departureNone:"Not set",departureHint:"Optional. Reminders set before departure follow this date.",departureRemove:"Remove the date",categoryClothing:"Clothing",categoryShoes:"Shoes",categoryAccessories:"Accessories",categoryToiletries:"Toiletries",categoryHealth:"Health",categoryBaby:"Baby",categoryKids:"Kids",categoryElectronics:"Electronics",categoryDocuments:"Documents and money",categoryBeach:"Beach and swimming",categoryWinter:"Snow and cold",categoryCamping:"Camping",categoryBedding:"Bedding and sleep",categoryGames:"Games and reading",categoryKitchen:"Meals and kitchen",categoryPets:"Pets",categorySports:"Sports",categoryOther:"Other",trunkPlaceTrunk:"Trunk",trunkPlaceCar:"Car",trunkPlaceRoofBox:"Roof box",trunkPlaces:"Where are the suitcases?",trunkDrawingTrunk:"Drawing of an open trunk, seen from behind",trunkDrawingCar:"Drawing of a car seen from above, front on the right",trunkDrawingRoofBox:"Drawing of an open roof box seen from above, front on the right",trunkPhoto:"Photo of the trunk",trunkPicture:"Places: {place}",trunkHint:"Touch the picture where a suitcase goes.",trunkHintMove:"Drag a number to move it.",trunkMarker:"Number {number}, {name}",trunkMarkerHelp:"Enter to see the suitcase, arrows to move, Shift and arrows to move faster, Delete to remove.",trunkPlaced:"Placed here",trunkUnplaced:"Not placed yet",trunkElsewhere:"Placed elsewhere",trunkNonePlaced:"No suitcase here yet.",trunkAllPlaced:"Every suitcase has a place.",trunkNoSuitcase:"No suitcase in this list.",trunkNumberIn:"{place}, no. {number}",trunkPut:"Place",trunkPutLabel:"Place \u201C{name}\u201D",trunkPutHere:"Place here",trunkPutHereLabel:"Place \u201C{name}\u201D here",trunkPutting:"Touch the place of \u201C{name}\u201D on the picture.",trunkPutMiddle:"Put in the middle",trunkMove:"Change its place",trunkRemove:"Remove",trunkOpen:"Open the suitcase",trunkOpenLoose:"See the item",trunkShow:"Show number {number}, {name}",trunkContents:"Pieces packed: {count}",trunkEmpty:"Empty",trunkChoose:"What goes here?",trunkDone:"\u201C{name}\u201D has its place.",trunkRemoved:"\u201C{name}\u201D no longer has a place.",trunkPosition:"{name}: {x}% from the left, {y}% from the top.",trunkDuplicate:"Number {number} is given several times. Remove one of these suitcases, then place it again.",trunkPhotoOffer:"Would you rather use a real photo?",trunkPhotoTake:"Take a photo",trunkPhotoPick:"Choose a photo",trunkPhotoTakeNew:"Take a new photo",trunkPhotoPickNew:"Choose another photo",trunkPhotoDelete:"Delete the photo",trunkPhotoAccess:"Only people with access to this list will see it.",trunkPhotoPreparing:"Preparing the photo\u2026",trunkPhotoSending:"Sending the photo\u2026",trunkPhotoDeleting:"Deleting the photo\u2026",trunkPhotoComing:"The photo is on its way\u2026",trunkPhotoLate:"Not arriving? Add a new one: the numbers are kept.",trunkPhotoLateReader:"It may come from a device that is offline.",trunkPhotoBroken:"This photo cannot be shown.",trunkPhotoBrokenHint:"Add a new one: the numbers are kept.",trunkErrorTooLarge:"This photo is too heavy: 50 MB at most.",trunkErrorUnreadable:"This photo cannot be read. Choose another one.",trunkErrorRefused:"Home Assistant refused the photo.",trunkErrorNotSent:"The photo was not sent. Check the connection, then try again.",trunkErrorNotDeleted:"The photo was not deleted. Try again.",trunkErrorNotSaved:"Change not saved. Try again later.",trunkKeepTitle:"Keep the numbers?",trunkKeepBody:"They stay in the same places, which may no longer match the new photo.",trunkKeepPreview:"New photo",trunkKeepYes:"Keep the numbers",trunkKeepNo:"Remove the numbers",trunkDeleteTitle:"Delete the photo?",trunkDeleteBody:"This cannot be undone. The drawing takes its place and the numbers are kept.",trunkZoomIn:"Zoom in",trunkZoomOut:"Zoom out",trunkZoomLevel:"{percent}%",trunkZoomReset:"Normal size",trunkFull:"Full screen",trunkFullExit:"Leave full screen",listsTitle:"Lists",listsOpened:"Open",listsRestricted:"Restricted access",listsReadOnly:"Read only",listsMore:"More actions for \u201C{name}\u201D",listsNew:"New list",listsName:"Name of the list",listsRestrict:"Restrict access",listsRestrictHint:"You then choose who can open it.",listsCreate:"Create",listsCreated:"\u201C{name}\u201D is created.",listsRename:"Rename",listsRenameTitle:"Rename the list",listsReset:"Reset",listsResetTitle:"Reset \u201C{name}\u201D?",listsResetBody:"Its suitcases, items, people, reminders, departure and photos will be deleted for everyone. Its name and who can open it stay. This cannot be undone.",listsResetDone:"\u201C{name}\u201D is empty again.",listsDeleteTitle:"Delete \u201C{name}\u201D?",listsDeleteBody:"Its suitcases, items, people and reminders will be deleted for everyone. This cannot be undone.",listsDeleted:"\u201C{name}\u201D is deleted.",listsAccess:"Who can open it",listsAccessAll:"Everyone who has access to Suitcase List",listsAccessSome:"Only some people",listsAccessNote:"The administrators and the person who created the list always have access.",listsAccessSaved:"Access saved.",listsNoUsers:"There is no other user to choose.",listsRoleNone:"No access",listsRoleViewer:"Can view",listsRoleEditor:"Can edit",listsOnlyViewer:"The settings of the integration only let them view.",listsErrorName:"Give the list a name, of 60 characters at most.",listsErrorOffline:"Home Assistant is not responding. Try again later.",listsErrorRefused:"Home Assistant refused: you no longer have the right to do this, or the list changed in the meantime.",listsErrorDelete:"Home Assistant refused. The last list cannot be deleted, and only the administrators and the person who created a list can delete it.",listsErrorTooMany:"There are already too many lists. Delete one first.",listsErrorUnknown:"Home Assistant could not do it. Try again.",transferErrorOffline:"Home Assistant is not responding: nothing was brought in. Try again later.",transferErrorRefused:"Home Assistant refused. You may no longer have the right to change this list.",transferErrorTooMany:"There is not enough room left in this list.",transferTextTitle:"Import a written list",transferTextIntro:"Paste a list, for example a Google Keep note, or open a .txt or .csv file. You check everything before it is added.",transferTextLabel:"Your list, one item per line",transferTextExample:`Blue suitcase:
5 t-shirts
3 pairs of socks
[ ] passport
[x] charger`,transferTextFile:"Open a file",transferTextCheck:"Check the list",transferTextErrorEmpty:"No item found. Write one item per line.",transferTextErrorTooLarge:"This list is too large: 1 MB at most. Split it.",transferTextErrorTooManyLines:"This list is too long: 1,000 lines at most. Split it.",transferTextErrorUnreadable:"This file cannot be read. Choose a .txt or .csv file. An Excel file must first be saved as CSV.",transferTextErrorOpenQuote:"A quotation mark is never closed in this file. Correct it, then try again.",transferTextIgnored:{one:"{count} unknown column is not imported.",other:"{count} unknown columns are not imported."},transferTextExisting:{one:"{count} item already exists for the same person. It is unticked.",other:"{count} items already exist for the same people. They are unticked."},transferTextTicked:"Also import the boxes already ticked ({count})",transferTextTickedHint:"With a suitcase, these items count as packed.",transferTextCreates:"To create: {names}.",transferTextProblems:{one:"{count} line needs a correction.",other:"{count} lines need a correction."},transferTextSubmit:{one:"Import {count} line",other:"Import {count} lines"},transferTextDone:{one:"{count} line imported.",other:"{count} lines imported."},transferTextTake:"Import \u201C{name}\u201D",transferTextEdit:"Edit \u201C{name}\u201D",transferTextName:"Name",transferTextQuantity:"Quantity",transferTextPerson:"For whom?",transferTextNobody:"Everyone",transferTextSuitcase:"Suitcase",transferTextNoSuitcase:"No suitcase",transferTextNew:"{name} (to create)",transferTextPacked:"Already in the suitcase",transferTextExists:"Already exists",transferTextTwin:"Same as line {number}: the quantities add up",transferTextWhenExists:"This item already exists",transferTextAdd:"Add the quantity",transferTextSeparate:"Create a separate item",transferTextHeading:"Title \u201C{name}\u201D",transferTextIsTitle:"Only a title",transferTextIsPerson:"A person",transferTextIsSuitcase:"A suitcase",transferTextIsItem:"An item",transferTextProblemName:"The name is missing.",transferTextProblemLong:"The name is too long: 80 characters at most.",transferTextProblemTarget:"The name of the person or of the suitcase is too long.",transferTextProblemQuantity:"The quantity goes from 1 to 999.",transferExportTitle:"Export all data",transferExportHint:"A file to keep, or to bring in here or in another Home Assistant. Anyone who has it can read it.",transferExportAction:"Export",transferExportAnyway:"Export anyway",transferExportPending:{one:"{count} change has not been sent yet: it will be missing from the file.",other:"{count} changes have not been sent yet: they will be missing from the file."},transferExportStarted:"The download is starting.",transferExportOffline:"Home Assistant is not responding: nothing was exported. Try again later.",transferFileHint:"A file made with \u201CExport all data\u201D, here or in another Home Assistant.",transferFileChoose:"Choose the file",transferFileOther:"Choose another file",transferFileReading:"Reading the file\u2026",transferFileIn:"In the file",transferFileSuitcases:{one:"{count} suitcase",other:"{count} suitcases"},transferFileItems:{one:"{count} item",other:"{count} items"},transferFilePersons:{one:"{count} person",other:"{count} people"},transferFileReminders:{one:"{count} reminder",other:"{count} reminders"},transferFileDeparture:"Departure: {date}",transferFilePhotos:{one:"{count} photo",other:"{count} photos"},transferFilePersonal:{one:"{count} personal reminder is left out: everybody would see it here.",other:"{count} personal reminders are left out: everybody would see them here."},transferFileBadPhotos:{one:"{count} photo cannot be read and will be left out.",other:"{count} photos cannot be read and will be left out."},transferFileKeptPhotos:"The photo of the trunk already here is kept.",transferFileResult:"In this list",transferFileNew:{one:"{count} element not here yet",other:"{count} elements not here yet"},transferFileChanged:{one:"{count} change, to become as in the file again",other:"{count} changes, to become as in the file again"},transferFileLinked:"Items packed or placed as in the file",transferFileNewPhotos:{one:"{count} photo added",other:"{count} photos added"},transferFileKept:"The rest of the list does not change, nor what was changed here after the file was made.",transferFileNothing:"Everything in this file is already here.",transferFileAction:"Bring in",transferFileDone:"The content of the file is here.",transferFileDoneWithoutPhoto:"The content of the file is here, except the photo. Try again for the photo.",transferFileErrorFormat:"This is not a file made with \u201CExport all data\u201D.",transferFileErrorDamaged:"This file is damaged or was modified: nothing was brought in.",transferFileErrorRecent:"This file comes from a newer version. Update \u201CSuitcase List\u201D in Home Assistant.",transferFileErrorLarge:"This file is too large to be an export."};var Gi={de:()=>import("./texts/de.js").then(n=>n.de),es:()=>import("./texts/es.js").then(n=>n.es),fr:()=>import("./texts/fr.js").then(n=>n.fr),it:()=>import("./texts/it.js").then(n=>n.it),nl:()=>import("./texts/nl.js").then(n=>n.nl),pl:()=>import("./texts/pl.js").then(n=>n.pl),pt:()=>import("./texts/pt.js").then(n=>n.pt)},Ji=["en",...Object.keys(Gi)],Ce=tn("en",Yi);async function en(n){let s=n.split("-")[0].toLowerCase();try{let e=await Gi[s]?.();return e?tn(s,e):Ce}catch{return Ce}}function tn(n,s){let e=new Intl.PluralRules(n);return(t,i={})=>{let r=s[t];return r===void 0?t:io(r,e,i).replace(/\{(\w+)\}/g,(o,a)=>String(i[a]??o))}}function io(n,s,e){if(typeof n=="string")return n;let t=Number(e.count??0);return t===0&&n.zero!==void 0?n.zero:n[s.select(t)]??n.other}var ie=n=>n??d;var q=ke(class extends ce{constructor(n){if(super(n),n.type!==se.PROPERTY&&n.type!==se.ATTRIBUTE&&n.type!==se.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ji(n))throw Error("`live` bindings can only contain a single expression")}render(n){return n}update(n,[s]){if(s===F||s===d)return s;let e=n.element,t=n.name;if(n.type===se.PROPERTY){if(s===e[t])return F}else if(n.type===se.BOOLEAN_ATTRIBUTE){if(!!s===e.hasAttribute(t))return F}else if(n.type===se.ATTRIBUTE&&e.getAttribute(t)===s+"")return F;return nt(n),s}});var Mt={bagSuitcase:"M17.03 6C18.11 6 19 6.88 19 8V19C19 20.13 18.11 21 17.03 21C17.03 21.58 16.56 22 16 22C15.5 22 15 21.58 15 21H9C9 21.58 8.5 22 8 22C7.44 22 6.97 21.58 6.97 21C5.89 21 5 20.13 5 19V8C5 6.88 5.89 6 6.97 6H9V3C9 2.42 9.46 2 10 2H14C14.54 2 15 2.42 15 3V6H17.03M13.5 6V3.5H10.5V6H13.5M8 9V18H9.5V9H8M14.5 9V18H16V9H14.5M11.25 9V18H12.75V9H11.25Z",checkList:"M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M5,20L1.5,16.5L2.91,15.09L5,17.17L9.59,12.59L11,14L5,20Z",people:"M16 17V19H2V17S2 13 9 13 16 17 16 17M12.5 7.5A3.5 3.5 0 1 0 9 11A3.5 3.5 0 0 0 12.5 7.5M15.94 13A5.32 5.32 0 0 1 18 17V19H22V17S22 13.37 15.94 13M15 4A3.39 3.39 0 0 0 13.07 4.59A5 5 0 0 1 13.07 10.41A3.39 3.39 0 0 0 15 11A3.5 3.5 0 0 0 15 4Z",person:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",trunk:"M5,11L6.5,6.5H17.5L19,11M17.5,16A1.5,1.5 0 0,1 16,14.5A1.5,1.5 0 0,1 17.5,13A1.5,1.5 0 0,1 19,14.5A1.5,1.5 0 0,1 17.5,16M6.5,16A1.5,1.5 0 0,1 5,14.5A1.5,1.5 0 0,1 6.5,13A1.5,1.5 0 0,1 8,14.5A1.5,1.5 0 0,1 6.5,16M18.92,6C18.72,5.42 18.16,5 17.5,5H6.5C5.84,5 5.28,5.42 5.08,6L3,12V20A1,1 0 0,0 4,21H5A1,1 0 0,0 6,20V19H18V20A1,1 0 0,0 19,21H20A1,1 0 0,0 21,20V12L18.92,6Z",car:"M6,11L7,7H17L18,11M18.92,6C18.71,5.4 18.14,5 17.5,5H6.5C5.86,5 5.29,5.4 5.08,6L3,12V20A1,1 0 0,0 4,21H5A1,1 0 0,0 6,20V18H18V20A1,1 0 0,0 19,21H20A1,1 0 0,0 21,20V12L18.92,6M7,16H5V14H7V16M19,16H17V14H19V16M14,16H10V14H14V16Z",bell:"M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",pencil:"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",trash:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",checkCircle:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",menu:"M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",dots:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",chevronDown:"M7,10L12,15L17,10H7Z",transfer:"M9,3L5,7H8V14H10V7H13M16,17V10H14V17H11L15,21L19,17H16Z",listImport:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",upload:"M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z",offline:"M19.8 22.6L17.15 20H6.5Q4.2 20 2.6 18.4T1 14.5Q1 12.58 2.19 11.08 3.38 9.57 5.25 9.15 5.33 8.95 5.4 8.76 5.5 8.57 5.55 8.35L1.4 4.2L2.8 2.8L21.2 21.2M6.5 18H15.15L7.1 9.95Q7.05 10.23 7.03 10.5 7 10.73 7 11H6.5Q5.05 11 4.03 12.03 3 13.05 3 14.5 3 15.95 4.03 17 5.05 18 6.5 18M11.13 14M21.6 18.75L20.15 17.35Q20.58 17 20.79 16.54 21 16.08 21 15.5 21 14.45 20.27 13.73 19.55 13 18.5 13H17V11Q17 8.93 15.54 7.46 14.08 6 12 6 11.33 6 10.7 6.16 10.07 6.33 9.5 6.68L8.05 5.23Q8.93 4.63 9.91 4.31 10.9 4 12 4 14.93 4 16.96 6.04 19 8.07 19 11 20.73 11.2 21.86 12.5 23 13.78 23 15.5 23 16.5 22.63 17.31 22.25 18.15 21.6 18.75M14.83 12.03Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",lock:"M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",clothing:"M12 4A3.5 3.5 0 0 0 8.5 7.5H10.5A1.5 1.5 0 0 1 12 6A1.5 1.5 0 0 1 13.5 7.5A1.5 1.5 0 0 1 12 9C11.45 9 11 9.45 11 10V11.75L2.4 18.2A1 1 0 0 0 3 20H21A1 1 0 0 0 21.6 18.2L13 11.75V10.85A3.5 3.5 0 0 0 15.5 7.5A3.5 3.5 0 0 0 12 4M12 13.5L18 18H6Z",shoes:"M2 15C2 15 2 12 4 12C4.68 12 5.46 11.95 6.28 11.82C7.2 12.54 8.5 13 10 13H10.25L8.56 11.29C8.91 11.18 9.25 11.05 9.59 10.91L11.5 12.82C11.89 12.74 12.25 12.63 12.58 12.5L10.55 10.45C10.85 10.28 11.14 10.11 11.43 9.91L13.5 12C13.8 11.79 14.04 11.56 14.25 11.32L12.22 9.29C12.46 9.07 12.7 8.83 12.92 8.58L14.79 10.45C14.91 10.14 15 9.83 15 9.5C15 8.65 14.55 7.89 13.84 7.28C13.89 7.19 13.95 7.1 14 7L15.53 6.23C16.38 7.17 18.14 7.84 20.25 7.97L20.3 8H21C21 8 22 9 22 12.5C22 13.07 22 13.57 21.96 14H19C17.9 14 16.58 14.26 15.3 14.5C14.12 14.76 12.9 15 12 15H2M21 17C21 17 21.58 17 21.86 15H19C17 15 14 16 12 16H2.28C2.62 16.6 3.26 17 4 17H21Z",accessories:"M7,17H4C2.38,17 0.96,15.74 0.76,14.14L0.26,11.15C0.15,10.3 0.39,9.5 0.91,8.92C1.43,8.34 2.19,8 3,8H9C9.83,8 10.58,8.35 11.06,8.96C11.17,9.11 11.27,9.27 11.35,9.45C11.78,9.36 12.22,9.36 12.64,9.45C12.72,9.27 12.82,9.11 12.94,8.96C13.41,8.35 14.16,8 15,8H21C21.81,8 22.57,8.34 23.09,8.92C23.6,9.5 23.84,10.3 23.74,11.11L23.23,14.18C23.04,15.74 21.61,17 20,17H17C15.44,17 13.92,15.81 13.54,14.3L12.64,11.59C12.26,11.31 11.73,11.31 11.35,11.59L10.43,14.37C10.07,15.82 8.56,17 7,17Z",toiletries:"M17.86 1.5L12.91 6.43L15.03 8.55L16.09 7.5L15.03 6.43L17.86 3.6L18.92 4.66L20 3.6M21.4 3.6L15.56 9.44L13.43 10.15L3 20.57L4.43 22L10.08 16.33L14.33 20.57L18.57 16.33L14.33 12.09L14.5 11.9L16.63 11.19L21.4 6.43C22.18 5.65 22.18 4.38 21.4 3.6M6.55 4.31L2.31 8.55L7.26 13.5L11.5 9.26M18.22 18.1L16.09 20.22L17.5 21.63L19.63 19.5Z",health:"M10,3L8,5V7H5C3.85,7 3.12,8 3,9L2,19C1.88,20 2.54,21 4,21H20C21.46,21 22.12,20 22,19L21,9C20.88,8 20.06,7 19,7H16V5L14,3H10M10,5H14V7H10V5M11,10H13V13H16V15H13V18H11V15H8V13H11V10Z",baby:"M11.28 2.8L10.78 3.3C9.44 2.55 7.84 2.4 6.41 2.87L6.33 2.8C5.36 1.82 3.77 1.82 2.8 2.8S1.82 5.36 2.8 6.33L2.87 6.41C2.4 7.84 2.55 9.44 3.3 10.78L2.8 11.28C2.21 11.87 2.21 12.81 2.8 13.4L4.21 14.82C4.8 15.4 5.74 15.4 6.33 14.82L6.68 14.46L13.76 21.53C14.34 22.12 15.29 22.12 15.88 21.53L21.53 15.88C22.12 15.29 22.12 14.34 21.53 13.75L14.46 6.68L14.82 6.33C15.4 5.74 15.4 4.8 14.82 4.21L13.4 2.79C12.82 2.21 11.87 2.21 11.28 2.8M4.25 7.05C4.33 6.71 4.47 6.38 4.66 6.07L3.86 5.27C3.75 5.16 3.67 5.04 3.63 4.9C3.5 4.56 3.57 4.14 3.86 3.86S4.56 3.5 4.9 3.63C5.04 3.67 5.16 3.75 5.27 3.86L6.07 4.66C6.38 4.47 6.71 4.33 7.05 4.25C7.91 4 8.83 4.06 9.65 4.42L4.42 9.65C4.06 8.83 4 7.91 4.25 7.05M20.47 14.82L14.82 20.47L7.75 13.4L13.4 7.75L20.47 14.82M13.76 5.27L5.27 13.76L3.86 12.34L12.34 3.86L13.76 5.27M14.82 11.63L11.63 14.82L10.57 13.76L13.76 10.57L14.82 11.63M16.94 13.76L13.76 16.94L12.69 15.88L15.88 12.69L16.94 13.76Z",kids:"M15.75 19.13C14.92 19.13 14.25 18.29 14.25 17.25C14.25 16.22 14.92 15.38 15.75 15.38C16.58 15.38 17.25 16.22 17.25 17.25C17.25 18.29 16.58 19.13 15.75 19.13M12 11.25C10.76 11.25 9.75 10.41 9.75 9.38C9.75 8.34 10.76 7.5 12 7.5C13.24 7.5 14.25 8.34 14.25 9.38C14.25 10.41 13.24 11.25 12 11.25M8.25 19.13C7.42 19.13 6.75 18.29 6.75 17.25C6.75 16.22 7.42 15.38 8.25 15.38C9.08 15.38 9.75 16.22 9.75 17.25C9.75 18.29 9.08 19.13 8.25 19.13M12 8.25C12.41 8.25 12.75 8.59 12.75 9C12.75 9.41 12.41 9.75 12 9.75C11.59 9.75 11.25 9.41 11.25 9C11.25 8.59 11.59 8.25 12 8.25M18.75 12C18.43 12 18.12 12.07 17.84 12.2C17.36 11.59 16.71 11.07 15.93 10.67C16.5 9.87 16.84 8.9 16.84 7.85C16.84 7.83 16.84 7.81 16.84 7.79C17.93 7.56 18.75 6.59 18.75 5.42C18.75 4.09 17.66 3 16.33 3C15.64 3 15 3.29 14.58 3.75C13.83 3.28 12.95 3 12 3C11.05 3 10.16 3.28 9.42 3.75C9 3.29 8.36 3 7.67 3C6.34 3 5.25 4.09 5.25 5.42C5.25 6.58 6.07 7.55 7.15 7.79C7.15 7.81 7.15 7.83 7.15 7.85C7.15 8.9 7.5 9.88 8.06 10.67C7.29 11.07 6.64 11.59 6.16 12.2C5.88 12.07 5.57 12 5.25 12C4 12 3 13 3 14.25C3 15.5 4 16.5 5.25 16.5C5.27 16.5 5.29 16.5 5.31 16.5C5.27 16.74 5.25 17 5.25 17.25C5.25 19.32 6.59 21 8.25 21C9.26 21 10.15 20.37 10.7 19.41C11.12 19.47 11.55 19.5 12 19.5C12.45 19.5 12.88 19.47 13.3 19.41C13.85 20.37 14.74 21 15.75 21C17.41 21 18.75 19.32 18.75 17.25C18.75 17 18.73 16.74 18.69 16.5C18.71 16.5 18.73 16.5 18.75 16.5C20 16.5 21 15.5 21 14.25C21 13 20 12 18.75 12",electronics:"M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",documents:"M6,2A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2H6M6,4H13V9H18V20H6V4M8,12V14H16V12H8M8,16V18H13V16H8Z",beach:"M15,18.54C17.13,18.21 19.5,18 22,18V22H5C5,21.35 8.2,19.86 13,18.9V12.4C12.16,12.65 11.45,13.21 11,13.95C10.39,12.93 9.27,12.25 8,12.25C6.73,12.25 5.61,12.93 5,13.95C5.03,10.37 8.5,7.43 13,7.04V7A1,1 0 0,1 14,6A1,1 0 0,1 15,7V7.04C19.5,7.43 22.96,10.37 23,13.95C22.39,12.93 21.27,12.25 20,12.25C18.73,12.25 17.61,12.93 17,13.95C16.55,13.21 15.84,12.65 15,12.39V18.54M7,2A5,5 0 0,1 2,7V2H7Z",winter:"M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z",camping:"M4,6C4,7.19 4.39,8.27 5,9A3,3 0 0,1 2,6A3,3 0 0,1 5,3C4.39,3.73 4,4.81 4,6M2,21V19H4.76L12,4.78L19.24,19H22V21H2M12,9.19L7,19H17L12,9.19Z",bedding:"M19,7H11V14H3V5H1V20H3V17H21V20H23V11A4,4 0 0,0 19,7M7,13A3,3 0 0,0 10,10A3,3 0 0,0 7,7A3,3 0 0,0 4,10A3,3 0 0,0 7,13Z",games:"M19 2L14 6.5V17.5L19 13V2M6.5 5C4.55 5 2.45 5.4 1 6.5V21.16C1 21.41 1.25 21.66 1.5 21.66C1.6 21.66 1.65 21.59 1.75 21.59C3.1 20.94 5.05 20.5 6.5 20.5C8.45 20.5 10.55 20.9 12 22C13.35 21.15 15.8 20.5 17.5 20.5C19.15 20.5 20.85 20.81 22.25 21.56C22.35 21.61 22.4 21.59 22.5 21.59C22.75 21.59 23 21.34 23 21.09V6.5C22.4 6.05 21.75 5.75 21 5.5V19C19.9 18.65 18.7 18.5 17.5 18.5C15.8 18.5 13.35 19.15 12 20V6.5C10.55 5.4 8.45 5 6.5 5Z",kitchen:"M11,9H9V2H7V9H5V2H3V9C3,11.12 4.66,12.84 6.75,12.97V22H9.25V12.97C11.34,12.84 13,11.12 13,9V2H11V9M16,6V14H18.5V22H21V2C18.24,2 16,4.24 16,6Z",pets:"M8.35,3C9.53,2.83 10.78,4.12 11.14,5.9C11.5,7.67 10.85,9.25 9.67,9.43C8.5,9.61 7.24,8.32 6.87,6.54C6.5,4.77 7.17,3.19 8.35,3M15.5,3C16.69,3.19 17.35,4.77 17,6.54C16.62,8.32 15.37,9.61 14.19,9.43C13,9.25 12.35,7.67 12.72,5.9C13.08,4.12 14.33,2.83 15.5,3M3,7.6C4.14,7.11 5.69,8 6.5,9.55C7.26,11.13 7,12.79 5.87,13.28C4.74,13.77 3.2,12.89 2.41,11.32C1.62,9.75 1.9,8.08 3,7.6M21,7.6C22.1,8.08 22.38,9.75 21.59,11.32C20.8,12.89 19.26,13.77 18.13,13.28C17,12.79 16.74,11.13 17.5,9.55C18.31,8 19.86,7.11 21,7.6M19.33,18.38C19.37,19.32 18.65,20.36 17.79,20.75C16,21.57 13.88,19.87 11.89,19.87C9.9,19.87 7.76,21.64 6,20.75C5,20.26 4.31,18.96 4.44,17.88C4.62,16.39 6.41,15.59 7.47,14.5C8.88,13.09 9.88,10.44 11.89,10.44C13.89,10.44 14.95,13.05 16.3,14.5C17.41,15.72 19.26,16.75 19.33,18.38Z",sports:"M2.34,14.63C2.94,14.41 3.56,14.3 4.22,14.3C5.56,14.3 6.73,14.72 7.73,15.56L4.59,18.7C3.53,17.5 2.78,16.13 2.34,14.63M15.56,9.8C17.53,11.27 19.66,11.63 21.94,10.88C21.97,11.09 22,11.47 22,12C22,13.03 21.75,14.18 21.28,15.45C20.81,16.71 20.23,17.73 19.55,18.5L13.22,12.19L15.56,9.8M8.77,16.64C9.83,18.17 10.05,19.84 9.42,21.66C8,21.25 6.73,20.61 5.67,19.73L8.77,16.64M12.19,13.22L18.5,19.55C16.33,21.45 13.78,22.25 10.88,21.94C11.09,21.28 11.2,20.56 11.2,19.78C11.2,19.16 11.06,18.43 10.78,17.6C10.5,16.77 10.17,16.09 9.8,15.56L12.19,13.22M8.81,14.5C7.88,13.67 6.8,13.15 5.58,12.91C4.36,12.68 3.19,12.75 2.06,13.13C2.03,12.91 2,12.53 2,12C2,10.97 2.25,9.82 2.72,8.55C3.19,7.29 3.77,6.27 4.45,5.5L11.11,12.19L8.81,14.5M15.56,7.73C14.22,6.08 13.91,4.28 14.63,2.34C15.25,2.5 15.96,2.8 16.76,3.26C17.55,3.71 18.2,4.16 18.7,4.59L15.56,7.73M21.66,9.38C21.06,9.59 20.44,9.7 19.78,9.7C18.69,9.7 17.64,9.38 16.64,8.72L19.73,5.67C20.61,6.77 21.25,8 21.66,9.38M12.19,11.11L5.5,4.45C7.67,2.55 10.22,1.75 13.13,2.06C12.91,2.72 12.8,3.44 12.8,4.22C12.8,4.94 12.96,5.75 13.29,6.66C13.62,7.56 14,8.28 14.5,8.81L12.19,11.11Z",other:"M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L10.11,5.22L16,8.61L17.96,7.5L12,4.15M6.04,7.5L12,10.85L13.96,9.75L8.08,6.35L6.04,7.5M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z"};var no=["ha-menu-button","ha-card","ha-button","ha-icon-button","ha-svg-icon","ha-adaptive-dialog","ha-input","ha-input-search","ha-select","ha-checkbox","ha-switch","ha-dropdown","ha-dropdown-item","ha-spinner","ha-alert","ha-filter-chip"],R=n=>customElements.get(n)!==void 0;async function sn(n=1500){let s=no.map(i=>customElements.whenDefined(i)),e,t=new Promise(i=>{e=window.setTimeout(i,n)});await Promise.race([Promise.all(s),t]),clearTimeout(e)}function $(n,s){return c`<svg
    class="icon"
    slot=${ie(s)}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d=${Mt[n]}></path>
  </svg>`}function Q(n){let{label:s,onClick:e,disabled:t=!1,slot:i}=n;return R("ha-icon-button")?c`<ha-icon-button
        slot=${ie(i)}
        .path=${Mt[n.icon]}
        .label=${s}
        .disabled=${t}
        @click=${e}
      ></ha-icon-button>`:c`<button
        type="button"
        class="icon-button"
        slot=${ie(i)}
        title=${s}
        aria-label=${s}
        ?disabled=${t}
        @click=${e}
      >
        ${$(n.icon)}
      </button>`}function w(n){let{label:s,onClick:e,look:t="accent",danger:i,disabled:r=!1}=n,o=n.icon?$(n.icon,"start"):d;return R("ha-button")?c`<ha-button
        class=${ie(n.className)}
        slot=${ie(n.slot)}
        .appearance=${t}
        .variant=${i?"danger":"brand"}
        .disabled=${r}
        @click=${e}
        >${o}${s}</ha-button
      >`:c`<button
        type="button"
        class="button ${t} ${i?"danger":""} ${n.className??""}"
        slot=${ie(n.slot)}
        ?disabled=${r}
        @click=${e}
      >
        ${o}${s}
      </button>`}var nn=n=>n.currentTarget.value,rn=n=>n.currentTarget.checked;function D(n){let{label:s,value:e,hint:t,error:i,required:r=!1}=n,o=n.type??"text",a=h=>n.onInput(nn(h)),l=!R("ha-input")||o==="datetime-local";return o==="search"&&R("ha-input-search")?c`<ha-input-search
      appearance="outlined"
      .placeholder=${s}
      .accessibleLabel=${s}
      .value=${q(e)}
      @input=${a}
    ></ha-input-search>`:l?c`<label class="field ${n.className??""}">
        <span>${s}</span>
        <input
          type=${o}
          .value=${q(e)}
          maxlength=${ie(n.maxLength)}
          min=${ie(n.min)}
          max=${ie(n.max)}
          ?required=${r}
          ?autofocus=${n.autofocus}
          aria-invalid=${i?"true":"false"}
          @input=${a}
        />
        ${i??t?c`<small class=${i?"error":""}
                >${i??t}</small
              >`:d}
      </label>`:c`<ha-input
        class=${ie(n.className)}
        .label=${s}
        .value=${q(e)}
        .type=${o}
        .hint=${t??""}
        .maxlength=${n.maxLength}
        .min=${n.min}
        .max=${n.max}
        .required=${r}
        .invalid=${i!==void 0}
        .validationMessage=${i??""}
        ?autofocus=${n.autofocus}
        @input=${a}
      ></ha-input>`}function Oe(n){let{label:s,value:e,onChange:t}=n;return R("ha-select")?c`<ha-select
        .label=${s}
        .value=${e}
        .options=${n.options}
        @selected=${i=>t(i.detail.value)}
      ></ha-select>`:c`<label class="field">
        <span>${s}</span>
        <select @change=${i=>t(nn(i))}>
          ${n.options.some(i=>i.value===e)?d:c`<option value="" selected disabled hidden></option>`}
          ${n.options.map(i=>c`<option value=${i.value} ?selected=${i.value===e}>
                ${i.label}
              </option>`)}
        </select>
      </label>`}function de(n){let{name:s,checked:e,disabled:t=!1,indeterminate:i=!1}=n,r=a=>n.onChange(rn(a)),o=c`<span class=${n.label?"":"visually-hidden"}
    >${n.label??s}</span
  >`;return R("ha-checkbox")?c`<ha-checkbox
        .checked=${q(e)}
        .indeterminate=${i}
        .disabled=${t}
        @change=${r}
        >${o}</ha-checkbox
      >`:c`<label class="check">
        <input
          type="checkbox"
          .checked=${q(e)}
          .indeterminate=${i}
          ?disabled=${t}
          @change=${r}
        />${o}
      </label>`}function ye(n){let{label:s,hint:e,checked:t}=n,i=o=>n.onChange(rn(o)),r=c`<span class="toggle-text"
    >${s}${e?c`<small>${e}</small>`:d}</span
  >`;return R("ha-switch")?c`<ha-switch
        class="toggle"
        .checked=${q(t)}
        @change=${i}
        >${r}</ha-switch
      >`:c`<label class="toggle check">
        <input
          type="checkbox"
          role="switch"
          .checked=${q(t)}
          @change=${i}
        />${r}
      </label>`}function z(n){let{label:s,selected:e,onClick:t}=n;return R("ha-filter-chip")?c`<ha-filter-chip
        .label=${s}
        .selected=${q(e)}
        @click=${t}
      ></ha-filter-chip>`:c`<button
        type="button"
        class="chip"
        aria-pressed=${e}
        @click=${t}
      >
        ${s}
      </button>`}function J(n){let{label:s,items:e}=n;return!R("ha-dropdown")||!R("ha-dropdown-item")?c`<details class="menu">
      <summary aria-label=${s} title=${s}>${$("dots")}</summary>
      <div class="menu-items">
        ${e.map(t=>c`<button
              type="button"
              class=${t.danger?"danger":""}
              @click=${i=>{i.currentTarget.closest("details").removeAttribute("open"),t.onSelect()}}
            >
              ${$(t.icon)}${t.label}
            </button>`)}
      </div>
    </details>`:c`<ha-dropdown
    @wa-select=${t=>e[Number(t.detail.item.value)]?.onSelect()}
  >
    ${n.trigger??Q({icon:"dots",label:s,slot:"trigger"})}
    ${e.map((t,i)=>c`<ha-dropdown-item
          .value=${String(i)}
          .variant=${t.danger?"danger":"default"}
          .selected=${t.selected??!1}
        >
          ${$(t.icon,"icon")}${t.label}
        </ha-dropdown-item>`)}
  </ha-dropdown>`}function M(n,s=""){return R("ha-card")?c`<ha-card class=${s}>${n}</ha-card>`:c`<div class="card ${s}">${n}</div>`}function I(n){let{text:s,type:e="info",action:t=d}=n;return R("ha-alert")?c`<ha-alert .alertType=${e}>${s}${t}</ha-alert>`:c`<div class="alert ${e}" role="alert">${s}${t}</div>`}function on(n){return R("ha-spinner")?c`<ha-spinner aria-label=${n}></ha-spinner>`:c`<p role="status">${n}</p>`}var T=k`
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
`;var cs=["suitcases","items","people","trunk","reminders"];function an(n,s){let[e="",t=null]=n.path.split("/").filter(Boolean);return{page:[...cs,"settings"].includes(e)?e:"suitcases",id:t&&decodeURIComponent(t),query:new URLSearchParams(s)}}function ln(n,s,e={}){let t=n.parentElement?.navigate;if(t){t(s,e);return}e.replace?history.replaceState(history.state,"",s):history.pushState(null,"",s),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e.replace??!1}}))}var It=["clothing","shoes","accessories","toiletries","health","baby","kids","electronics","documents","beach","winter","camping","bedding","games","kitchen","pets","sports","other"];function rt(n){return It.find(s=>s===n)??"other"}function ot(n,s){let e=rt(s);return n(`category${e[0].toUpperCase()}${e.slice(1)}`)}function at(n){let s=rt(n);return c`<span class="badge"
    >${s in Mt?$(s):d}</span
  >`}function lt(n,s){let{name:e,plannedQuantity:t}=s;return t>1?n("itemTimes",{name:e,count:t}):e}function he(n,s){return s.owner?.name??n("ownerShared")}function ds(n,s){let e=s.packedQuantity-s.plannedQuantity;return s.remaining>0?c`<span class="strong"
      >${n("remaining",{count:s.remaining})}</span
    >`:e>0?c`<span class="warn">${n("excess",{count:e})}</span>`:c`<span class="muted">${n("packedAll")}</span>`}function St(n){let s=e=>n.reduce((t,i)=>t+e(i),0);return{planned:s(e=>e.plannedQuantity),remaining:s(e=>e.remaining)}}function Ne(n,s,e){let t=e>0?Math.round(100*s/e):0;return c`<div
    class="bar"
    role="progressbar"
    aria-label=${n}
    aria-valuenow=${t}
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div style="width:${t}%"></div>
  </div>`}function hs(n,s){let e=n.items.flatMap(o=>{let a=o.packed.find(l=>l.suitcase.id===s);return a?[{item:o,quantity:a.quantity}]:[]}),t=n.items.filter(o=>o.remaining>0&&!o.isLoose),i=o=>o.plannedSuitcase?.id===s,r=t.filter(i);return{inside:e,pieces:e.reduce((o,a)=>o+a.quantity,0),expected:r,expectedPieces:St(r).remaining,others:t.filter(o=>!i(o))}}function ct(n,s){if(s.label)return s.label;if(s.items.length>0){let e=s.items.map(t=>t.owner?`${t.name} (${t.owner.name})`:t.name);return n("reminderTake",{items:e.join(", ")})}return n(s.onlyIfMissing?"reminderMissingName":"reminderUnnamed")}var ee=class{constructor(s,e){this.host=s;this.wanted=e;this.onChange=()=>this.host.requestUpdate();s.addController(this)}hostUpdate(){this.listen(this.wanted())}hostConnected(){this.listen(this.wanted())}hostDisconnected(){this.listen(void 0)}listen(s){if(s!==this.heard){for(let e of["change","status"])this.heard?.removeEventListener(e,this.onChange),s?.addEventListener(e,this.onChange);this.heard=s}}};var _=class extends A{static{this.styles=T}constructor(){super(),new ee(this,()=>this.list)}get data(){return this.list.snapshot}get canWrite(){return this.list.info.canWrite}go(s,e=!1){this.fire("sl-navigate",{path:s,replace:e})}leave(){this.fire("sl-back",void 0)}toast(s,e){this.fire("sl-toast",{message:s,undo:e})}write(s,e){try{let t=s();return e!==void 0&&this.toast(e,typeof t=="function"?t:void 0),!0}catch{return this.toast(this.t("notSaved")),!1}}fire(s,e){this.dispatchEvent(new CustomEvent(s,{detail:e,bubbles:!0,composed:!0}))}};u([f({attribute:!1})],_.prototype,"hass",2),u([f({attribute:!1})],_.prototype,"lists",2),u([f({attribute:!1})],_.prototype,"list",2),u([f({attribute:!1})],_.prototype,"t",2);var ro="./catalog/",oo=6,Fs=new Map;function cn(n){let s=n.split("-")[0].toLowerCase(),e=Ji.includes(s)?s:"en",t=Fs.get(e);return t||(t=ao(e).catch(()=>(Fs.delete(e),[])),Fs.set(e,t)),t}async function ao(n){let s=async i=>{let r=await fetch(new URL(ro+i,import.meta.url));if(!r.ok)throw new Error(`${i}: ${r.status}`);return await r.json()},[e,t]=await Promise.all([s("articles.json"),s(`labels_${n}.json`)]);return e.flatMap(({key:i,category:r})=>{let o=t[i];if(!o)return[];let a=[o.label,...o.synonyms].map(Ue);return[{key:i,category:r,label:o.label,words:a}]})}function Ue(n){return n.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim()}var dn=(n,s)=>Ue(n)===Ue(s);function hn(n,s){let e=Ue(s);if(e.length<2)return[];let t=({words:i})=>i.some(r=>r.startsWith(e))?0:i.some(r=>r.includes(` ${e}`))?1:i.some(r=>r.includes(e))?2:3;return n.map(i=>({article:i,rank:t(i)})).filter(i=>i.rank<3).sort((i,r)=>i.rank-r.rank).slice(0,oo).map(i=>i.article)}var ue=class extends A{constructor(){super(...arguments);this.heading="";this.sticky=!1;this.addressed=!1;this.isOpen=!1;this.hasEntry=!1;this.isDone=!1;this.focusFirst=()=>{let e=this.querySelector("[autofocus]");requestAnimationFrame(()=>{let{focused:t}=this;(t===this||!this.contains(t))&&e?.focus()})};this.onBack=()=>{this.hasEntry=!1,this.close()};this.onClosed=e=>{e.target!==e.currentTarget||this.isDone||(this.isDone=!0,this.dropEntry(),this.dispatchEvent(new CustomEvent("sl-closed")))}}connectedCallback(){super.connectedCallback(),!this.addressed&&(history.pushState({...history.state,slDialog:!0},""),this.hasEntry=!0,window.addEventListener("popstate",this.onBack))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("popstate",this.onBack),this.dropEntry()}firstUpdated(){this.plain?(this.plain.showModal(),this.focusFirst()):requestAnimationFrame(()=>this.isOpen=!0)}close(){this.plain?this.plain.close():this.isOpen=!1}get focused(){return this.getRootNode().activeElement}dropEntry(){this.hasEntry&&(this.hasEntry=!1,history.state?.slDialog&&history.back())}render(){return R("ha-adaptive-dialog")?c`<ha-adaptive-dialog
        .open=${this.isOpen}
        .headerTitle=${this.heading}
        .preventScrimClose=${this.sticky}
        @opened=${this.focusFirst}
        @after-show=${this.focusFirst}
        @closed=${this.onClosed}
      >
        <slot></slot>
        <slot name="footer" slot="footer"></slot>
      </ha-adaptive-dialog>`:c`<dialog aria-labelledby="heading" @close=${this.onClosed}>
      <h2 id="heading">${this.heading}</h2>
      <slot></slot>
      <slot name="footer"></slot>
    </dialog>`}};ue.styles=k`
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
  `,u([f()],ue.prototype,"heading",2),u([f({type:Boolean})],ue.prototype,"sticky",2),u([f({type:Boolean})],ue.prototype,"addressed",2),u([y()],ue.prototype,"isOpen",2),u([S("dialog")],ue.prototype,"plain",2),ue=u([L("sl-dialog")],ue);var be=class extends A{constructor(){super(...arguments);this.label="";this.value=0;this.min=0}step(e){this.dispatchEvent(new CustomEvent("sl-step",{detail:e}))}render(){let{label:e,value:t,min:i}=this;return c`<div role="group" aria-label=${e}>
      ${Q({icon:"minus",label:this.t("less",{label:e}),disabled:t<=i,onClick:()=>this.step(t-1)})}
      <output aria-live="polite">${t}</output>
      ${Q({icon:"plus",label:this.t("moreOne",{label:e}),onClick:()=>this.step(t+1)})}
    </div>`}};be.styles=[T,k`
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
    `],u([f({attribute:!1})],be.prototype,"t",2),u([f()],be.prototype,"label",2),u([f({type:Number})],be.prototype,"value",2),u([f({type:Number})],be.prototype,"min",2),be=u([L("sl-stepper")],be);var un={name:"",nameIsCustom:!0,catalogKey:null,categoryKey:"other",ownerId:null,plannedQuantity:1,plannedSuitcaseId:null,isLoose:!1},B=class extends A{constructor(){super(...arguments);this.language="en";this.draft=un;this.packNow=!0;this.added="";this.catalog=[]}willUpdate(){if(this.hasUpdated||!this.item)return;let{item:e}=this;this.draft={name:e.name,nameIsCustom:e.nameIsCustom,catalogKey:e.catalogKey,categoryKey:e.categoryKey,ownerId:e.owner?.id??null,plannedQuantity:e.plannedQuantity,plannedSuitcaseId:e.plannedSuitcase?.id??null,isLoose:e.isLoose??!1}}firstUpdated(){cn(this.language).then(e=>this.catalog=e)}change(e){this.draft={...this.draft,...e}}rename(e){this.error=void 0,this.change({name:e,nameIsCustom:!0,catalogKey:null})}pick(e){this.error=void 0,this.change({name:e.label,nameIsCustom:!1,catalogKey:e.key,categoryKey:e.category})}save(e){let{draft:t,t:i,suitcase:r}=this;if(!t.name.trim()){this.error=i("errorNameBlank");return}try{let l=r&&!this.packNow?r.id:t.plannedSuitcaseId,h=this.list.saveItem({...t,plannedSuitcaseId:l,id:this.item?.id});r&&this.packNow&&this.list.pack(h,r.id,t.plannedQuantity)}catch{this.error=i("notSaved");return}if(!e){this.dialog.close();return}let{ownerId:o,plannedSuitcaseId:a}=t;this.draft={...un,ownerId:o,plannedSuitcaseId:a},this.added=i("itemAdded",{name:t.name.trim()}),this.nameField?.focus()}render(){let{t:e,draft:t,item:i,suitcase:r}=this,{persons:o}=this.list.snapshot;return c`<sl-dialog
      sticky
      .heading=${e(i?"itemEdit":"itemNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${D({label:e("itemName"),value:t.name,error:this.error,maxLength:80,autofocus:!i,className:"name-field",onInput:a=>this.rename(a)})}
        ${this.renderSuggestions()}
        <div class="line">
          <span>${e("itemPlanned")}</span>
          <sl-stepper
            .t=${e}
            .label=${e("itemPlanned")}
            .value=${t.plannedQuantity}
            .min=${1}
            @sl-step=${a=>this.change({plannedQuantity:a.detail})}
          ></sl-stepper>
        </div>
        ${Oe({label:e("itemOwner"),value:t.ownerId??"",options:[{value:"",label:e("ownerShared")},...o.map(({id:a,name:l})=>({value:a,label:l}))],onChange:a=>this.change({ownerId:a||null})})}
        ${Oe({label:e("itemCategory"),value:rt(t.categoryKey),options:It.map(a=>({value:a,label:ot(e,a)})),onChange:a=>this.change({categoryKey:a})})}
        ${r?ye({label:e("itemPackNow",{suitcase:r.name}),checked:this.packNow,onChange:a=>this.packNow=a}):this.renderPlace()}
      </div>
      <div slot="footer" class="footer">
        <span class="added" role="status">${this.added}</span>
        ${w({label:e(i?"cancel":"close"),look:"plain",onClick:()=>this.dialog.close()})}
        ${i?d:w({label:e("itemAddNext"),look:"filled",onClick:()=>this.save(!0)})}
        ${w({label:e(i?"save":"add"),onClick:()=>this.save(!1)})}
      </div>
    </sl-dialog>`}renderPlace(){let{t:e,draft:t}=this,{suitcases:i}=this.list.snapshot;return c`
      ${!t.isLoose&&i.length>0?c`<div>
              ${Oe({label:e("itemPlannedSuitcase"),value:t.plannedSuitcaseId??"",options:[{value:"",label:e("itemPlannedNone")},...i.map(({id:r,name:o})=>({value:r,label:o}))],onChange:r=>this.change({plannedSuitcaseId:r||null})})}
              <small class="hint">${e("itemPlannedHint")}</small>
            </div>`:d}
      ${ye({label:e("itemLoose"),hint:e("looseHint"),checked:t.isLoose??!1,onChange:r=>this.change({isLoose:r})})}
    `}renderSuggestions(){let{draft:e,t}=this;if(!e.name.trim()||e.name===this.item?.name)return d;let i=this.list.snapshot.items.filter(o=>o.id!==this.item?.id&&dn(o.name,e.name)).map(o=>he(t,o)),r=e.catalogKey?[]:hn(this.catalog,e.name);return c`
      ${i.length>0?c`<p class="secondary">
              ${t("itemAlready",{owners:[...new Set(i)].join(", ")})}
            </p>`:d}
      ${r.length>0?c`<div class="chips">
              ${r.map(o=>z({label:o.label,selected:!1,onClick:()=>this.pick(o)}))}
            </div>`:d}
    `}};B.styles=[T,k`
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
    `],u([f({attribute:!1})],B.prototype,"list",2),u([f({attribute:!1})],B.prototype,"t",2),u([f()],B.prototype,"language",2),u([f({attribute:!1})],B.prototype,"item",2),u([f({attribute:!1})],B.prototype,"suitcase",2),u([y()],B.prototype,"draft",2),u([y()],B.prototype,"packNow",2),u([y()],B.prototype,"error",2),u([y()],B.prototype,"added",2),u([y()],B.prototype,"catalog",2),u([S("sl-dialog")],B.prototype,"dialog",2),u([S(".name-field")],B.prototype,"nameField",2),B=u([L("sl-item-dialog")],B);var pn="shared",Le=class extends _{constructor(){super(...arguments);this.query="";this.search="";this.isAdding=!1}get filters(){let e=new URLSearchParams(this.query);return{remaining:e.get("filter")==="remaining",owner:e.get("owner")}}setFilters(e,t){let i=new URLSearchParams;e&&i.set("filter","remaining"),t&&i.set("owner",t),this.go(i.size?`items?${i.toString()}`:"items",!0)}find(){let{remaining:e,owner:t}=this.filters,i=Ue(this.search);return this.data.items.filter(r=>(!e||r.remaining>0)&&(!t||(r.owner?.id??pn)===t)&&(!i||Ue(r.name).includes(i)))}render(){let{t:e}=this,t=this.data.items.length>0;return c`<div class="page">
        ${t?this.renderList():this.renderEmpty()}
      </div>
      ${this.canWrite&&t?w({className:"add",icon:"plus",label:e("add"),onClick:()=>this.isAdding=!0}):d}
      ${this.isAdding?c`<sl-item-dialog
              .list=${this.list}
              .t=${e}
              .language=${this.hass.language}
              @sl-closed=${()=>this.isAdding=!1}
            ></sl-item-dialog>`:d}`}renderEmpty(){let{t:e}=this;return c`<div class="empty">
      ${$("checkList")}
      <p>${e("itemsEmpty")}</p>
      ${this.canWrite?c`<p class="secondary">${e("itemsEmptyHint")}</p>
              ${w({label:e("add"),icon:"plus",onClick:()=>this.isAdding=!0})}
              ${w({label:e("importText"),look:"plain",onClick:()=>this.go("settings/import")})}`:d}
    </div>`}renderList(){let{t:e}=this,t=this.find(),i=It.map(r=>({category:r,items:t.filter(o=>rt(o.categoryKey)===r)})).filter(r=>r.items.length>0);return c`
      ${D({label:e("itemsSearch"),type:"search",value:this.search,onInput:r=>this.search=r})}
      ${this.renderFilters()}
      ${i.length===0?c`<div class="empty">
              ${$("search")}
              <p>${e(this.search?"itemsNotFound":"itemsNoneHere")}</p>
            </div>`:i.map(({category:r,items:o})=>c`<section>
                  <h2 class="section-title">${ot(e,r)}</h2>
                  ${M(c`<ul class="rows">
                      ${o.map(a=>this.renderItem(a))}
                    </ul>`)}
                </section>`)}
    `}renderFilters(){let{t:e}=this,{remaining:t,owner:i}=this.filters,{persons:r}=this.data,o=(a,l)=>z({label:l,selected:i===a,onClick:()=>this.setFilters(t,i===a?null:a)});return c`<div class="chips" role="group" aria-label=${e("itemsFilters")}>
      ${z({label:e("toPack"),selected:t,onClick:()=>this.setFilters(!t,i)})}
      ${r.map(({id:a,name:l})=>o(a,l))}
      ${r.length>0?o(pn,e("ownerShared")):d}
    </div>`}renderItem(e){let{t}=this,i=e.isLoose?[t("looseTitle")]:e.packed.map(({suitcase:a,quantity:l})=>e.plannedQuantity>1?`${a.name} (${l})`:a.name),r=e.plannedSuitcase,o=e.packed.some(a=>a.suitcase.id===r?.id);return e.remaining>0&&r&&!o&&i.push(t("itemPlannedFor",{suitcase:r.name})),c`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items/${e.id}`)}
      >
        ${at(e.categoryKey)}
        <span class="text">
          <span class="name">${lt(t,e)}</span>
          <span class="secondary"
            >${[he(t,e),...i].join(" \xB7 ")}</span
          >
          ${ds(t,e)}
        </span>
        ${$("chevron")}
      </button>
    </li>`}};Le.styles=[T,k`
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `],u([f({attribute:!1})],Le.prototype,"query",2),u([y()],Le.prototype,"search",2),u([y()],Le.prototype,"isAdding",2),Le=u([L("sl-items")],Le);var De=class extends _{constructor(){super(...arguments);this.isEditing=!1}render(){let{t:e}=this,t=this.data.items.find(i=>i.id===this.itemId);return t?c`<div class="page thin">
        ${this.renderHead(t)}
        <h2 class="section-title">${e("itemWhere")}</h2>
        ${t.isLoose?this.renderLoose(t):this.renderPlaces(t)}
        ${this.renderReminders(t)}
      </div>
      ${this.isEditing?c`<sl-item-dialog
              .list=${this.list}
              .t=${e}
              .language=${this.hass.language}
              .item=${t}
              @sl-closed=${()=>this.isEditing=!1}
            ></sl-item-dialog>`:d}`:c`<div class="empty">
        ${$("search")}
        <p>${e("notFound")}</p>
      </div>`}renderHead(e){let{t}=this,{plannedSuitcase:i,plannedQuantity:r,packedQuantity:o}=e,a=l=>c`<span class="secondary">${l}</span>`;return M(c`<div class="head">
        ${at(e.categoryKey)}
        <div class="text">
          <h2>${e.name}</h2>
          ${a(`${he(t,e)} \xB7 ${ot(t,e.categoryKey)}`)}
          ${a(t("itemPlannedPacked",{planned:r,packed:o}))}
          ${i?a(t("itemPlannedFor",{suitcase:i.name})):d}
          ${ds(t,e)}
        </div>
        ${this.canWrite?this.renderMenu(e):d}
      </div>`,"menu-card")}renderMenu(e){return J({label:this.t("more"),items:[{label:this.t("edit"),icon:"pencil",onSelect:()=>this.isEditing=!0},{label:this.t("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(e)}]})}renderLoose(e){let{t}=this;return M(c`<div class="loose">
        ${de({name:t("looseLoaded"),label:t("looseLoaded"),checked:e.remaining===0,disabled:!this.canWrite,onChange:i=>this.pack(e,e.id,i?e.plannedQuantity:0)})}
      </div>`)}renderPlaces(e){let{t}=this,i=this.canWrite?this.data.suitcases:e.packed.map(o=>o.suitcase);if(i.length===0)return c`<p class="secondary">
        ${t(this.canWrite?"itemNoSuitcase":"itemNowhere")}
      </p>`;let r=o=>e.packed.find(a=>a.suitcase.id===o)?.quantity??0;return M(c`<ul class="rows">
        ${i.map(({id:o,name:a,location:l})=>c`<li class="row">
              <button
                type="button"
                class="main"
                @click=${()=>this.go(`suitcases/${o}`)}
              >
                <span class=${r(o)>0?"strong":"muted"}
                  >${$("bagSuitcase")}</span
                >
                <span class="text">
                  <span class="name">${a}</span>
                  ${l?c`<span class="secondary">${l}</span>`:d}
                </span>
              </button>
              ${this.canWrite?c`<sl-stepper
                      .t=${t}
                      .label=${a}
                      .value=${r(o)}
                      @sl-step=${h=>this.pack(e,o,h.detail)}
                    ></sl-stepper>`:c`<span class="count">${r(o)}</span>`}
            </li>`)}
      </ul>`)}renderReminders(e){let t=this.data.reminders.filter(i=>i.items.some(r=>r.id===e.id));return t.length===0?d:c`<h2 class="section-title">${this.t("itemReminders")}</h2>
      ${M(c`<ul class="rows">
          ${t.map(i=>c`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${()=>this.go("reminders")}
                >
                  ${$("bell")}
                  <span class="text">${ct(this.t,i)}</span>
                </button>
              </li>`)}
        </ul>`)}`}pack(e,t,i){this.write(()=>this.list.pack(e.id,t,i))}delete(e){this.write(()=>this.list.deleteItem(e.id),this.t("itemDeleted",{name:e.name}))&&this.leave()}};De.styles=[T,k`
      .loose {
        padding: 8px var(--gap);
      }
      .count {
        padding: 0 16px;
      }
    `],u([f({attribute:!1})],De.prototype,"itemId",2),u([y()],De.prototype,"isEditing",2),De=u([L("sl-item")],De);function Ee(n){return Object.entries(n.states??{}).filter(([s])=>s.startsWith("person.")).map(([s,{attributes:e}])=>({name:(e.friendly_name??s.slice(7)).trim().slice(0,40).trim(),picture:e.entity_picture??null,userId:e.user_id??null})).filter(({name:s})=>s!=="").sort((s,e)=>s.name.localeCompare(e.name,n.language))}var _t=(n,s)=>mn(n)===mn(s),mn=n=>n.trim().normalize("NFC").toLowerCase();var pe=class extends A{constructor(){super(...arguments);this.hasFailed=!1}get items(){return this.list.snapshot.items.filter(e=>e.owner?.id===this.person.id)}choose(e){let{list:t,person:i,items:r}=this,o=[];try{if(e==="delete")for(let a of r)o.push(t.deleteItem(a.id));if(o.push(t.deletePerson(i.id)),typeof e=="object")for(let{id:a,plannedSuitcase:l,...h}of r)t.saveItem({id:a,name:h.name,nameIsCustom:h.nameIsCustom,catalogKey:h.catalogKey,categoryKey:h.categoryKey,plannedQuantity:h.plannedQuantity,plannedSuitcaseId:l?.id??null,ownerId:e.to})}catch{this.hasFailed=!0;return}this.dispatchEvent(new CustomEvent("sl-toast",{detail:{message:this.t("personDeleted",{name:i.name}),undo:typeof e=="object"?void 0:()=>o.reverse().forEach(a=>a())},bubbles:!0,composed:!0})),this.dialog.close()}render(){let{t:e,person:t}=this,i=this.list.snapshot.persons.filter(o=>o.id!==t.id),r=(o,a,l=!1)=>w({label:o,look:l?"plain":"filled",danger:l,onClick:()=>this.choose(a)});return c`<sl-dialog
      .heading=${e("personDelete",{name:t.name})}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form answers">
        ${this.hasFailed?I({type:"error",text:e("notSaved")}):""}
        <p>${e("personQuestion",{count:this.items.length})}</p>
        ${r(e("personShare"),"share")}
        ${i.map(o=>r(e("personGive",{name:o.name}),{to:o.id}))}
        ${r(e("personDeleteItems"),"delete",!0)}
      </div>
      <div slot="footer" class="footer">
        ${w({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
      </div>
    </sl-dialog>`}};pe.styles=[T,k`
      .answers {
        gap: var(--ha-space-3, 12px);
      }
    `],u([f({attribute:!1})],pe.prototype,"list",2),u([f({attribute:!1})],pe.prototype,"t",2),u([f({attribute:!1})],pe.prototype,"person",2),u([y()],pe.prototype,"hasFailed",2),u([S("sl-dialog")],pe.prototype,"dialog",2),pe=u([L("sl-person-delete")],pe);var j=class extends A{constructor(){super(...arguments);this.chosen=[]}get suggestions(){if(this.person)return[];let{persons:e}=this.list.snapshot;return Ee(this.hass).map(({name:t})=>t).filter(t=>!e.some(i=>_t(i.name,t)))}toggle(e){this.error=void 0,this.chosen=this.chosen.includes(e)?this.chosen.filter(t=>t!==e):[...this.chosen,e]}save(){let e=this.name??this.person?.name??"",t=this.suggestions.filter(i=>this.chosen.includes(i));if(!e.trim()&&t.length===0){this.error=this.t("errorNameBlank");return}try{for(let i of t)this.list.savePerson({name:i,colorKey:null});e.trim()&&!t.some(i=>_t(i,e))&&this.list.savePerson({id:this.person?.id,name:e,colorKey:this.person?.colorKey??null}),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:e,person:t,suggestions:i}=this;return c`<sl-dialog
      sticky
      .heading=${e(t?"personRename":"personNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div
        class="form"
        @keydown=${r=>{r.key==="Enter"&&!r.isComposing&&this.save()}}
      >
        ${i.length>0?c`<div
                class="chips"
                role="group"
                aria-label=${e("personFromHa")}
              >
                <span class="secondary">${e("personFromHa")}</span>
                ${i.map(r=>z({label:r,selected:this.chosen.includes(r),onClick:()=>this.toggle(r)}))}
              </div>`:d}
        ${D({label:e(i.length>0?"personOther":"personName"),value:this.name??t?.name??"",error:this.error,maxLength:40,autofocus:i.length===0,onInput:r=>{this.name=r,this.error=void 0}})}
      </div>
      <div slot="footer" class="footer">
        ${w({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${w({label:e(t?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}};j.styles=[T,k`
      .chips .secondary {
        flex-basis: 100%;
      }
    `],u([f({attribute:!1})],j.prototype,"hass",2),u([f({attribute:!1})],j.prototype,"list",2),u([f({attribute:!1})],j.prototype,"t",2),u([f({attribute:!1})],j.prototype,"person",2),u([y()],j.prototype,"name",2),u([y()],j.prototype,"chosen",2),u([y()],j.prototype,"error",2),u([S("sl-dialog")],j.prototype,"dialog",2),j=u([L("sl-person-dialog")],j);var dt=class extends _{render(){let{t:s}=this,{persons:e,items:t}=this.data,i=()=>this.dialog={kind:"edit"},r=t.some(o=>o.owner===null);return c`<div class="page thin">
        ${e.length===0?c`<div class="empty">
                ${$("people")}
                <p>${s("peopleEmpty")}</p>
                ${this.canWrite?w({label:s("personNew"),onClick:i}):d}
              </div>`:M(c`<ul class="rows">
                  ${e.map(o=>this.renderRow(o))}
                  ${r?this.renderRow(null):d}
                </ul>`,"menu-card")}
      </div>
      ${this.canWrite&&e.length>0?w({className:"add",icon:"plus",label:s("personAdd"),onClick:i}):d}
      ${this.renderDialog()}`}renderRow(s){let{t:e}=this,t=this.data.items.filter(l=>(l.owner?.id??null)===(s?.id??null)),{planned:i,remaining:r}=St(t),o=s?.name??e("ownerShared"),a=s&&Ee(this.hass).find(l=>_t(l.name,o))?.picture;return c`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items?owner=${s?.id??"shared"}`)}
      >
        <span class="badge"
          >${$(s?"person":"people")}${a?c`<img
                  src=${a}
                  alt=""
                  @error=${l=>l.currentTarget.hidden=!0}
                />`:d}</span
        >
        <span class="text">
          <span class="name">${o}</span>
          ${i===0?c`<span class="secondary">${e("personNoItem")}</span>`:c`<span class=${r>0?"strong":"secondary"}
                    >${r>0?e("remainingOf",{remaining:r,planned:i}):e("allDone",{count:i})}</span
                  >
                  ${Ne(e("progress"),i-r,i)}`}
        </span>
      </button>
      ${s&&this.canWrite?J({label:e("moreOf",{name:o}),items:[{label:e("edit"),icon:"pencil",onSelect:()=>this.dialog={kind:"edit",person:s}},{label:e("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(s,t.length)}]}):this.canWrite?c`<span class="no-menu"></span>`:d}
    </li>`}delete(s,e){if(e>0){this.dialog={kind:"delete",person:s};return}this.write(()=>this.list.deletePerson(s.id),this.t("personDeleted",{name:s.name}))}renderDialog(){let{dialog:s}=this;if(!s)return d;let e=()=>this.dialog=void 0;return s.kind==="edit"?c`<sl-person-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .person=${s.person}
          @sl-closed=${e}
        ></sl-person-dialog>`:c`<sl-person-delete
          .list=${this.list}
          .t=${this.t}
          .person=${s.person}
          @sl-closed=${e}
        ></sl-person-delete>`}};dt.styles=[T,k`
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
    `],u([y()],dt.prototype,"dialog",2),dt=u([L("sl-people")],dt);var fn=n=>new Date(`${n}:00Z`),co=n=>n.toISOString().slice(0,16);function Be(n){let s=new Intl.DateTimeFormat("en-CA",{timeZone:n.config.time_zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date),e=t=>s.find(i=>i.type===t).value;return`${e("year")}-${e("month")}-${e("day")}T${e("hour")}:${e("minute")}`}function gn(n,s){return co(new Date(fn(n).getTime()+s*6e4))}function Fe(n,s){let e=s.startsWith(Be(n).slice(0,4));return new Intl.DateTimeFormat(n.language,{weekday:"long",day:"numeric",month:"long",year:e?void 0:"numeric",hour:"2-digit",minute:"2-digit",hour12:ho(n),timeZone:"UTC"}).format(fn(s))}function ho(n){let{time_format:s}=n.locale;if(s==="12"||s==="24")return s==="12";if(s==="system")return new Intl.DateTimeFormat(void 0,{hour:"numeric"}).resolvedOptions().hour12}var me=class extends A{save(s){if(s===""){this.error=this.t("reminderDateMissing");return}try{this.list.setDeparture(s),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:s}=this,{departure:e}=this.list.snapshot,t=this.value??e??"";return c`<sl-dialog
      .heading=${s("departure")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${D({label:s("reminderDateTime"),type:"datetime-local",value:t,hint:s("departureHint"),error:this.error,onInput:i=>{this.value=i,this.error=void 0}})}
      </div>
      <div slot="footer" class="footer">
        ${e===null?d:w({label:s("departureRemove"),look:"plain",danger:!0,className:"far",onClick:()=>this.save(null)})}
        ${w({label:s("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${w({label:s("save"),onClick:()=>this.save(t)})}
      </div>
    </sl-dialog>`}};me.styles=T,u([f({attribute:!1})],me.prototype,"list",2),u([f({attribute:!1})],me.prototype,"t",2),u([y()],me.prototype,"value",2),u([y()],me.prototype,"error",2),u([S("sl-dialog")],me.prototype,"dialog",2),me=u([L("sl-departure-dialog")],me);function Ve(n,s){return n.scheduledAt!==null?n.scheduledAt:s===null?null:gn(s,-(n.minutesBeforeDeparture??0))}var Ht={minutes:1,hours:60,days:1440};function Vs(n){let s=["days","hours"].find(e=>n>0&&n%Ht[e]===0)??"minutes";return{count:n/Ht[s],unit:s}}function vn(n,s){if(s===0)return n("reminderAtDeparture");let{count:e,unit:t}=Vs(s);return n({minutes:"reminderMinutes",hours:"reminderHours",days:"reminderDays"}[t],{count:e})}var uo=["reminderCoolBox","reminderMedicine","reminderPhones","reminderBins"],po=30*Ht.days,Z=class extends A{constructor(){super(...arguments);this.isChecked=!1;this.hasFailed=!1}willUpdate(){if(this.hasUpdated)return;let{reminder:e}=this,t=e?e.minutesBeforeDeparture:30,{count:i,unit:r}=Vs(t??30);this.form={label:e?.label??"",isRelative:t!==null,date:e?.scheduledAt??"",count:String(i),unit:r,onlyIfMissing:e?.onlyIfMissing??!1,itemIds:e?.items.map(o=>o.id)??[],userIds:e?.userIds??[]}}change(e){this.form={...this.form,...e},this.hasFailed=!1}get minutes(){let{count:e,unit:t}=this.form;if(!/^\d+$/.test(e.trim()))return null;let i=Number(e)*Ht[t];return i<=po?i:null}get errors(){let{t:e,form:t}=this,i=t.label.trim()!==""||t.onlyIfMissing||t.itemIds.length>0,r=t.isRelative?this.minutes===null?e("reminderDelayInvalid"):void 0:t.date===""?e("reminderDateMissing"):void 0;return{label:i?void 0:e("reminderLabelMissing"),when:r}}save(){this.isChecked=!0;let{form:e,errors:t}=this;if(!(t.label||t.when))try{this.list.saveReminder({id:this.reminder?.id,label:e.label,scheduledAt:e.isRelative?null:e.date,minutesBeforeDeparture:e.isRelative?this.minutes:null,onlyIfMissing:e.onlyIfMissing,itemIds:e.itemIds,userIds:e.userIds}),this.dialog.close()}catch{this.hasFailed=!0}}render(){let{t:e,form:t,reminder:i}=this,r=this.isChecked?this.errors:{};return c`<sl-dialog
      sticky
      .heading=${e(i?"reminderEdit":"reminderNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${D({label:e("reminderLabel"),value:t.label,maxLength:120,error:r.label,hint:t.itemIds.length>0?e("reminderLabelFromItems"):void 0,autofocus:!i,onInput:o=>this.change({label:o})})}
        ${t.label||i?d:c`<div class="chips">
                ${uo.map(o=>z({label:e(o),selected:!1,onClick:()=>this.change({label:e(o)})}))}
              </div>`}
        ${this.renderItems()}
        ${ye({label:e("reminderOnlyIfMissing"),hint:e(t.itemIds.length>0?"reminderOnlyIfMissingItems":"reminderOnlyIfMissingHint"),checked:t.onlyIfMissing,onChange:o=>this.change({onlyIfMissing:o})})}
        ${this.renderWhen(r.when)} ${this.renderUsers()}
      </div>
      <div slot="footer" class="footer">
        ${this.hasFailed?c`<span class="error far" role="alert">${e("notSaved")}</span>`:d}
        ${w({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${w({label:e(i?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}renderItems(){let{t:e}=this,{itemIds:t}=this.form,{items:i}=this.list.snapshot;if(i.length===0)return d;let r=l=>l.owner?`${l.name} (${l.owner.name})`:l.name,o=i.filter(l=>t.includes(l.id)),a=i.filter(l=>!t.includes(l.id));return c`<div role="group" aria-label=${e("reminderItems")}>
      ${o.map(l=>c`<div class="line">
            <span>${r(l)}</span>
            ${Q({icon:"close",label:e("reminderRemoveItem",{item:l.name}),onClick:()=>this.change({itemIds:t.filter(h=>h!==l.id)})})}
          </div>`)}
      ${a.length>0?Oe({label:e("reminderAddItem"),value:"",options:a.map(l=>({value:l.id,label:r(l)})),onChange:l=>this.change({itemIds:[...t,l]})}):d}
    </div>`}renderUsers(){let{t:e}=this,{userIds:t}=this.form,i=Ee(this.hass).filter(o=>o.userId!==null);if(i.length===0)return d;let r=o=>this.change({userIds:t.includes(o)?t.filter(a=>a!==o):[...t,o]});return c`<div class="form" role="group" aria-label=${e("reminderWho")}>
      <div class="chips">
        <span class="secondary">${e("reminderWho")}</span>
        ${z({label:e("reminderEverybody"),selected:t.length===0,onClick:()=>this.change({userIds:[]})})}
        ${i.map(({name:o,userId:a})=>z({label:o,selected:t.includes(a),onClick:()=>r(a)}))}
      </div>
      ${t.length>0?c`<p class="secondary">${e("reminderWhoHint")}</p>`:d}
    </div>`}renderWhen(e){let{t,form:i}=this;return c`<div class="form" role="group" aria-label=${t("reminderWhen")}>
      <div class="chips">
        ${z({label:t("reminderRelative"),selected:i.isRelative,onClick:()=>this.change({isRelative:!0})})}
        ${z({label:t("reminderFixed"),selected:!i.isRelative,onClick:()=>this.change({isRelative:!1})})}
      </div>
      ${i.isRelative?c`<div class="delay">
              ${D({label:t("reminderDelay"),type:"number",value:i.count,min:0,error:e,onInput:r=>this.change({count:r})})}
              ${Oe({label:t("reminderUnit"),value:i.unit,options:[{value:"minutes",label:t("reminderUnitMinutes")},{value:"hours",label:t("reminderUnitHours")},{value:"days",label:t("reminderUnitDays")}],onChange:r=>this.change({unit:r})})}
            </div>`:D({label:t("reminderDateTime"),type:"datetime-local",value:i.date,error:e,onInput:r=>this.change({date:r})})}
      ${this.renderMoment()}
    </div>`}renderMoment(){let{t:e,form:t,minutes:i}=this;if(t.isRelative?i===null:t.date==="")return d;let r=Ve({scheduledAt:t.isRelative?null:t.date,minutesBeforeDeparture:i},this.list.snapshot.departure);if(r===null)return c`<p class="warn">${e("reminderNeedsDeparture")}</p>`;let o=r<Be(this.hass);return c`<p class=${o?"warn":"secondary"} aria-live="polite">
      ${e(o?"reminderPast":"reminderWillRing",{moment:Fe(this.hass,r)})}
    </p>`}};Z.styles=[T,k`
      .chips .secondary {
        flex-basis: 100%;
      }
      .delay {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: start;
        gap: var(--gap);
      }
    `],u([f({attribute:!1})],Z.prototype,"hass",2),u([f({attribute:!1})],Z.prototype,"list",2),u([f({attribute:!1})],Z.prototype,"t",2),u([f({attribute:!1})],Z.prototype,"reminder",2),u([y()],Z.prototype,"form",2),u([y()],Z.prototype,"isChecked",2),u([y()],Z.prototype,"hasFailed",2),u([S("sl-dialog")],Z.prototype,"dialog",2),Z=u([L("sl-reminder-dialog")],Z);var yn={missed:"reminderMissed",upcoming:"reminderUpcoming",waiting:"reminderWaiting",done:"reminderFinished"},ht=class extends _{connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer)}sectionOf(s,e){if(s.isDone)return"done";let t=Ve(s,this.data.departure);return t===null?"waiting":t<e?"missed":"upcoming"}render(){let{t:s}=this,{reminders:e}=this.data,t=Be(this.hass);return c`<div class="page thin">
        ${this.renderDeparture()}
        ${e.length===0?c`<div class="empty">
                ${$("bell")}
                <p>${s("reminderNone")}</p>
              </div>`:Object.keys(yn).map(i=>this.renderSection(i,e.filter(r=>this.sectionOf(r,t)===i)))}
        <p class="secondary notice">${s("reminderNotice")}</p>
      </div>
      ${this.canWrite?w({className:"add",icon:"plus",label:s("reminderAdd"),onClick:()=>this.dialog={kind:"edit"}}):d}
      ${this.renderDialog()}`}renderDeparture(){let{departure:s}=this.data,e=c`<span class="badge">${$("car")}</span>
      <span class="text">
        <span class="name">${this.t("departure")}</span>
        <span class="secondary"
          >${s===null?this.t("departureNone"):Fe(this.hass,s)}</span
        >
      </span>`;return M(this.canWrite?c`<button
            type="button"
            class="main"
            @click=${()=>this.dialog={kind:"departure"}}
          >
            ${e}${$("pencil")}
          </button>`:c`<div class="main">${e}</div>`)}renderSection(s,e){return e.length===0?d:c`<section>
      <h2 class="section-title">${this.t(yn[s])}</h2>
      ${M(c`<ul class="rows">
          ${e.map(t=>this.renderReminder(t))}
        </ul>`,"menu-card")}
    </section>`}renderReminder(s){let{t:e}=this,t=ct(e,s),i=Ve(s,this.data.departure),r=s.minutesBeforeDeparture,o=Ee(this.hass).filter(({userId:p})=>p&&s.userIds.includes(p)).map(({name:p})=>p),a=[i&&Fe(this.hass,i),r!==null&&vn(e,r),s.onlyIfMissing&&e("reminderIfMissing"),o.length>0&&e("reminderFor",{names:o.join(", ")})].filter(p=>typeof p=="string"),l=c`<span class="text ${s.isDone?"muted":""}">
      <span class="name">${t}</span>
      ${a.map(p=>c`<span class="secondary">${p}</span>`)}
    </span>`,h=()=>this.dialog={kind:"edit",reminder:s};return c`<li class="row">
      <span class="check-space">
        ${de({name:e("reminderMarkDone",{reminder:t}),checked:s.isDone,disabled:!this.canWrite,onChange:p=>this.setDone(s,p,t)})}
      </span>
      ${this.canWrite?c`<button type="button" class="main" @click=${h}>
                ${l}
              </button>
              ${J({label:e("moreOf",{name:t}),items:[{label:e("edit"),icon:"pencil",onSelect:h},{label:e("delete"),icon:"trash",danger:!0,onSelect:()=>this.write(()=>this.list.deleteReminder(s.id),e("reminderDeleted"))}]})}`:c`<div class="main">${l}</div>`}
    </li>`}setDone(s,e,t){let{list:i}=this;this.write(()=>(i.setReminderDone(s.id,e),()=>i.setReminderDone(s.id,!e)),e?this.t("reminderDone",{reminder:t}):void 0)}renderDialog(){let{dialog:s}=this;if(!s)return d;let e=()=>this.dialog=void 0;return s.kind==="departure"?c`<sl-departure-dialog
          .list=${this.list}
          .t=${this.t}
          @sl-closed=${e}
        ></sl-departure-dialog>`:c`<sl-reminder-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .reminder=${s.reminder}
          @sl-closed=${e}
        ></sl-reminder-dialog>`}};ht.styles=[T,k`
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
    `],u([y()],ht.prototype,"dialog",2),ht=u([L("sl-reminders")],ht);var mo=["suitcaseInTrunk","suitcaseInRoofBox","suitcaseUnderSeat","suitcaseOnSeat"],te=class extends A{constructor(){super(...arguments);this.name="";this.location=""}firstUpdated(){this.name=this.suitcase?.name??"",this.location=this.suitcase?.location??""}save(){if(!this.name.trim()){this.error=this.t("errorNameBlank");return}try{this.list.saveSuitcase({id:this.suitcase?.id,name:this.name,location:this.location.trim()||null}),this.dialog.close()}catch{this.error=this.t("notSaved")}}render(){let{t:e}=this;return c`<sl-dialog
      sticky
      .heading=${e(this.suitcase?"suitcaseEdit":"suitcaseNew")}
      @sl-closed=${()=>this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <form
        class="form"
        @submit=${t=>t.preventDefault()}
        @keydown=${t=>{t.key==="Enter"&&!t.isComposing&&this.save()}}
      >
        ${D({label:e("suitcaseName"),value:this.name,error:this.error,maxLength:80,autofocus:!0,onInput:t=>{this.name=t,this.error=void 0}})}
        ${D({label:e("suitcaseLocation"),value:this.location,maxLength:80,onInput:t=>this.location=t})}
        <div class="chips">
          ${mo.map(t=>{let i=e(t),r=this.location===i;return z({label:i,selected:r,onClick:()=>this.location=r?"":i})})}
        </div>
      </form>
      <div slot="footer" class="footer">
        ${w({label:e("cancel"),look:"plain",onClick:()=>this.dialog.close()})}
        ${w({label:e(this.suitcase?"save":"add"),onClick:()=>this.save()})}
      </div>
    </sl-dialog>`}};te.styles=T,u([f({attribute:!1})],te.prototype,"list",2),u([f({attribute:!1})],te.prototype,"t",2),u([f({attribute:!1})],te.prototype,"suitcase",2),u([y()],te.prototype,"name",2),u([y()],te.prototype,"location",2),u([y()],te.prototype,"error",2),u([S("sl-dialog")],te.prototype,"dialog",2),te=u([L("sl-suitcase-dialog")],te);var xe=class extends _{constructor(){super(...arguments);this.narrow=!1}render(){let{t:e}=this,t=this.data.suitcases.find(p=>p.id===this.suitcaseId);if(!t)return c`<div class="empty">
        ${$("bagSuitcase")}
        <p>${e("notFound")}</p>
      </div>`;let i=hs(this.data,t.id),{inside:r,expected:o,others:a}=i,l={inside:r.length,toPack:o.length+a.length};this.side??=r.length>0?"inside":"toPack";let h=p=>!this.narrow||this.side===p;return c`<div class="page">
        ${this.renderHead(t,i)}
        ${this.narrow?this.renderSides(l):d}
        <div class="columns">
          ${h("inside")?this.renderColumn("inside",l.inside,this.renderInside(t,i)):d}
          ${h("toPack")?this.renderColumn("toPack",l.toPack,this.renderToPack(t,i)):d}
        </div>
      </div>
      ${this.canWrite?w({className:"add",icon:"plus",label:e("add"),onClick:()=>this.dialog="add"}):d}
      ${this.renderDialog(t)}`}renderHead(e,t){let{t:i}=this,{pieces:r,expectedPieces:o}=t,a=r+o;return M(c`<div class="head">
        <span class="badge">${$("bagSuitcase")}</span>
        <div class="text">
          <h2>${e.name}</h2>
          ${e.location?c`<span class="secondary">${e.location}</span>`:d}
          <span class="secondary">${i("pieces",{count:r})}</span>
          ${o>0?c`<span class="strong"
                  >${i("suitcaseExpected",{count:o})}</span
                >`:d}
          ${a>0?Ne(i("progress"),r,a):d}
        </div>
        ${this.canWrite?J({label:i("more"),items:[{label:i("suitcaseInTheTrunk"),icon:"car",onSelect:()=>this.go(`trunk/${e.id}`)},{label:i("edit"),icon:"pencil",onSelect:()=>this.dialog="edit"},{label:i("delete"),icon:"trash",danger:!0,onSelect:()=>this.delete(e)}]}):d}
      </div>`,"menu-card")}renderSides(e){let t=(i,r)=>c`<button
        type="button"
        aria-pressed=${i===this.side}
        @click=${()=>this.side=i}
      >
        ${this.t(r)} (${e[i]})
      </button>`;return c`<div class="sides">
      ${t("inside","suitcaseInside")} ${t("toPack","suitcaseToPack")}
    </div>`}renderColumn(e,t,i){let r=e==="inside"?"suitcaseInside":"suitcaseToPack";return c`<section>
      <h2 class=${this.narrow?"visually-hidden":"section-title"}>
        ${this.t(r)} (${t})
      </h2>
      ${i}
    </section>`}renderInside(e,{inside:t}){return t.length===0?c`<div class="empty">
        ${$("bagSuitcase")}
        <p>${this.t("suitcaseEmpty")}</p>
        ${this.canWrite?c`<p class="secondary">${this.t("suitcaseEmptyHint")}</p>`:d}
      </div>`:M(c`<ul class="rows">
        ${t.map(i=>this.renderRow(e,i.item,i.quantity,!0))}
      </ul>`)}renderToPack(e,{inside:t,expected:i,others:r}){if(i.length+r.length===0)return c`<div class="empty">
        ${$("checkCircle")}
        <p>${this.t("suitcaseNothingToPack")}</p>
      </div>`;let o=l=>t.find(h=>h.item.id===l.id)?.quantity??0,a=(l,h)=>h.length===0?d:c`<h3 class="section-title secondary">${this.t(l)}</h3>
            ${M(c`<ul class="rows">
                ${h.map(p=>this.renderRow(e,p,o(p),!1))}
              </ul>`)}`;return c`${a("suitcasePlannedHere",i)}
    ${a("suitcaseNotPlannedHere",r)}`}renderRow(e,t,i,r){let{t:o}=this,a={item:t.name,suitcase:e.name},l=t.plannedQuantity,h=[he(o,t)];i>0&&(l>1||i>1)&&h.push(o("quantityHere",{count:i,planned:l}));let p=t.plannedSuitcase;!r&&p&&p.id!==e.id&&h.push(o("itemPlannedFor",{suitcase:p.name}));let m=r||t.remaining===1?r?lt(o,t):t.name:o("itemTimes",{name:t.name,count:t.remaining});return c`<li class="row">
      <span class="check-space">
        ${de({name:o(r?"takeOut":"packIn",a),checked:r,disabled:!this.canWrite,onChange:()=>this.write(()=>this.list.pack(t.id,e.id,r?0:i+t.remaining),o(r?"takenOut":"packed",a))})}
      </span>
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`items/${t.id}`)}
      >
        <span class="text">
          <span class="name">${m}</span>
          <span class="secondary">${h.join(" \xB7 ")}</span>
        </span>
      </button>
      ${this.canWrite&&(l>1||i>1)?c`<sl-stepper
              .t=${o}
              .label=${t.name}
              .value=${i}
              @sl-step=${g=>this.write(()=>this.list.pack(t.id,e.id,g.detail))}
            ></sl-stepper>`:d}
    </li>`}delete(e){this.write(()=>this.list.deleteSuitcase(e.id),this.t("suitcaseDeleted",{name:e.name}))&&this.leave()}renderDialog(e){let t=()=>this.dialog=void 0;return this.dialog==="edit"?c`<sl-suitcase-dialog
        .list=${this.list}
        .t=${this.t}
        .suitcase=${e}
        @sl-closed=${t}
      ></sl-suitcase-dialog>`:this.dialog==="add"?c`<sl-item-dialog
        .list=${this.list}
        .t=${this.t}
        .language=${this.hass.language}
        .suitcase=${e}
        @sl-closed=${t}
      ></sl-item-dialog>`:d}};xe.styles=[T,k`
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
    `],u([f({attribute:!1})],xe.prototype,"suitcaseId",2),u([f({type:Boolean,reflect:!0})],xe.prototype,"narrow",2),u([y()],xe.prototype,"side",2),u([y()],xe.prototype,"dialog",2),xe=u([L("sl-suitcase")],xe);var fo={trunk:"numberTrunk",roofBox:"numberRoofBox",car:"numberCar"},ut=class extends _{constructor(){super(...arguments);this.isAdding=!1}render(){let{t:e}=this,{suitcases:t,items:i}=this.data,r=i.filter(a=>a.isLoose),o=t.length===0&&i.length===0;return c`<div class="page">
        ${o?this.renderWelcome():this.renderProgress()}
        ${this.renderReminder()}
        <h2 class="visually-hidden">${e("navSuitcases")}</h2>
        <div class="grid">
          ${t.map(a=>this.renderSuitcase(a))}
        </div>
        ${r.length>0?this.renderLoose(r):d}
      </div>
      ${this.canWrite&&!o?w({className:"add",icon:"plus",label:e("suitcaseAdd"),onClick:()=>this.isAdding=!0}):d}
      ${this.isAdding?c`<sl-suitcase-dialog
              .list=${this.list}
              .t=${e}
              @sl-closed=${()=>this.isAdding=!1}
            ></sl-suitcase-dialog>`:d}`}renderWelcome(){return c`<div class="empty">
      ${$("bagSuitcase")}
      <p>${this.t("suitcasesEmpty")}</p>
      ${this.canWrite?w({label:this.t("suitcaseFirst"),onClick:()=>this.isAdding=!0}):d}
    </div>`}renderProgress(){let{t:e}=this,{planned:t,remaining:i}=St(this.data.items);return t===0?d:M(c`<div class="progress">
        <h2>
          ${i>0?e("remainingOf",{remaining:i,planned:t}):e("allDone",{count:t})}
        </h2>
        ${Ne(e("progress"),t-i,t)}
        ${i>0?w({label:e("seeRemaining"),look:"filled",onClick:()=>this.go("items?filter=remaining")}):d}
      </div>`)}renderReminder(){let e=Be(this.hass),{departure:t,reminders:i}=this.data,r=i.filter(o=>!o.isDone).map(o=>({one:o,moment:Ve(o,t)})).filter(({moment:o})=>o!==null&&o>=e).sort((o,a)=>o.moment<a.moment?-1:1)[0];return r?M(c`<button
        type="button"
        class="main"
        @click=${()=>this.go("reminders")}
      >
        <span class="badge">${$("bell")}</span>
        <span class="text">
          <span class="name">${this.t("reminderNext")}</span>
          <span class="secondary">${ct(this.t,r.one)}</span>
          <span class="secondary"
            >${Fe(this.hass,r.moment)}</span
          >
        </span>
        ${$("chevron")}
      </button>`):d}renderSuitcase(e){let{t}=this,{inside:i,pieces:r,expectedPieces:o}=hs(this.data,e.id),a=this.data.placements.find(m=>m.suitcase.id===e.id),l=[e.location,a&&t(fo[a.place],{number:a.number})].filter(Boolean),h=[t("suitcaseItems",{count:i.length})];r>i.length&&h.push(t("pieces",{count:r}));let p=r+o;return M(c`<button
        type="button"
        class="main"
        @click=${()=>this.go(`suitcases/${e.id}`)}
      >
        <span class="badge">${$("bagSuitcase")}</span>
        <span class="text">
          <span class="name">${e.name}</span>
          <span class="secondary">${h.join(" \xB7 ")}</span>
          ${l.length>0?c`<span class="secondary">${l.join(" \xB7 ")}</span>`:d}
          ${o>0?c`<span class="strong"
                  >${t("suitcaseExpected",{count:o})}</span
                >`:d}
          ${p>0?Ne(t("progress"),r,p):d}
        </span>
        ${$("chevron")}
      </button>`)}renderLoose(e){let{t}=this;return c`<div class="section-title">
        <h2>${t("looseTitle")}</h2>
        <p class="secondary">${t("looseHint")}</p>
      </div>
      ${M(c`<ul class="rows">
          ${e.map(i=>c`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${()=>this.go(`items/${i.id}`)}
                >
                  ${at(i.categoryKey)}
                  <span class="text">
                    <span class="name">${lt(t,i)}</span>
                    <span class="secondary">${he(t,i)}</span>
                  </span>
                </button>
                ${de({name:`${i.name}, ${t("looseLoaded")}`,label:t("looseLoaded"),checked:i.remaining===0,disabled:!this.canWrite,onChange:r=>this.write(()=>this.list.pack(i.id,i.id,r?i.plannedQuantity:0))})}
              </li>`)}
        </ul>`)}`}};ut.styles=[T,k`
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
    `],u([y()],ut.prototype,"isAdding",2),ut=u([L("sl-suitcases")],ut);async function bn(n,s){let{path:e}=await n.connection.sendMessagePromise({type:"auth/sign_path",path:`/api/suitcase_list/export?list_id=${encodeURIComponent(s)}`}),t=document.createElement("a");t.href=e,t.target="_blank",t.download="",t.style.display="none",document.body.append(t),t.click(),t.remove()}var fe=class extends A{constructor(){super();this.t=Ce;this.hasFailed=!1;this.isBusy=!1;new ee(this,()=>this.list)}async download(){if(!(!this.hass||!this.list||this.isBusy)){this.isBusy=!0,this.hasFailed=!1;try{await bn(this.hass,this.list.info.id),this.dispatchEvent(new CustomEvent("sl-toast",{bubbles:!0,composed:!0,detail:{message:this.t("transferExportStarted")}}))}catch{this.hasFailed=!0}finally{this.isBusy=!1}}}render(){let{t:e,list:t,hass:i}=this;return!t||!i?d:c`<section class="content">
      <h3>${e("transferExportTitle")}</h3>
      <p class="secondary">${e("transferExportHint")}</p>
      ${!t.isOnline||this.hasFailed?I({type:"error",text:e("transferExportOffline")}):t.pending?I({type:"warning",text:e("transferExportPending",{count:t.pending})}):d}
      <div>
        ${w({label:e(t.pending?"transferExportAnyway":"transferExportAction"),onClick:()=>{this.download()},disabled:this.isBusy||!t.isOnline})}
      </div>
    </section>`}};fe.styles=[T,k`
      .content {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    `],u([f({attribute:!1})],fe.prototype,"t",2),u([f({attribute:!1})],fe.prototype,"hass",2),u([f({attribute:!1})],fe.prototype,"list",2),u([y()],fe.prototype,"hasFailed",2),u([y()],fe.prototype,"isBusy",2),fe=u([L("sl-export")],fe);var go={224:"JFIF\0",226:"ICC_PROFILE\0",238:"Adobe"};function xn(n){if(n.length>921600||n[0]!==255||n[1]!==216)return null;let s=o=>n[o]??0,e=o=>s(o)*256+s(o+1),t=null,i=!1,r=2;for(;r+2<=n.length;){if(s(r)!==255)return null;let o=s(r+1);if(o===217)return i&&r+2===n.length?t:null;let a=o>=192&&o<255&&!(o>=208&&o<=216),l=r+2+e(r+2);if(!a||l<r+4)return null;if(o>=224&&o<=239||o===254){let h=go[o],p=r+4;if(!h||![...h].every((m,g)=>s(p+g)===m.charCodeAt(0)))return null}else if(o>=192&&o<=207&&![196,200,204].includes(o)){if(t={height:e(r+5),width:e(r+7)},!t.width||!t.height||Math.max(t.width,t.height)>2048)return null}else if(o===218)for(i=!0;l<n.length&&!(s(l)===255&&s(l+1)!==0&&!(s(l+1)>=208&&s(l+1)<=215));)l++;r=l}return null}var yo="valise-tracker-export",wn=1,qs=16*1024*1024,bo=2e4,H=class extends Error{constructor(e){super(e);this.issue=e}},kn=n=>typeof n=="object"&&n!==null&&!Array.isArray(n);async function $n(n){if(n.length>qs)throw new H("too_large");let s;try{s=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(n))}catch{throw new H("not_an_export")}if(!kn(s)||s.format!==yo)throw new H("not_an_export");let e=s.version;if(!Number.isInteger(e))throw new H("damaged");if(e>wn)throw new H("too_recent");if(e!==wn)throw new H("damaged");let t=typeof s.exportedAt=="string"?Date.parse(s.exportedAt):Number.NaN;if(!(t>0))throw new H("damaged");let i=v=>{let C=s[v];if(!Array.isArray(C)||!C.every(kn))throw new H("damaged");return C},r=[],o=new Set,a=(v,C,O)=>{let K=`${v} ${String(C)}`;if(typeof C!="string"||o.has(K)||!ii(v,C,O))throw new H("damaged");if(o.add(K),r.push({collection:v,id:C,fields:O}),r.length>bo)throw new H("too_large")};for(let{id:v,name:C,color:O}of i("persons"))a("persons",v,{name:C,colorKey:O});let l=i("suitcases");for(let{id:v,name:C,location:O}of l)a("suitcases",v,{name:C,location:O});let h=i("items"),p=h.filter(v=>v.isLoose===!0);for(let{id:v,name:C}of p)a("suitcases",v,{name:C,location:null});for(let v of h){if(typeof v.isLoose!="boolean")throw new H("damaged");a("items",v.id,{name:v.name,nameIsCustom:v.nameIsCustom,ownerId:v.ownerId,catalogKey:v.catalogKey,categoryKey:v.category,plannedQuantity:v.plannedQuantity,plannedSuitcaseId:v.plannedSuitcaseId})}for(let{itemId:v,suitcaseId:C,quantity:O}of i("packed"))a("itemSuitcases",`${String(v)}_${String(C)}`,{quantity:O});for(let{id:v,loadedQuantity:C}of p)C!==0&&a("itemSuitcases",`${String(v)}_${String(v)}`,{quantity:C});for(let{suitcaseId:v,itemId:C,number:O,x:K,y:U,place:G}of i("placements"))a("trunkPlacements",v??C,{number:O,x:K,y:U,place:G});let m=s.departure??null;if(m!==null){if(!Ze(m))throw new H("damaged");a("departures","departure",{leavesAt:m})}let g=i("reminders"),b=g.filter(v=>v.isPersonal!==!0);for(let{id:v,label:C,scheduledAt:O,minutesBeforeDeparture:K,isDone:U,itemIds:G}of b){if(a("reminders",v,{label:C,scheduledAt:O,minutesBeforeDeparture:K,isDone:U}),!Array.isArray(G))throw new H("damaged");for(let bt of G)a("reminderItems",`${String(v)}_${String(bt)}`,{})}let x=[],P=s.photos===void 0?[]:i("photos");for(let v of P){if(!Ls(v.place))throw new H("damaged");let C=v.place;if(x.some(K=>K.place===C))throw new H("damaged");let O=await xo(v);O&&x.push({place:C,image:O})}return{exportedAt:t,rows:r,photos:x,unusablePhotos:P.length-x.length,counts:{suitcases:l.length,items:h.length,persons:i("persons").length,reminders:b.length},departure:m,personalReminders:g.length-b.length}}async function xo(n){let{data:s,sha256:e}=n;if(typeof s!="string"||s.length>921600*4/3+4)return null;let t;try{t=Uint8Array.from(atob(s),r=>r.charCodeAt(0))}catch{return null}let i=xn(t);if(!i||i.width!==n.width||i.height!==n.height)return null;if(globalThis.crypto.subtle){let r=new Uint8Array(await crypto.subtle.digest("SHA-256",t));if(Array.from(r,a=>a.toString(16).padStart(2,"0")).join("")!==e)return null}return new Blob([t],{type:"image/jpeg"})}var qe=n=>n instanceof E?n.code:"unknown",ne=class extends A{constructor(){super(...arguments);this.t=Ce;this.open=!1;this.isShown=!1;this.onClosed=()=>{this.isShown=!1,this.open=!1,this.requestUpdate(),this.dispatchEvent(new CustomEvent("sl-closed"))}}willUpdate(e){e.has("open")&&(this.open?this.isShown||(this.isShown=!0,this.onOpen()):this.shown?.close())}dialog(e){if(!this.isShown)return d;let{title:t,content:i,actions:r=[],isSticky:o=!1}=e;return c`<sl-dialog
      addressed
      .heading=${t}
      .sticky=${o}
      @sl-closed=${this.onClosed}
    >
      <div class="form">${i}</div>
      ${r.length?c`<div slot="footer" class="footer">${r.map(w)}</div>`:d}
    </sl-dialog>`}async focusStep(){await this.updateComplete,requestAnimationFrame(()=>{this.renderRoot.querySelector("[autofocus]")?.focus()})}toast(e,t){this.dispatchEvent(new CustomEvent("sl-toast",{bubbles:!0,composed:!0,detail:{message:e,undo:t}}))}};u([f({attribute:!1})],ne.prototype,"t",2),u([f({type:Boolean})],ne.prototype,"open",2),u([S("sl-dialog")],ne.prototype,"shown",2);var pt=[T,k`
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .field textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--ha-color-border-neutral-normal, #888);
      border-radius: var(--ha-border-radius-md, 8px);
      color: inherit;
      background: var(--card-background-color, #fff);
      font: inherit;
      font-size: 16px;
      resize: vertical;
    }
    /* The input itself is there for the keyboard, under its label. */
    .file {
      position: relative;
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      min-height: 48px;
      padding: 0 20px;
      border: 1px solid var(--primary-color);
      border-radius: 24px;
      color: var(--primary-color);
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
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .file.disabled {
      opacity: 0.5;
    }
  `];var wo={not_an_export:"transferFileErrorFormat",damaged:"transferFileErrorDamaged",too_recent:"transferFileErrorRecent",too_large:"transferFileErrorLarge"},us={disconnected:"transferErrorOffline",refused:"transferErrorRefused",access_lost:"transferErrorRefused",too_many:"transferErrorTooMany",invalid:"listsErrorUnknown",unknown:"listsErrorUnknown"},re=class extends ne{constructor(){super();this.file=null;this.summary=null;this.error=null;this.isBusy=!1;this.current=null;new ee(this,()=>this.list)}onOpen(){this.current=null,this.file=null,this.summary=null,this.error=null,this.isBusy=!1}async read(e){let t=e.target,i=t.files?.[0],r=i&&i.size<=qs?i.arrayBuffer():null;if(t.value="",!i||!this.list)return;this.onOpen();let o=this.current=Symbol();this.isBusy=!0;let a=null;try{if(!r)throw new H("too_large");let l=await $n(new Uint8Array(await r)),h=await this.list.importRows(l.rows,l.exportedAt,!0);if(this.current!==o)return;this.file=l,this.summary=h}catch(l){a=l instanceof H?wo[l.issue]:l instanceof DOMException?"transferFileErrorFormat":us[qe(l)]}this.current===o&&(this.error=a,this.isBusy=!1,this.focusStep())}newPhotos(e){return e.photos.filter(({place:t})=>!this.list?.snapshot?.photos[t])}async bringIn(){let{file:e,list:t}=this;if(!e||!t||this.isBusy)return;this.isBusy=!0,this.error=null;try{await t.importRows(e.rows,e.exportedAt)}catch(r){this.error=us[qe(r)],this.isBusy=!1;return}let i="transferFileDone";for(let{place:r,image:o}of this.newPhotos(e))try{await t.setPhoto(r,o,!0)}catch{i="transferFileDoneWithoutPhoto"}this.isBusy=!1,this.toast(this.t(i)),this.open=!1}render(){let{t:e,file:t,summary:i,list:r}=this,o=r?.info.canWrite??!1,a=t?this.newPhotos(t).length:0,l=i!==null&&i.added+i.changed+a>0;return this.dialog({title:e("importFile"),isSticky:this.isBusy,content:o?c`${t?d:c`<p>${e("transferFileHint")}</p>`}
            <label class="file ${this.isBusy?"disabled":""}">
              <input
                type="file"
                ?disabled=${this.isBusy}
                @change=${h=>{this.read(h)}}
              />
              <span
                >${e(t||this.error?"transferFileOther":"transferFileChoose")}</span
              >
            </label>
            ${this.isBusy&&!t?c`<p class="secondary" role="status">
                    ${e("transferFileReading")}
                  </p>`:d}
            ${this.error?I({type:"error",text:e(this.error)}):d}
            ${t&&i?this.renderPreview(t,i,l):d}`:I({text:e("readOnly")}),actions:o?[{label:e(t&&!l?"close":"cancel"),onClick:()=>{this.open=!1},look:"plain",disabled:this.isBusy&&t!==null},...l?[{label:e("transferFileAction"),onClick:()=>{this.bringIn()},disabled:this.isBusy}]:[]]:[]})}count(e,t){return t?this.t(e,{count:t}):null}renderPreview(e,t,i){let{t:r}=this,{counts:o}=e,a=this.newPhotos(e).length,l=g=>c`<ul class="facts">
        ${g.filter(Boolean).map(b=>c`<li>${b}</li>`)}
      </ul>`,{newThings:h,added:p,changed:m}=t;return c`<section>
        <h3 tabindex="-1" autofocus>${r("transferFileIn")}</h3>
        ${l([this.count("transferFileSuitcases",o.suitcases),this.count("transferFileItems",o.items),this.count("transferFilePersons",o.persons),this.count("transferFileReminders",o.reminders),e.departure&&r("transferFileDeparture",{date:this.format(e.departure)}),this.count("transferFilePhotos",e.photos.length)])}
      </section>
      ${[this.count("transferFilePersonal",e.personalReminders),this.count("transferFileBadPhotos",e.unusablePhotos)].map(g=>g?I({type:"warning",text:g}):d)}
      ${i?c`<section>
              <h3>${r("transferFileResult")}</h3>
              ${l([this.count("transferFileNew",h),!h&&p?r("transferFileLinked"):null,this.count("transferFileChanged",m),this.count("transferFileNewPhotos",a)])}
              <p class="secondary">
                ${r("transferFileKept")}
                ${a<e.photos.length?r("transferFileKeptPhotos"):d}
              </p>
            </section>`:I({text:r("transferFileNothing")})}`}format(e){return new Intl.DateTimeFormat(this.hass?.language,{dateStyle:"long",timeStyle:"short",timeZone:"UTC"}).format(new Date(`${e}Z`))}};re.styles=[...pt,k`
      .facts {
        margin: 8px 0;
        padding-inline-start: 20px;
        list-style: disc;
      }
      h3:focus {
        outline: none;
      }
    `],u([f({attribute:!1})],re.prototype,"hass",2),u([f({attribute:!1})],re.prototype,"list",2),u([y()],re.prototype,"file",2),u([y()],re.prototype,"summary",2),u([y()],re.prototype,"error",2),u([y()],re.prototype,"isBusy",2),re=u([L("sl-file-import")],re);var Cn=(n,s,e)=>{let t=new Map;for(let i=s;i<=e;i++)t.set(n[i],i);return t},ze=ke(class extends ce{constructor(n){if(super(n),n.type!==se.CHILD)throw Error("repeat() can only be used in text expressions")}dt(n,s,e){let t;e===void 0?e=s:s!==void 0&&(t=s);let i=[],r=[],o=0;for(let a of n)i[o]=t?t(a,o):o,r[o]=e(a,o),o++;return{values:r,keys:i}}render(n,s,e){return this.dt(n,s,e).values}update(n,[s,e,t]){let i=Zi(n),{values:r,keys:o}=this.dt(s,e,t);if(!Array.isArray(i))return this.ut=o,r;let a=this.ut??=[],l=[],h,p,m=0,g=i.length-1,b=0,x=r.length-1;for(;m<=g&&b<=x;)if(i[m]===null)m++;else if(i[g]===null)g--;else if(a[m]===o[b])l[b]=$e(i[m],r[b]),m++,b++;else if(a[g]===o[x])l[x]=$e(i[g],r[x]),g--,x--;else if(a[m]===o[x])l[x]=$e(i[m],r[x]),it(n,l[x+1],i[m]),m++,x--;else if(a[g]===o[b])l[b]=$e(i[g],r[b]),it(n,i[m],i[g]),g--,b++;else if(h===void 0&&(h=Cn(o,b,x),p=Cn(a,m,g)),h.has(a[m]))if(h.has(a[g])){let P=p.get(o[b]),v=P!==void 0?i[P]:null;if(v===null){let C=it(n,i[m]);$e(C,r[b]),l[b]=C}else l[b]=$e(v,r[b]),it(n,i[m],v),i[P]=null;b++}else ls(i[g]),g--;else ls(i[m]),m++;for(;b<=x;){let P=it(n,l[x+1]);$e(P,r[b]),l[b++]=P}for(;m<=g;){let P=i[m++];P!==null&&ls(P)}return this.ut=o,nt(n,l),F}});var W=class extends Error{constructor(e){super(e);this.issue=e}},ps=1024*1024,ko=/[\u0000-\u0008\u000e-\u001a]/;function Ln(n){if(n.length>ps)throw new W("too_large");let s=$o(n);if(ko.test(s))throw new W("unreadable");return s}function $o(n){let s=Co(n);if(s)return new TextDecoder(s).decode(n);try{return new TextDecoder("utf-8",{fatal:!0}).decode(n)}catch{return new TextDecoder("windows-1252").decode(n)}}function Co(n){if(n[0]===255&&n[1]===254)return"utf-16le";if(n[0]===254&&n[1]===255)return"utf-16be";if(n.length<4||n.length%2)return null;let s=n.subarray(0,2e3),e=[0,0];s.forEach((i,r)=>{i===0&&e[r%2]++});let t=s.length*.3;return e[1]>t&&e[0]===0?"utf-16le":e[0]>t&&e[1]===0?"utf-16be":null}function ms(n){return oe(n).split(" ").map(s=>s.length>3?s.replace(/[sx]$/,""):s).join(" ")}function oe(n){return n.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/œ/g,"oe").replace(/[^\p{L}\p{N}]+/gu," ").trim()}function we(n){return n.replace(/[\p{Cc}\s]+/gu," ").replace(/[\u200b\u2060\ufeff]/g,"").trim()}var mt=n=>[...n].length;var Lo=[";","	",","];function En(n){let s=null,e=0;for(let t of Lo){let i;try{i=fs(n,t).slice(0,50)}catch{continue}let r=i[0]?.length??0;if(r<2)continue;let o=i.filter(a=>a.length===r).length/i.length;o>e&&([s,e]=[t,o])}return s}function fs(n,s){let e=[],t=[],i="",r=!1,o=()=>{t.push(i),t.some(a=>a.trim())&&e.push(t),t=[],i=""};for(let a=0;a<n.length;a++){let l=n.charAt(a);r?l!=='"'?i+=l:n[a+1]==='"'?(i+='"',a++):r=!1:l==='"'&&!i.trim()?(r=!0,i=""):l===s?(t.push(i),i=""):l===`
`||l==="\r"?(l==="\r"&&n[a+1]===`
`&&a++,o()):i+=l}if(r)throw new W("open_quote");return o(),e}var Eo=1e3,gs=999;function An(n,s=!1){let e=Do(n,s)??{entries:Mo(n),ignoredColumns:0};if(!e.entries.some(t=>t.kind==="item"))throw new W("empty");if(e.entries.length>Eo)throw new W("too_many_lines");return e}var To=/^[-–—*•·▪▫◦‣►➤+>]\s+/u,Ao=/^(?:\[(?<mark>[ xX✓✔]?)\]|(?<sign>[☐☑☒✅✓✔❑❏◻⬜□■▢]))\uFE0F?\s*/u,Po=/[xX✓✔☑☒✅■]/u,Ro=/^\d{1,3}[.)]\s+/;function Mo(n){let s=[];return n.split(/\r\n|[\n\r\u2028\u2029\u0085]/).forEach((e,t)=>{let i=t+1,r=we(e),o=/^#{1,6}\s+(.+)$/.exec(r)?.[1];r=(o??r).replace(To,"");let a=Ao.exec(r);if(a?r=r.slice(a[0].length):r=r.replace(Ro,""),r=r.replace(/^(\*\*|__)(.+)\1(\s*:)?$/,"$2$3"),!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(r))return;let l=o?r.replace(/\s*:$/,""):/^(.*\S)\s*:$/.exec(r)?.[1];if(l){s.push({kind:"heading",line:i,name:l});return}let h=Po.test(a?.groups?.mark??a?.groups?.sign??"");s.push({kind:"item",line:i,...Rn(r),checked:h,person:null,suitcase:null})}),s}var ft=String.raw`(?<count>\d{1,3})`,Io=new RegExp(`^(?:(?:${["[mcdk]?l|[mk]?g|[mck]?m|mah|[kmgt][bo]|go|mo|to|w|v|h|min|mn","ans?|mois|heures?|jours?|litres?|years?|months?|hours?|days?|liters?","jahre?|monate?|stunden?|tage?|liter|a\xF1os?|mes|meses|horas?|d\xEDas?|litros?","ann[oi]|mes[ei]|or[ae]|giorn[oi]|litr[oi]|jaar|maand(?:en)?|uur|uren|dag(?:en)?","lat|lata|rok|miesi\u0105c(?:e)?|miesi\u0119cy|godz|godzin[ay]?|dni|dzie\u0144|litry|litr\xF3w","anos?|m\xEAs|dias?","en|in|em|e|er|\xE8me|eme|st|nd|rd|th|et|and|und|y|i|\xE0|a|bis|tot|do|ou|or|oder|o|of|lub"].join("|")})(?![\\p{L}\\p{N}])|[%\xB0\u20AC$\xA3/.,:'\u2019+-])`,"iu"),So=/^(?:(?:paires?|pairs?|pares|par|paia|paio)\s+(?:de\s+|d['’]\s*|of\s+|di\s+)|(?:paare?|paren|pary|par|para(?!\s+(?:el|la|los|las|o|a|os|as)\s))\s+)(?<name>.+)$/iu,Pn=new RegExp(`^${ft}\\s+(?<name>.+)$`,"u"),_o=[new RegExp(`^${ft}\\s*[x\xD7*]\\s+(?<name>.+)$`,"iu"),new RegExp(`^[x\xD7]\\s?${ft}\\s+(?<name>.+)$`,"iu"),new RegExp(`^(?<name>.*\\S)\\s+[x\xD7*]\\s?${ft}$`,"iu"),new RegExp(`^(?<name>.*\\S)\\s*[([]\\s*[x\xD7]?\\s?${ft}\\s*[x\xD7]?\\s*[)\\]]$`,"iu"),new RegExp(`^(?<name>.*[^\\s\\d])\\s*[:=]\\s*${ft}$`,"u"),Pn];function Rn(n){for(let s of _o){let{name:e,count:t}=s.exec(n)?.groups??{};if(!(!e||!Number(t))&&!(s===Pn&&Io.test(e)))return{name:Ho(e),quantity:Number(t)}}return{name:Mn(n),quantity:1}}var Ho=n=>Mn(So.exec(n)?.groups?.name??n),Mn=n=>{let[s=""]=n;return/^(?![ei]-)\p{Ll}(?!\p{Lu})/u.test(n)?s.toUpperCase()+n.slice(s.length):n},Oo={name:`nom|objet|objets|article|articles|affaire|affaires|libelle|designation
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
    |zaznaczone|spakowane|gotowe|feito|arrumado`},No=new Map(Object.entries(Oo).flatMap(([n,s])=>s.split("|").map(e=>[e.trim(),n]))),Uo=new Set(`x 1 ok oui o vrai fait yes y true done ja j wahr si s verdadero vero waar tak t prawda
  sim verdadeiro`.split(/\s+/));function zs(n){let s=n.map(t=>No.get(oe(t))??null),e=s.includes("name")?"quantity":"name";return s.map((t,i)=>oe(n[i]??"")==="nombre"?e:t)}function Do(n,s){let e=En(n);if(!e){if(!s)return null;let o=fs(n,";");return o.length?Tn(o,zs(o[0]??[])[0]==="name"):null}let t=fs(n,e),i=zs(t[0]??[]),r=i.includes("name")&&new Set(i).size>1;return!s&&!r&&e!=="	"?null:Tn(t,r||s&&i[0]==="name")}function Tn(n,s){let e=Math.max(...n.map(o=>o.length)),t=Array.from({length:e},()=>null);s?zs(n[0]??[]).forEach((o,a)=>{o&&!t.includes(o)&&(t[a]=o)}):Bo(n,t);let i=[];n.forEach((o,a)=>{if(s&&a===0)return;let l=g=>we(o[t.indexOf(g)]??""),h=l("quantity"),{name:p,quantity:m}=t.includes("quantity")?{name:l("name"),quantity:h?Fo(h):1}:Rn(l("name"));p&&i.push({kind:"item",line:a+1,name:p,quantity:m,checked:Uo.has(oe(l("checked")))||/[✓✔☑✅]/u.test(l("checked")),person:l("person")||null,suitcase:l("suitcase")||null})});let r=n.some(o=>o.length>1)?t:["name"];return{entries:i,ignoredColumns:r.filter(o=>!o).length}}function Bo(n,s){let e=(r,o)=>n.filter(a=>o.test(a[r]?.trim()??"")).length/n.length,t=s.findIndex((r,o)=>e(o,/\p{L}/u)>.5);s[Math.max(t,0)]="name";let i=s.findIndex((r,o)=>!r&&e(o,/^\d{1,3}$/)>.5);i>=0&&(s[i]="quantity")}function Fo(n){return/^\d{1,9}(?:[.,]0+)?$/.test(n)?Number.parseInt(n,10):Number.NaN}var In=80,Vo=40,qo="other";function Te(n,s){let e=oe(n),t=s.find(i=>oe(i.name)===e);return t?{id:t.id,name:t.name}:{id:null,name:n}}var zo=new RegExp(`\\b(?:${["valises?|sacs?|bagages?|trolley|suitcases?|bags?|backpacks?|luggage","[a-z]*koffers?|(?:reise|hand|sport)?taschen?|rucksack|(?:hand)?gepack","maletas?|mochilas?|bolsas?|bolsos?|equipaje|valigi[ae]|zain[oi]|bors[ae]|borsone","(?:reis|hand|sport)?tas|rugzak|handbagage|walizk[ai]|plecak|torba|malas?|sacos?"].join("|")})\\b`),Ko=/^(?:(?:pour|affaires\s+de|for|für|sachen\s+von|para|cosas\s+de|per|cose\s+di|voor|spullen\s+van|(?<polish>dla)|coisas\s+d[eao])\s+|affaires\s+d['’]\s*)(?<name>.+)$/iu,Wo=/^(?:l['’]|(?:le|la|les|une?|the|an?|der|die|das|den|dem|eine?n?|el|los|las|una|il|lo|gli|i|het|de|een|o|os|as|uma?)\s)/iu;function _n(n,s){let{name:e,polish:t}=Ko.exec(n)?.groups??{};if(!e)return null;let i=Te(e,s);if(i.id||!t)return i;let r=Sn(e),o=s.filter(l=>Sn(l.name)===r),[a]=o;return a&&o.length===1?{id:a.id,name:a.name}:i}var Sn=n=>oe(n).replace(/[aeiouy]+$/,"");function Qo(n,s){let e=Te(n,s.suitcases);if(e.id)return{meaning:"suitcase",target:e};let t=_n(n,s.persons),i=t??Te(n,s.persons);return i.id?{meaning:"person",target:i}:zo.test(oe(n))?{meaning:"suitcase",target:e}:{meaning:t!==null&&!Wo.test(t.name)?"person":"title",target:i}}function Hn(n,s){return n.entries.map(e=>e.kind==="heading"?{...e,...Qo(e.name,s)}:{kind:"item",line:e.line,name:e.name,quantity:e.quantity,packed:e.checked,...e.person&&{person:Te(e.person,s.persons)},...e.suitcase&&{suitcase:Te(e.suitcase,s.suitcases)},separate:!1})}function On(n,s,e){let{suitcases:t,persons:i}=e,r=s==="suitcase"?Te(n.name,t):_n(n.name,i)??Te(n.name,i);return{...n,meaning:s,target:r}}var Ks=n=>n?n.id??`new ${oe(n.name)}`:"";function vs(n,s){if(!n)return null;let e=s.find(t=>t.id===n.id);return e?{id:e.id,name:e.name}:Te(n.name,s)}function Nn(n,s){let e=new Map;for(let o of s.items){let a=`${o.owner?.id??""}|${ms(o.name)}`;e.has(a)||e.set(a,o)}let t=new Map,i=null,r=null;return n.map(o=>{if(o.kind==="heading"&&o.meaning!=="item")return o.meaning==="person"?i=vs(o.target,s.persons):o.meaning==="suitcase"?r=vs(o.target,s.suitcases):i=r=null,{kind:"heading",draft:o};let a=o.kind==="item"?o:{...o,kind:"item",quantity:1,packed:!1,separate:!1},l=a.person===void 0?i:vs(a.person,s.persons),h=a.suitcase===void 0?r:vs(a.suitcase,s.suitcases),p=we(a.name),m=Ks(l),g=e.get(`${m}|${ms(p)}`)??null,b=a.selected??!g,x=[m,Ks(h),ms(p)].join("|"),P=g?null:t.get(x)??null;return b&&!g&&P===null&&!a.separate&&t.set(x,a.line),{kind:"line",draft:o,line:a.line,name:p,quantity:a.quantity,packed:a.packed&&h!==null,person:l,suitcase:h,selected:b,problem:jo(p,a.quantity,l,h),existing:g,twin:P,separate:a.separate}})}function jo(n,s,e,t){return n?mt(n)>In?"name_long":mt(e?.name??"")>Vo||mt(t?.name??"")>In?"target_long":!Number.isInteger(s)||s<1||s>gs?"quantity":null:"name_missing"}var Ws=n=>n.filter(s=>s.kind==="line"&&s.selected);function Un(n,s){let e=n.snapshot,t=Ws(s);if(!e||t.some(o=>o.problem))throw new Error("not ready");let i=[],r=()=>{for(let o of i.reverse())o();i.length=0};try{Zo(n,t,i)}catch(o){throw r(),o}return{count:t.length,undo:r}}function Zo(n,s,e){let t=new Map,i=(o,a)=>{if(!a||a.id)return a?.id??null;let l=`${o} ${Ks(a)}`,h=t.get(l);if(!h){let p=a.name;if(o==="person"){let m=h=n.savePerson({name:p,colorKey:null});e.push(()=>n.deletePerson(m))}else{let m=h=n.saveSuitcase({name:p,location:null});e.push(()=>n.deleteSuitcase(m))}t.set(l,h)}return h},r=new Map;for(let o of s){let a=o.separate?null:o.existing,l=o.separate?o.line:o.twin??o.line,h=a?a.id:`line ${l}`,p=r.get(h)??{item:a,lines:[]};p.lines.push(o),r.set(h,p)}for(let{item:o,lines:a}of r.values()){let l=a[0];if(!l)continue;let h=a.reduce((v,C)=>v+C.quantity,0),p=i("person",l.person),m=o?.isLoose??!1,g=v=>m?null:i("suitcase",v.suitcase),b=a.map(g).find(Boolean)??null,x;if(o){let v={id:o.id,name:o.name,nameIsCustom:o.nameIsCustom,catalogKey:o.catalogKey,categoryKey:o.categoryKey,ownerId:o.owner?.id??null,plannedQuantity:o.plannedQuantity,plannedSuitcaseId:o.plannedSuitcase?.id??null};x=n.saveItem({...v,plannedQuantity:o.plannedQuantity+h,plannedSuitcaseId:v.plannedSuitcaseId??b}),e.push(()=>n.saveItem(v))}else{let v=x=n.saveItem({name:l.name,nameIsCustom:!0,catalogKey:null,categoryKey:qo,ownerId:p,plannedQuantity:h,plannedSuitcaseId:b});e.push(()=>n.deleteItem(v))}let P=new Map;for(let v of a){let C=v.packed?g(v):null;C&&P.set(C,(P.get(C)??0)+v.quantity)}for(let[v,C]of P){let O=o?.packed.find(U=>U.suitcase.id===v)?.quantity??0,K=n.pack(x,v,O+C);o&&e.push(K)}}}var Dn={empty:"transferTextErrorEmpty",too_large:"transferTextErrorTooLarge",too_many_lines:"transferTextErrorTooManyLines",unreadable:"transferTextErrorUnreadable",open_quote:"transferTextErrorOpenQuote"},Xo={name_missing:"transferTextProblemName",name_long:"transferTextProblemLong",target_long:"transferTextProblemTarget",quantity:"transferTextProblemQuantity"},Yo=[["title","transferTextIsTitle"],["person","transferTextIsPerson"],["suitcase","transferTextIsSuitcase"],["item","transferTextIsItem"]],X=class extends ne{constructor(){super();this.text="";this.draft=null;this.ignoredColumns=0;this.withTicked=!0;this.edited=null;this.error=null;new ee(this,()=>this.list)}onOpen(){this.error=null,this.draftList!==this.list&&(this.draft=null)}check(e,t=!1){let i=this.list?.snapshot;if(i){this.error=null;try{if(e.length>ps)throw new W("too_large");let r=An(e,t);this.draft=Hn(r,i),this.draftList=this.list,this.ignoredColumns=r.ignoredColumns,this.withTicked=!0,this.edited=null}catch(r){this.error=Dn[r instanceof W?r.issue:"unreadable"]}this.focusStep()}}async read(e){let t=e.target,i=t.files?.[0];if(i)try{if(i.size>ps)throw new W("too_large");let r=Ln(new Uint8Array(await i.arrayBuffer())),o=/\.(csv|tsv|tab)$/i.test(i.name);o||(this.text=r),this.check(r,o)}catch(r){this.error=Dn[r instanceof W?r.issue:"unreadable"]}finally{t.value=""}}change(e,t){this.draft=this.draft?.map(i=>i.line===e?t(i):i)??null}changeLine(e,t){this.change(e.line,i=>i.kind==="item"?{...i,...t}:{kind:"item",line:i.line,name:i.name,quantity:1,packed:!1,separate:!1,...t})}chooseTicked(e){this.withTicked=e;let t=e?void 0:!1;this.draft=this.draft?.map(i=>i.kind==="item"&&i.packed?{...i,selected:t}:i)??null}submit(e){if(this.list){this.error=null;try{let{count:t,undo:i}=Un(this.list,e);this.toast(this.t("transferTextDone",{count:t}),i)}catch(t){this.error=us[qe(t)];return}this.draft=null,this.text="",this.open=!1}}render(){let{t:e,list:t,draft:i}=this,r=t?.snapshot;return!t?.info.canWrite||!r?this.dialog({title:e("transferTextTitle"),content:t&&r?I({text:e("readOnly")}):d}):i?this.renderCheck(i,r):this.renderSource()}renderSource(){let{t:e}=this,t=i=>{this.text=i.currentTarget.value,this.error=null};return this.dialog({title:e("transferTextTitle"),isSticky:this.text!=="",content:c`<p>${e("transferTextIntro")}</p>
        ${this.error?I({type:"error",text:e(this.error)}):d}
        ${R("ha-textarea")?c`<ha-textarea
                autofocus
                .label=${e("transferTextLabel")}
                .placeholder=${e("transferTextExample")}
                .rows=${8}
                .value=${q(this.text)}
                @input=${t}
              ></ha-textarea>`:c`<label class="field"
                ><span>${e("transferTextLabel")}</span
                ><textarea
                  autofocus
                  rows="8"
                  placeholder=${e("transferTextExample")}
                  .value=${q(this.text)}
                  @input=${t}
                ></textarea>
              </label>`}
        <label class="file">
          <input
            type="file"
            @change=${i=>{this.read(i)}}
          />
          <span>${e("transferTextFile")}</span>
        </label>`,actions:[{label:e("cancel"),onClick:()=>{this.open=!1},look:"plain"},{label:e("transferTextCheck"),onClick:()=>this.check(this.text),disabled:!this.text.trim()}]})}renderCheck(e,t){let{t:i}=this,r=Nn(e,t),o=Ws(r),a=o.filter(m=>m.problem).length,l=r.filter(m=>m.kind==="line"&&m.existing&&!m.selected).length,h=e.filter(m=>m.kind==="item"&&m.packed).length,p=new Set(o.flatMap(({person:m,suitcase:g})=>[m,g].flatMap(b=>b&&!b.id?[b.name]:[])));return this.dialog({title:i("transferTextCheck"),isSticky:!0,content:c`<div class="summary" tabindex="-1" autofocus>
          ${this.error?I({type:"error",text:i(this.error)}):d}
          ${a?I({type:"warning",text:i("transferTextProblems",{count:a})}):d}
          ${l?c`<p>${i("transferTextExisting",{count:l})}</p>`:d}
          ${this.ignoredColumns?c`<p>
                  ${i("transferTextIgnored",{count:this.ignoredColumns})}
                </p>`:d}
          ${p.size?c`<p>
                  ${i("transferTextCreates",{names:[...p].join(", ")})}
                </p>`:d}
          ${h||!this.withTicked?ye({label:i("transferTextTicked",{count:h}),hint:i("transferTextTickedHint"),checked:this.withTicked,onChange:m=>this.chooseTicked(m)}):d}
        </div>
        <ul class="lines">
          ${ze(r,m=>m.draft.line,m=>m.kind==="heading"?this.renderHeading(m.draft,t):this.renderLine(m,t))}
        </ul>`,actions:[{label:i("back"),onClick:()=>{this.draft=null,this.error=null,this.focusStep()},look:"plain"},{label:i("transferTextSubmit",{count:o.length}),onClick:()=>this.submit(r),disabled:o.length===0||a>0}]})}renderMeaning(e,t){let{t:i}=this;return c`<select
      aria-label=${i("transferTextHeading",{name:e.name})}
      @change=${r=>{let o=r.target.value;this.change(e.line,()=>On(e,o,t))}}
    >
      ${Yo.map(([r,o])=>c`<option value=${r} ?selected=${r===e.meaning}>
            ${i(o)}
          </option>`)}
    </select>`}renderHeading(e,t){return c`<li class="field heading">
      <strong
        >${e.meaning==="title"?e.name:this.nameOf(e.target)}</strong
      >
      ${this.renderMeaning(e,t)}
    </li>`}nameOf(e){return e.id?e.name:this.t("transferTextNew",{name:e.name})}renderLine(e,t){let{t:i}=this,r=this.edited===e.line,o=e.name||"\u2026",a=[e.person&&this.nameOf(e.person),e.suitcase&&this.nameOf(e.suitcase),e.packed&&i("transferTextPacked")].filter(Boolean),l=e.existing?i("transferTextExists")+(e.selected?` \xB7 ${i(e.separate?"transferTextSeparate":"transferTextAdd")}`:""):e.twin!==null&&e.selected&&!e.separate?i("transferTextTwin",{number:e.twin}):null;return c`<li class="entry ${e.selected?"":"left-out"}">
      <div class="row">
        <label class="take">
          <input
            type="checkbox"
            aria-label=${i("transferTextTake",{name:o})}
            .checked=${q(e.selected)}
            @change=${h=>this.changeLine(e,{selected:h.target.checked})}
          />
        </label>
        <button
          type="button"
          class="shown"
          aria-expanded=${r}
          aria-label=${i("transferTextEdit",{name:o})}
          @click=${()=>{this.edited=r?null:e.line}}
        >
          <span class="texts">
            <span
              >${Number.isNaN(e.quantity)?"? \xD7 ":e.quantity===1?"":`${String(e.quantity)} \xD7 `}${o}</span
            >
            ${a.length?c`<span class="secondary">${a.join(" \xB7 ")}</span>`:d}
            ${l?c`<span class="flag">${l}</span>`:d}
            ${e.selected&&e.problem?c`<span class="problem"
                    >${i(Xo[e.problem])}</span
                  >`:d}
          </span>
          ${$("pencil")}
        </button>
      </div>
      ${r?this.renderEditor(e,t):d}
    </li>`}renderEditor(e,t){let{t:i}=this;return c`<div class="editor">
      ${e.draft.kind==="heading"?c`<div class="field wide">
              ${this.renderMeaning(e.draft,t)}
            </div>`:d}
      <label class="field wide"
        ><span>${i("transferTextName")}</span
        ><input
          type="text"
          .value=${q(e.draft.name)}
          @input=${r=>this.changeLine(e,{name:r.target.value})}
      /></label>
      ${this.renderTarget(e,"person",t.persons)}
      ${this.renderTarget(e,"suitcase",t.suitcases)}
      <label class="field"
        ><span>${i("transferTextQuantity")}</span
        ><input
          type="number"
          inputmode="numeric"
          min="1"
          max=${gs}
          .value=${q(Number.isNaN(e.quantity)?"":String(e.quantity))}
          @input=${r=>this.changeLine(e,{quantity:r.target.valueAsNumber})}
      /></label>
      ${e.suitcase?de({name:i("transferTextPacked"),label:i("transferTextPacked"),checked:e.packed,onChange:r=>this.changeLine(e,{packed:r})}):d}
      ${e.existing||e.twin!==null?c`<label class="field wide"
              ><span>${i("transferTextWhenExists")}</span
              ><select
                @change=${r=>this.changeLine(e,{selected:!0,separate:r.target.value==="separate"})}
              >
                <option value="add" ?selected=${!e.separate}>
                  ${i("transferTextAdd")}
                </option>
                <option value="separate" ?selected=${e.separate}>
                  ${i("transferTextSeparate")}
                </option>
              </select></label
            >`:d}
    </div>`}renderTarget(e,t,i){let{t:r}=this,o=e[t],a=new Map(i.map(p=>[p.id,p]));for(let p of this.draft??[]){let m=p.kind==="item"?p[t]:p.meaning===t?p.target:null;m&&!m.id&&a.set(`new ${m.name}`,m)}o&&!o.id&&a.set(`new ${o.name}`,o);let l=o?o.id??`new ${o.name}`:"",h=t==="person";return c`<label class="field"
      ><span
        >${r(h?"transferTextPerson":"transferTextSuitcase")}</span
      ><select
        @change=${p=>{let m=a.get(p.target.value)??null;this.changeLine(e,h?{person:m}:{suitcase:m})}}
      >
        <option value="" ?selected=${!o}>
          ${r(h?"transferTextNobody":"transferTextNoSuitcase")}
        </option>
        ${[...a].map(([p,m])=>c`<option value=${p} ?selected=${p===l}>
              ${this.nameOf(m)}
            </option>`)}
      </select></label
    >`}};X.styles=[...pt,k`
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
      .field.heading {
        flex-direction: row;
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
      .field.heading select {
        width: auto;
        max-width: 50%;
      }
      .row {
        display: flex;
        align-items: stretch;
      }
      .take input {
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--primary-color);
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
        color: inherit;
        font: inherit;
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
    `],u([f({attribute:!1})],X.prototype,"hass",2),u([f({attribute:!1})],X.prototype,"list",2),u([y()],X.prototype,"text",2),u([y()],X.prototype,"draft",2),u([y()],X.prototype,"ignoredColumns",2),u([y()],X.prototype,"withTicked",2),u([y()],X.prototype,"edited",2),u([y()],X.prototype,"error",2),X=u([L("sl-text-import")],X);var gt=class extends _{constructor(){super(...arguments);this.overlay=null;this.onClosed=()=>{this.dispatchEvent(new CustomEvent("sl-closed"))}}render(){let{hass:e,list:t,t:i,overlay:r}=this;return c`<div class="page thin">
        <h2 class="section-title">${i("transfers")}</h2>
        ${this.canWrite?M(c`<ul class="rows">
                  ${this.renderRow("listImport","importText","import")}
                  ${this.renderRow("upload","importFile","file")}
                </ul>`):d}
        ${M(c`<sl-export .hass=${e} .list=${t} .t=${i}></sl-export>`)}
      </div>
      ${this.canWrite?c`<sl-text-import
                .hass=${e}
                .list=${t}
                .t=${i}
                .open=${r==="import"}
                @sl-closed=${this.onClosed}
              ></sl-text-import>
              <sl-file-import
                .hass=${e}
                .list=${t}
                .t=${i}
                .open=${r==="file"}
                @sl-closed=${this.onClosed}
              ></sl-file-import>`:d}`}renderRow(e,t,i){return c`<li class="row">
      <button
        type="button"
        class="main"
        @click=${()=>this.go(`settings/${i}`)}
      >
        <span class="badge">${$(e)}</span>
        <span class="text">
          <span class="name">${this.t(t)}</span>
          <span class="secondary">${this.t(`${t}Hint`)}</span>
        </span>
        ${$("chevron")}
      </button>
    </li>`}};gt.styles=[T,k`
      sl-export {
        padding: var(--gap);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `],u([f({attribute:!1})],gt.prototype,"overlay",2),gt=u([L("sl-settings")],gt);var Go=7e3,Ke=class extends A{constructor(){super(...arguments);this.current=null;this.wait=()=>{clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.hide(),Go)};this.hold=()=>clearTimeout(this.timer);this.undo=()=>{this.current?.undo?.(),this.hide()}}show(e){this.current=e,this.hidePopover?.(),this.showPopover?.(),this.wait()}hide(){this.current=null,this.isConnected&&this.hidePopover?.(),clearTimeout(this.timer)}connectedCallback(){super.connectedCallback(),this.setAttribute("popover","manual")}disconnectedCallback(){super.disconnectedCallback(),this.hide()}render(){let e=this.current;return c`<div role="status" aria-live="polite">
      ${e?c`<div
              class="toast"
              @mouseenter=${this.hold}
              @mouseleave=${this.wait}
              @focusin=${this.hold}
              @focusout=${this.wait}
            >
              <span>${e.message}</span>
              ${e.undo?c`<button type="button" @click=${this.undo}>
                      ${this.t("undo")}
                    </button>`:d}
            </div>`:d}
    </div>`}};Ke.styles=k`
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
  `,u([f({attribute:!1})],Ke.prototype,"t",2),u([y()],Ke.prototype,"current",2),Ke=u([L("sl-toast")],Ke);var Bn=60,Jo={disconnected:"listsErrorOffline",refused:"listsErrorRefused",access_lost:"listLost",too_many:"listsErrorTooMany",invalid:"listsErrorName",unknown:"listsErrorUnknown"},V=class extends ne{constructor(){super();this.step={kind:"all"};this.expanded=null;this.name="";this.isRestricted=!1;this.users=null;this.roles=new Map;this.error=null;this.isBusy=!1;new ee(this,()=>this.lists)}onOpen(){this.show({kind:"all"})}nameOf(e){return e.name??this.t("listMain")}show(e){if(this.step=e,this.expanded=null,this.error=null,this.name="",this.isRestricted=!1,this.users=null,e.kind==="rename"||e.kind==="access"){let t=this.lists?.all?.find(i=>i.id===e.id);this.name=t?this.nameOf(t):"",this.isRestricted=t?.isRestricted??!1}e.kind==="access"&&this.loadUsers(e),this.focusStep()}openList(e){this.open=!1,e!==this.list?.info.id&&this.dispatchEvent(new CustomEvent("sl-navigate",{bubbles:!0,composed:!0,detail:{path:`?list=${encodeURIComponent(e)}`}}))}async run(e,t=!1){if(!(!this.lists||this.isBusy)){this.isBusy=!0,this.error=null;try{await e(this.lists)}catch(i){let r=qe(i),o=t&&(r==="refused"||r==="invalid");this.error=o?"listsErrorDelete":Jo[r]}finally{this.isBusy=!1}}}checkedName(){let e=we(this.name);return e&&mt(e)<=Bn?e:(this.error="listsErrorName",null)}async create(){let e=this.checkedName();if(!e)return;let t;await this.run(async i=>{t=await i.create(e,this.isRestricted)}),t&&(this.toast(this.t("listsCreated",{name:e})),this.isRestricted&&this.lists?.all?.some(({id:i})=>i===t)?this.show({kind:"access",id:t}):this.openList(t))}rename(e){let t=this.checkedName();t&&this.run(async i=>{await i.rename(e,t),this.show({kind:"all"})})}resetList(e){this.run(async t=>{await t.reset(e.id),this.toast(this.t("listsResetDone",{name:this.nameOf(e)})),this.show({kind:"all"})})}removeList(e){this.run(async t=>{await t.remove(e.id),this.toast(this.t("listsDeleted",{name:this.nameOf(e)})),this.show({kind:"all"})},!0)}loadUsers(e){return this.run(async t=>{let{users:i,editors:r,viewers:o}=await t.users(e.id);if(this.step!==e)return;let a=l=>r.includes(l)?"editor":o.includes(l)?"viewer":"none";this.roles=new Map(i.map(({id:l})=>[l,a(l)])),this.users=i})}saveAccess(e){let t=i=>[...this.roles].filter(([,r])=>r===i).map(([r])=>r);this.run(async i=>{await i.setAccess(e,this.isRestricted,t("editor"),t("viewer")),this.toast(this.t("listsAccessSaved")),this.show({kind:"all"})})}render(){let{step:e,t}=this,i=this.error?I({type:"error",text:t(this.error)}):d,r={label:t("cancel"),onClick:()=>this.show({kind:"all"}),look:"plain",disabled:this.isBusy};if(e.kind==="all")return this.renderAll();if(e.kind==="create")return this.dialog({title:t("listsNew"),isSticky:this.name!=="",content:c`${this.renderName(()=>{this.create()})}
        ${ye({label:t("listsRestrict"),hint:t("listsRestrictHint"),checked:this.isRestricted,onChange:l=>this.isRestricted=l})}
        ${i}`,actions:[r,{label:t("listsCreate"),onClick:()=>{this.create()},disabled:this.isBusy||!we(this.name)}]});let o=this.lists?.all?.find(l=>l.id===e.id),a=e.kind==="rename"?o?.canWrite:o?.canManage;return!o||!a?this.dialog({title:t("listsTitle"),content:I({type:"error",text:t(o?"listsErrorRefused":"listLost")}),actions:[{...r,label:t("listsTitle")}]}):e.kind==="rename"?this.dialog({title:t("listsRenameTitle"),isSticky:!0,content:c`${this.renderName(()=>this.rename(e.id))} ${i}`,actions:[r,{label:t("save"),onClick:()=>this.rename(e.id),disabled:this.isBusy||!we(this.name)}]}):e.kind==="reset"?this.dialog({title:t("listsResetTitle",{name:this.nameOf(o)}),content:c`<p>${t("listsResetBody")}</p>
          ${i}`,actions:[r,{label:t("listsReset"),onClick:()=>this.resetList(o),danger:!0,disabled:this.isBusy}]}):e.kind==="delete"?this.dialog({title:t("listsDeleteTitle",{name:this.nameOf(o)}),content:c`<p>${t("listsDeleteBody")}</p>
          ${i}`,actions:[r,{label:t("delete"),onClick:()=>this.removeList(o),danger:!0,disabled:this.isBusy}]}):this.dialog({title:t("listsAccess"),isSticky:!0,content:c`${this.renderAccess(o)} ${i}`,actions:[r,this.users?{label:t("save"),onClick:()=>this.saveAccess(e.id),disabled:this.isBusy}:{label:t("retry"),onClick:()=>this.show({kind:"access",id:e.id}),disabled:this.isBusy}]})}renderAll(){let{t:e}=this,t=this.lists?.all;return this.dialog({title:e("listsTitle"),content:t?t.length===0?c`<p>${e("listNone")}</p>`:c`<ul class="lists">
              ${ze(t,i=>i.id,i=>this.renderList(i))}
            </ul>`:c`<p class="secondary" role="status">${e("loading")}</p>`,actions:this.lists?.canCreate?[{label:e("listsNew"),onClick:()=>this.show({kind:"create"})}]:[]})}renderList(e){let{t}=this,{id:i}=e,r=i===this.list?.info.id,o=this.expanded===i,a=this.lists?.all?.length===1,l=[r&&t("listsOpened"),e.isRestricted&&t("listsRestricted"),!e.canWrite&&t("listsReadOnly")].filter(Boolean);return c`<li class=${r?"opened":""}>
      <div class="row">
        <button
          type="button"
          class="open"
          aria-current=${r?"true":d}
          @click=${()=>this.openList(i)}
        >
          <span class="mark">${r?$("check"):d}</span>
          <span
            >${this.nameOf(e)}${l.length?c`<br /><span class="secondary"
                      >${l.join(" \xB7 ")}</span
                    >`:d}</span
          >
        </button>
        ${e.canWrite||e.canManage?c`<button
                type="button"
                class="icon-button"
                aria-label=${t("listsMore",{name:this.nameOf(e)})}
                aria-expanded=${o}
                @click=${()=>{this.expanded=o?null:i}}
              >
                ${$("dots")}
              </button>`:d}
      </div>
      ${o?c`<div class="actions">
              ${e.canWrite?w({label:t("listsRename"),onClick:()=>this.show({kind:"rename",id:i}),look:"plain"}):d}
              ${e.canManage?c`${w({label:t("listsAccess"),onClick:()=>this.show({kind:"access",id:i}),look:"plain"})}
                    ${w({label:t("listsReset"),onClick:()=>this.show({kind:"reset",id:i}),look:"plain",danger:!0})}
                    ${a?d:w({label:t("delete"),onClick:()=>this.show({kind:"delete",id:i}),look:"plain",danger:!0})}`:d}
            </div>`:d}
    </li>`}renderName(e){return c`<div @keydown=${i=>{i.key==="Enter"&&!i.isComposing&&e()}}>
      ${D({label:this.t("listsName"),value:this.name,maxLength:Bn,autofocus:!0,onInput:i=>{this.name=i,this.error=null}})}
    </div>`}renderAccess(e){let{t,users:i}=this,r=(o,a)=>c`<label class="choice"
        ><input
          type="radio"
          name="access"
          .checked=${this.isRestricted===o}
          @change=${()=>{this.isRestricted=o}}
        />${a}</label
      >`;return c`<h3>${this.nameOf(e)}</h3>
      <div role="radiogroup" aria-label=${t("listsAccess")}>
        ${r(!1,t("listsAccessAll"))}
        ${r(!0,t("listsAccessSome"))}
      </div>
      ${this.isRestricted?i?c`${i.length===0?c`<p>${t("listsNoUsers")}</p>`:c`<ul class="users">
                        ${ze(i,o=>o.id,o=>this.renderUser(o))}
                      </ul>`}
                <p class="secondary">${t("listsAccessNote")}</p>`:this.error?d:c`<p class="secondary" role="status">${t("loading")}</p>`:d}`}renderUser({id:e,name:t,canWrite:i}){let{t:r}=this,o=this.roles.get(e)??"none",a=o==="editor"&&!i?"viewer":o,l=[["none",r("listsRoleNone")],["viewer",r("listsRoleViewer")]];return i&&l.push(["editor",r("listsRoleEditor")]),c`<li>
      <label class="field user">
        <span
          >${t}${i?d:c`<br /><span class="secondary"
                    >${r("listsOnlyViewer")}</span
                  >`}</span
        >
        <select
          @change=${h=>{let p=h.target.value;this.roles=new Map(this.roles).set(e,p)}}
        >
          ${l.map(([h,p])=>c`<option value=${h} ?selected=${h===a}>
                ${p}
              </option>`)}
        </select>
      </label>
    </li>`}};V.styles=[...pt,k`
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
        color: inherit;
        font: inherit;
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
      .field.user {
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
      }
      .user > span {
        flex: 1;
        min-width: 0;
      }
      .field.user select {
        width: auto;
        max-width: 55%;
      }
      .choice {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 48px;
        cursor: pointer;
      }
      .choice input {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--primary-color);
      }
    `],u([f({attribute:!1})],V.prototype,"hass",2),u([f({attribute:!1})],V.prototype,"lists",2),u([f({attribute:!1})],V.prototype,"list",2),u([y()],V.prototype,"step",2),u([y()],V.prototype,"expanded",2),u([y()],V.prototype,"name",2),u([y()],V.prototype,"isRestricted",2),u([y()],V.prototype,"users",2),u([y()],V.prototype,"roles",2),u([y()],V.prototype,"error",2),u([y()],V.prototype,"isBusy",2),V=u([L("sl-lists-dialog")],V);var Fn=1600/1200,Vn=k`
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
`,ea=st`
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
`,Ot=(n,s,e)=>st`
  <g fill="var(--seat)" stroke="var(--edge)" stroke-width="5">
    <rect x=${n+26} y=${s} width="184" height=${e} rx="38" />
    <rect x=${n} y=${s-4} width="66" height=${e+8} rx="30" />
    <rect x=${n-12} y=${s+e*.24} width="38" height=${e*.52} rx="17" />
  </g>
`,ys=(n,s)=>st`<rect x=${n} y=${s} width="214" height="92" rx="34" fill="var(--rubber)" />`,ta=st`
  <rect width="1600" height="1200" fill="var(--ground)" />
  <path d="M0 74 H1600 M0 1126 H1600" class="stroke" stroke="var(--sky)" stroke-width="16" stroke-dasharray="120 90" />
  <rect x="60" y="214" width="1500" height="838" rx="220" fill="var(--shadow)" />
  ${ys(208,158)}${ys(1136,158)}${ys(208,950)}${ys(1136,950)}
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
  ${Ot(450,284,198)}${Ot(450,501,198)}${Ot(450,718,198)}
  ${Ot(762,292,246)}${Ot(762,662,246)}
  <!-- Between the front seats, then the dashboard and the wheel. -->
  <rect x="794" y="568" width="258" height="64" rx="24" fill="var(--floor)" />
  <circle cx="852" cy="600" r="19" fill="var(--rubber)" />
  <circle cx="906" cy="600" r="19" fill="var(--rubber)" />
  <path d="M978 600 H1010" class="stroke" stroke="var(--metal)" stroke-width="16" />
  <path d="M1104 304 V896 Q1104 928 1080 928 Q1048 928 1048 880 V320 Q1048 272 1080 272 Q1104 272 1104 304 Z" fill="var(--floor)" />
  <ellipse cx="1024" cy="415" rx="22" ry="72" class="stroke" stroke="var(--metal)" stroke-width="13" />
  <path d="M1026 415 H1062" class="stroke" stroke="var(--metal)" stroke-width="13" />
`,sa=st`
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
`,qn={trunk:ea,car:ta,roofBox:sa};var We=["trunk","car","roofBox"];function bs(n){return Math.round(Math.min(1,Math.max(0,n))*1e4)/1e4}function Qs(n,s,e){return e.width>0&&e.height>0?{x:bs((n-e.left)/e.width),y:bs((s-e.top)/e.height)}:null}var ia={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};function zn(n,s,e){let t=ia[s];if(!t)return null;let i=e?.05:.01;return{x:bs(n.x+t[0]*i),y:bs(n.y+t[1]*i)}}function Kn(n,s,e){return{id:n.suitcase.id,pointerId:s.pointerId,startX:s.clientX,startY:s.clientY,offsetX:e.left+n.x*e.width-s.clientX,offsetY:e.top+n.y*e.height-s.clientY,at:{x:n.x,y:n.y},moved:!1}}function Wn(n,s,e,t){let i=Math.hypot(s-n.startX,e-n.startY)>=6;if(!n.moved&&!i)return n;let r=Qs(s+n.offsetX,e+n.offsetY,t);return r?{...n,at:r,moved:!0}:n}function vt(n,s){return n.placements.filter(e=>e.place===s).sort((e,t)=>e.number-t.number)}function yt(n,s){return n.placements.find(e=>e.suitcase.id===s)}function Qe(n){return[...n.suitcases,...n.loose??[]]}function Nt(n){return Qe(n).filter(({id:s})=>!yt(n,s))}function Qn(n){let s=n.map(e=>e.number);return[...new Set(s.filter((e,t)=>s.indexOf(e)!==t))]}function jn(n,s){let e=t=>{let i=n.indexOf(t.suitcase.id);return i<0?n.length:i};return[...s].sort((t,i)=>e(t)-e(i))}var Y={kind:"idle"};function Zn(n,s,e,t){switch(n.kind){case"idle":return n;case"selected":return yt(s,n.id)?.place===e?n:Y;case"placing":return t&&Qe(s).some(i=>i.id===n.id)?n:Y}}function js(n,s,e){return yt(n,s)?.place===e}var Xn=[2e3,4e3,8e3,15e3,3e4],Yn={kind:"none"},xs=class{constructor(s,e=URL){this.onChange=s;this.urls=e;this.current=Yn;this.list=null;this.id=null;this.attempt=0;this.isLoading=!1}get state(){return this.current}show(s,e){s===this.list&&e===this.id||(this.release(),this.list=s,this.id=e,this.attempt=0,this.isLoading=!1,this.set(e===null?Yn:{kind:"coming",isLate:!1}),e!==null&&this.load())}retry(){this.current.kind==="coming"&&!this.isLoading&&this.load()}fail(s){this.current.kind!=="ready"||this.current.url!==s||(this.release(),this.set({kind:"unreadable"}))}stop(){this.show(null,null)}async load(){let{list:s,id:e}=this;if(!s||e===null)return;clearTimeout(this.timer),this.isLoading=!0;let t=await s.photo(e).catch(()=>null);if(s!==this.list||e!==this.id)return;if(this.isLoading=!1,t){this.set({kind:"ready",url:this.urls.createObjectURL(t)});return}let i=Xn[Math.min(this.attempt,Xn.length-1)];this.attempt+=1,this.set({kind:"coming",isLate:this.attempt>2}),this.timer=setTimeout(()=>{this.load()},i)}release(){clearTimeout(this.timer),this.current.kind==="ready"&&this.urls.revokeObjectURL(this.current.url)}set(s){this.current=s,this.onChange()}},na=50*1024*1024,Ut=class extends Error{constructor(e){super(e);this.code=e}};async function Gn(n,s){if(n.size>na)throw new Ut("tooLarge");let e=new Image;e.src=s;try{await e.decode()}catch{throw new Ut("unreadable")}}function Zs(n){if(n instanceof Ut)return n.code;if(!(n instanceof E))return"notSent";switch(n.code){case"invalid":return"unreadable";case"refused":case"access_lost":case"too_many":return"refused";default:return"notSent"}}var Jn=[Vn,k`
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
  `];function ra(n){return n>1.04?Math.min(6,n):1}function oa(n,s){let e=s===0?n:n*16;return Math.exp(-Math.max(-60,Math.min(60,e))/150)}function er(n,s){return{clientX:(n.clientX+s.clientX)/2,clientY:(n.clientY+s.clientY)/2,distance:Math.hypot(n.clientX-s.clientX,n.clientY-s.clientY)}}function tr(n,s){return{x:s.width>0?(n.clientX-s.left)/s.width:.5,y:s.height>0?(n.clientY-s.top)/s.height:.5}}function aa(n,s,e){return{left:e.left+s.x*e.width-n.clientX,top:e.top+s.y*e.height-n.clientY}}var ws=class{constructor(s,e){this.host=s;this.onPinch=e;this.scale=1;this.endedAt=-1/0;this.anchor=null;this.pinch=null;this.pan=null;this.onWheel=s=>{s.ctrlKey&&(s.preventDefault(),this.by(oa(s.deltaY,s.deltaMode),s))};this.onTouchStart=s=>{let[e,t]=s.touches,{sheet:i}=this;if(s.touches.length!==2||!e||!t||!i){this.pinch=null;return}s.cancelable&&s.preventDefault(),this.onPinch();let r=er(e,t);this.pinch={distance:Math.max(1,r.distance),scale:this.scale,part:tr(r,i.getBoundingClientRect())}};this.onTouchMove=s=>{let[e,t]=s.touches,{pinch:i}=this;if(!i||!e||!t)return;s.cancelable&&s.preventDefault();let r=er(e,t);this.set(i.scale*r.distance/i.distance,r,i.part)};this.onTouchEnd=s=>{this.pinch&&(this.pinch=null,this.endedAt=s.timeStamp)};this.onPointerDown=s=>{s.pointerType!=="mouse"||s.button!==0||this.scale!==1&&(this.pan={pointerId:s.pointerId,x:s.clientX,y:s.clientY,moved:!1})};this.onPointerMove=s=>{let{pan:e,window:t}=this;if(!t||e?.pointerId!==s.pointerId)return;let i=e.x-s.clientX,r=e.y-s.clientY;if(!e.moved){if(Math.hypot(i,r)<6)return;t.setPointerCapture(s.pointerId),e.moved=!0}t.scrollBy({left:i,top:r,behavior:"instant"}),e.x=s.clientX,e.y=s.clientY};this.onPointerEnd=s=>{this.pan?.pointerId===s.pointerId&&(this.pan.moved&&(this.endedAt=s.timeStamp),this.pan=null)}}get window(){return this.host.renderRoot.querySelector(".picture")}get sheet(){return this.host.renderRoot.querySelector(".sheet")}reset(){this.scale=1,this.anchor=this.pinch=this.pan=null}by(s,e){let{window:t,sheet:i}=this;if(!t||!i)return;let r=t.getBoundingClientRect(),o=e??{clientX:r.left+r.width/2,clientY:r.top+r.height/2};this.set(this.scale*s,o,tr(o,i.getBoundingClientRect()))}set(s,e,t){this.scale=ra(s),this.anchor={at:e,part:t},this.host.requestUpdate()}updated(){let{anchor:s,window:e,sheet:t}=this;this.anchor=null,!(!s||!e||!t)&&e.scrollBy({...aa(s.at,s.part,t.getBoundingClientRect()),behavior:"instant"})}};var $s={trunk:"trunkPlaceTrunk",car:"trunkPlaceCar",roofBox:"trunkPlaceRoofBox"},ca={trunk:"trunkDrawingTrunk",car:"trunkDrawingCar",roofBox:"trunkDrawingRoofBox"},da={tooLarge:"trunkErrorTooLarge",unreadable:"trunkErrorUnreadable",refused:"trunkErrorRefused",notSent:"trunkErrorNotSent",notDeleted:"trunkErrorNotDeleted"},ha={preparing:"trunkPhotoPreparing",sending:"trunkPhotoSending",deleting:"trunkPhotoDeleting"},ua="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z",pa="M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z",ma=600,fa=100,Xs=class extends A{constructor(){super();this.photo=new xs(()=>this.requestUpdate());this.zoom=new ws(this,()=>this.drag=null);this.photoId=null;this.order=[];this.dragEndedAt=-1/0;this.wantsFocus=null;this.onChange=()=>{this.photo.retry(),this.requestUpdate()};this.onEscape=e=>{if(!(e.key!=="Escape"||this.dialog)){if(this.drag)this.drag=null;else if(this.nudge)this.dropNudge();else if(this.mode.kind!=="idle")this.mode=Y;else if(this.isFull)this.leaveFull();else return;e.stopPropagation()}};this.onTabKey=e=>{let t={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!t)return;e.preventDefault();let i=(We.indexOf(this.place)+t+We.length)%We.length;this.show(We[i]??"trunk"),this.updateComplete.then(()=>this.renderRoot.querySelector("[role=radio][aria-checked=true]")?.focus())};this.onPictureClick=e=>{if(!this.canWrite||this.isAfterMove(e))return;if(!e.target.closest(".sheet")){this.mode.kind==="selected"&&(this.mode=Y);return}let t=this.box,i=t&&Qs(e.clientX,e.clientY,t);i&&(this.mode.kind==="placing"?this.put(this.mode.id,i,!1):this.mode.kind==="selected"?this.mode=Y:this.snapshot&&Nt(this.snapshot).length>0&&this.openDialog({kind:"choose",at:i}))};this.onPictureKey=e=>{if(!(e.ctrlKey||e.metaKey||e.altKey)){if(e.key==="+"||e.key==="=")this.zoom.by(1.5);else if(e.key==="-")this.zoom.by(1/1.5);else if(e.key==="0")this.zoom.by(0);else return;e.preventDefault()}};this.onPointerMove=e=>{let{box:t,drag:i}=this;!t||i?.pointerId!==e.pointerId||(this.drag=Wn(i,e.clientX,e.clientY,t))};this.onPointerUp=e=>{this.onPointerMove(e);let{drag:t}=this;t?.pointerId===e.pointerId&&(t.moved&&(this.dragEndedAt=e.timeStamp,this.write(i=>i.place(t.id,this.place,t.at.x,t.at.y))),this.drag=null)};this.onPointerLost=e=>{this.drag?.pointerId===e.pointerId&&(this.drag=null)};this.sendNudge=()=>{let{nudge:e}=this;this.dropNudge(),e&&this.write(t=>t.place(e.id,this.place,e.at.x,e.at.y))};this.onDialogClosed=()=>{let e=this.afterDialog;this.closeDialog(),e?.()};this.onBack=()=>{sr()||this.leaveFull()};this.t=e=>e,this.place="trunk",this.mode=Y,this.drag=null,this.nudge=null,this.busy=null,this.error=null,this.dialog=null,this.ratio=null,this.announcement="",this.isFull=!1}static{this.styles=Jn}static{this.properties={hass:{attribute:!1},list:{attribute:!1},lists:{attribute:!1},t:{attribute:!1},suitcaseId:{attribute:!1},place:{state:!0},mode:{state:!0},drag:{state:!0},nudge:{state:!0},busy:{state:!0},error:{state:!0},dialog:{state:!0},ratio:{state:!0},announcement:{state:!0},isFull:{state:!0}}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.onEscape),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.onEscape),this.leaveFull(),this.sendNudge(),this.closeDialog(),this.drag=null,this.zoom.reset(),this.listen(void 0),this.photo.stop(),this.photoId=null}get snapshot(){return this.list?.snapshot??null}get canWrite(){return this.list?.info.canWrite??!1}listen(e){this.listened?.removeEventListener("change",this.onChange),this.listened?.removeEventListener("status",this.onChange),this.listened=e,e?.addEventListener("change",this.onChange),e?.addEventListener("status",this.onChange)}willUpdate(e){this.isConnected&&this.listened!==this.list&&(this.listened&&(this.sendNudge(),this.closeDialog(),this.mode=Y,this.drag=null,this.busy=null,this.error=null,this.shown=void 0,this.zoom.reset()),this.listen(this.list));let{snapshot:t}=this;if(t){if(e.has("suitcaseId")&&(this.shown=void 0),this.suitcaseId&&this.shown!==this.suitcaseId){this.shown=this.suitcaseId;let i=yt(t,this.suitcaseId);i?(this.show(i.place),this.mode={kind:"selected",id:this.suitcaseId}):this.canWrite&&(this.mode={kind:"placing",id:this.suitcaseId})}if(this.mode=Zn(this.mode,t,this.place,this.canWrite),this.drag&&!(this.canWrite&&js(t,this.drag.id,this.place))&&(this.drag=null),this.nudge&&!(this.canWrite&&js(t,this.nudge.id,this.place))&&this.dropNudge(),this.dialog&&!this.canWrite&&this.closeDialog(),this.isConnected){let i=(this.place==="trunk"?t.photos.trunk?.id:null)??null;i!==this.photoId&&(this.photoId=i,this.ratio=null,this.zoom.reset()),this.photo.show(this.list??null,i)}}}updated(){if(this.updateFull(),this.zoom.updated(),this.wantsFocus&&this.markerOf(this.wantsFocus)){let e=this.markerOf(this.wantsFocus);this.wantsFocus=null,e?.focus()}this.nudge&&this.reveal(this.nudge.id)}show(e){e!==this.place&&(this.sendNudge(),this.drag=null,this.mode.kind==="selected"&&(this.mode=Y),this.place=e,this.error=null,this.zoom.reset())}markerOf(e){return[...this.renderRoot.querySelectorAll(".marker")].find(t=>t.dataset.id===e)}reveal(e){this.zoom.scale>1&&this.markerOf(e)?.scrollIntoView({block:"nearest",inline:"nearest"})}startPlacing(e){this.sendNudge(),this.mode={kind:"placing",id:e},this.updateComplete.then(()=>{this.renderRoot.querySelector(".banner")?.focus({preventScroll:!0}),this.renderRoot.querySelector(".picture")?.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})})}put(e,t,i){let{snapshot:r}=this,o=r&&Qe(r).find(a=>a.id===e);!o||!this.canWrite||this.write(a=>a.place(e,this.place,t.x,t.y))&&(this.mode={kind:"selected",id:e},this.announcement=this.t("trunkDone",{name:o.name}),i&&(this.wantsFocus=e))}unplace(e){let{list:t}=this;if(!t||!this.canWrite)return;let{suitcase:i,place:r,x:o,y:a}=e;if(this.dropNudge(),!this.write(()=>t.unplace(i.id)))return;this.mode=Y;let l=this.t("trunkRemoved",{name:i.name});this.announcement=l,this.toast({message:l,undo:()=>{this.write(()=>t.place(i.id,r,o,a))}}),this.updateComplete.then(()=>this.renderRoot.querySelector(".picture")?.focus({preventScroll:!0}))}write(e){if(!this.listened)return!1;try{return e(this.listened),!0}catch(t){if(!(t instanceof E))throw t;return this.toast({message:this.t("trunkErrorNotSaved")}),!1}}toast(e){this.leaveFull(),this.fire("sl-toast",e)}select(e){this.mode={kind:"selected",id:e},this.reveal(e)}open(e){let t=this.snapshot?.loose?.some(i=>i.id===e);this.fire("sl-navigate",{path:`${t?"items":"suitcases"}/${e}`})}fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}get box(){return this.renderRoot.querySelector(".sheet")?.getBoundingClientRect()??null}isAfterMove(e){let t=Math.max(this.dragEndedAt,this.zoom.endedAt);return e.timeStamp-t<fa}onMarkerClick(e,t){this.mode.kind!=="placing"&&(e.stopPropagation(),!(e.detail>0&&this.isAfterMove(e))&&(this.mode.kind==="selected"&&this.mode.id===t?this.mode=Y:this.select(t)))}onPointerDown(e,t){let{box:i}=this;!i||!this.canWrite||this.drag||!e.isPrimary||e.button!==0||this.mode.kind!=="placing"&&(this.sendNudge(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId),this.drag=Kn(t,e,i))}onMarkerKey(e,t){if(!this.canWrite||this.drag||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault(),this.unplace(t);return}let{id:i,name:r}=t.suitcase;this.nudge&&this.nudge.id!==i&&this.sendNudge();let o=zn(this.nudge?.at??t,e.key,e.shiftKey);o&&(e.preventDefault(),this.nudge={id:i,at:o},this.announcement=this.t("trunkPosition",{name:r,x:Math.round(o.x*100),y:Math.round(o.y*100)}),clearTimeout(this.nudgeTimer),this.nudgeTimer=setTimeout(()=>this.sendNudge(),ma))}dropNudge(){clearTimeout(this.nudgeTimer),this.nudge=null}positionOf(e){let{id:t}=e.suitcase;return this.drag?.id===t?this.drag.at:this.nudge?.id===t?this.nudge.at:e}pick(e){this.renderRoot.querySelector(`#${e}`)?.click()}async onFile(e){let t=e.target,i=t.files?.[0];t.value="";let{list:r}=this;if(!i||!r||this.busy)return;this.busy="preparing",this.error=null;let o=URL.createObjectURL(i),a=!1;try{if(await Gn(i,o),r!==this.list||!this.isConnected)return;let{snapshot:l}=this;l&&vt(l,"trunk").length>0?(this.openDialog({kind:"keep",photo:i,preview:o}),a=!0):await this.send(i,!0)}catch(l){r===this.list&&(this.error=Zs(l))}finally{a||URL.revokeObjectURL(o),r===this.list&&this.busy==="preparing"&&(this.busy=null)}}async send(e,t){await this.run("sending",Zs,i=>i.setPhoto("trunk",e,t))}async deletePhoto(){await this.run("deleting",()=>"notDeleted",e=>e.deletePhoto("trunk"))}async run(e,t,i){let{list:r}=this;if(!(!r||!this.canWrite)){this.busy=e,this.error=null;try{await i(r)}catch(o){r===this.list&&(this.error=t(o))}finally{r===this.list&&(this.busy=null)}}}openDialog(e){this.closeDialog(),this.dialog=e}closeDialog(){this.dialog?.kind==="keep"&&URL.revokeObjectURL(this.dialog.preview),this.dialog=null,this.afterDialog=void 0}answer(e){this.afterDialog=e,this.renderRoot.querySelector("sl-dialog")?.close()}enterFull(){this.isFull||(this.isFull=!0,history.pushState({...history.state,slTrunkFull:!0},""),window.addEventListener("popstate",this.onBack))}leaveFull(){this.isFull&&(this.isFull=!1,window.removeEventListener("popstate",this.onBack),sr()&&history.back())}updateFull(){let e=this.renderRoot.querySelector(".stage");!e||e.hasAttribute("popover")===this.isFull||(this.zoom.reset(),this.isFull?(e.setAttribute("popover","manual"),e.showPopover()):e.removeAttribute("popover"),this.requestUpdate(),e.querySelector(".full-button")?.focus({preventScroll:!0}))}render(){let{snapshot:e}=this;if(!e)return c`<div class="loading">${this.spinner()}</div>`;let t=vt(e,this.place),{kind:i}=this.photo.state,r=i==="coming"||i==="unreadable";return c`
      <div class="page">
        <div ?inert=${this.isFull}>${this.renderPlaces(e)}</div>
        <div class="columns">
          <section class="left" aria-label=${this.t($s[this.place])}>
            <div class="stage">
              ${this.renderBanner(e)}
              <div class="frame">${this.renderPicture(t)}</div>
              ${this.renderTools()} ${this.renderSelected(e)}
              <div class="hidden" role="status">${this.announcement}</div>
            </div>
            ${this.renderPhotoStatus()}
            ${r?this.renderPhotoActions(e):d}
          </section>
          <section class="right" ?inert=${this.isFull}>
            ${this.renderLists(e,t)}
          </section>
          ${r?d:this.renderPhotoActions(e)}
        </div>
        ${this.renderDialog(e)}
      </div>
    `}spinner(){return R("ha-spinner")?c`<ha-spinner size="small"></ha-spinner>`:c`<span class="spinner"></span>`}button(e,t,i={}){let{kind:r="plain",name:o,disabled:a=!1,slot:l}=i;if(!o)return w({label:e,onClick:t,look:r==="plain"?"plain":"accent",danger:r==="danger",disabled:a,...l&&{slot:l}});let h=c`<span aria-hidden="true">${e}</span
      ><span class="hidden">${o}</span>`;return R("ha-button")?c`<ha-button
          .appearance=${"plain"}
          .variant=${"brand"}
          .disabled=${a}
          @click=${t}
          >${h}</ha-button
        >`:c`<button
          type="button"
          class="button plain"
          ?disabled=${a}
          @click=${t}
        >
          ${h}
        </button>`}renderPlaces(e){return c`<div
      class="places"
      role="radiogroup"
      aria-label=${this.t("trunkPlaces")}
      @keydown=${this.onTabKey}
    >
      ${We.map(t=>{let i=vt(e,t).length,r=t===this.place;return c`<button
          type="button"
          role="radio"
          aria-checked=${r}
          tabindex=${r?0:-1}
          @click=${()=>this.show(t)}
        >
          ${this.t($s[t])}${i?c` <span class="count">${i}</span>`:d}
        </button>`})}
    </div>`}renderBanner(e){let{mode:t}=this;if(t.kind!=="placing")return d;let i=Qe(e).find(r=>r.id===t.id);return i?c`<div
      class="banner"
      role="group"
      tabindex="-1"
      aria-labelledby="putting"
    >
      <span id="putting"
        >${this.t("trunkPutting",{name:i.name})}</span
      >
      <div class="actions">
        ${this.button(this.t("cancel"),()=>this.mode=Y)}
        ${this.isPictureReady?this.button(this.t("trunkPutMiddle"),()=>this.put(i.id,{x:.5,y:.5},!0)):d}
      </div>
    </div>`:d}get isPictureReady(){let{kind:e}=this.photo.state;return e==="none"||e==="ready"&&this.ratio!==null}renderPicture(e){let{state:t}=this.photo,i=this.isPictureReady,r=this.drag?jn(this.order,e):e;this.order=r.map(a=>a.suitcase.id);let o=t.kind==="ready"&&this.ratio||Fn;return c`<div
      class=${He({picture:!0,placing:this.mode.kind==="placing",waiting:!i,zoomed:this.zoom.scale>1,editable:this.canWrite})}
      style="--ratio: ${o}; --scale: ${this.zoom.scale}"
      role="group"
      tabindex="-1"
      aria-label=${this.t("trunkPicture",{place:this.t($s[this.place])})}
      @click=${i?this.onPictureClick:d}
      @keydown=${i?this.onPictureKey:d}
      @wheel=${i?this.zoom.onWheel:d}
      @touchstart=${i?this.zoom.onTouchStart:d}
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
        ${i?ze(r,a=>a.suitcase.id,a=>this.renderMarker(a)):d}
        <span id="help" hidden>${this.t("trunkMarkerHelp")}</span>
      </div>
    </div>`}renderTools(){if(!this.isPictureReady)return d;let{scale:e}=this.zoom,t=this.t(this.isFull?"trunkFullExit":"trunkFull"),i=this.isFull?pa:ua,r=()=>this.isFull?this.leaveFull():this.enterFull();return c`<div class="tools">
      ${Q({icon:"minus",label:this.t("trunkZoomOut"),disabled:e===1,onClick:()=>this.zoom.by(1/1.5)})}
      <button
        type="button"
        class="level"
        title=${this.t("trunkZoomReset")}
        ?disabled=${e===1}
        @click=${()=>this.zoom.by(0)}
      >
        <span class="hidden">${this.t("trunkZoomReset")}, </span>${this.t("trunkZoomLevel",{percent:Math.round(e*100)})}
      </button>
      ${Q({icon:"plus",label:this.t("trunkZoomIn"),disabled:e>=6,onClick:()=>this.zoom.by(1.5)})}
      ${R("ha-icon-button")?c`<ha-icon-button
              class="full-button"
              .path=${i}
              .label=${t}
              @click=${r}
            ></ha-icon-button>`:c`<button
              type="button"
              class="icon-button full-button"
              title=${t}
              aria-label=${t}
              @click=${r}
            >
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d=${i} />
              </svg>
            </button>`}
    </div>`}renderBackground(){let{state:e}=this.photo;switch(e.kind){case"none":return c`<svg
          class="drawing"
          viewBox="0 0 1600 1200"
          role="img"
          aria-label=${this.t(ca[this.place])}
        >
          ${qn[this.place]}
        </svg>`;case"ready":return c`<img
          class="photo"
          src=${e.url}
          alt=${this.t("trunkPhoto")}
          draggable="false"
          @load=${t=>{let i=t.target;this.ratio=i.naturalWidth/i.naturalHeight||null}}
          @error=${()=>this.photo.fail(e.url)}
        />`;case"coming":return c`<div class="message" role="status">
          ${this.spinner()}
          <strong>${this.t("trunkPhotoComing")}</strong>
          ${e.isLate?c`<span
                  >${this.t(this.canWrite?"trunkPhotoLate":"trunkPhotoLateReader")}</span
                >`:d}
        </div>`;case"unreadable":return c`<div class="message" role="status">
          <strong>${this.t("trunkPhotoBroken")}</strong>
          ${this.canWrite?c`<span>${this.t("trunkPhotoBrokenHint")}</span>`:d}
        </div>`}}renderMarker(e){let{suitcase:t,number:i}=e,{x:r,y:o}=this.positionOf(e),a=this.mode.kind==="selected"&&this.mode.id===t.id;return c`<button
      type="button"
      class=${He({marker:!0,selected:a,dragged:this.drag?.id===t.id&&this.drag.moved})}
      data-id=${t.id}
      style="left: ${r*100}%; top: ${o*100}%"
      aria-label=${this.t("trunkMarker",{number:i,name:t.name})}
      aria-pressed=${a}
      aria-describedby=${this.canWrite?"help":d}
      @click=${l=>this.onMarkerClick(l,t.id)}
      @pointerdown=${l=>this.onPointerDown(l,e)}
      @pointermove=${this.onPointerMove}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerLost}
      @lostpointercapture=${this.onPointerLost}
      @keydown=${l=>this.onMarkerKey(l,e)}
      @blur=${this.sendNudge}
    >
      <span class="number">${i}</span>
    </button>`}renderSelected(e){let{mode:t}=this,i=t.kind==="selected"?yt(e,t.id):void 0;if(!i){if(!this.canWrite||!this.isPictureReady||t.kind==="placing"||!Qe(e).length)return d;let h=vt(e,this.place).length===0;return h&&Nt(e).length===0?d:c`<p class="hint">
        ${this.t(h?"trunkHint":"trunkHintMove")}
      </p>`}let{suitcase:r,number:o}=i,a=e.loose?.some(({id:h})=>h===r.id)??!1,l=e.items.flatMap(h=>h.packed).filter(h=>h.suitcase.id===r.id).reduce((h,p)=>h+p.quantity,0);return c`<div
      class="card selected-card"
      role="group"
      aria-label=${r.name}
    >
      <div class="row">
        <span class="number" aria-hidden="true">${o}</span>
        <span class="text">
          <span class="name">${r.name}</span>
          ${a?d:c`<span class="secondary"
                  >${l?this.t("trunkContents",{count:l}):this.t("trunkEmpty")}</span
                >`}
        </span>
        ${Q({icon:"close",label:this.t("close"),onClick:()=>this.mode=Y})}
      </div>
      <div class="actions">
        ${this.canWrite?c`${this.button(this.t("trunkRemove"),()=>this.unplace(i))}
              ${this.button(this.t("trunkMove"),()=>this.startPlacing(r.id),{disabled:!this.isPictureReady})}`:d}
        ${this.button(this.t(a?"trunkOpenLoose":"trunkOpen"),()=>this.open(r.id),{kind:"main"})}
      </div>
    </div>`}renderPhotoStatus(){return this.place!=="trunk"?d:c`
      ${this.error?I({type:"error",text:this.t(da[this.error]),action:this.button(this.t("close"),()=>this.error=null,{slot:"action"})}):d}
      ${this.busy?c`<div class="busy" role="status">
              ${this.spinner()} ${this.t(ha[this.busy])}
            </div>`:d}
    `}renderPhotoActions(e){if(this.place!=="trunk")return d;let t=e.photos.trunk!==void 0,i=this.busy!==null;return c`
      ${this.canWrite?c`<div class="photo-actions" ?inert=${this.isFull}>
              ${t?d:c`<p>${this.t("trunkPhotoOffer")}</p>`}
              <div class="actions start">
                <span class="camera-only"
                  >${this.button(this.t(t?"trunkPhotoTakeNew":"trunkPhotoTake"),()=>this.pick("camera"),{disabled:i})}</span
                >
                ${this.button(this.t(t?"trunkPhotoPickNew":"trunkPhotoPick"),()=>this.pick("library"),{disabled:i})}
                ${t?this.button(this.t("trunkPhotoDelete"),()=>this.openDialog({kind:"delete"}),{disabled:i}):d}
              </div>
              ${t?d:c`<p class="secondary">${this.t("trunkPhotoAccess")}</p>`}
              <input
                id="camera"
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                @change=${r=>{this.onFile(r)}}
              />
              <input
                id="library"
                type="file"
                accept="image/*"
                hidden
                @change=${r=>{this.onFile(r)}}
              />
            </div>`:d}
    `}renderLists(e,t){if(!Qe(e).length)return c`<p class="hint">${this.t("trunkNoSuitcase")}</p>`;let i=Nt(e),r=We.filter(o=>o!==this.place).flatMap(o=>vt(e,o));return c`
      <h2>${this.t("trunkPlaced")}</h2>
      ${Qn(t).map(o=>I({type:"warning",text:this.t("trunkDuplicate",{number:o})}))}
      ${t.length?c`<ul class="card">
              ${t.map(({suitcase:o,number:a})=>{let l=this.mode.kind==="selected"&&this.mode.id===o.id;return c`<li>
                  <button
                    type="button"
                    class=${He({row:!0,current:l})}
                    aria-label=${this.t("trunkShow",{number:a,name:o.name})}
                    aria-pressed=${l}
                    @click=${()=>this.select(o.id)}
                  >
                    <span class="number">${a}</span>
                    <span class="text"
                      ><span class="name">${o.name}</span></span
                    >
                  </button>
                </li>`})}
            </ul>`:c`<p class="secondary">${this.t("trunkNonePlaced")}</p>`}
      <h2>${this.t("trunkUnplaced")}</h2>
      ${i.length?c`<ul class="card">
              ${i.map(o=>this.renderOther(o,o.location,"trunkPut","trunkPutLabel"))}
            </ul>`:c`<p class="secondary">${this.t("trunkAllPlaced")}</p>`}
      ${r.length?c`<h2>${this.t("trunkElsewhere")}</h2>
              <ul class="card">
                ${r.map(({suitcase:o,place:a,number:l})=>this.renderOther(o,this.t("trunkNumberIn",{place:this.t($s[a]),number:l}),"trunkPutHere","trunkPutHereLabel"))}
              </ul>`:d}
    `}renderOther(e,t,i,r){let{id:o,name:a}=e,l=this.mode.kind==="placing"&&this.mode.id===o;return c`<li class=${He({row:!0,current:l})}>
      <span class="text">
        <span class="name">${a}</span>
        ${t?c`<span class="secondary">${t}</span>`:d}
      </span>
      ${this.canWrite?this.button(this.t(i),()=>this.startPlacing(o),{name:this.t(r,{name:a}),disabled:!this.isPictureReady}):d}
    </li>`}renderDialog(e){let{dialog:t}=this;if(!t)return d;let{heading:i,content:r,buttons:o}=this.dialogParts(t,e);return c`<sl-dialog
      .heading=${this.t(i)}
      @sl-closed=${this.onDialogClosed}
    >
      ${r}
      <div slot="footer" class="actions">
        ${this.button(this.t("cancel"),()=>this.answer())} ${o}
      </div>
    </sl-dialog>`}dialogParts(e,t){switch(e.kind){case"choose":return{heading:"trunkChoose",content:c`<ul class="choices">
            ${Nt(t).map(({id:i,name:r})=>c`<li>
                  <button
                    type="button"
                    class="row"
                    @click=${()=>this.answer(()=>this.put(i,e.at,!0))}
                  >
                    <span class="text"><span class="name">${r}</span></span>
                  </button>
                </li>`)}
          </ul>`,buttons:d};case"keep":{let i=r=>()=>this.answer(()=>{this.send(e.photo,r)});return{heading:"trunkKeepTitle",content:c`<img
              class="preview"
              src=${e.preview}
              alt=${this.t("trunkKeepPreview")}
            />
            <p>${this.t("trunkKeepBody")}</p>`,buttons:c`${this.button(this.t("trunkKeepNo"),i(!1))}
          ${this.button(this.t("trunkKeepYes"),i(!0),{kind:"main"})}`}}case"delete":return{heading:"trunkDeleteTitle",content:c`<p>${this.t("trunkDeleteBody")}</p>`,buttons:this.button(this.t("delete"),()=>this.answer(()=>{this.deletePhoto()}),{kind:"danger"})}}}},sr=()=>history.state?.slTrunkFull===!0;customElements.get("sl-trunk")||customElements.define("sl-trunk",Xs);var ga={suitcases:{icon:"bagSuitcase",label:"navSuitcases"},items:{icon:"checkList",label:"navItems"},people:{icon:"people",label:"navPeople"},trunk:{icon:"trunk",label:"navTrunk"},reminders:{icon:"bell",label:"navReminders"}},ir="suitcase_list.last_list",N=class extends A{constructor(){super();this.narrow=!1;this.hasElements=!1;this.hasTexts=!1;this.t=Ce;this.hasFailed=!1;this.list=null;this.hasTried=!1;this.depth=0;this.path=location.pathname;this.onAddress=()=>{this.path=location.pathname,this.requestUpdate(),this.lists.all&&this.location.query.has("list")&&this.chooseList()};this.onLists=()=>{this.chooseList(),this.requestUpdate()};this.onList=()=>this.requestUpdate();this.onRefused=()=>this.toaster.show({message:this.t("notSaved")});this.onPop=()=>{this.requestUpdate(),location.pathname!==this.path&&(this.path=location.pathname,this.depth=Math.max(0,this.depth-1))};this.onKey=e=>{if(e.key.length>1||e.ctrlKey||e.metaKey)return;e.composedPath().some(i=>/^(input|textarea|dialog|sl-dialog|ha-dialog)$/.test(i.localName))&&e.stopPropagation()};sn().then(()=>this.hasElements=!0),this.addEventListener("keydown",this.onKey),this.addEventListener("sl-navigate",e=>{let{path:t,replace:i}=e.detail;this.go(t,i)}),this.addEventListener("sl-back",()=>this.goBack()),this.addEventListener("sl-toast",e=>{this.toaster.show(e.detail)})}connectedCallback(){super.connectedCallback(),window.addEventListener("location-changed",this.onAddress),window.addEventListener("popstate",this.onPop),this.hasUpdated&&this.startLists()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("location-changed",this.onAddress),window.removeEventListener("popstate",this.onPop),this.lists.removeEventListener("change",this.onLists),this.lists.stop(),this.close()}firstUpdated(){this.startLists()}shouldUpdate(e){let t=e.get("hass");return e.size>1||!t?!0:["language","locale","user","config"].some(i=>t[i]!==this.hass[i])}willUpdate(e){e.has("hass")&&e.get("hass")?.language!==this.hass.language&&this.readTexts(),e.has("route")&&this.lists.all&&this.chooseList()}updated(e){let t=e.get("route");t&&t.path!==this.route?.path&&this.main?.scrollTo(0,0)}async readTexts(){let{language:e}=this.hass,t=await en(e);e===this.hass.language&&(this.t=t,this.hasTexts=!0)}startLists(){this.hasFailed=!1,this.lists.addEventListener("change",this.onLists),this.lists.start().then(this.onLists,()=>this.hasFailed=!0)}chooseList(){let e=this.lists.all??[],{query:t}=this.location,i=t.get("list");if(i!==null){t.delete("list");let a=t.size?`?${t.toString()}`:"";history.replaceState(history.state,"",location.pathname+a)}let r=a=>e.find(l=>l.id===a),o=r(i)??this.list?.info??r(localStorage.getItem(ir))??e[0];o&&o.id!==this.list?.info.id&&this.open(o)}open(e){this.close(),localStorage.setItem(ir,e.id);let t=this.lists.open(e.id);t.addEventListener("change",this.onList),t.addEventListener("status",this.onList),t.addEventListener("error",this.onRefused),this.list=t,this.hasTried=!1,t.start().then(()=>{this.list===t&&(this.hasTried=!0)})}close(){let e=this.list;e&&(e.removeEventListener("change",this.onList),e.removeEventListener("status",this.onList),e.removeEventListener("error",this.onRefused),e.stop(),this.list=null)}nameOf(e){return e.name??this.t("listMain")}get location(){return an(this.route??{prefix:"",path:""},location.search)}pathTo(e){let t=e.startsWith("/")||e.startsWith("?")?"":"/";return`${this.route?.prefix??""}${t}${e}`}go(e,t=this.isOverlay){t||this.depth++,ln(this.parentElement??this,this.pathTo(e),{replace:t})}goBack(){this.depth>0?history.back():this.go(this.location.page,!0)}get isOverlay(){let{page:e,id:t}=this.location;return e==="settings"&&t!==null}closeOverlay(){this.isOverlay&&this.goBack()}onTab(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button||(e.preventDefault(),this.go(t))}render(){return!this.hasElements||!this.hasTexts?d:c`
      ${this.renderHeader()}
      <main tabindex="-1">${this.renderContent()}</main>
      ${this.narrow&&this.canShowPages?this.renderTabs():d}
      ${this.renderLists()}
      <sl-toast .t=${this.t}></sl-toast>
    `}get canShowPages(){return!!this.list?.snapshot&&!this.list?.lost}renderHeader(){let{page:e,id:t}=this.location,i=this.canShowPages&&(t!==null||!va(e)),r=this.narrow||this.hass.dockedSidebar==="always_hidden";return c`<header>
      ${i?Q({icon:"back",label:this.t("back"),onClick:()=>this.goBack()}):r?this.renderMenuButton():d}
      <h1>${this.renderTitle()}</h1>
      ${!this.narrow&&this.canShowPages?this.renderTabs():d}
      <div class="end">${this.renderMenu()}</div>
    </header>`}renderMenuButton(){return R("ha-menu-button")?c`<ha-menu-button
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>`:Q({icon:"menu",label:this.hass.localize("ui.sidebar.sidebar_toggle")||"Menu",onClick:()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))})}renderTitle(){let e=this.lists.all??[],t=this.list?.info;if(!t)return this.t("appTitle");if(e.length<2&&!this.lists.canCreate)return this.nameOf(t);let i=e.map(a=>({label:this.nameOf(a),icon:a.isRestricted?"lock":"checkList",selected:a.id===t.id,onSelect:()=>{this.open(a),this.go("suitcases")}}));i.push({label:this.t("listManage"),icon:"pencil",onSelect:()=>this.go("settings/lists")});let r=this.nameOf(t);if(!R("ha-dropdown"))return c`<span class="title">
        <span>${r}</span>${J({label:this.t("listChange"),items:i})}
      </span>`;let o=c`<button
      slot="trigger"
      type="button"
      class="title"
      title=${this.t("listChange")}
    >
      <span>${r}</span>${$("chevronDown")}
    </button>`;return J({label:this.t("listChange"),items:i,trigger:o})}renderMenu(){if(!this.lists.all)return d;let e=[];return(this.lists.canCreate||this.lists.all.length>1)&&e.push({label:this.t("listManage"),icon:"checkList",onSelect:()=>this.go("settings/lists")}),this.canShowPages&&e.push({label:this.t("transfers"),icon:"transfer",onSelect:()=>this.go("settings")}),e.length>0?J({label:this.t("listMenu"),items:e}):d}renderLists(){let{page:e,id:t}=this.location;return c`<sl-lists-dialog
      .hass=${this.hass}
      .lists=${this.lists}
      .list=${this.list??void 0}
      .t=${this.t}
      .open=${e==="settings"&&t==="lists"}
      @sl-closed=${()=>this.closeOverlay()}
    ></sl-lists-dialog>`}renderTabs(){let{page:e}=this.location;return c`<nav aria-label=${this.t("navMain")}>
      ${cs.map(t=>{let i=ga[t];return c`<a
          href=${this.pathTo(t)}
          class=${He({active:t===e})}
          aria-current=${t===e?"page":"false"}
          @click=${r=>this.onTab(r,t)}
          >${$(i.icon)}<span>${this.t(i.label)}</span></a
        >`})}
    </nav>`}renderContent(){let{list:e,lists:t}=this;return this.hasFailed?this.renderMessage("offline","loadFailed",{label:"retry",onClick:()=>this.startLists()}):e?.lost?this.renderMessage("lock","listLost",{label:"listSee",onClick:()=>{this.close(),this.chooseList(),this.go("suitcases",!0)}}):t.all?.length===0&&!e?this.renderMessage("lock",t.canCreate?"listNone":"noAccess",t.canCreate?{label:"listCreate",onClick:()=>this.go("settings/lists")}:void 0):e?.snapshot?c`
      ${this.renderNotices(e)}
      ${Xi(e,this.renderPage(e))}
    `:c`<div class="empty">${on(this.t("loading"))}</div>`}renderMessage(e,t,i){return c`<div class="empty">
      ${$(e)}
      <p>${this.t(t)}</p>
      ${i?w({label:this.t(i.label),onClick:i.onClick}):d}
    </div>`}renderNotices(e){let{pending:t,info:i}=e,r=e.isOnline||!this.hasTried;if(r&&i.canWrite)return d;let o=t?` ${this.t("pending",{count:t})}`:"";return c`<div class="notices">
      ${r?d:I({type:"warning",text:this.t("offline")+o})}
      ${i.canWrite?d:I({text:this.t("readOnly")})}
    </div>`}renderPage(e){let{hass:t,lists:i,t:r}=this,{page:o,id:a,query:l}=this.location;switch(o){case"suitcases":return a?c`<sl-suitcase
              .hass=${t}
              .lists=${i}
              .list=${e}
              .t=${r}
              .suitcaseId=${a}
              .narrow=${this.narrow}
            ></sl-suitcase>`:c`<sl-suitcases
              .hass=${t}
              .lists=${i}
              .list=${e}
              .t=${r}
            ></sl-suitcases>`;case"items":return a?c`<sl-item
              .hass=${t}
              .lists=${i}
              .list=${e}
              .t=${r}
              .itemId=${a}
            ></sl-item>`:c`<sl-items
              .hass=${t}
              .lists=${i}
              .list=${e}
              .t=${r}
              .query=${l.toString()}
            ></sl-items>`;case"people":return c`<sl-people
          .hass=${t}
          .lists=${i}
          .list=${e}
          .t=${r}
        ></sl-people>`;case"reminders":return c`<sl-reminders
          .hass=${t}
          .lists=${i}
          .list=${e}
          .t=${r}
        ></sl-reminders>`;case"trunk":return c`<sl-trunk
          .hass=${t}
          .lists=${i}
          .list=${e}
          .t=${r}
          .suitcaseId=${a??void 0}
        ></sl-trunk>`;case"settings":return c`<sl-settings
          .hass=${t}
          .lists=${i}
          .list=${e}
          .t=${r}
          .overlay=${a}
          @sl-closed=${()=>this.closeOverlay()}
        ></sl-settings>`}}};N.styles=[T,k`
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
    `],u([f({attribute:!1})],N.prototype,"hass",2),u([f({attribute:!1})],N.prototype,"lists",2),u([f({attribute:!1})],N.prototype,"route",2),u([f({type:Boolean,reflect:!0})],N.prototype,"narrow",2),u([y()],N.prototype,"hasElements",2),u([y()],N.prototype,"hasTexts",2),u([y()],N.prototype,"t",2),u([y()],N.prototype,"hasFailed",2),u([y()],N.prototype,"list",2),u([y()],N.prototype,"hasTried",2),u([S("sl-toast")],N.prototype,"toaster",2),u([S("main")],N.prototype,"main",2),N=u([L("sl-shell")],N);function va(n){return cs.includes(n)}var Ys=class extends HTMLElement{constructor(){super(...arguments);this.shell=new N}set hass(e){this.shell.hass=e,this.lists??=new Yt(e),this.shell.lists=this.lists}set narrow(e){this.shell.narrow=e}set route(e){this.shell.route=e}connectedCallback(){this.replaceChildren(this.shell)}};customElements.get("suitcase-list-page")||customElements.define("suitcase-list-page",Ys);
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
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
