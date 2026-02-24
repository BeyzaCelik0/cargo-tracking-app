import './style.css'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

let map:L.Map|null=null
let marker:L.Marker|null=null
const CENTER={
  lat:39.9334,
  lng:32.8597
}
const BASE_URL='http://localhost:5000/'
interface CreateOrderDto{
  address:string
  from:string
  to:string
  price:number
  description:string
}
const getRandomLocation=()=>{
  return{
    lat:CENTER.lat+(Math.random()-0.5*0.1),
    lng:CENTER.lng+(Math.random()-0.5*0.1),
  }
}
const updateLocation=()=>{
  setInterval(()=>{
    const nl=getRandomLocation()
    marker?.setLatLng([nl.lat,nl.lng])
      map?.setView([nl.lat,nl.lng],13)
  },5000)
}
const initMap=(lat=CENTER.lat,lng=CENTER.lng)=>{
  if(!map){
    map=L.map('map').setView([lat,lng],13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
  }
  if(marker){
    marker.setLatLng([lat,lng])
  }else{
    marker=L.marker([lat,lng]).addTo(map)
  }
  updateLocation()
}

const destroyMap=()=>{
  if(map){
    map.remove()
    map=null
  }
}

const initTabs=()=>{
 const tabButtons=document.querySelectorAll('.tab-button')
  tabButtons.forEach(tabButton=>{
    tabButton.addEventListener('click',()=>{
      const tabId=tabButton.id.replace('Tab','').toLowerCase()
      showTabs(tabId)
    })
  })
}
const showTabs=(tabId:string)=>{
  const tabs=document.querySelectorAll('.tab-content')
  tabs.forEach((tab)=>tab.classList.remove('active'))
  const tab=document.getElementById(`${tabId}`)
  tab?.classList.add('active')

  const buttons=document.querySelectorAll('.tab-button')
  buttons.forEach((tab)=>tab.classList.remove('active'))
  const tabButton=document.getElementById(`${tabId}Tab`)
  tabButton?.classList.add('active')
  if(tabId!=='view'){   
     destroyMap()
  }

}


const createOrder=async (event:SubmitEvent)=>{
    event.preventDefault()

    const description=document.getElementById('description') as HTMLInputElement
    const from=document.getElementById('from') as HTMLInputElement
    const to=document.getElementById('to') as HTMLInputElement
    const price=document.getElementById('price') as HTMLInputElement
    const address=document.getElementById('address') as HTMLInputElement

    const data:CreateOrderDto={
      description:description.value,
      from:from.value,
      to:to.value,
      price:parseFloat(price.value),
      address:address.value
    }

    try {
    const response=await fetch(BASE_URL+'order',{
      method:'POST',
      body:JSON.stringify(data),
      headers:{
        'Content-Type':'application/json'
      }
    })
    const dataResponse=await response.json()
    console.log('dataResponse',dataResponse)
    const target=event.target as HTMLFormElement
    target.reset()
    alert("Sipariş oluştu")
    } catch (error) {
      alert("Siarpiş olusruken bir hgata olustu")
        console.log('error',error)
    }




}


const viewOrder=async(event:SubmitEvent)=>{
  event.preventDefault()
  const orderId=document.getElementById('viewOrderId') as HTMLInputElement
  initMap()
  try {
    const response=await fetch(BASE_URL+`order/${orderId.value}`)
    const data=await response.json()
    
    const orderDetails=document.getElementById('orderDetails') as HTMLDivElement
    if(data.success){
      orderDetails.innerHTML=`
      <p>Adres: ${data.data.address}</p>
      <p>Aciklama: ${data.data.description}</p>
      <p>From: ${data.data.from}</p>
      <p>To: ${data.data.to}</p>
      <p>Price: ${data.data.price}</p>
      <p>Track Number: ${data.data.trackNumber}</p>
      <p>Status: ${data.data.status}</p>
      `
    }
    
  } catch (error) {
    alert('bir hata olustu')
    console.log(error)
  }
}
const cancelOrder=async(event:SubmitEvent)=>{
  event.preventDefault()
  const cancelId=document.getElementById('cancelId') as HTMLInputElement

  try {
    await fetch(BASE_URL+`order/${cancelId.value}`,{
      method:'PUT',
      body:JSON.stringify({status:'CANCELLED'}),
      headers:{
        'Content-Type':'application/json'
      }
    })
    alert("İşlem başarılı")
    showTabs('create')
  } catch (error) {
    console.log('error',error)
  }

}
const updateOrder=async (event:SubmitEvent)=>{
  event.preventDefault()
  const updateId=document.getElementById('updateId') as HTMLInputElement
  const updateStatus=document.getElementById('updateStatus') as HTMLSelectElement

  try {
    await fetch(BASE_URL+`order/${updateId.value}`,{
      method:'PUT',
      body:JSON.stringify({status:updateStatus.value}),
      headers:{
        'Content-Type':'application/json'
      }
    })
    alert("İşlem başarılı")
    showTabs('create')
  } catch (error) {
    console.log('error',error)
  }

  console.log(updateId.value,updateStatus.value)
}

const verifyOrder=async(event:SubmitEvent)=>{
  event.preventDefault()
  const verificationCode=document.getElementById('verificationCode') as HTMLInputElement
  const verifyId=document.getElementById('verifyId') as HTMLInputElement
  const response=await fetch(BASE_URL+`order/${verifyId.value}`)
  const data=await response.json()
  if(data && data.success){
    const verificationResponse=await fetch(BASE_URL+`order/${verifyId.value}/verify`,{
      method:'POST',
      body:JSON.stringify({verificationCode:verificationCode.value}),
      headers:{
        'Content-Type':'application/json'
      }
    })
    const verificationResponseData=await verificationResponse.json()
    console.log(verificationResponseData)
    if(verificationResponseData && verificationResponseData.success){
      alert('Kargo teslim alındı')
      showTabs('create')
    }else{
      alert('Kod dogrulanamadı')
    }
  }
}
document.addEventListener('DOMContentLoaded', () => {
  initTabs()
  showTabs('create')
  document.getElementById("createOrderForm")?.addEventListener('submit',createOrder)
  document.getElementById("viewOrderForm")?.addEventListener('submit',viewOrder)
  document.getElementById('updateOrderForm')?.addEventListener('submit',updateOrder)
  document.getElementById('cancelOrderForm')?.addEventListener('submit',cancelOrder)
  document.getElementById('verifyOrderForm')?.addEventListener('submit',verifyOrder)


})