const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,chips=a=>`<div class="chips">${a.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>`;
// theme
const root=document.documentElement;let th=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark');
root.dataset.theme=th;$('#theme').onclick=()=>{th=th==='dark'?'light':'dark';root.dataset.theme=th;localStorage.setItem('theme',th)};
// nav
const secs=[['home','Home'],['about','About'],['skills','Skills'],['experience','Experience'],['education','Education'],['projects','Projects'],['research','Research'],['certifications','Certifications'],['contact','Contact']];
$('#menu').innerHTML=secs.map(([i,t])=>`<a href="#${i}">${t}</a>`).join('');
$('#burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
$('#menu').onclick=e=>{if(e.target.tagName==='A'){$('#menu').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')}};
$('#yr').textContent=new Date().getFullYear();
// content
$('#interests').innerHTML=['Artificial Intelligence','Machine Learning','Deep Learning','Natural Language Processing','Computer Vision','Generative AI','Python Development','Intelligent Applications'].map(x=>`<span class="chip">${x}</span>`).join('');
const skills={'Programming Languages':['Python','C++','Java','SQL'],'Computer Science':['Object-Oriented Programming (OOP)','Data Structures and Algorithms (DSA)'],'AI & Machine Learning':['Machine Learning','Deep Learning','CNN','Computer Vision','Model Evaluation'],'Frameworks & Libraries':['TensorFlow','PyTorch','Keras','Scikit-learn','Flask','FastAPI'],'Web Technologies':['HTML','CSS','JavaScript'],'Databases':['MySQL','ChromaDB'],'Developer Tools':['VS Code','Android Studio','Google Colab','Git','GitHub']};
$('#skillGrid').innerHTML=Object.entries(skills).map(([k,v])=>`<div class="card rv"><h3>${esc(k)}</h3>${chips(v)}</div>`).join('');
const exp=[['AI & Machine Learning Intern | DeepVision.AI','December 2025 – March 2026',['Assisted in data preprocessing, model training, and evaluation for AI/ML projects.','Worked with Python, Machine Learning, and Deep Learning techniques for practical applications.','Collaborated with teams to improve model performance and automate analytical workflows.']],
['AI & Machine Learning Bootcamp | DeepVision.AI','August 2025 – December 2025',['Completed intensive hands-on training in Artificial Intelligence, Machine Learning, and Deep Learning.','Built and evaluated models using Python, TensorFlow, PyTorch, and Computer Vision techniques.','Gained practical experience in data preprocessing, model optimization, and AI project development.']],
['AI/Deep Learning Bootcamp | Superior University','November 2024 – March 2025 · Lahore, Punjab',['Explored practical AI and Deep Learning applications using real-world objects and datasets.','Studied CNN, Mask R-CNN, and other deep learning architectures.','Learned about model optimization, implementation, and performance evaluation.']],
['Web Development Intern | Superior University','January 2024 – September 2024 · Lahore, Punjab',['Explored website structure, layout design, and front-end development.','Learned to develop user-friendly and visually engaging web interfaces.']]];
$('#expList').innerHTML=exp.map(([t,d,b])=>`<div class="card rv"><h3>${esc(t)}</h3><p class="muted">${esc(d)}</p>${li(b)}</div>`).join('');
// manual projects (k = keyword used to match a real GitHub repo; no link is shown unless one matches)
const P=[['Carelytics AI — Final Year Project','carelytics','Python, Flask, MySQL, TensorFlow, PyTorch, Tesseract OCR',['Developed an AI-powered healthcare application for medical report analysis and personalized health recommendations.','Implemented OCR to extract information from laboratory reports, CT scans, X-rays, and PDF documents.','Built backend functionality using Flask and MySQL, integrating AI/ML components for report analysis and health-related predictions.','Collaborated with team members to develop a healthcare web application with personalized diet and lifestyle recommendations.']],
['DocMind AI — Document-Grounded Knowledge Assistant','docmind','Python, FastAPI, React, ChromaDB, OpenAI API',['Developed a document question-answering application supporting PDF, TXT, and DOCX uploads.','Implemented document processing, text chunking, vector storage, similarity-based retrieval, and source references using ChromaDB.','Integrated optional OpenAI API support for AI-generated answers.']],
['AI Content Generation Studio','content','HTML, CSS, JavaScript, Google Gemini API',['Developed an AI-powered writing application for generating blogs, social media captions, scripts, and proposals.','Integrated Gemini API with customizable tone, length, audience, and content options.']],
['Modular Machine Learning Pipeline','pipeline','Python, Pandas, Scikit-learn, Matplotlib',['Developed a modular machine learning pipeline to predict Titanic passenger survival using multiple classification algorithms.','Implemented data preprocessing, feature engineering, GridSearchCV, and model evaluation using accuracy, precision, recall, and F1-score.']],
['Cats vs Dogs Image Classifier','catsvsdogs','Python, TensorFlow, Keras, MobileNetV2, Google Colab',['Developed an image classification model using transfer learning with MobileNetV2 to distinguish between cats and dogs.','Implemented image preprocessing, model training, evaluation, and single-image prediction.']],
['EduGuide AI — Smart Student Helpdesk Assistant','eduguide','React, JavaScript, Vite, OpenAI API',['Developed an AI-powered university helpdesk chatbot for student queries about admissions, fees, courses, scholarships, and academic services.','Implemented intent-based filtering, domain restrictions, conversation history, and an interactive user interface.']],
['Movie Recommendation System','movie','Python, Pandas, Scikit-learn, TF-IDF, Cosine Similarity',['Developed a content-based movie recommendation system using TF-IDF and cosine similarity to identify movies with similar genres.','Implemented movie searching, genre filtering, and similarity-based recommendations.']],
['NLP Preprocessing & Text Classification','nlp','Python, NLP, TF-IDF, Scikit-learn',['Developed an NLP pipeline using the IMDB movie review dataset for sentiment classification.','Applied text preprocessing, TF-IDF feature extraction, and Logistic Regression, Naive Bayes, and SVM classifiers.']],
['Fruit Classification','fruit','Python, PyTorch, Keras, CNN, Google Colab',['Developed a CNN-based image classification model to identify different fruit categories using a labeled image dataset.','Applied image preprocessing and model training to improve classification performance.']],
['AI-Based Client Clearance Recommendation System','clearance','Python, Pandas',['Developed a rule-based recommendation tool to suggest software platforms, features, and technology stacks based on client requirements.','Implemented clarification questions to collect additional information when project descriptions were incomplete.']],
['Language Translation Tool','translat','Python, Googletrans',['Developed a command-line application to translate user-provided text into selected target languages.','Implemented language selection, input validation, and translation error handling.']]];
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');let repos=[];
function drawProjects(){$('#projGrid').innerHTML=P.map(([t,k,tech,b])=>{const r=repos.find(x=>norm(x.name).includes(k));
return `<article class="card rv"><h3>${esc(t)}</h3>${chips(tech.split(', '))}${li(b)}<div class="btns">${r?`<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">View on GitHub</a>`:''}${r&&r.demo?`<a class="btn pri" href="${esc(r.demo)}" target="_blank" rel="noopener">Live Demo</a>`:''}</div></article>`}).join('');observe()}
// github repos
function drawRepos(){const q=$('#q').value.toLowerCase(),l=$('#lang').value,s=$('#sort').value;
const a=repos.filter(r=>(!l||r.language===l||r.topics.includes(l))&&(!q||[r.name,r.description,r.language,...r.topics].join(' ').toLowerCase().includes(q)))
.sort((x,y)=>s==='stars'?(y.stars+y.forks)-(x.stars+x.forks)||new Date(y.updated)-new Date(x.updated):new Date(y.updated)-new Date(x.updated));
$('#repoGrid').innerHTML=a.length?a.map(r=>`<article class="card rv in"><h3>${esc(r.name)}</h3><p class="muted">${esc(r.description||'No description provided.')}</p>${chips([r.language,...r.topics].filter(Boolean))}<p class="muted">★ ${r.stars} · ⑂ ${r.forks} · Updated ${new Date(r.updated).toLocaleDateString()}</p><div class="btns"><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">View on GitHub</a>${r.demo?`<a class="btn pri" href="${esc(r.demo)}" target="_blank" rel="noopener">Live Demo</a>`:''}</div></article>`).join(''):'<p class="muted">No repositories match.</p>'}
['q','lang','sort'].forEach(i=>$('#'+i).addEventListener('input',drawRepos));
fetch('/api/repos').then(r=>r.ok?r.json():Promise.reject()).then(d=>{repos=d;
[...new Set(d.flatMap(r=>[r.language,...r.topics]).filter(Boolean))].sort().forEach(x=>$('#lang').insertAdjacentHTML('beforeend',`<option>${esc(x)}</option>`));drawProjects();drawRepos()})
.catch(()=>{$('#repoGrid').innerHTML='<p class="muted">Repositories are temporarily unavailable. See <a href="https://github.com/umershahid8901-sup" target="_blank" rel="noopener">GitHub</a>.</p>'});
// reveal + active nav
let io;function observe(){io=io||new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});document.querySelectorAll('.rv:not(.in)').forEach(n=>io.observe(n))}
observe();drawProjects();const so=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+x.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section').forEach(s=>so.observe(s));
// typing
const T=['Aspiring AI Engineer','Machine Learning Developer','Python Developer'],el=$('#type');
if(matchMedia('(prefers-reduced-motion:reduce)').matches)el.textContent=T.join(' | ');else{let i=0,c=0,d=false;(function t(){const w=T[i];c+=d?-1:1;el.textContent=w.slice(0,c);if(!d&&c===w.length){d=true;return setTimeout(t,1400)}if(d&&c===0){d=false;i=(i+1)%T.length}setTimeout(t,d?35:70)})()}
// avatar fallback: profile.webp is optional, show the initials avatar until a photo is added
const avatar=$('.avatar');
if(avatar){const fallback=()=>{if(!avatar.naturalWidth)avatar.src='avatar.svg'};avatar.addEventListener('error',fallback);if(avatar.complete)fallback()}
window.addEventListener('load',()=>$('#loader').classList.add('off'));
// contact
$('#form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,st=$('#status'),b=$('#send');if(b.disabled)return;
if(!f.checkValidity()){st.className='err';st.textContent='Please complete all fields with valid details.';return}
b.disabled=true;b.textContent='Sending…';st.className='';st.textContent='';
try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});const j=await r.json();
if(!r.ok)throw new Error(j.error);st.className=j.delivery==='emailed'?'ok':'warn';st.textContent=j.message||'Your message was saved.';f.reset()}
catch(x){st.className='err';st.textContent=x.message||'Something went wrong. Please try again.'}
b.disabled=false;b.textContent='Send Message'});
