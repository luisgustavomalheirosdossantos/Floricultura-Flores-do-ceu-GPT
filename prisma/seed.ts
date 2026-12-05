import { PrismaClient, Role } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import bcrypt from "bcryptjs";
neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL || process.env.DIRECT_URL! });
const prisma = new PrismaClient({ adapter });
async function main() {
 const categories = [
  {name:"Buquês",slug:"buques",description:"Arranjos especiais para surpreender."},
  {name:"Rosas",slug:"rosas",description:"O clássico que nunca sai de moda."},
  {name:"Plantas",slug:"plantas",description:"Verde e vida para qualquer ambiente."},
  {name:"Arranjos",slug:"arranjos",description:"Composições autorais para presentear."},
  {name:"Orquídeas",slug:"orquideas",description:"Elegância natural em cada detalhe."},
  {name:"Cestas",slug:"cestas",description:"Cestas especiais para surpreender."},
  {name:"Girassóis",slug:"girassois",description:"Alegria em forma de flor."},
  {name:"Flores do campo",slug:"flores-do-campo",description:"Leveza e cor em composições naturais."},
  {name:"Presentes",slug:"presentes",description:"Detalhes que tornam o dia inesquecível."}
 ];
 for (const c of categories) await prisma.category.upsert({where:{slug:c.slug},update:c,create:c});
 const cat = await prisma.category.findUniqueOrThrow({where:{slug:"buques"}});
 const products = [
  {name:"Buquê Aurora",slug:"buque-aurora",description:"Composição delicada de flores da estação em tons suaves, finalizada com embalagem premium.",price:"189.90",stock:12,imageUrl:"https://images.unsplash.com/photo-1520763185298-1b434c919102?w=900",featured:true},
  {name:"Rosas do Amor",slug:"rosas-do-amor",description:"Buquê romântico com rosas selecionadas e acabamento artesanal.",price:"229.90",stock:8,imageUrl:"https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=900",featured:true},
  {name:"Jardim de Primavera",slug:"jardim-de-primavera",description:"Mix colorido de flores frescas para celebrar momentos especiais.",price:"159.90",stock:15,imageUrl:"https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900",featured:true},
  {name:"Orquídea Branca",slug:"orquidea-branca",description:"Orquídea elegante em vaso decorativo. Um presente sofisticado.",price:"139.90",stock:6,imageUrl:"https://images.unsplash.com/photo-1566907225472-5c2a6a2a8b3b?w=900",featured:false}
 ];
 for (const p of products) await prisma.product.upsert({where:{slug:p.slug},update:{...p,categoryId:cat.id},create:{...p,categoryId:cat.id}});
 const email=process.env.SEED_ADMIN_EMAIL||"admin@example.com";
 const password=process.env.SEED_ADMIN_PASSWORD||"ChangeMe123!";
 const passwordHash=await bcrypt.hash(password,12);
 await prisma.user.upsert({where:{email},update:{name:process.env.SEED_ADMIN_NAME||"Administrador",passwordHash,role:Role.ADMIN},create:{name:process.env.SEED_ADMIN_NAME||"Administrador",email,passwordHash,role:Role.ADMIN}});
 console.log(`Seed concluído. Admin: ${email}`);
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
