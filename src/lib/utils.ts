export function money(value:number|string) { return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(value)); }
export function slugify(value:string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
