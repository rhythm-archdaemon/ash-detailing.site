import { api } from "@/lib/api";

export type ServiceGroup = { slug:string; name:string; description:string; display_order:number; is_active:boolean; component:"services"|"membership"|"diy"|"workers" };
export const fallbackServiceGroups:ServiceGroup[]=[
 {slug:"detailing",name:"Detailing services",description:"Professional mobile detailing, plus optional add-ons.",display_order:1,is_active:true,component:"services"},
 {slug:"membership",name:"Membership plans",description:"Keep your vehicle looking its best with member pricing.",display_order:2,is_active:true,component:"membership"},
 {slug:"diy",name:"Detail your own vehicle",description:"A practical, step-by-step guide for every vehicle type.",display_order:3,is_active:true,component:"diy"},
 {slug:"workers",name:"Be an Ash Detailing member",description:"Bring professional detailing to your local area.",display_order:4,is_active:true,component:"workers"}
];
export async function getServiceGroups():Promise<ServiceGroup[]>{
 try { const {data}=await api.get<ServiceGroup[]>("/showcase/service-groups/"); return Array.isArray(data)&&data.length?data:fallbackServiceGroups; }
 catch { return fallbackServiceGroups; }
}
export const galleryGroups=[
 {name:"Wash & foam",slug:"wash-and-foam",description:"The satisfying first step.",accepts:"ALL"},
 {name:"Hands-on detail",slug:"hands-on-detail",description:"Care in every corner.",accepts:"ALL"},
 {name:"Finished looks",slug:"finished-looks",description:"The final transformation.",accepts:"ALL"},
];
export const galleryItems:any[]=[
 {id:"g1",kind:"IMAGE",title:"A fresh start",caption:"Foam pre-wash and careful rinse.",alt:"Car covered in wash foam",group:"wash-and-foam",image:"https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=85",created_at:"2026-01-12"},
 {id:"g2",kind:"IMAGE",title:"Paintwork perfection",caption:"A careful polish brings the gloss back.",alt:"Polished car paintwork",group:"hands-on-detail",image:"https://images.unsplash.com/photo-1608506375591-b90e1f955e4b?auto=format&fit=crop&w=1200&q=85",created_at:"2026-01-11"},
 {id:"g3",kind:"IMAGE",title:"Cabin reset",caption:"A clean, calm place to spend the drive.",alt:"Detailed vehicle interior",group:"hands-on-detail",image:"/images/interior-detail.jpg",created_at:"2026-01-10"},
 {id:"g4",kind:"IMAGE",title:"Gloss in the sunlight",caption:"The finish says it all.",alt:"Shiny detailed car",group:"finished-looks",image:"https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=85",created_at:"2026-01-09"},
 {id:"g5",kind:"VIDEO",title:"The detailing process",caption:"A short look at a professional detail.",alt:"Video: detailing process",group:"hands-on-detail",youtube_id:"v7x8d7W2d9Y",vertical:false,thumbnail:"https://img.youtube.com/vi/v7x8d7W2d9Y/hqdefault.jpg",created_at:"2026-01-08"},
 {id:"g6",kind:"IMAGE",title:"Engine bay refresh",caption:"Cleaned with care, right down to the details.",alt:"Clean engine bay",group:"finished-looks",image:"/images/engine-detail.jpg",created_at:"2026-01-07"}
];
export const toolBrands=[{name:"Kärcher",slug:"karcher",website:"https://www.kaercher.com/"},{name:"Meguiar's",slug:"meguiars",website:"https://www.meguiars.com/"},{name:"Chemical Guys",slug:"chemical-guys",website:"https://www.chemicalguys.com/"}];
export const tools:any[]=[
 {id:"t1",name:"Pressure washer",slug:"pressure-washer",brand:"Kärcher",category:"Washing",summary:"A controlled rinse that lifts loose grit before contact washing.",description:"A reliable pressure washer makes pre-rinsing more consistent.",how_we_use_it:"Start with a wide fan spray and keep a safe distance from paint, seals and sensitive trim.",our_rating:4.8,is_featured:true,is_sponsored:false,media:"https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80",links:[{label:"Brand website",url:"https://www.kaercher.com/"}]},
 {id:"t2",name:"pH-neutral car shampoo",slug:"car-shampoo",brand:"Meguiar's",category:"Washing",summary:"A gentle wash solution for regular maintenance.",description:"Designed for routine cleaning while being kind to existing protection.",how_we_use_it:"Dilute according to the product label and use with a clean wash mitt.",our_rating:4.7,is_featured:true,is_sponsored:false,media:"https://images.unsplash.com/photo-1608506375591-b90e1f955e4b?auto=format&fit=crop&w=900&q=80",links:[{label:"Brand website",url:"https://www.meguiars.com/"}]},
 {id:"t3",name:"Dual-action polisher",slug:"dual-action-polisher",brand:"Chemical Guys",category:"Paint care",summary:"Helps refine paint and reduce the appearance of light swirls.",description:"A versatile machine for controlled paint enhancement.",how_we_use_it:"Use a test spot, suitable pad and polish, and work within the product guidance.",our_rating:4.6,is_featured:true,is_sponsored:false,media:"https://images.unsplash.com/photo-1780558852670-3f49298ecc1f?auto=format&fit=crop&w=900&q=80",links:[{label:"Brand website",url:"https://www.chemicalguys.com/"}]},
 {id:"t4",name:"Microfibre drying towel",slug:"drying-towel",brand:"Meguiar's",category:"Washing",summary:"Absorbs rinse water with minimal contact and friction.",description:"A soft, absorbent towel for drying clean paintwork.",how_we_use_it:"Lay flat and gently blot or glide with minimal pressure.",our_rating:4.9,is_featured:false,is_sponsored:false,media:"https://images.unsplash.com/photo-1732357624591-f2137085659b?auto=format&fit=crop&w=900&q=80",links:[{label:"Brand website",url:"https://www.meguiars.com/"}]},
 {id:"t5",name:"Detailing brush set",slug:"detailing-brushes",brand:"Chemical Guys",category:"Interior",summary:"Reaches vents, seams, badges and tight trim details.",description:"Different brush sizes help clean hard-to-reach areas.",how_we_use_it:"Choose a soft brush for delicate trim and work gently with an appropriate cleaner.",our_rating:4.5,is_featured:false,is_sponsored:false,media:"https://images.unsplash.com/photo-1771491237209-b89bc7290588?auto=format&fit=crop&w=900&q=80",links:[{label:"Brand website",url:"https://www.chemicalguys.com/"}]}
];
export const memberships=[
 {name:"Fresh Start",price:29,period:"month",discount:10,visits:"1 maintenance wash / month",features:["10% off detailing services","Priority booking access","Member-only seasonal offers"],featured:false},
 {name:"The Regular",price:59,period:"month",discount:15,visits:"2 maintenance washes / month",features:["15% off detailing services","Priority booking access","Member-only seasonal offers","One complimentary add-on each quarter"],featured:true},
 {name:"Showroom",price:99,period:"month",discount:20,visits:"4 maintenance washes / month",features:["20% off detailing services","Top-priority booking","Member-only seasonal offers","Two complimentary add-ons each quarter"],featured:false}
];
