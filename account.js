"use strict";
(()=>{
const {$,el,btn,L,say,day,api,run,typeName,catName,pub}=Lib;
Lib.L.store=localStorage;
const CONSENT_VER="2026-12-01";
let U=null,mode="in",rec=null,up=null,statN={};
const lab={pending:"⏳ รอตรวจ",approved:"✅ ขึ้นเว็บแล้ว",rejected:"❌ ไม่ผ่าน",deleted:"🗑️ ถูกซ่อนโดยผู้ดูแล"};
function mark(){$("tin").className=mode==="in"?"main":"";$("tup").className=mode==="up"?"main":"";$("nmw").hidden=$("consent").hidden=mode!=="up";
  $("go").textContent=mode==="in"?"เข้าสู่ระบบ":"สมัครสมาชิก";$("pw").autocomplete=mode==="in"?"current-password":"new-password"}
$("tin").onclick=()=>{mode="in";mark()};$("tup").onclick=()=>{mode="up";mark()};mark();
$("eye").onclick=()=>{const p=$("pw");p.type=p.type==="password"?"text":"password"};
$("go").onclick=()=>run(async()=>{
  const email=$("em").value.trim(),pw=$("pw").value;
  if(!/^\S+@\S+\.\S+$/.test(email))throw new Error("กรอกอีเมลให้ถูกต้อง");
  if(mode==="up"){
    const un=$("nm").value.trim();
    if(!/^[A-Za-z0-9_฀-๙]{3,20}$/.test(un))throw new Error("ชื่อผู้ใช้ 3-20 ตัว (ตัวอักษร ตัวเลข _)");
    if(pw.length<10||!/\d/.test(pw)||!/[A-Za-z฀-๿]/.test(pw))throw new Error("รหัสผ่านอย่างน้อย 10 ตัว มีทั้งตัวอักษรและตัวเลข");
    if(!$("agree").checked)throw new Error("ติ๊กยอมรับเงื่อนไขและนโยบายความเป็นส่วนตัวก่อน");
    const free=await api("/rest/v1/rpc/username_free",{method:"POST",body:{u:un}}).catch(()=>true);if(free===false)throw new Error("ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น");
    await api("/auth/v1/signup?redirect_to="+encodeURIComponent(location.origin+location.pathname),{method:"POST",body:{email,password:pw,data:{username:un,consent:CONSENT_VER},...Lib.meta()}})
      .catch(e=>{throw new Error(/database error/i.test(e.message)?"สมัครไม่ได้ ชื่อผู้ใช้อาจซ้ำหรือไม่ถูกต้อง ลองเปลี่ยนชื่อผู้ใช้":e.message)});
    Lib.done();$("pw").value="";$("resend").hidden=false;return say("📧 ส่งอีเมลยืนยันแล้ว กดลิงก์ในอีเมล (ดูในสแปมด้วย) แล้วกลับมาเข้าสู่ระบบ")}
  Lib.setS(await api("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password:pw,...Lib.meta()}}));Lib.done();$("pw").value="";await enter()});
$("resend").onclick=()=>run(async()=>{const email=$("em").value.trim();if(!email)throw new Error("ใส่อีเมลก่อน");
  await api("/auth/v1/resend",{method:"POST",body:{type:"signup",email,...Lib.meta()}});Lib.done();say("📧 ส่งอีเมลยืนยันอีกครั้งแล้ว")});
$("forgot").onclick=()=>run(async()=>{const email=$("em").value.trim();if(!email)throw new Error("ใส่อีเมลก่อน");
  await api("/auth/v1/recover?redirect_to="+encodeURIComponent(location.origin+location.pathname),{method:"POST",body:{email,...Lib.meta()}});Lib.done();say("📧 ถ้ามีบัญชีนี้ จะส่งลิงก์ตั้งรหัสใหม่ไปให้")});
$("setpw").onclick=()=>run(async()=>{const p=$("np").value;if(p.length<10||!/\d/.test(p))throw new Error("รหัสผ่านอย่างน้อย 10 ตัว มีตัวเลข");
  await api("/auth/v1/user",{method:"PUT",body:{password:p},token:rec});rec=null;$("newpw").hidden=true;$("auth").hidden=false;say("✅ ตั้งรหัสใหม่แล้ว เข้าสู่ระบบได้เลย")});
$("out").onclick=()=>{Lib.setS(null);location.reload()};
$("del").onclick=()=>run(async()=>{
  const t=prompt("ยืนยันการลบบัญชีถาวร พิมพ์ชื่อผู้ใช้ของคุณ ("+U.username+") เพื่อยืนยัน");if(t!==U.username)return say("ยกเลิกแล้ว (ชื่อไม่ตรง)");
  await Lib.ensure();
  const rows=await api("/rest/v1/submissions?user_id=eq."+U.id+"&select=id,file_path,images");
  await api("/rest/v1/submissions?user_id=eq."+U.id,{method:"DELETE",headers:{Prefer:"return=minimal"}});
  await Lib.removeObjs("files",rows.map(r=>r.file_path));
  await Lib.removeObjs("covers",rows.flatMap(r=>r.images||[]));
  await api("/rest/v1/rpc/delete_my_account",{method:"POST",body:{}});
  Lib.setS(null);alert("ลบบัญชีและข้อมูลของคุณแล้ว");location.reload()});
async function enter(){
  await Lib.ensure();const au=await api("/auth/v1/user");
  const pr=await api("/rest/v1/profiles?id=eq."+au.id+"&select=username,banned");
  U={id:au.id,email:au.email,username:(pr[0]&&pr[0].username)||"",banned:!!(pr[0]&&pr[0].banned)};
  $("who").textContent="บัญชี: "+U.username+" ("+U.email+")"+(U.banned?" — 🚫 บัญชีถูกระงับ ส่งผลงานไม่ได้":"");
  $("auth").hidden=true;$("panel").hidden=false;
  up=Upload.mount($("up"),{user:()=>U,onDone:mine});$("up").hidden=U.banned;
  await mine();say("✅ พร้อมใช้งาน")}
async function mine(){
  const r=await api("/rest/v1/submissions?user_id=eq."+U.id+"&select=id,name,type,category,version,minver,description,video,images,file_path,filename,size_mb,status,reject_reason,created_at&order=created_at.desc");
  try{const st=await api("/rest/v1/stats?select=key,n&limit=3000");statN=Object.fromEntries(st.map(x=>[x.key,x.n]))}catch(e){}
  $("mine").replaceChildren(...(r.length?r.map(x=>{
    const d=el("div",null,"it"),tx=el("div",null,"tx"),th=el("img",null,"th");th.alt="";if(x.images&&x.images[0])th.src=pub(x.images[0]);else th.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='60'%3E%3Crect width='96' height='60' fill='%23888'/%3E%3Ctext x='48' y='38' font-size='26' text-anchor='middle'%3E📦%3C/text%3E%3C/svg%3E";
    tx.append(el("b",x.name+" ("+typeName(x.type)+")"),el("small",lab[x.status]+" • "+day(x.created_at)+" • "+(x.size_mb||"?")+" MB"+(x.status==="approved"?" • ดาวน์โหลด "+(statN[x.file_path]||0)+" ครั้ง":"")));
    if(x.status==="rejected"&&x.reject_reason)tx.append(el("small","เหตุผล: "+x.reject_reason,"warn"));
    const r2=el("div",null,"r");
    if(x.status==="pending"||x.status==="rejected")r2.append(btn("✏️ แก้ไข / ส่งใหม่",()=>up.edit(x)));
    if(x.status==="approved")r2.append(btn("🔁 ส่งอัปเดต",()=>up.update(x)));
    r2.append(btn(x.status==="approved"?"🗑️ ถอนออกจากเว็บ":"🗑️ ลบ",()=>confirm((x.status==="approved"?"ถอนและลบไฟล์ของ \"":"ลบ \"")+x.name+"\" ถาวร?")&&run(async()=>{await Lib.ensure();await api("/rest/v1/submissions?id=eq."+x.id,{method:"DELETE",headers:{Prefer:"return=minimal"}});await Lib.removeObjs("files",[x.file_path]);await Lib.removeObjs("covers",x.images);await mine();say("🗑️ ลบแล้ว")}),"danger"));
    tx.append(r2);d.append(th,tx);return d}):[el("p","ยังไม่มีผลงาน")]))}
const hp=new URLSearchParams(location.hash.slice(1));
if(hp.get("type")==="recovery"&&hp.get("access_token")){rec=hp.get("access_token");history.replaceState(null,"",location.pathname);$("auth").hidden=true;$("newpw").hidden=false}
else if(hp.get("error_description")){say("❌ "+decodeURIComponent(hp.get("error_description")).replace(/\+/g," "));history.replaceState(null,"",location.pathname)}
(async()=>{try{await Lib.cfg();Lib.cap($("cap"));if(!rec&&await Lib.restore())await enter()}catch(e){say("❌ "+e.message)}})();
})();
