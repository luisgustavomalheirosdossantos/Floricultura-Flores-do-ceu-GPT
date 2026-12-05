"use client";
import { useRouter } from "next/navigation";
const statuses=["PENDING","CONFIRMED","PREPARING","READY_FOR_DELIVERY","OUT_FOR_DELIVERY","DELIVERED","CANCELLED"];
const payments=["PENDING","PAID","FAILED","REFUNDED"];
export function OrderStatusForm({id,status,paymentStatus}:{id:string;status:string;paymentStatus:string}){
 const router=useRouter();
 async function update(data:Record<string,string>){const r=await fetch(`/api/admin/orders/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});if(!r.ok){alert("Não foi possível atualizar o pedido.");return}router.refresh()}
 return <div className="flex flex-wrap gap-2"><select aria-label="Status do pedido" className="input max-w-xs" value={status} onChange={e=>update({status:e.target.value})}>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select><select aria-label="Status do pagamento" className="input max-w-xs" value={paymentStatus} onChange={e=>update({paymentStatus:e.target.value})}>{payments.map(s=><option key={s} value={s}>Pagamento: {s}</option>)}</select></div>
}
