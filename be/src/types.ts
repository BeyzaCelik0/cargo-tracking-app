type MyBoolean= boolean | 'true' | 'false'
import express,{Response, NextFunction} from 'express'

interface BaseResponse<T>{
    success:MyBoolean,
    data:T,
    error?:string
}

enum OrderStatus{
    PENDING = 'PENDING',
    SHIPPED = 'SHIPPED',
    DELIVERED = 'DELIVERED',
    CANCELLED = 'CANCELLED'
}

interface Location{
    lat:number,
    lng:number
}

interface Order{
    id:string,
    status:OrderStatus
    location:Location
    address:string
    createdAt:Date
    updatedAt:Date
    from:string
    to:string
    price:number
    trackNumber:string
    description:string
    verificationCode?:string
}

interface ErrorResponse{
    success:MyBoolean,
    error:string
}

type MyOrderResponse=Response<BaseResponse<Order> | ErrorResponse >
type MyOrderArrayResponse=Response<BaseResponse<Order[]>>


export type { BaseResponse, Location, Order, ErrorResponse, MyOrderResponse, MyOrderArrayResponse};

export {OrderStatus}