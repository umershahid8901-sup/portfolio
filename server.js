require('dotenv').config();
const express=require('express'),helmet=require('helmet'),rateLimit=require('express-rate-limit'),nodemailer=require('nodemailer'),path=require('path'),fs=require('fs'),Database=require('better-sqlite3');
const app=express(),E=process.env,USER=E.GITHUB_USER||'umershahid8901-sup',TTL=(+E.CACHE_MINUTES||10)*60000;
app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],imgSrc:["'self'","data:"],styleSrc:["'self'"],scriptSrc:["'self'"],connectSrc:["'self'"]}}}));
app.use(express.json({limit:'20kb'}));
app.use(express.static(path.join(__dirname,'public'),{maxAge:'1h',setHeaders(res,filePath){
  if(['.html','.js','.css'].includes(path.extname(filePath)))res.setHeader('Cache-Control','no-cache');
}}));

const dataDir=path.join(__dirname,'data');
fs.mkdirSync(dataDir,{recursive:true});
const db=new Database(path.join(dataDir,'contact-messages.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  delivery_status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);
const saveContact=db.prepare('INSERT INTO contact_messages (name,email,subject,message,delivery_status) VALUES (?,?,?,?,?)');
const updateDelivery=db.prepare('UPDATE contact_messages SET delivery_status=? WHERE id=?');

// ---- GitHub (server-side, cached, stale-on-error) ----
let cache={at:0,data:null};
app.get('/api/repos',async(_q,res)=>{
  if(cache.data&&Date.now()-cache.at<TTL)return res.json(cache.data);
  try{
    const h={'User-Agent':'portfolio','Accept':'application/vnd.github+json'};
    if(E.GITHUB_TOKEN)h.Authorization='Bearer '+E.GITHUB_TOKEN;
    const r=await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated&type=owner`,{headers:h});
    if(!r.ok)throw new Error('GitHub '+r.status);
    const data=(await r.json()).filter(x=>!x.private&&!x.fork).map(x=>({name:x.name,description:x.description,url:x.html_url,language:x.language,topics:x.topics||[],stars:x.stargazers_count,forks:x.forks_count,updated:x.pushed_at||x.updated_at,demo:x.homepage||null}));
    cache={at:Date.now(),data};res.json(data);
  }catch(e){ if(cache.data)return res.json(cache.data); res.status(502).json({error:'GitHub unavailable'}); }
});

// ---- Contact form ----
const lim=rateLimit({windowMs:15*60000,max:5,standardHeaders:true,legacyHeaders:false,message:{error:'Too many messages. Try again later.'}});
const contactTo=E.CONTACT_TO||'umershahid8901@gmail.com';
const mailConfigured=Boolean(E.SMTP_USER&&E.SMTP_PASS);
const tx=mailConfigured?nodemailer.createTransport({service:'gmail',auth:{user:E.SMTP_USER,pass:E.SMTP_PASS}}):null;
if(!mailConfigured)console.warn('Contact email is disabled. Set SMTP_USER and SMTP_PASS in .env.');
const clean=(s,n)=>String(s||'').replace(/[\r\n]+/g,' ').trim().slice(0,n);
app.post('/api/contact',lim,async(req,res)=>{
  const b=req.body||{};
  if(b.website)return res.json({ok:true}); // honeypot
  const name=clean(b.name,100),email=clean(b.email,150),subject=clean(b.subject,150),message=String(b.message||'').trim().slice(0,4000);
  if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)||subject.length<3||message.length<10)return res.status(400).json({error:'Please complete all fields correctly.'});
  let id;
  try{id=saveContact.run(name,email,subject,message,'pending').lastInsertRowid}
  catch(e){console.error('contact database error',e.message);return res.status(500).json({error:`Message could not be saved. Please email ${contactTo} directly.`})}
  if(!tx){
    try{updateDelivery.run('not_configured',id)}catch(e){console.error('contact status update error',e.message)}
    return res.status(202).json({ok:true,delivery:'saved',message:`Your message was saved, but email is not configured. Please email ${contactTo} directly.`});
  }
  try{
    const info=await tx.sendMail({from:`"Portfolio Contact" <${E.SMTP_USER}>`,to:contactTo,replyTo:`"${name.replace(/"/g,'')}" <${email}>`,
      subject:`[Portfolio] ${subject}`,text:`Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`});
    if(!info.accepted||!info.accepted.length)throw new Error('Mail server did not accept the recipient');
  }catch(e){
    console.error('mail error',e.message);
    try{updateDelivery.run('failed',id)}catch(dbError){console.error('contact status update error',dbError.message)}
    return res.status(202).json({ok:true,delivery:'saved',message:`Your message was saved, but email delivery failed. Please email ${contactTo} directly.`});
  }
  try{updateDelivery.run('emailed',id)}catch(e){console.error('contact status update error',e.message)}
  res.json({ok:true,delivery:'emailed',message:'Your message was accepted for email delivery.'});
});
app.listen(E.PORT||3000,()=>console.log('Running on port '+(E.PORT||3000)));
