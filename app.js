"use strict";
const $=id=>document.getElementById(id);
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const TYPES=["addon","skin","map","texture","template"];
const L={
th:{skip:"ข้ามไปรายการ",h1:"คลังแอดออน<br>greensea6767",sub:"แจกแอดออน สกิน แมพ Minecraft Bedrock โหลดฟรี",follow:"ติดตาม TikTok",send:"📮 ส่งผลงานของคุณมาแจก",feat:"⭐ แนะนำ",
 all:"ทั้งหมด",type_addon:"แอดออน",type_skin:"สกิน",type_map:"แมพ",type_texture:"เท็กซ์เจอร์",type_template:"เทมเพลต",
 search:"🔍 ค้นหาชื่อ คำอธิบาย เจ้าของ...",myver:"เวอร์ชันเกมของฉัน เช่น 1.21.50 (ไม่ใส่ก็ได้)",s_new:"ใหม่ล่าสุดก่อน",s_pop:"ดาวน์โหลดมากสุด",s_old:"เก่าสุดก่อน",s_name:"เรียงตามชื่อ",random:"🎲 สุ่ม",
 cat_pvp:"PvP",cat_survival:"เอาชีวิตรอด",cat_minigame:"มินิเกม",cat_horror:"สยองขวัญ",cat_building:"ก่อสร้าง",cat_fantasy:"แฟนตาซี",cat_anime:"อนิเมะ",cat_utility:"ตัวช่วย",cat_vehicles:"ยานพาหนะ",cat_weapons:"อาวุธ",cat_mobs:"มอนสเตอร์",cat_decor:"ตกแต่ง",cat_other:"อื่นๆ",
 dl:"⬇️ ดาวน์โหลด",share:"🔗 แชร์",copied:"คัดลอกแล้ว",more:"ดูรายละเอียด",close:"ปิด",by:"เจ้าของ: ",ver:"เวอร์ชัน ",min:"ต้องใช้เกมตั้งแต่ ",
 warn:"⚠️ เกมของคุณเก่ากว่าที่แอดออนนี้ต้องการ",video:"▶️ ดูคลิป",pinned:"⭐ แนะนำ",isnew:"ใหม่",old:"⚠️ อาจใช้ไม่ได้กับเกมใหม่",
 sel0:"☐ เลือก",sel1:"☑ เลือกแล้ว",bundle:"📦 ดาวน์โหลดที่เลือก",clear:"ล้าง",selall:"☑ เลือกทั้งหมดที่แสดง",zipping:"กำลังรวมไฟล์...",zipfail:"รวมไฟล์ไม่สำเร็จ ลองเลือกให้น้อยลง",toobig:"ไฟล์รวมใหญ่เกิน 150 MB ลองเลือกให้น้อยลง",
 report:"🚩 แจ้งปัญหา / ลิงก์เสีย",rmsg:"รายละเอียดเพิ่มเติม (ไม่บังคับ)",r_broken:"ลิงก์เสีย / โหลดไม่ได้",r_notwork:"ใช้งานไม่ได้",r_copy:"ละเมิดลิขสิทธิ์",r_other:"อื่นๆ",reported:"✅ ส่งรายงานแล้ว ขอบคุณครับ",
 hash:"รหัสตรวจไฟล์ SHA-256",dls:"ดาวน์โหลด",size:"ขนาด",date:"วันที่",cat:"หมวด",type:"ชนิด",owner:"เจ้าของ",prev:"ก่อนหน้า",next:"ถัดไป",
 howt:"วิธีติดตั้ง",tmob:"📱 มือถือ",twin:"💻 Windows",tcon:"🎮 คอนโซล",
 steps:{mob:["กดดาวน์โหลด","Android: เปิดไฟล์ด้วย Minecraft • iPhone/iPad: เปิดไฟล์ในแอป Files > แชร์ > เลือก Minecraft","สำหรับแอดออน: เปิดแพ็กในการตั้งค่าโลก (เปิดทั้ง Behavior และ Resource Pack) แมพ: เลือกโลกที่นำเข้าแล้วเล่นได้เลย"],win:["กดดาวน์โหลด","ดับเบิลคลิกไฟล์ Minecraft จะเปิดและนำเข้าให้เอง","เปิดแพ็กในการตั้งค่าโลก (ทั้ง Behavior และ Resource Pack)"],con:["คอนโซลโดยทั่วไปนำเข้าไฟล์แอดออนเองไม่ได้","แนะนำให้เล่นบนมือถือหรือพีซีเป็นหลัก","สำรองโลกก่อนทดลองทุกครั้ง"]},
 faqt:"คำถามที่พบบ่อย",
 faq:[["แอดออนไม่ทำงาน / ไม่เห็นผลในโลก ทำไง?","1) เปิดทั้ง Behavior Pack และ Resource Pack ที่มากับแอดออน 2) ตรวจ \"เวอร์ชันเกมขั้นต่ำ\" ในหน้ารายละเอียดและอัปเดตเกม 3) ถ้ามีคำเตือนให้เปิด Experiments / Beta APIs ให้เปิดในตั้งค่าโลกก่อนสร้างโลก (เปิดทีหลังบางครั้งไม่ได้) 4) ลองสร้างโลกใหม่ทดสอบ เพราะโลกเก่าบางโลกใช้ไม่ได้ และอย่าลืมสำรองโลกก่อน"],
  ["ไฟล์ .mcaddon .mcpack .mcworld .mctemplate ต่างกันยังไง?","ทั้งหมดคือไฟล์ zip ที่เปลี่ยนนามสกุลให้ Minecraft เปิดได้: .mcaddon = แอดออนชุดรวม (Behavior+Resource) • .mcpack = แพ็กเดี่ยว (เช่น สกิน เท็กซ์เจอร์) • .mcworld = โลก/แมพ • .mctemplate = เทมเพลตโลกสำหรับสร้างโลกใหม่"],
  ["iPhone/iPad กดดาวน์โหลดแล้วนำเข้าไม่ได้","ให้ใช้ Safari ดาวน์โหลด แล้วเปิดจากแอป Files > แตะไฟล์ > แชร์ > Minecraft (อย่าเปิดในเบราว์เซอร์ของแอปแชท/โซเชียล)"],
  ["ใช้กับ Realms / เซิร์ฟเวอร์ / คอนโซลได้ไหม?","Realms และเซิร์ฟเวอร์ต้องอัปโหลดแพ็กเข้าฝั่งเซิร์ฟเวอร์เอง ส่วนคอนโซลโดยทั่วไปนำเข้าไฟล์ภายนอกไม่ได้ ให้ดูข้อจำกัดของแพลตฟอร์มคุณ"],
  ["จะอัปเดตแอดออนเป็นเวอร์ชันใหม่ยังไง?","สำรองโลก > ดาวน์โหลดเวอร์ชันใหม่แล้วเปิดด้วย Minecraft (ระบบจะเขียนทับแพ็กเดิมเมื่อ UUID เดียวกัน) > เปิดแพ็กในโลกอีกครั้ง ถ้ามีปัญหาให้ลบแพ็กเก่าในหน้า Storage ก่อน"],
  ["ไฟล์ปลอดภัยไหม? มีไวรัสหรือเปล่า?","แพ็ก Minecraft เป็นไฟล์ zip ที่ไม่มีโปรแกรมรันได้ ถ้าไฟล์ที่ได้เป็น .exe .apk .msi หรือไฟล์ที่เด้งให้ติดตั้งโปรแกรม อย่าเปิด คุณเทียบ SHA-256 ในหน้ารายละเอียดกับไฟล์ที่โหลดได้ และผลงานจากสมาชิกผ่านการตรวจโดยเจ้าของเว็บก่อนขึ้นเสมอ"],
  ["ส่งผลงาน / ลบผลงานของฉันยังไง?","กด \"ส่งผลงานของคุณมาแจก\" สมัครสมาชิก แนบไฟล์และรูปภาพ แล้วรอตรวจ คุณแก้ไข ส่งอัปเดต หรือถอนผลงานได้เองในหน้าสมาชิก และมีปุ่มลบบัญชีพร้อมข้อมูลทั้งหมด"]],
 rules:"<h2>กติกาการใช้งาน</h2><ul><li>เล่นได้ฟรี</li><li>ห้ามดัดแปลงแล้วอ้างว่าเป็นของตัวเอง</li><li>ห้ามอัปโหลดซ้ำ ให้แชร์ลิงก์เว็บนี้แทน</li><li>ถ้าทำคลิป ฝากให้เครดิต greensea6767</li><li>ควรสำรองโลกก่อนใช้แอดออนทุกครั้ง</li><li>รายละเอียดเต็ม: <a href='terms.html'>เงื่อนไขการใช้งาน</a></li></ul>",
 ct:"ติดต่อ",cd:"แจ้งลิขสิทธิ์ เสนอผลงาน หรือถามปัญหา ติดต่อได้ที่",privacy:"ความเป็นส่วนตัว",terms:"เงื่อนไขการใช้งาน",member:"สมาชิก",foot:"© greensea6767 • ไม่ได้เกี่ยวข้องกับ Mojang หรือ Microsoft • Minecraft เป็นเครื่องหมายการค้าของ Mojang Studios",
 count:(n,m)=>"แสดง "+n+" จาก "+m+" รายการ",none:"ไม่พบรายการที่ค้นหา",empty:"ยังไม่มีผลงาน รอติดตามได้เลย",loading:"กำลังโหลด...",fail:"โหลดรายการไม่ได้ ลองรีเฟรชอีกครั้ง",sbfail:"โหลดผลงานจากสมาชิกไม่ได้ในขณะนี้ (แสดงเฉพาะผลงานหลัก)"},
en:{skip:"Skip to list",h1:"Addon Library<br>greensea6767",sub:"Free Minecraft Bedrock addons, skins and maps",follow:"Follow on TikTok",send:"📮 Submit your work",feat:"⭐ Featured",
 all:"All",type_addon:"Addons",type_skin:"Skins",type_map:"Maps",type_texture:"Textures",type_template:"Templates",
 search:"🔍 Search name, description, author...",myver:"My game version, e.g. 1.21.50 (optional)",s_new:"Newest first",s_pop:"Most downloaded",s_old:"Oldest first",s_name:"By name",random:"🎲 Surprise me",
 cat_pvp:"PvP",cat_survival:"Survival",cat_minigame:"Minigame",cat_horror:"Horror",cat_building:"Building",cat_fantasy:"Fantasy",cat_anime:"Anime",cat_utility:"Utility",cat_vehicles:"Vehicles",cat_weapons:"Weapons",cat_mobs:"Mobs",cat_decor:"Decoration",cat_other:"Other",
 dl:"⬇️ Download",share:"🔗 Share",copied:"Copied",more:"Details",close:"Close",by:"By ",ver:"Version ",min:"Needs game ≥ ",
 warn:"⚠️ Your game is older than this addon requires",video:"▶️ Watch video",pinned:"⭐ Featured",isnew:"New",old:"⚠️ May not work on new game versions",
 sel0:"☐ Select",sel1:"☑ Selected",bundle:"📦 Download selected",clear:"Clear",selall:"☑ Select all shown",zipping:"Bundling files...",zipfail:"Could not bundle. Try fewer items.",toobig:"Bundle is over 150 MB. Select fewer items.",
 report:"🚩 Report a problem / broken link",rmsg:"Extra details (optional)",r_broken:"Broken link / cannot download",r_notwork:"Does not work",r_copy:"Copyright issue",r_other:"Other",reported:"✅ Report sent, thank you",
 hash:"File check SHA-256",dls:"Downloads",size:"Size",date:"Date",cat:"Category",type:"Type",owner:"Author",prev:"Previous",next:"Next",
 howt:"How to install",tmob:"📱 Mobile",twin:"💻 Windows",tcon:"🎮 Console",
 steps:{mob:["Tap Download","Android: open the file with Minecraft • iPhone/iPad: open it in the Files app > Share > Minecraft","Addons: enable the packs in world settings (both Behavior and Resource Pack). Maps: just pick the imported world"],win:["Tap Download","Double-click the file, Minecraft opens and imports it","Enable the packs in world settings (Behavior and Resource Pack)"],con:["Consoles usually cannot import addon files directly","Play on mobile or PC instead","Always back up your world first"]},
 faqt:"FAQ",
 faq:[["The addon does not work / nothing happens in my world","1) Enable both the Behavior and Resource packs. 2) Check the minimum game version on the details page and update. 3) If it says to enable Experiments / Beta APIs, turn them on in world settings before creating the world. 4) Try a brand-new world, and back up first."],
  ["What are .mcaddon .mcpack .mcworld .mctemplate?","All are zip files renamed so Minecraft opens them: .mcaddon = addon bundle • .mcpack = single pack (skins, textures) • .mcworld = a world/map • .mctemplate = world template."],
  ["I can't import on iPhone/iPad","Download with Safari, then open from the Files app > tap file > Share > Minecraft (don't open inside chat/social in-app browsers)."],
  ["Realms / servers / consoles?","Realms and servers need the pack uploaded on the server side. Consoles generally can't import outside files."],
  ["How do I update an addon?","Back up your world > download the new version and open it with Minecraft (same UUID overwrites the old pack) > re-enable the packs. If it fails, delete the old pack in Storage first."],
  ["Is it safe? Viruses?","Minecraft packs are zip files with no executables. If you get an .exe .apk .msi or an installer, don't open it. Compare the SHA-256 on the details page. Member uploads are reviewed before they appear."],
  ["How do I submit / remove my work?","Tap Submit, sign up, attach file and images, and wait for review. You can edit, upload an update or withdraw your work on the member page, and delete your account with all data."]],
 rules:"<h2>Rules</h2><ul><li>Free to play</li><li>Do not modify and claim it as your own</li><li>Do not re-upload; share this site's link instead</li><li>If you make a video, please credit greensea6767</li><li>Always back up your world before using an addon</li><li>Full text: <a href='terms.html'>Terms of Use</a></li></ul>",
 ct:"Contact",cd:"Copyright notices, submissions or questions:",privacy:"Privacy",terms:"Terms",member:"Members",foot:"© greensea6767 • Not affiliated with Mojang or Microsoft • Minecraft is a trademark of Mojang Studios",
 count:(n,m)=>"Showing "+n+" of "+m,none:"Nothing found",empty:"Nothing here yet, stay tuned",loading:"Loading...",fail:"Could not load the list. Please refresh.",sbfail:"Could not load member uploads right now (showing main collection only)"}};
