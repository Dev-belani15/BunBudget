const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const cats = [
 ['Food','🍔','#ffb55c'],['Travel','🚕','#568fed'],['Shopping','🛍️','#fa819f'],
 ['Bills','🧾','#8d68ef'],['Fun','🎬','#39c6a4'],['Other','📦','#9eabc2']
]
const pad = n => String(n).padStart(2,'0')
const dateKey = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const today = () => dateKey(new Date())
let displayedDay = today()
let month = displayedDay.slice(0,7)
const key = 'bunbudget.v1'
const fresh = currency => ({currency,limits:{},entries:[]})
const example = fresh('INR')
example.limits[month] = 3000000
example.entries = ['Lunch','Cab ride','Groceries','Movie tickets','Electricity','New shoes','Train pass','Dining out'].map((note,id)=>({
 note,id,cat:[0,1,0,4,3,2,1,0][id],amount:[320,180,2340,650,3500,2690,1570,1100][id]*100,
 date:month+'-'+pad(Math.max(1,new Date().getDate()-Math.floor(id/2)))
}))
const currencies=['INR','USD','EUR','GBP','CAD','AUD','PHP','SGD','AED','BDT','PKR']
const validAmount = cents => Number.isSafeInteger(cents) && cents>0 && cents<=99999999900
function readTracker(raw){
 if(raw===null)return example
 const saved=JSON.parse(raw)
 if(!currencies.includes(saved.currency) || !saved.limits || typeof saved.limits!=='object' ||
    Array.isArray(saved.limits) || !Object.values(saved.limits).every(validAmount) ||
    !Array.isArray(saved.entries))throw new Error('Invalid budget')
 const ids=new Set()
 for(const item of saved.entries){
  const date=new Date(item.date+'T12:00')
  if(!Number.isSafeInteger(item.id) || ids.has(item.id) || !validAmount(item.amount) ||
     !Number.isInteger(item.cat) || !cats[item.cat] || typeof item.note!=='string' ||
     !Number.isFinite(date.getTime()) || dateKey(date)!==item.date)throw new Error('Invalid expense')
  ids.add(item.id)
 }
 return saved
}
let snapshot, data
function loadTracker(){
 try{
  snapshot=localStorage.getItem(key)
  data=readTracker(snapshot)
  render()
 }catch{
  $('setup').hidden=true
  document.querySelector('main').innerHTML='<section class="panel"><h2>Could not open your budget</h2><p>Check storage access and try again. Your saved data has been left in place.</p><button id="retry">Retry</button></section>'
  $('retry').onclick=()=>location.reload()
 }
}
const demo = () => data === example
const money = cents => (cents/100).toLocaleString(data.currency==='INR'?'en-IN':'en-US',{style:'currency',currency:data.currency,minimumFractionDigits:cents%100?2:0})
const escapeText = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icon = c => '<i style="background:'+c[2]+'26">'+c[1]+'</i>'
const entries = () => data.entries.filter(e=>e.date<=displayedDay && e.date.slice(0,7)===month).sort((a,b)=>b.date.localeCompare(a.date))
const futureEntries = () => data.entries.filter(e=>e.date>displayedDay).sort((a,b)=>a.date.localeCompare(b.date))
function save(next,period=month){
 try {
  if(localStorage.getItem(key)!==snapshot){
   dialog.close()
   loadTracker()
   alert('Your budget changed in another window. Review the latest entries and try again.')
   return
  }
  const raw=JSON.stringify(next)
  localStorage.setItem(key,raw)
  snapshot=raw
 }
 catch {alert('Cannot save on this device. Check available storage.');return}
 data=next
 month=period
 dialog.close()
 render()
}
function list(target,items){
 target.innerHTML=items.length?'':'<p>Tap a category to add your first expense.</p>'
 items.forEach(e=>{
  const row=document.createElement('button')
  row.type='button'
  row.className='item'
  const day=new Date(e.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:e.date>displayedDay?'numeric':undefined})
  row.innerHTML=icon(cats[e.cat])+'<span>'+escapeText(e.note||cats[e.cat][0])+'<small>'+cats[e.cat][0]+' · '+(e.date===today()?'Today':day)+'</small></span>−'+money(e.amount)
  row.onclick=()=>expense(e.cat,e)
  target.append(row)
 })
}
function render(){
 displayedDay=today()
 const planning=month>displayedDay.slice(0,7)
 $('activity').hidden=planning
 $('planning').hidden=!planning
 const pending=futureEntries().length
 $('review').hidden=!pending
 $('review').innerHTML=pending?`<button id="correct">Review ${pending} future-dated expense${pending===1?'':'s'} →</button>`:''
 if(pending)$('correct').onclick=()=>{
  openForm('Check expense dates','<p>These entries are excluded from spending until their dates arrive. Tap an entry to correct or delete it.</p><div id="pending"></div>')
  list($('pending'),futureEntries())
 }
 const limit=data.limits[month]
 $('period').textContent=new Date(month+'-01T12:00').toLocaleDateString('en-US',{month:'long',year:'numeric'})
 $('setup').textContent=limit&&!demo()?'Edit budget':'Set budget'
 $('mode').hidden=planning && demo()
 $('mode').innerHTML=demo()?'Sample data <button id="start">Start my budget →</button>':'Saved on this device'
 if(demo())$('start').onclick=budget
 if(planning){
  const startDate=new Date(month+'-01T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
  $('hero').innerHTML=`<img src="bun.svg" alt="">Monthly budget
   <h1>${limit?money(limit):'Not set'}</h1>`
  $('opens').textContent='You can set a budget now and start recording expenses on '+startDate+'.'
  return
 }
 const items=entries()
 const sums=cats.map((_,i)=>items.reduce((s,e)=>s+(e.cat===i?e.amount:0),0))
 const spent=sums.reduce((s,n)=>s+n,0)
 const ratio=limit?spent/limit:0
 $('hero').innerHTML=`<img src="bun.svg" alt="">${demo()?'<span class="sample">Sample</span> ':''}${limit?(spent>limit?'Over budget':'Left to spend'):'Total spent'}
 <h1>${money(limit?Math.abs(limit-spent):spent)}</h1>
 ${limit?Math.round(ratio*100)+'% used':'<button id="setNow">Set monthly budget</button>'}
 <div class="bar"><div style="width:${Math.min(100,ratio*100)}%"></div></div>
 <div class="line"><span>${money(spent)} spent</span><span>${limit?money(limit)+' budget':'No limit'}</span></div>`
 if(!limit)$('setNow').onclick=budget
 let start=0,segments=[],legend=''
 sums.forEach((sum,i)=>{
  if(!sum)return
  const end=start+sum/spent*100
  segments.push(cats[i][2]+' '+start+'% '+end+'%')
  start=end
  legend+=`<div class="line"><div class="dot" style="background:${cats[i][2]}"></div><span>${cats[i][0]}</span><b>${money(sum)}</b></div>`
 })
 $('chart').innerHTML=spent?`<div class="ring" style="background:conic-gradient(${segments.join(',')})"><div><small>Spent</small><b>${money(spent)}</b></div></div><div class="legend">${legend}</div>`:'<p>No spending this month</p>'
 list($('rows'),items.slice(0,4))
 $('more').hidden=items.length<=4
}
function openForm(title,body,submit,action){
 $('editor').innerHTML=`<div class="heading"><h2>${title}</h2><button type="button" aria-label="Close" id="close">✕</button></div>${body}${submit?'<button class="primary">'+submit+'</button>':''}`
 $('close').onclick=()=>dialog.close()
 $('editor').onsubmit=event=>{
  event.preventDefault()
  if(!dialog.open)return
  const values=Object.fromEntries(new FormData($('editor')))
  if('amount' in values){
   const cents=Math.round(Number(values.amount)*100)
   if(!validAmount(cents) || cents/100!==Number(values.amount)){
    const field=$('editor').elements.amount
    field.setCustomValidity('Enter a positive amount with up to two decimal places.')
    field.oninput=()=>field.setCustomValidity('')
    field.reportValidity()
    return
   }
   values.cents=cents
  }
  action?.(values)
 }
 if(!dialog.open)dialog.showModal()
 $('editor').querySelector('input')?.focus()
}
const amountField = value => `<label>Amount (<span id="unit">${data.currency}</span>)<input autofocus required type="number" inputmode="decimal" name="amount" placeholder="0.00" min="0.01" max="999999999" step=".01" value="${value?value/100:''}"></label>`
function budget(){
 openForm('Monthly budget',`<p>${$('period').textContent}</p>${amountField(demo()?0:data.limits[month])}
 <label>Currency for all months<select name="currency">${currencies.map(c=>'<option '+(c===data.currency?'selected':'')+'>'+c+'</option>').join('')}</select></label>
 <p>${demo()?'Saving starts your own tracker without sample expenses.':'Changing currency keeps the same numbers across all months.'}</p>`,'Save budget',v=>{
  const source=demo()?fresh(v.currency):data
  save({...source,currency:v.currency,limits:{...source.limits,[month]:v.cents}})
 })
 $('editor').elements.currency.onchange=event=>$('unit').textContent=event.target.value
}
function expense(index=0,entry){
 const now=today()
 if(!entry && month>now.slice(0,7))return
 if(entry&&demo()){
  openForm('Sample expense','<p>Start your own budget to record and edit expenses.</p>','Set budget',budget)
  return
 }
 openForm(entry?'Edit expense':'Add expense',`${amountField(entry?.amount)}
 <label>Category<select name="cat">${cats.map(([name,emoji],i)=>`<option value="${i}" ${index===i?'selected':''}>${emoji} ${name}</option>`).join('')}</select></label>
 <label>Note (optional)<input name="note" maxlength="70" placeholder="What was it for?" value="${escapeText(entry?.note||'')}"></label>
 <label>Date<input required type="date" name="date" min="1900-01-01" max="${now}" aria-describedby="dateError" value="${entry?.date||(now.startsWith(month)?now:month+'-01')}"></label>
 <p id="dateError" role="alert" hidden>Choose today or an earlier date.</p>
 ${demo()?'<p>Saving starts your own tracker without sample expenses.</p>':''}`,entry?'Save changes':'Save expense',v=>{
  if(!checkDate() || !v.date || v.date>today())return
  const next=demo()?fresh(data.currency):{...data,entries:[...data.entries]}
  let id=entry?.id??Date.now()
  while(!entry && next.entries.some(e=>e.id===id))id++
  const item={id,cat:Number(v.cat),amount:v.cents,date:v.date,note:v.note.trim()}
  if(entry)next.entries[next.entries.findIndex(e=>e.id===entry.id)]=item
  else next.entries.unshift(item)
  save(next,item.date.slice(0,7))
 })
 const dateInput=$('editor').elements.date
 function checkDate(){
  dateInput.max=today()
  const future=dateInput.value>dateInput.max
  $('dateError').hidden=!future
  return !future && dateInput.validity.valid
 }
 dateInput.oninput=checkDate
 dateInput.oninvalid=checkDate
 checkDate()
 if(entry){
  const remove=document.createElement('button')
  remove.type='button'
  remove.className='danger'
  remove.textContent='Delete expense'
  remove.onclick=()=>openForm('Delete expense?',`<p>${money(entry.amount)} · ${cats[index][0]}</p>`,'Delete',()=>save({...data,entries:data.entries.filter(e=>e.id!==entry.id)}))
  $('editor').append(remove)
 }
}
cats.forEach((c,i)=>{
 const b=document.createElement('button')
 b.innerHTML=icon(c)+c[0]
 b.onclick=()=>expense(i)
 $('quick').append(b)
})
function shift(delta){
 const d=new Date(month+'-01T12:00')
 d.setMonth(d.getMonth()+delta)
 if(d.getFullYear()<1900||d.getFullYear()>9999)return
 month=dateKey(d).slice(0,7)
 render()
}
$('prev').onclick=()=>shift(-1)
$('next').onclick=()=>shift(1)
$('current').onclick=()=>{
 month=today().slice(0,7)
 render()
}
$('add').onclick=()=>expense()
$('setup').onclick=budget
$('more').onclick=()=>{
 openForm('All expenses','<div id="history"></div>')
 list($('history'),entries())
}
// Refresh date limits after midnight, including when the phone wakes up.
function refreshDay(){
 if(!document.getElementById('period'))return
 const now=today()
 if(now===displayedDay)return
 if(dialog.open){
  const field=$('editor').elements.date
  if(field)field.oninput()
  return
 }
 if(month===displayedDay.slice(0,7))month=now.slice(0,7)
 render()
}
dialog.addEventListener('close',refreshDay)
document.addEventListener('visibilitychange',refreshDay)
window.addEventListener('focus',refreshDay)
setInterval(refreshDay,30000)
window.addEventListener('storage',event=>{
 if((event.key===key || event.key===null) && !dialog.open && $('period'))loadTracker()
})
loadTracker()

