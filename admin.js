"use strict";
(()=>{
const {$,el,btn,L,say,day,api,run,typeName,catName,pub,TYPES,CATS}=Lib;
const PAGE=20;
let tab="pending",page=0,me=null,idle,up=null,D={subs:[],users:[],reports:[],stats:{}};
const lab={pending:"⏳ รอตรวจ",approved:"✅ ขึ้นเว็บแล้ว",rejected:"❌ ไม่ผ่าน",deleted:"🗑️ ถูกซ่อน"};
const rl={broken:"🔗 ลิงก์เสีย",notwork:"⚠️ ใช้งานไม่ได้",copyright:"©️ ละเมิดลิขสิทธิ์",other:"💬 อื่นๆ"};
const lock=()=>{clearTimeout(idle);idle=setTimeout(()=>{Lib.setS(null);location.reload()},6e5)};
["click","keydown","touchstart"].forEach(e=>addEventListener(e,lock,{passive:true}));
$("go").onclick=()=>run(async()=>{Lib.setS(await api("/auth/v1/token?grant_type=password",{method:"POST",body:{email:$("em").value.trim(),password:$("pw").value,...Lib.meta()}}));Lib.done();$("pw").value="";await after()});
async function after(){
  if(Lib.jwt(L.S.access_token).aal==="aal2")return panel();
  const u=await api("/auth/v1/user"),f=(u.factors||[]).find(x=>x.factor_type==="totp"&&x.status==="verified");
  $("login").hidden=true;$("mfa").hidden=false;
  if(f){fid=f.id;$("mfamsg").textContent="ใส่รหัส 6 หลักจากแอปยืนยันตัวตน"}
  else{const e=await api("/auth/v1/factors",{method:"POST",body:{factor_type:"totp",friendly_name:"admin-"+Date.now()}});fid=e.id;$("qr").src=e.totp.qr_code;$("qr").hidden=false;$("sec").textContent="หรือใส่รหัสนี้เอง: "+e.totp.secret;$("mfamsg").textContent="ครั้งแรก: สแกน QR ด้วยแอป Google Authenticator / Authy / 1Password แล้วใส่รหัส 6 หลัก (แนะนำสแกนลง 2 เครื่องไว้สำรอง)"}
  say("🔐 ยืนยันตัวตนชั้นที่ 2")}
let fid=null;
$("vfy").onclick=()=>run(async()=>{const ch=await api("/auth/v1/factors/"+fid+"/challenge",{method:"POST",body:{}});Lib.setS(await api("/auth/v1/factors/"+fid+"/verify",{method:"POST",body:{challenge_id:ch.id,code:$("code").value.trim()}}));$("code").value="";await panel()});
async function panel(){
  const ok=await api("/rest/v1/rpc/is_admin",{method:"POST",body:{}});if(ok!==true){Lib.setS(null);throw new Error("บัญชีนี้ไม่ใช่แอดมิน")}
  const au=await api("/auth/v1/user");me={id:au.id};
  $("login").hidden=$("mfa").hidden=true;$("panel").hidden=false;lock();
  up=Upload.mount(el("div"),{user:()=>me,publish:true,onDone:load});
  await load();say("✅ เข้าสู่ระบบแล้ว")}
async function load(){
  await Lib.ensure();
  const [s,u,r,st]=await Promise.all([api("/rest/v1/submissions?select=*&order=created_at.desc&limit=1000"),api("/rest/v1/rpc/admin_users",{method:"POST",body:{}}),api("/rest/v1/reports?select=*&order=created_at.desc&limit=300"),api("/rest/v1/stats?select=key,n&limit=3000")]);
  D={subs:s,users:u,reports:r,stats:Object.fromEntries(st.map(x=>[x.key,x.n]))};draw()}
const patch=(id,b,after)=>run(async()=>{await Lib.ensure();await api("/rest/v1/submissions?id=eq."+id,{method:"PATCH",body:b,headers:{Prefer:"return=minimal"}});await load();after&&after()});
const rpc=(n,uid)=>run(async()=>{await api("/rest/v1/rpc/"+n,{method:"POST",body:{uid}});await load()});
const dl=s=>run(async()=>{if(!confirm("ดาวน์โหลดไฟล์ของ "+s.owner_name+" ? (ทดสอบในเครื่องที่แยกจากโลกจริงก่อน)"))return;await Lib.ensure();
  const j=await api("/storage/v1/object/sign/files/"+s.file_path.split("/").map(encodeURIComponent).join("/"),{method:"POST",body:{expiresIn:120}});
  location.href=L.C.supabaseUrl+"/storage/v1"+j.signedURL+"&download="+encodeURIComponent(s.filename||"file")});
const hardDel=s=>run(async()=>{await Lib.ensure();await api("/rest/v1/submissions?id=eq."+s.id,{method:"DELETE",headers:{Prefer:"return=minimal"}});await Lib.removeObjs("files",[s.file_path]);await Lib.removeObjs("covers",s.images);await load();say("🗑️ ลบถาวรแล้ว")});
function approve(s){
  const old=s.replaces&&D.subs.find(x=>x.id===s.replaces&&x.status==="approved");
  patch(s.id,{status:"approved",reject_reason:null},()=>{if(old&&confirm("นี่คืออัปเดตของ \""+old.name+"\" ซ่อนของเดิมเลยไหม?"))patch(old.id,{status:"deleted",prev_status:"approved"})})}
function reject(s){const why=prompt("เหตุผลที่ไม่ผ่าน (สมาชิกจะเห็น) เช่น ไฟล์เปิดไม่ได้ / ละเมิดลิขสิทธิ์",s.reject_reason||"");if(why===null)return;patch(s.id,{status:"rejected",reject_reason:why.slice(0,300)||"ไม่ผ่านการตรวจ"})}
function editDlg(s){
  const d=$("ed"),f=(l,n)=>{const w=el("div");w.append(el("label",l),n);return w};
  const nm=el("input");nm.value=s.name;nm.maxLength=80;
  const ty=el("select");TYPES.forEach(([v,t])=>ty.append(new Option(t,v)));ty.value=s.type;
  const ct=el("select");ct.append(new Option("—",""));CATS.forEach(([v,t])=>ct.append(new Option(t,v)));if(s.category&&!CATS.some(c=>c[0]===s.category))ct.append(new Option(s.category,s.category));ct.value=s.category||"";
  const vr=el("input");vr.value=s.version||"";const mv=el("input");mv.value=s.minver||"";
  const ds=el("textarea");ds.rows=5;ds.maxLength=1000;ds.value=s.description||"";const vd=el("input");vd.value=s.video||"";
  const pn=el("input");pn.type="checkbox";pn.checked=s.pinned;const dp=el("input");dp.type="checkbox";dp.checked=s.deprecated;
  const l1=el("label",null,"ck");l1.append(pn,el("span"," ⭐ ปักหมุดแนะนำ"));const l2=el("label",null,"ck");l2.append(dp,el("span"," ⚠️ ติดป้าย อาจใช้ไม่ได้กับเกมใหม่"));
  const save=btn("💾 บันทึก",()=>run(async()=>{await Lib.ensure();
    await api("/rest/v1/submissions?id=eq."+s.id,{method:"PATCH",body:{name:nm.value.trim()||s.name,type:ty.value,category:ct.value||null,version:vr.value.trim()||null,minver:mv.value.trim()||null,description:ds.value.trim(),video:vd.value.trim()||null,pinned:pn.checked,deprecated:dp.checked},headers:{Prefer:"return=minimal"}});
    d.close();await load();say("✅ บันทึกแล้ว")}),"main"),cl=btn("ปิด",()=>d.close());
  d.replaceChildren(el("h3","แก้ไขผลงาน"),f("ชื่อ",nm),f("ชนิด",ty),f("หมวดหมู่",ct),f("เวอร์ชัน",vr),f("เวอร์ชันเกมขั้นต่ำ",mv),f("คำอธิบาย",ds),f("ลิงก์คลิป (https)",vd),l1,l2,(()=>{const r=el("div",null,"r");r.append(cl,save);return r})());
  d.showModal()}
function pager(total){const p=$("pager"),n=Math.max(1,Math.ceil(total/PAGE));p.hidden=n<=1;if(page>=n)page=n-1;
  p.replaceChildren(btn("◀",()=>{page=Math.max(0,page-1);draw()}),el("span","หน้า "+(page+1)+"/"+n+" ("+total+" รายการ)"),btn("▶",()=>{page=Math.min(n-1,page+1);draw()}))}
function draw(){
  const np=D.subs.filter(s=>s.status==="pending").length,nr=D.reports.length;
  const T=[["pending","รอตรวจ"+(np?" ("+np+")":"")],["all","ผลงานทั้งหมด"],["add","➕ เพิ่มผลงานตรงๆ"],["users","สมาชิก"],["reports","🚩 รายงาน"+(nr?" ("+nr+")":"")],["stats","📊 สถิติ"]];
  $("tabs").replaceChildren(...T.map(([k,t])=>{const b=btn(t,()=>{tab=k;page=0;draw()},k===tab?"main":"");return b}));
  const q=$("q").value.trim().toLowerCase(),L_=$("list");$("tools").hidden=!["all","pending","users"].includes(tab);$("sf").hidden=tab!=="all";$("pager").hidden=true;
  if(tab==="add"){const w=el("div");w.append(el("p","ผลงานที่เพิ่มตรงนี้ขึ้นหน้าเว็บทันที (ในชื่อผู้ใช้ของคุณ) ไม่ต้องรออนุมัติ"));const m=el("div");w.append(m);up=Upload.mount(m,{user:()=>me,publish:true,onDone:load});L_.replaceChildren(w);return}
  if(tab==="stats"){const c=k=>D.subs.filter(s=>s.status===k).length,mb=D.subs.filter(s=>s.status!=="deleted").reduce((a,s)=>a+Number(s.size_mb||0),0),top=Object.entries(D.stats).sort((a,b)=>b[1]-a[1]).slice(0,10);
    const nameOf=k=>{const s=D.subs.find(x=>x.file_path===k);return s?s.name:k};
    L_.replaceChildren(el("h3","ภาพรวม"),el("p","สมาชิก "+D.users.length+" คน • ผลงาน: ขึ้นเว็บ "+c("approved")+" / รอตรวจ "+c("pending")+" / ไม่ผ่าน "+c("rejected")+" / ซ่อน "+c("deleted")),
      el("p","พื้นที่ไฟล์ที่ใช้ประมาณ "+mb.toFixed(1)+" MB (โควตา Supabase ฟรี 1 GB) • รายงานค้าง "+nr+" เรื่อง"),
      el("h3","ดาวน์โหลดสูงสุด"),...(top.length?top.map(([k,n],i)=>el("p",(i+1)+". "+nameOf(k)+" — "+n+" ครั้ง")):[el("p","ยังไม่มีข้อมูล")]),
      el("small","ยอดดาวน์โหลดนับจากการกดดาวน์โหลดบนหน้าเว็บ (ไม่ได้กันการกดซ้ำ 100%)"));return}
  if(tab==="users"){const rows=D.users.filter(u=>!q||u.username.toLowerCase().includes(q));pager(rows.length);
    L_.replaceChildren(...rows.slice(page*PAGE,page*PAGE+PAGE).map(u=>{const d=el("div",null,"it"),tx=el("div",null,"tx"),r=el("div",null,"r");
      tx.append(el("b",u.username+(u.banned?" 🚫 ถูกระงับ":"")),el("small",u.email_masked+" • สมัคร "+day(u.created_at)+" • "+u.subs+" ผลงาน"+(u.consented_at?" • ยอมรับเงื่อนไข "+day(u.consented_at):" • ไม่มีบันทึกการยอมรับเงื่อนไข")));
      r.append(btn(u.banned?"ปลดระงับ":"ระงับ",()=>run(async()=>{await api("/rest/v1/profiles?id=eq."+u.id,{method:"PATCH",body:{banned:!u.banned},headers:{Prefer:"return=minimal"}});await load()})),
        btn("ซ่อนผลงานทั้งหมด",()=>confirm("ซ่อนผลงานทั้งหมดของ "+u.username+" ? (กู้คืนได้)")&&rpc("admin_delete_user_subs",u.id)),
        btn("กู้คืนทั้งหมด",()=>rpc("admin_restore_user_subs",u.id)),
        btn("ส่งอีเมลรีเซ็ตรหัส",()=>run(async()=>{const em=await api("/rest/v1/rpc/admin_user_email",{method:"POST",body:{uid:u.id}});await api("/auth/v1/recover?redirect_to="+encodeURIComponent(new URL("account.html",location.href).href),{method:"POST",body:{email:em,...Lib.meta()}});Lib.done();say("📧 ส่งลิงก์รีเซ็ตรหัสให้ "+u.username+" แล้ว")})));
      tx.append(r);d.append(tx);return d}));return}
  if(tab==="reports"){L_.replaceChildren(...(D.reports.length?D.reports.map(r=>{const d=el("div",null,"it"),tx=el("div",null,"tx"),w=el("div",null,"r"),s=D.subs.find(x=>x.file_path===r.file_path&&x.status==="approved");
    tx.append(el("b",r.name||r.file_path),el("small",(rl[r.reason]||r.reason)+" • "+day(r.created_at)));if(r.message)tx.append(el("small","ข้อความ: "+r.message));
    if(s){w.append(btn("✏️ เปิดแก้ไข",()=>editDlg(s)),btn("🗑️ ซ่อนผลงานนี้",()=>confirm("ซ่อน "+s.name+" ? (กู้คืนได้)")&&patch(s.id,{status:"deleted",prev_status:"approved"})))}
    w.append(btn("✔️ ปิดเรื่อง",()=>run(async()=>{await api("/rest/v1/reports?id=eq."+r.id,{method:"DELETE",headers:{Prefer:"return=minimal"}});await load()})));
    tx.append(w);d.append(tx);return d}):[el("p","ไม่มีรายงาน 🎉")]));return}
  let rows=D.subs.filter(s=>tab==="all"?(!$("sf").value||s.status===$("sf").value):s.status==="pending");
  if(q)rows=rows.filter(s=>(s.name+" "+(s.owner_name||"")).toLowerCase().includes(q));pager(rows.length);
  L_.replaceChildren(...(rows.length?rows.slice(page*PAGE,page*PAGE+PAGE).map(s=>{
    const d=el("div",null,"it"),tx=el("div",null,"tx"),r=el("div",null,"r"),th=el("img",null,"th");th.alt="";th.loading="lazy";
    if(s.images&&s.images[0])th.src=pub(s.images[0]);else th.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='60'%3E%3Crect width='96' height='60' fill='%23888'/%3E%3Ctext x='48' y='38' font-size='26' text-anchor='middle'%3E📦%3C/text%3E%3C/svg%3E";
    tx.append(el("b",(s.pinned?"⭐ ":"")+s.name+" ("+typeName(s.type)+(s.category?" / "+catName(s.category):"")+")"),
      el("small",lab[s.status]+" • "+s.owner_name+" • v"+(s.version||"?")+" • "+(s.size_mb||"?")+" MB • รูป "+(s.images||[]).length+" • ดาวน์โหลด "+(D.stats[s.file_path]||0)+" • "+day(s.created_at)),el("small",s.description||""));
    if(s.replaces){const o=D.subs.find(x=>x.id===s.replaces);tx.append(el("small","🔁 อัปเดตของ: "+(o?o.name:"(ถูกลบแล้ว)"),"warn"))}
    if(s.reject_reason)tx.append(el("small","เหตุผลที่ปฏิเสธ: "+s.reject_reason));
    r.append(btn("⬇️ ดาวน์โหลด",()=>dl(s)),btn("✏️ แก้ไข",()=>editDlg(s)));
    if(s.status==="pending"||s.status==="rejected")r.append(btn("✅ อนุมัติ",()=>approve(s),"main"));
    if(s.status==="pending")r.append(btn("❌ ปฏิเสธ",()=>reject(s)));
    if(s.status==="approved")r.append(btn(s.pinned?"ถอนหมุด":"⭐ ปักหมุด",()=>patch(s.id,{pinned:!s.pinned})));
    if(s.status==="approved"||s.status==="rejected")r.append(btn("🗑️ ซ่อน",()=>confirm("ซ่อน "+s.name+" ? (กู้คืนได้)")&&patch(s.id,{status:"deleted",prev_status:s.status})));
    if(s.status==="deleted"){r.append(btn("♻️ กู้คืน",()=>patch(s.id,{status:s.prev_status||"pending",prev_status:null})),btn("🔥 ลบถาวร",()=>confirm("ลบ "+s.name+" ถาวร พร้อมไฟล์? กู้คืนไม่ได้")&&hardDel(s),"danger"))}
    tx.append(r);d.append(th,tx);return d}):[el("p","ไม่มีรายการ")]))}
$("q").oninput=()=>{page=0;draw()};$("sf").onchange=()=>{page=0;draw()};
$("out").onclick=()=>{Lib.setS(null);location.reload()};
if(top!==self){document.documentElement.style.display="none"}
(async()=>{try{await Lib.cfg();Lib.cap($("cap"));if(await Lib.restore())await after()}catch(e){say("❌ "+e.message)}})();
})();