const P=/^(files|images)\/(?!\.)[\w.\-]+$/;
const okItem=a=>a&&typeof a==="object"&&typeof a.name==="string"&&P.test(a.file||"")&&(!a.image||P.test(a.image))&&(a.gallery||[]).every(g=>P.test(g))&&(!a.videoFile||/^files\/(?!\.)[\w.\-]+\.(mp4|webm)$/.test(a.videoFile));
const guessLang=()=>{const s=store.get("lang");if(s==="en"||s==="th")return s;try{return(navigator.language||"th").toLowerCase().startsWith("th")?"th":"en"}catch(e){return"th"}};
let lang=guessLang(),items=[],tag="__all",kind="",myver=store.get("myver")||"",state="loading",sbState="",CF={},plat="mob",formUrl="",hashDone=false;
const sel=new Set(),bumped=new Set(),statN={};
const t=k=>L[lang][k]!==undefined?L[lang][k]:L.th[k];
const el=(n,x,c)=>{const e=document.createElement(n);if(x!=null&&x!=="")e.textContent=x;if(c)e.className=c;return e};
const nums=v=>(String(v||"").match(/\d+/g)||[]).map(Number);
const cmp=(a,b)=>{for(let k=0;k<Math.max(a.length,b.length);k++){const d=(a[k]||0)-(b[k]||0);if(d)return d}return 0};
const tooOld=a=>{const m=nums(a.minver),u=nums(myver);return m.length&&u.length&&cmp(u,m)<0};
const safeUrl=u=>/^https:\/\//.test(u||"");
const catLabel=c=>L[lang]["cat_"+c]||c;
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(1)+"K":String(n||0);
const isNew=a=>a.ts&&Date.now()-a.ts<6048e5;
const meta=a=>[a.owner&&t("by")+a.owner,a.category&&catLabel(a.category),a.version&&t("ver")+a.version,a.size,a.date].filter(Boolean).join(" • ");
const pubUrl=p=>CF.supabaseUrl+"/storage/v1/object/public/covers/"+p.split("/").map(encodeURIComponent).join("/");
const yt=v=>((v||"").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)||[])[1];
function normStatic(a){
  const ts=a.ts||Number((String(a.file).match(/(\d{13})/)||[])[1])||0;
  return{id:a.file.replace(/^files\//,""),key:a.file,file:a.file,name:a.name,type:TYPES.includes(a.type)?a.type:"addon",category:a.category||"",version:a.version||"",minver:a.minver||"",desc:a.desc||"",owner:a.owner||"",filename:a.filename,size:a.size||"",date:a.date||"",ts,
    pics:[a.image,...(a.gallery||[])].filter(Boolean),video:a.video||"",videoFile:a.videoFile||"",sha256:/^[0-9a-f]{64}$/.test(a.sha256||"")?a.sha256:"",pinned:!!a.pinned,deprecated:!!a.deprecated,changelog:a.changelog||"",req:a.req||""}}
function normRow(x){
  const ok=p=>/^[\w-]+\/[\w.\-]+$/.test(p||"");
  return{id:x.id,key:x.file_path,file:"sb/"+x.file_path,sb:x.file_path,name:x.name,type:TYPES.includes(x.type)?x.type:"addon",category:x.category||"",version:x.version||"",minver:x.minver||"",desc:x.description||"",owner:x.owner_name||"",filename:x.filename,
    size:x.size_mb?x.size_mb+" MB":"",date:new Date(x.created_at).toLocaleDateString(lang==="th"?"th-TH":"en-GB"),ts:Date.parse(x.created_at)||0,pics:(x.images||[]).filter(ok).map(pubUrl),video:x.video||"",videoFile:"",sha256:"",pinned:!!x.pinned,deprecated:!!x.deprecated}}
/* ---------- ดาวน์โหลด ---------- */
function bump(a){if(!CF.supabaseUrl||bumped.has(a.key))return;bumped.add(a.key);statN[a.key]=(statN[a.key]||0)+1;
  fetch(CF.supabaseUrl+"/rest/v1/rpc/bump",{method:"POST",keepalive:true,headers:{apikey:CF.supabaseKey,Authorization:"Bearer "+CF.supabaseKey,"Content-Type":"application/json"},body:JSON.stringify({k:a.key})}).catch(()=>{})}
async function signed(p,fn){try{const r=await fetch(CF.supabaseUrl+"/storage/v1/object/sign/files/"+p.split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:CF.supabaseKey,Authorization:"Bearer "+CF.supabaseKey,"Content-Type":"application/json"},body:'{"expiresIn":120}'});const j=await r.json();if(!j.signedURL)throw 0;return CF.supabaseUrl+"/storage/v1"+j.signedURL+(fn?"&download="+encodeURIComponent(fn):"")}catch(e){alert(t("fail"));return null}}
function dlLink(a,txt,cls){
  const x=el("a",txt,cls);x.href=a.sb?"#a/"+encodeURIComponent(a.id):a.file;
  if(a.sb){x.onclick=async e=>{e.preventDefault();e.stopPropagation();const u=await signed(a.sb,a.filename);if(u){bump(a);location.href=u}}}
  else{x.download=a.filename||"";x.onclick=e=>{e.stopPropagation();bump(a)}}
  return x}
