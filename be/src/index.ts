import express,{Application, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { v4 as uuid } from 'uuid'
import { BaseResponse, ErrorResponse, MyOrderArrayResponse, MyOrderResponse, Order, OrderStatus } from './types'
import { PORT , orders} from './initial'
const app:Application =express()

app.use(express.json())
app.use(cors({}))

app.use((err:Error, req:Request, res:Response<ErrorResponse>,next:NextFunction)=>{
    console.error(err.stack)
    res.status(500).json({success:false,error:err.message})
})


app.post('/order',(req:Request, res:MyOrderResponse)=>{
    try{
        const {description,from,to,address,price} = req.body
        const newOrder:Order ={
            id:uuid(),
            status:OrderStatus.PENDING,
            location:{
                lat:0,
                lng:0
            },
            address,
            createdAt:new Date(),
            updatedAt:new Date(),
            from,
            to,
            price,
            trackNumber:`TRK-${Math.floor(Math.random()*1000000)}`,
            description,
            verificationCode:Math.floor(Math.random()*1000000).toString()

        }
        orders.push(newOrder)
        res.status(200).json({success:true, data:newOrder})

    }catch(err){
        res.status(400).json({success:false, error:'Invalid data'})

    }
})



app.get('/order', (req:Request, res:MyOrderArrayResponse)=>{
    res.status(200).json({success:true,data:orders})
})


app.get('/order/:id', (req:Request, res:MyOrderResponse)=>{
    const {id} =req.params
    const order = orders.find(order=>order.id === id)
    if(order){
        res.status(200).json({success:true,data:order})

    }else{
        res.status(404).json({success:'false',error:'Order not found'})
    }
})

app.put('/order/:id', (req: Request, res:MyOrderResponse) => {
    const { id } = req.params; 
    const { status } = req.body; 
    const order = orders.find(order => order.id === id);
    if (order) {
        order.status = status;
        order.updatedAt = new Date(); 
        res.status(200).json({ success: true, data: order });
    } else {
        res.status(404).json({ success: false, error: 'Order not found' });
    }
});

app.post('/order/:id/verify', (req: Request, res:MyOrderResponse) => {
    const { id } = req.params;
    const { verificationCode } = req.body;
    const order = orders.find(order => order.id === id);

    if (order) {
        if (order.verificationCode === verificationCode) {
            order.status = OrderStatus.DELIVERED
            res.status(200).json({ success: true, data: order });
        } else {
            res.status(400).json({ success: false, error: 'Invalid verification code' });
        }
    } else {
        res.status(404).json({ success: false, error: 'Order not found' });
    }
});



app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)

})