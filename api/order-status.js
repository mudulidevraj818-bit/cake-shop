import { sql } from '@vercel/postgres';
const json=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data));};
export default async function handler(req,res){
 if(req.method!=='PATCH'){res.setHeader('Allow','PATCH');return json(res,405,{error:'Method not allowed.'});}
 const token=String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
 if(!process.env.ADMIN_TOKEN||token.length<24||token!==process.env.ADMIN_TOKEN)return json(res,401,{error:'Owner access required.'});
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};const id=Number(body.id);const status=String(body.status||'');
 if(!Number.isSafeInteger(id)||id<1||!['new','confirmed','completed','cancelled'].includes(status))return json(res,400,{error:'Invalid update.'});
 try{const result=await sql`UPDATE cake_orders SET status=${status} WHERE id=${id} RETURNING id`;if(!result.rowCount)return json(res,404,{error:'Order not found.'});return json(res,200,{ok:true});}
 catch(error){console.error('Order update failed',error);return json(res,500,{error:'Could not update order.'});}
}
