const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { JSDOM } = require('jsdom')

const html = fs.readFileSync('www/index.html','utf8')
const script = fs.readFileSync('www/app.js','utf8')
const key = 'bunbudget.v1'

function tracker(t, {day='2026-12-26', entries=[],raw}={}) {
  const dom = new JSDOM(html, {url:'https://local.test',runScripts:'outside-only'})
  const {window} = dom
  t.after(()=>window.close())
  window.structuredClone = structuredClone
  window.HTMLDialogElement.prototype.showModal = function(){ this.open=true }
  window.HTMLDialogElement.prototype.close = function(){ this.open=false }
  window.Date = class extends Date {
    constructor(...args){super(...(args.length ? args : [day+'T00:05:00']))}
  }
  window.localStorage.setItem(key,raw??JSON.stringify({
    currency:'INR',limits:{'2026-12':100000},
    entries:entries.map((date,id)=>({id,date,cat:0,note:'Lunch',amount:2500}))
  }))
  window.eval(script)
  const find = selector=>window.document.querySelector(selector)
  const form = find('form')
  return {
    window,find,form,read:()=>JSON.parse(window.localStorage.getItem(key)),
    click:selector=>find(selector).click(),
    changeDay(value){
      day=value
      window.document.dispatchEvent(new window.Event('visibilitychange'))
    }
  }
}

test('unreadable storage leaves the original data intact',t=>{
  const {window,find}=tracker(t,{raw:'{"entries":'})
  assert.ok(find('#retry'))
  assert.equal(window.localStorage.getItem(key),'{"entries":')
})

test('another window cannot silently overwrite a newer budget',t=>{
  const {window,click,form,read}=tracker(t)
  click('#setup')
  form.elements.amount.value='52'
  const newer=read()
  newer.limits['2026-12']=7000
  window.localStorage.setItem(key,JSON.stringify(newer))
  let message=''
  window.alert=text=>message=text
  click('form .primary')
  assert.deepEqual(read(),newer)
  assert.match(message,/another window/)
})

test('budget currency updates immediately and decimal totals stay accurate',t=>{
  const {window,click,form,find}=tracker(t)
  click('#setup')
  form.elements.currency.value='USD'
  form.elements.currency.dispatchEvent(new window.Event('change'))
  assert.equal(find('#unit').textContent,'USD')
  form.elements.amount.value='100.20'
  click('form .primary')
  click('#add')
  form.elements.amount.value='0.29'
  click('form .primary')
  assert.equal(find('h1').textContent,'$99.91')
})

test('a failed write preserves both the old balance and the open form',t=>{
  const {window,click,form,read,find}=tracker(t)
  window.Storage.prototype.setItem=()=>{throw new Error('quota')}
  window.alert=()=>{}
  click('#add')
  form.elements.amount.value='75'
  click('form .primary')
  assert.equal(find('dialog').open,true)
  assert.equal(form.elements.amount.value,'75')
  assert.equal(read().entries.length,0)
})

test('future months only allow planning, with a separate budget across the year boundary',t=>{
  const {find,form,click,read}=tracker(t)
  click('#next')
  assert.equal(find('#period').textContent,'January 2027')
  assert.equal(find('#activity').hidden,true)
  assert.equal(find('#planning').hidden,false)
  click('#add')
  click('#quick button')
  assert.equal(find('dialog').open,false)
  click('#setup')
  form.elements.amount.value='2000'
  click('form .primary')
  assert.deepEqual(read().limits,{'2026-12':100000,'2027-01':200000})
  assert.equal(find('#activity').hidden,true)
  click('#current')
  assert.equal(find('#activity').hidden,false)
  assert.equal(find('#period').textContent,'December 2026')
})

test('quick add rejects tomorrow and future months even if browser validation is bypassed',t=>{
  const {form,click,read,find}=tracker(t)
  click('#quick button')
  assert.equal(form.elements.date.max,'2026-12-26')
  form.elements.amount.value='20.50'
  for(const date of ['2026-12-27','2027-01-01']){
    form.elements.date.value=date
    assert.equal(form.checkValidity(),false)
    assert.equal(find('#dateError').hidden,false)
    form.noValidate=true
    click('form .primary')
    assert.equal(read().entries.length,0)
  }
  form.elements.date.value='2026-12-26'
  click('form .primary')
  assert.equal(read().entries[0].amount,2050)
  assert.equal(find('h1').textContent,'₹979.50')
})

test('editing cannot move a past expense to tomorrow, but can correct it to a previous month',t=>{
  const {form,click,read,find}=tracker(t,{entries:['2026-12-20']})
  click('#rows button')
  form.elements.date.value='2026-12-27'
  click('form .primary')
  assert.equal(read().entries[0].date,'2026-12-20')
  form.elements.date.value='2026-11-30'
  click('form .primary')
  assert.equal(read().entries[0].date,'2026-11-30')
  assert.equal(find('#period').textContent,'November 2026')
  click('#next')
  assert.equal(find('h1').textContent,'₹1,000')
})

test('old future dates are excluded, recoverable and individually removable',t=>{
  const {form,click,read,find}=tracker(t,{entries:['2026-12-27','2027-01-02']})
  assert.equal(find('h1').textContent,'₹1,000')
  assert.equal(read().entries.length,2)
  click('#correct')
  click('#pending button')
  assert.equal(find('#dateError').hidden,false)
  form.elements.date.value='2026-12-25'
  click('form .primary')
  assert.equal(find('h1').textContent,'₹975')
  click('#correct')
  click('#pending button')
  click('.danger')
  click('form .primary')
  assert.equal(find('#review').hidden,true)
  assert.deepEqual(read().entries.map(e=>e.date),['2026-12-25'])
})

test('a planned month becomes active on local New Year’s Day',t=>{
  const {changeDay,find,click,form}=tracker(t,{day:'2026-12-31',entries:['2027-01-01']})
  click('#next')
  changeDay('2027-01-01')
  assert.equal(find('#planning').hidden,true)
  assert.equal(find('h1').textContent,'₹25')
  assert.equal(find('#review').hidden,true)
  click('#add')
  assert.equal(form.elements.date.value,'2027-01-01')
})

test('leap day and midnight refresh preserve in-progress expense details',t=>{
  const {changeDay,find,click,form}=tracker(t,{day:'2028-02-28'})
  click('#add')
  form.elements.amount.value='25'
  changeDay('2028-02-29')
  assert.equal(form.elements.date.max,'2028-02-29')
  assert.equal(form.elements.amount.value,'25')
  assert.equal(form.elements.date.value,'2028-02-28')
  click('form .primary')
  changeDay('2028-03-01')
  assert.equal(find('#period').textContent,'March 2028')
})
