// One wallet per local pilot. This is a game save, not a payment backend.
const cr=n=>Math.round(n).toLocaleString('en-US')+' CR'
const missionBase=[0,100,175,225,90,325,165,145,140,210,140,205,185,250,230,145,245,270,265]
const missionName=['','Coastal survey','Dead stick','Storm front','Landing challenge','Kestrel Run',...jobs.map(x=>x[0])]
let pilotTime=0,paidLanding=false,finalScore=0
if(!Number.isSafeInteger(pilot.credits)||pilot.credits<0)pilot.credits=0
pilot.entries??=[['Opening balance',pilot.credits]]
function postCredits(delta,label){
 if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(pilot.credits+delta)||pilot.credits+delta<0)return false
 pilot.credits+=delta
 if(delta)pilot.entries=[[label,delta],...pilot.entries].slice(0,12)
 return true
}
function payLanding(place){
 if(mission||paidLanding||repairDue||practice||pilotTime<.35||t<7)return ''
 paidLanding=true
 let quality=landingData?clamp(1-landingData.sink/6-abs(landingData.x)/60):.55
 let amount=40+5*Math.round(8*quality)+5*Math.min(8,floor(t/60))+(weather>=3?20:0)
 postCredits(amount,place+' landing');pilot.xp+=25;saveWild()
 return ' · +'+cr(amount)
}
function missionReward(){
 let key=midnight?'night':mission,base=midnight?425:missionBase[mission]
 let quality=comfort
 if(mission===4)quality=finalScore/10
 else if(landingData)quality=clamp((110-landingData.sink*9-abs(landingData.x)*1.6-landingData.angle*1.1)/100)*100
 else if(mission===7)quality=t<40?95:t<55?75:50
 else if([5,9,16,17].includes(mission))quality=100-clamp((t-(mission===17?170:80))/2,0,50)
 let grade=quality>=84?3:quality>=59?2:1
 let first=!pilot.medals[key],bonus=first?100:0,performance=[0,0,25,60][grade]
 let dailyBonus=mission===daily&&pilot.day!==dayKey?300:0
 if(dailyBonus)pilot.day=dayKey
 const earned=base+performance+bonus+dailyBonus
 postCredits(earned,midnight?'Midnight recovery':missionName[mission])
 pilot.xp+=grade*50;pilot.medals[key]=Math.max(grade,pilot.medals[key]||0)
 return '\n'+['','Bronze','Silver','Gold'][grade]+'  ·  '+cr(base)+(performance?' + '+performance+' medal':'')+(bonus?' + 100 first win':'')+(dailyBonus?' + 300 daily':'')+'\nEarned '+cr(earned)+'  ·  Balance '+cr(pilot.credits)
}
function refreshWallet(){
 $('crTotal').textContent=cr(pilot.credits)
 let ledger=$('crList');ledger.replaceChildren()
 for(let [label,value] of pilot.entries){
  let row=document.createElement('div'),name=document.createElement('span'),amount=document.createElement('b')
  name.textContent=label;amount.textContent=(value>0?'+':'')+cr(value)
  amount.style.color=value<0?'#f4bd90':'#8fe4cb'
  row.append(name,amount);ledger.append(row)
 }
}
async function claimVoucher(raw){
 const code=raw.trim()
 if(!code)return 'Enter a code first.'
 if(!window.crypto?.subtle)return 'Open the secure HTTPS game link to redeem.'
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Strait • voucher 01 / '+code))
 const digest=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 if(digest!=='5fa568088d0a6b5404132b97625341adaf9d14e2d107919ed3a49dfcdad9d872')return 'Code not recognized. Check the spelling and capitalization.'
 if(pilot.voucher01)return 'This code has already been redeemed on this profile.'
 const old=pilot.entries
 pilot.voucher01=true
 if(!postCredits(100000,'Code redeemed')){delete pilot.voucher01;return 'Balance limit reached.'}
 if(!saveWild()){
  pilot.entries=old;pilot.credits-=100000;delete pilot.voucher01
  return 'Could not save. Enable browser storage and try again.'
 }
 return 'Success! 100,000 CR added to your balance.'
}
function setupWallet(){
 const panel=$('credits')
 panel.innerHTML=`<div class="crBalance"><span>PILOT BALANCE</span><strong id="crTotal"></strong></div>
 <form id="crForm"><label for="crCode">Redeem code</label><div><input autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" type="password" id="crCode" maxlength="64" placeholder="Enter your code"><button id="redeemBtn">Redeem</button></div>
 <output role="status" aria-live="polite" id="crResult"></output></form>
 <div class="crLabel">Credit packs <span>PREVIEW</span></div>
 <div class="crPacks"><button type="button" aria-pressed="true">1,000 CR<small>$1.99</small></button><button type="button" aria-pressed="false">3,000 CR<small>$4.99</small></button><button type="button" aria-pressed="false">7,500 CR<small>$9.99</small></button></div>
 <button id="crOffline" disabled>Checkout unavailable · 1,000 CR</button>
 <p>Preview prices in USD. No payments or credits are processed here. Earn credits on missions and clean free-flight landings. Fly the approach yourself to qualify.</p>
 <details><summary>Recent transactions</summary><div id="crList"></div></details>`
 const packs=panel.querySelectorAll('.crPacks button')
 for(let b of packs)b.onclick=()=>{
  for(let item of packs)item.setAttribute('aria-pressed',String(b===item))
  $('crOffline').textContent='Checkout unavailable · '+b.firstChild.textContent
 }
 $('crForm').onsubmit=async e=>{
  e.preventDefault()
  const input=$('crCode'),button=$('redeemBtn')
  if(button.disabled)return
  button.disabled=true
  try{
   const result=await claimVoucher(input.value)
   input.value='';$('crResult').textContent=result
   refreshWallet()
  }catch{$('crResult').textContent='Redemption unavailable. Please try again.'}
  finally{button.disabled=false}
 }
 refreshWallet()
 // Keep contract prices separate from dynamically refreshed reward and medal labels.
 document.querySelectorAll('#routes button').forEach((b,k)=>{
  const id=k<3?k+1:k===3?5:k+2
  const price=document.createElement('span')
  price.className='feeTag'
  price.textContent=cr(id===19?425:missionBase[id])+' base'
  b.querySelector('div')?.append(price)
 })
}
