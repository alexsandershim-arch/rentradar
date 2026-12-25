import React,{useEffect,useMemo,useState} from "react";
import {Search,Heart,SlidersHorizontal,MapPin,Sparkles,ArrowUpRight,Home,PawPrint} from "lucide-react";
const API=import.meta.env.VITE_API_URL||"http://localhost:8000";
const money=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
export default function App(){
 const [type,setType]=useState("long_term"),[query,setQuery]=useState("Однокомнатная квартира в Москве до 65 000 ₽, можно с кошкой");
 const [city,setCity]=useState(""),[budget,setBudget]=useState(""),[rooms,setRooms]=useState(""),[pets,setPets]=useState(false);
 const [items,setItems]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem("rr-favorites")||"[]")),[showFavorites,setShowFavorites]=useState(false);
 useEffect(()=>localStorage.setItem("rr-favorites",JSON.stringify(favorites)),[favorites]);
 const search=async()=>{setBusy(true);setError("");try{
  const r=await fetch(`${API}/api/search`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query,rental_type:type,city:city||null,max_price:budget?Number(budget):null,rooms:rooms===""?null:Number(rooms),pets_allowed:pets?true:null})});
  if(!r.ok)throw Error();const d=await r.json();setItems(d.items||[]);
 }catch(e){setError("Не удалось подключиться к backend. Проверьте, запущен ли сервер.");}finally{setBusy(false)}};
 useEffect(()=>{search()},[type]);
 const visible=useMemo(()=>showFavorites?items.filter(x=>favorites.includes(x.id)):items,[items,favorites,showFavorites]);
 const toggle=id=>setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 return <div className="shell"><header><div className="brand"><div className="mark"><Home size={19}/></div><div><b>RentRadar</b><small>умный поиск жилья</small></div></div><button className="favtop" onClick={()=>setShowFavorites(!showFavorites)}><Heart size={18}/>{favorites.length}</button></header>
 <main><section className="hero"><div className="eyebrow"><Sparkles size={14}/> AI-ПОИСК ЖИЛЬЯ</div><h1>Найди жильё.<br/><em>Не переплачивай.</em></h1><p>Сравниваем предложения и помогаем заметить действительно выгодные варианты.</p></section>
 <section className="panel"><div className="tabs"><button className={type==="long_term"?"on":""} onClick={()=>{setType("long_term");setShowFavorites(false)}}>На длительный срок</button><button className={type==="daily"?"on":""} onClick={()=>{setType("daily");setShowFavorites(false)}}>Посуточно</button></div>
 <label className="label">Опишите, что вы ищете</label><div className="query"><Sparkles size={18}/><textarea rows="3" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например: студия в Казани до 40 тысяч..."/></div>
 <div className="filters"><label><span><MapPin size={13}/> Город</span><select value={city} onChange={e=>setCity(e.target.value)}><option value="">Любой город</option><option>Москва</option><option>Санкт-Петербург</option><option>Казань</option></select></label><label><span>Макс. бюджет, ₽</span><input value={budget} onChange={e=>setBudget(e.target.value)} inputMode="numeric" placeholder={type==="daily"?"5000":"65000"}/></label><label><span><Home size={13}/> Комнаты</span><select value={rooms} onChange={e=>setRooms(e.target.value)}><option value="">Любое</option><option value="0">Студия</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select></label></div>
 <label className="pet"><input type="checkbox" checked={pets} onChange={e=>setPets(e.target.checked)}/><PawPrint size={15}/> Можно с животными</label><button className="search" onClick={search} disabled={busy}>{busy?"Ищем варианты…":<><Search size={18}/> Найти жильё</>}</button></section>
 <section className="resulthead"><div><div className="kicker">{showFavorites?"ВАШ СПИСОК":"ПОДБОРКА RENTRADAR"}</div><h2>{showFavorites?"Избранное":"Подходящие варианты"} <small>{visible.length}</small></h2></div><button className="sort" onClick={()=>setItems([...items].sort((a,b)=>b.rent_score-a.rent_score))}><SlidersHorizontal size={14}/> Выгодные</button></section>
 {error&&<div className="error">{error}</div>}<div className="demo">ДЕМО-РЕЖИМ · тестовые объявления, не реальные предложения</div>
 <section className="grid">{visible.map(x=><article className="card" key={x.id}><div className="art"><div className="articon"><Home size={42}/></div><span className="pill">DEMO</span><button className={`heart ${favorites.includes(x.id)?"saved":""}`} onClick={()=>toggle(x.id)}><Heart size={17} fill={favorites.includes(x.id)?"currentColor":"none"}/></button></div><div className="body"><div className="score"><span><Sparkles size={12}/> RentScore {x.rent_score}</span><small>{x.source}</small></div><h3>{x.title}</h3><div className="loc"><MapPin size={13}/>{x.district}, {x.city}</div><div className="facts"><span>{x.rooms===0?"Студия":`${x.rooms}-комн.`}</span><span>{x.area} м²</span><span>{x.pets_allowed?"Можно с питомцами":"Без питомцев"}</span></div><div className="price">{money(x.price)} <small>/{x.price_period==="night"?"ночь":"мес."}</small></div><button className="details" onClick={()=>alert(x.description)}>Подробнее <ArrowUpRight size={15}/></button></div></article>)}
 {!busy&&visible.length===0&&<div className="empty"><Search/><b>Пока ничего не найдено</b><span>Измените параметры поиска или переключите тип аренды.</span></div>}</section></main>
 <footer><span>RentRadar © 2026</span><span>Поиск умнее. Аренда выгоднее.</span></footer></div>
}
