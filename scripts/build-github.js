const fs=require('node:fs');
const path=require('node:path');
const {readUsers,readWorkItems}=require('./xlsx-store');
const root=path.resolve(__dirname,'..'),site=path.join(root,'_site');
const defaultCategories=['Road marking','Signage','Traffic signal','Road safety','Maintenance','Installation'];
const defaultProjects=['General'];
const defaultStatuses=['Completed','In progress','Ongoing','Postponed','Paused','Paused due to no materials','Stopped'];
function copyTree(from,to){fs.mkdirSync(to,{recursive:true});for(const ent of fs.readdirSync(from,{withFileTypes:true})){const src=path.join(from,ent.name),dst=path.join(to,ent.name);if(ent.isDirectory())copyTree(src,dst);else fs.copyFileSync(src,dst)}}
if(!fs.existsSync(path.join(root,'Form.xlsx')))throw new Error('Form.xlsx is required to build the published field log.');
if(!fs.existsSync(path.join(root,'users.xlsx')))throw new Error('users.xlsx is required to build the published login list.');
fs.rmSync(site,{recursive:true,force:true});fs.mkdirSync(site,{recursive:true});
for(const name of ['index.html','form.html','users.html','categories.html','projects.html','locations.html'])fs.copyFileSync(path.join(root,name),path.join(site,name));
for(const name of ['style','scripts','assets'])copyTree(path.join(root,name),path.join(site,name));
if(fs.existsSync(path.join(root,'uploads')))copyTree(path.join(root,'uploads'),path.join(site,'uploads'));
const items=readWorkItems(path.join(root,'Form.xlsx')).map(item=>({...item,media:item.media.map(m=>({...m,url:m.url.replace(/^\//,'')}))}));
let savedCategories=[];try{savedCategories=JSON.parse(fs.readFileSync(path.join(root,'data','categories.json'),'utf8'))}catch{}
let hiddenCategoryNames=[];try{hiddenCategoryNames=JSON.parse(fs.readFileSync(path.join(root,'data','hidden-categories.json'),'utf8'))}catch{}
const hiddenCategories=new Set(hiddenCategoryNames);
const categories=[...new Set([...defaultCategories,...savedCategories,...items.map(x=>x.category).filter(Boolean)])].filter(name=>!hiddenCategories.has(name));
let savedProjects=[];try{savedProjects=JSON.parse(fs.readFileSync(path.join(root,'data','projects.json'),'utf8'))}catch{}
const projects=[...new Set([...defaultProjects,...savedProjects,...items.map(x=>x.project||'General').filter(Boolean)])];
let savedLocations=[];try{savedLocations=JSON.parse(fs.readFileSync(path.join(root,'data','locations.json'),'utf8'))}catch{}
const locations=[...new Set([...savedLocations,...items.map(x=>x.location).filter(Boolean)])];
let savedStatuses=[];try{savedStatuses=JSON.parse(fs.readFileSync(path.join(root,'data','statuses.json'),'utf8'))}catch{}
const statuses=[...new Set([...defaultStatuses,...savedStatuses,...items.map(x=>x.status).filter(Boolean)])];
fs.writeFileSync(path.join(site,'site-data.json'),JSON.stringify({generatedAt:new Date().toISOString(),categories,projects,locations,statuses,items},null,2));
const users=readUsers(path.join(root,'users.xlsx')).map(({username,password,name,level,role})=>({username,password,name,level,role}));
fs.writeFileSync(path.join(site,'users.json'),JSON.stringify(users,null,2));
console.log(`Built ${items.length} work records and ${users.length} account entries into _site.`);