/* ---------- รายละเอียด ---------- */
function gallery(pics,name){
  const w=el("div",null,"gal"),main=el("img"),th=el("div",null,"thumbs");let i=0;main.alt=name;w.tabIndex=0;w.append(main);
  const show=n=>{i=(n+pics.length)%pics.length;main.src=pics[i];[...th.children].forEach((x,j)=>x.classList.toggle("on",j===i))};
  if(pics.length>1){const l=el("button","‹","nav l"),r=el("button","›","nav r");l.type=r.type="button";l.setAttribute("aria-label",t("prev"));r.setAttribute("aria-label",t("next"));l.onclick=()=>show(i-1);r.onclick=()=>show(i+1);w.append(l,r);
    pics.forEach((p,j)=>{const m=el("img");m.src=p;m.alt=name+" "+(j+1);m.loading="lazy";m.onclick=()=>show(j);th.append(m)});
    w.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)})}
  show(0);const f=document.createDocumentFragment();f.append(w);if(pics.length>1)f.append(th);return f}
function openItem(a,noHash){
  const box=$("box"),parts=[el("h2",a.name)];
  if(a.pics.length)parts.push(gallery(a.pics,a.name));
  const y=yt(a.video);
  if(a.videoFile){const v=el("video");v.src=a.videoFile;v.controls=true;v.playsInline=true;v.preload="metadata";parts.push(v)}
  else if(y){const f=el("iframe");f.src="https://www.youtube-nocookie.com/embed/"+y;f.title=a.name;f.allowFullscreen=true;f.loading="lazy";f.setAttribute("sandbox","allow-scripts allow-same-origin allow-presentation");f.setAttribute("allow","encrypted-media; picture-in-picture");parts.push(f)}
  if(tooOld(a))parts.push(el("p",t("warn")+" ("+a.minver+")","warn"));
  if(a.deprecated)parts.push(el("p",t("old"),"warn"));
  const kv=el("dl",null,"kv"),row=(k,v)=>{if(v){kv.append(el("dt",k),el("dd",v))}};
  row(t("type"),t("type_"+a.type));row(t("cat"),a.category&&catLabel(a.category));row(t("owner"),a.owner);row(t("ver").trim(),a.version);row(t("min").replace(/[≥]\s*$/,"").trim(),a.minver);row(t("size"),a.size);row(t("date"),a.date);row(t("dls"),fmtN(statN[a.key]||0));
  parts.push(kv);if(a.desc)parts.push(el("p",a.desc,"dtext"));if(a.req)parts.push(el("p","⚙️ "+a.req,"dtext"));if(a.changelog)parts.push(el("p","📝 "+a.changelog,"dtext"));
  if(safeUrl(a.video)&&!y){const v=el("a",t("video"),"b");v.href=a.video;v.target="_blank";v.rel="noopener noreferrer";parts.push(v)}
  const share=el("button",t("share"));share.type="button";share.onclick=()=>shareItem(a,share);
  const x=el("button",t("close"));x.type="button";x.onclick=()=>box.close();
  const r=el("div",null,"row");r.append(dlLink(a,t("dl"),"b main"),share,x);parts.push(r);
  if(a.sha256)parts.push(el("small",t("hash")+": "+a.sha256,"hash"));
  if(CF.supabaseUrl){const rs=el("select");rs.setAttribute("aria-label",t("report"));[["broken","r_broken"],["notwork","r_notwork"],["copyright","r_copy"],["other","r_other"]].forEach(([v,k])=>rs.append(new Option(t(k),v)));
    const tx=el("textarea");tx.rows=2;tx.maxLength=300;tx.placeholder=t("rmsg");const rb=el("button",t("report"));rb.type="button";rb.onclick=()=>sendReport(a,rs.value,tx.value,rb);parts.push(rs,tx,rb)}
  else if(/^https:\/\//.test(formUrl)){const f=el("a",t("report"),"b");f.href=formUrl;f.target="_blank";f.rel="noopener noreferrer";parts.push(f)}
  box.replaceChildren(...parts);if(!box.open)box.showModal();
  if(!noHash)history.replaceState(null,"","#a/"+encodeURIComponent(a.id))}
async function shareItem(a,b){const url=location.href.split("#")[0]+"#a/"+encodeURIComponent(a.id);try{if(navigator.share)await navigator.share({title:a.name,url});else{await navigator.clipboard.writeText(url);b.textContent=t("copied")}}catch(e){}}
async function sendReport(a,reason,message,b){b.disabled=true;try{const r=await fetch(CF.supabaseUrl+"/rest/v1/reports",{method:"POST",headers:{apikey:CF.supabaseKey,Authorization:"Bearer "+CF.supabaseKey,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({file_path:a.key.slice(0,200),name:String(a.name).slice(0,80),reason,message:message.trim().slice(0,300)||null})});
  if(!r.ok){const j=await r.json().catch(()=>({}));if(/แล้ว|already/i.test(j.message||""))throw new Error(j.message);throw 0}b.textContent=t("reported")}catch(e){alert(e&&e.message?e.message:t("fail"));b.disabled=false}}
function openHash(){const m=location.hash.match(/^#a\/(.+)$/);if(!m)return;let id;try{id=decodeURIComponent(m[1])}catch(e){return}const a=items.find(i=>i.id===id);if(a)openItem(a,true)}
/* ---------- รายการ ---------- */
const ofKind=a=>!kind||a.type===kind;
function filtered(){
  const q=$("q").value.toLowerCase().trim();
  const s=items.filter(a=>ofKind(a)&&(tag==="__all"||a.category===tag)&&(!q||(a.name+" "+a.desc+" "+a.owner+" "+catLabel(a.category)).toLowerCase().includes(q)));
  const so=$("sort").value,n=a=>statN[a.key]||0;
  if(so==="old")s.sort((a,b)=>a.ts-b.ts);else if(so==="pop")s.sort((a,b)=>n(b)-n(a)||b.ts-a.ts);else if(so==="name")s.sort((a,b)=>a.name.localeCompare(b.name,lang));else s.sort((a,b)=>b.ts-a.ts);
  return s.sort((a,b)=>!!b.pinned-!!a.pinned)}
function card(a,k){
  const c=el("article",null,"card");c.style.animationDelay=Math.min(k,8)*60+"ms";
  const pic=el("div",null,"pic");
  if(a.pics[0]){const i=el("img");i.src=a.pics[0];i.alt="";i.loading="lazy";i.decoding="async";pic.append(i)}else pic.append(el("div","📦","ph"));
  const bd=el("div",null,"badges");bd.append(el("span",t("type_"+a.type),"bd"));
  if(a.pinned)bd.append(el("span",t("pinned"),"bd pin"));if(isNew(a))bd.append(el("span",t("isnew"),"bd new"));if(a.deprecated)bd.append(el("span",t("old"),"bd old"));if(a.pics.length>1)bd.append(el("span","🖼 "+a.pics.length,"bd"));
  pic.append(bd);
  const body=el("div",null,"body"),h=el("h3"),lk=el("a",a.name);lk.href="#a/"+encodeURIComponent(a.id);lk.onclick=e=>{e.preventDefault();e.stopPropagation();openItem(a)};h.append(lk);
  body.append(h,el("small",meta(a),"meta"));
  if(tooOld(a))body.append(el("span",t("warn"),"warn"));
  body.append(el("p",a.desc,"desc"));
  if(a.category){const ch=el("div",null,"chips");ch.append(el("span",catLabel(a.category),"chip"));body.append(ch)}
  const st=el("div",null,"stat");st.append(el("span","⬇ "+fmtN(statN[a.key]||0)));body.append(st);
  const row=el("div",null,"row"),share=el("button",t("share"));share.type="button";share.onclick=e=>{e.stopPropagation();shareItem(a,share)};row.append(dlLink(a,t("dl"),"b main"),share);
  const row2=el("div",null,"row"),more=el("button",t("more")),on=()=>sel.has(a.key),pick=el("button",on()?t("sel1"):t("sel0"),on()?"on":"");
  more.type=pick.type="button";more.onclick=e=>{e.stopPropagation();openItem(a)};pick.setAttribute("aria-pressed",on());
  pick.onclick=e=>{e.stopPropagation();on()?sel.delete(a.key):sel.add(a.key);pick.textContent=on()?t("sel1"):t("sel0");pick.className=on()?"on":"";pick.setAttribute("aria-pressed",on());upd()};
  row2.append(more,pick);body.append(row,row2);c.append(pic,body);
  c.onclick=e=>{if(!e.target.closest("a,button"))openItem(a)};return c}
function draw(){
  const shown=filtered();
  $("count").textContent=items.length?t("count")(shown.length,items.length):"";
  upd();$("selall").textContent=t("selall");$("selall").hidden=!shown.length;$("selall").onclick=()=>{shown.forEach(a=>sel.add(a.key));draw()};
  $("list").replaceChildren(...(state==="loading"?[1,2,3].map(()=>el("div",null,"sk")):shown.map(card)));
  $("msg").textContent=shown.length?(sbState==="fail"?t("sbfail"):""):state==="fail"?t("fail"):state==="loading"?t("loading"):items.length?t("none"):(sbState==="fail"?t("sbfail"):t("empty"));
  /* ประเภท */
  const present=new Set(items.map(a=>a.type));
  $("kinds").replaceChildren(...[["",t("all")],...TYPES.filter(x=>present.has(x)||x==="addon"||x==="skin").map(x=>[x,t("type_"+x)])].map(([k,l])=>{const b=el("button",l,k===kind?"on":"");b.type="button";b.setAttribute("aria-pressed",k===kind);b.onclick=()=>{kind=k;tag="__all";draw()};return b}));
  $("tags").replaceChildren(...["__all",...new Set(items.filter(ofKind).map(a=>a.category).filter(Boolean))].map(g=>{const b=el("button",g==="__all"?t("all"):catLabel(g),g===tag?"on":"");b.type="button";b.onclick=()=>{tag=g;draw()};return b}));
  /* แถบแนะนำ */
  const pins=items.filter(a=>a.pinned&&a.pics[0]).slice(0,8),show=pins.length&&!$("q").value&&tag==="__all"&&!kind;
  $("feat").hidden=!show;if(show)$("strip").replaceChildren(...pins.map(a=>{const f=el("div",null,"feat"),i=el("img");i.src=a.pics[0];i.alt=a.name;i.loading="lazy";f.tabIndex=0;f.setAttribute("role","button");f.append(i,el("span",a.name,"cap"));f.onclick=()=>openItem(a);f.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openItem(a)}};return f}))}
function renderHow(){
  $("howt").textContent=t("howt");
  $("tabs").replaceChildren(...[["mob","tmob"],["win","twin"],["con","tcon"]].map(([k,l])=>{const b=el("button",t(l),k===plat?"on":"");b.type="button";b.onclick=()=>{plat=k;renderHow()};return b}));
  $("steps").replaceChildren(...t("steps")[plat].map(s=>el("li",s)));
  $("faqs").replaceChildren(...t("faq").map(([q,a])=>{const d=el("details"),s=el("summary",q);d.append(s,el("p",a,"dtext"));return d}))}
function renderContact(){
  const box=$("clinks");box.replaceChildren();const add=(txt,href)=>{const a=el("a",txt,"b");a.href=href;if(/^https:/.test(href)){a.target="_blank";a.rel="noopener noreferrer"}box.append(a)};
  if(CF.contact)add("✉️ "+CF.contact,"mailto:"+CF.contact);if(safeUrl(CF.tiktok))add("TikTok",CF.tiktok);if(safeUrl(CF.discord))add("Discord",CF.discord);if(safeUrl(CF.donate))add("☕ Support",CF.donate);
  $("contact").hidden=!box.children.length}
/* ---------- ดาวน์โหลดหลายไฟล์เป็น zip ---------- */
const crcT=(()=>{const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}return T})();
const crc=u=>{let c=-1;for(let k=0;k<u.length;k++)c=crcT[(c^u[k])&255]^(c>>>8);return(~c)>>>0};
function upd(){$("bar").hidden=!sel.size;$("bundle").textContent=t("bundle")+" ("+sel.size+")";$("clr").textContent=t("clear")}
async function bundle(){
  const list=items.filter(a=>sel.has(a.key));if(!list.length)return;
  const enc=new TextEncoder(),parts=[],cen=[],names=new Set();let off=0,total=0;
  $("bundle").disabled=true;$("bundle").textContent=t("zipping");
  try{
    for(const a of list){
      const u=a.sb?await signed(a.sb):a.file;if(!u)throw 0;const r=await fetch(u);if(!r.ok)throw 0;const buf=new Uint8Array(await r.arrayBuffer());
      total+=buf.length;if(total>150e6){alert(t("toobig"));return}
      let n=(a.filename||a.file.split("/").pop()).replace(/[\\/:*?"<>|\x00-\x1f]/g,"_");while(names.has(n))n="_"+n;names.add(n);
      const nb=enc.encode(n),c=crc(buf),h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,buf.length,true);h.setUint32(22,buf.length,true);h.setUint16(26,nb.length,true);
      const g=new DataView(new ArrayBuffer(46));
      g.setUint32(0,0x02014b50,true);g.setUint16(4,20,true);g.setUint16(6,20,true);g.setUint16(8,0x0800,true);g.setUint16(14,0x21,true);g.setUint32(16,c,true);g.setUint32(20,buf.length,true);g.setUint32(24,buf.length,true);g.setUint16(28,nb.length,true);g.setUint32(42,off,true);
      parts.push(h.buffer,nb,buf);cen.push(g.buffer,nb);off+=30+nb.length+buf.length;bump(a)}
    const e=new DataView(new ArrayBuffer(22));
    e.setUint32(0,0x06054b50,true);e.setUint16(8,list.length,true);e.setUint16(10,list.length,true);e.setUint32(12,cen.reduce((s,x)=>s+x.byteLength,0),true);e.setUint32(16,off,true);
    const url=URL.createObjectURL(new Blob([...parts,...cen,e.buffer],{type:"application/zip"})),l=document.createElement("a");
    l.href=url;l.download="addons-bundle.zip";l.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }catch(x){alert(t("zipfail"))}finally{$("bundle").disabled=false;upd()}}
/* ---------- เริ่มทำงาน ---------- */
function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll("[data-i]").forEach(e=>{const v=t(e.dataset.i);if(typeof v==="string")e.innerHTML=v});
  document.querySelectorAll("[data-ph]").forEach(e=>e.placeholder=t(e.dataset.ph));
  document.querySelectorAll("[data-al]").forEach(e=>e.setAttribute("aria-label",t(e.dataset.al).replace(/^🔍\s*/,"")));
  $("lang").textContent=lang==="th"?"EN":"ไทย";const cd=document.querySelector("#contact p");if(cd)cd.textContent=t("cd");
  if(items.length&&CF.supabaseUrl&&lang)items.forEach(a=>{if(a.sb)a.date=new Date(a.ts).toLocaleDateString(lang==="th"?"th-TH":"en-GB")});
  renderHow();draw();if($("box").open){const m=location.hash.match(/^#a\/(.+)$/);if(m){const a=items.find(i=>i.id===decodeURIComponent(m[1]));if(a)openItem(a,true)}}}
$("lang").onclick=()=>{lang=lang==="th"?"en":"th";store.set("lang",lang);applyLang()};
$("q").oninput=draw;$("sort").onchange=draw;
$("myver").value=myver;$("myver").oninput=()=>{myver=$("myver").value.trim();store.set("myver",myver);draw()};
$("rnd").onclick=()=>{const s=filtered();if(s.length)openItem(s[Math.floor(Math.random()*s.length)])};
$("bundle").onclick=bundle;$("clr").onclick=()=>{sel.clear();draw()};
$("box").addEventListener("close",()=>{$("box").replaceChildren();if(location.hash.startsWith("#a/"))history.replaceState(null,"",location.pathname+location.search)});
$("box").addEventListener("click",e=>{if(e.target===$("box"))$("box").close()});
addEventListener("scroll",()=>{$("top").hidden=scrollY<600},{passive:true});$("top").onclick=()=>scrollTo({top:0,behavior:"smooth"});
addEventListener("hashchange",openHash);
async function sbLoad(){
  if(!/^https:\/\/[\w-]+\.supabase\.co$/.test(CF.supabaseUrl||"")||!CF.supabaseKey)return;
  $("send").href="account.html";$("send").removeAttribute("target");$("send").hidden=false;
  const H={apikey:CF.supabaseKey,Authorization:"Bearer "+CF.supabaseKey};
  try{
    const [r,s]=await Promise.all([fetch(CF.supabaseUrl+"/rest/v1/submissions?status=eq.approved&select=id,name,type,category,version,minver,description,video,filename,size_mb,images,pinned,deprecated,created_at,owner_name,file_path&order=created_at.desc&limit=500",{headers:H}),fetch(CF.supabaseUrl+"/rest/v1/stats?select=key,n&limit=3000",{headers:H}).catch(()=>null)]);
    if(!r.ok)throw 0;const rows=await r.json();
    if(s&&s.ok)(await s.json()).forEach(x=>statN[x.key]=x.n);
    items=[...rows.filter(x=>/^[\w-]+\/[\w.\-]+$/.test(x.file_path||"")).map(normRow),...items];sbState="ok"
  }catch(e){sbState="fail"}
  draw();openHash()}
function setMeta(){
  const base=(CF.siteUrl||"").replace(/\/$/,"");if(!base)return;
  const c=document.querySelector("link[rel=canonical]"),u=document.querySelector("meta[property='og:url']"),i=document.querySelector("meta[property='og:image']");
  if(c&&!c.getAttribute("href"))c.href=base+"/";if(u&&!u.content)u.content=base+"/";if(i&&!i.content)i.content=base+"/og.png"}
(async()=>{
  applyLang();
  try{CF=await(await fetch("config.json?t="+Date.now())).json()}catch(e){CF={}}
  if(safeUrl(CF.tiktok))$("tt").href=CF.tiktok;
  if(/^https:\/\//.test(CF.form||"")){formUrl=CF.form;if(!CF.supabaseUrl){$("send").href=CF.form;$("send").hidden=false}}
  renderContact();setMeta();
  try{const r=await fetch("addons.json?t="+Date.now());if(!r.ok)throw 0;const d=await r.json();items=(Array.isArray(d)?d:[]).filter(okItem).map(normStatic);state="ok"}catch(e){state="fail"}
  draw();openHash();await sbLoad()})();
