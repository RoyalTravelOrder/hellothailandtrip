/* ===== Admin prototype: every module inferred from a storefront button/field.
   In-memory only: edits sync to the storefront in this tab so Jack can verify
   the mapping; production writes to a database with accounts/permissions. */
(function(){
"use strict";
var A={logged:false,view:"dash",prodQ:"",prodCity:"",prodCat:"",prodStatus:"",editId:null,
 pkgPid:6,mediaPid:6,ordStatus:"",ordId:null,revStatus:"",mapQ:"",role:"超级管理员",
 statsRange:"7天",aiTest:"",invMonth:0,contentSaved:false,
 openGroups:{daily:true,goods:true}};
var LOG=[];
function escA(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function nowT(){var d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function alog(what){LOG.unshift({t:nowT(),who:"Jack（超级管理员）",what:what})}
function prod(id){return PRODUCTS.filter(function(p){return p.id===id})[0]}
function ensureProd(p){
 if(p.status)return p;
 p.status="on";p.sort=p.id;p.cancelHrs=24;p.payLater=true;p.langs="中文服务 / English / ไทย";
 p.keywords=p.city+" "+p.cat;p.meet=p.city+"（确认单标注集合点 + 定位链接）";
 p.lat=(CITY_COORDS[p.city]||[13.75,100.5])[0];p.lng=(CITY_COORDS[p.city]||[13.75,100.5])[1];
 p.highlights="本地供应商直接对接，中文客服全程跟进。\n"+p.feat+"，行程节奏可商量，不赶路、不强制购物。\n价格以供应商确认价为准，确认后再付款。";
 p.intro=p.title+"，时长约 "+p.dur+"。集合方式、出发时间和注意事项会在预订确认后由中文客服逐项发给你；如遇天气或航班变化，可免费改期协调。";
 p.includes=p.cat+"服务本身\n中文客服跟进\n行程内接送（以确认单为准）";
 p.excludes="个人消费与小费\n未注明的餐食与门票\n旅行保险（建议自行购买）";
 p.gallery=[p.img,"hero.jpg","bangkok.jpg","floating.jpg","krabi.jpg","phuket.jpg","chiangmai.jpg","samui.jpg"]
   .filter(function(v,i,a){return a.indexOf(v)===i}).slice(0,8);
 p.alts=p.gallery.map(function(g,i){return p.title+" 照片 "+(i+1)});
 p.supplier="";p.seo=p.title+" | Hello Thailand Trip";
 return p;
}
PRODUCTS.forEach(ensureProd);
/* packages per product: price/cost blank = 询价, never invented */
var PKGDB={};
PRODUCTS.forEach(function(p){
 PKGDB[p.id]=PKGS.map(function(k,i){return {id:k.id,name:k.name,desc:k.desc,
  slots:k.slots.slice(),closedDow:k.closedDow,closedLab:k.closedLab||"",
  adult:"",child:"",cost:"",cap:i===2?1:20,booked:0,cutoff:12,minP:1,maxP:i===2?12:30,
  childRule:"0–2 岁免费 / 3–11 岁儿童价 / 12 岁以上成人价",on:true}});
});
var INV={}; /* pid -> {iso:'ok|full|closed'} manual overrides */
var CITYDB=CITIES.map(function(c,i){return {zh:c[0],en:c[1],img:c[2],sort:i+1,on:true,
 lat:(CITY_COORDS[c[0]]||["",""])[0],lng:(CITY_COORDS[c[0]]||["",""])[1],
 intro:c[0]+"接送机、门票、包车、包船与一日游"}});
var CATDB=CATS.filter(function(c){return c!=="全部"}).map(function(c,i){
 return {name:c,sort:i+1,on:true,icon:{接送机:"send",门票:"ticket",包车:"users",包船:"compass",一日游:"flag"}[c]}});
var ATTRDB=[["大皇宫","曼谷","bangkok.jpg"],["皮皮岛","普吉岛","hero.jpg"],["白庙","清莱","chiangrai.jpg"],["大城古城","大城","ayutthaya.jpg"]]
 .map(function(a,i){return {name:a[0],city:a[1],img:a[2],sort:i+1,on:true}});
var SUPPLIERS=[
 {id:1,name:"曼谷车队供应商（待录入）",city:"曼谷",cats:"接送机 / 包车",contact:"待录入",line:"",wa:"",base:"",settle:"月结",rate:"—",on:true,docs:"营业执照 / 车辆保险 待上传"},
 {id:2,name:"普吉船家供应商（待录入）",city:"普吉岛",cats:"包船",contact:"待录入",line:"",wa:"",base:"",settle:"每单结",rate:"—",on:true,docs:"船只牌照 / 保险 待上传"},
 {id:3,name:"景区门票供应商（待录入）",city:"曼谷",cats:"门票",contact:"待录入",line:"",wa:"",base:"",settle:"预付额度",rate:"—",on:true,docs:"合作协议 待上传"},
 {id:4,name:"清迈地接供应商（待录入）",city:"清迈",cats:"一日游 / 包车",contact:"待录入",line:"",wa:"",base:"",settle:"周结",rate:"—",on:false,docs:"导游证 待核验"}];
var ORDERS=[
 {id:"HTT-DEMO-001",pid:5,cust:"演示客户 A",contact:"邮箱 / 微信（演示）",date:"明天",slot:"航班到达后",people:"成人 x 2",lang:"中文服务",pkg:"标准套餐",status:"待确认",pay:"未付款（先确认后付款）",amount:"",supplier:"",extra:"航班号 / 酒店 / 举牌名 待填",note:"演示单，非真实订单"},
 {id:"HTT-DEMO-002",pid:6,cust:"演示客户 B",contact:"LINE（演示）",date:"后天",slot:"08:00",people:"成人 x 4 · 儿童 x 1（6岁）",lang:"中文服务",pkg:"私人包团（专属）",status:"待付款",pay:"PromptPay 待付",amount:"",supplier:"普吉船家供应商（待录入）",extra:"酒店接送点 待填",note:"演示单，非真实订单"},
 {id:"HTT-DEMO-003",pid:1,cust:"演示客户 C",contact:"邮箱（演示）",date:"3 天后",slot:"09:30",people:"成人 x 2",lang:"English",pkg:"标准套餐",status:"已派单",pay:"Visa 已付（演示）",amount:"",supplier:"曼谷车队供应商（待录入）",extra:"集合点已发定位",note:"演示单，非真实订单"},
 {id:"HTT-DEMO-004",pid:8,cust:"演示客户 D",contact:"WhatsApp（演示）",date:"已出行",slot:"08:00",people:"成人 x 3",lang:"中文服务",pkg:"含酒店接送套餐",status:"已完成",pay:"支付宝 已付（演示）",amount:"",supplier:"曼谷车队供应商（待录入）",extra:"已发评价邀请",note:"演示单，非真实订单"},
 {id:"HTT-DEMO-005",pid:10,cust:"演示客户 E",contact:"邮箱（演示）",date:"明天",slot:"19:30",people:"成人 x 2",lang:"中文服务",pkg:"标准套餐",status:"退款中",pay:"微信支付 已付（演示）",amount:"",supplier:"景区门票供应商（待录入）",extra:"出发前 30 小时申请取消",note:"演示单，非真实订单"}];
var REVDB=sampleReviews(null).map(function(r,i){
 var p=PRODUCTS[i%PRODUCTS.length];
 return {id:i+1,pid:p.id,stars:r.stars,date:r.date,text:r.text,who:r.who,helpful:r.helpful,
  status:i<6?"已发布":"待审核",featured:i<3,reply:"",order:"演示评价（非真实订单）"}});
var PROMOS=[
 {id:1,name:"首单优惠（规划）",type:"优惠码",rule:"新用户首单，比例/金额待 Jack 定",scope:"全部产品",on:false,used:0},
 {id:2,name:"TDAC 游客专享（规划）",type:"渠道优惠",rule:"从 tdac.fyi 跳转的游客专属，待定",scope:"接送机 / 一日游",on:false,used:0},
 {id:3,name:"多人同行（规划）",type:"人数阶梯",rule:"4 人以上阶梯价，待供应商确认",scope:"包车 / 包船",on:false,used:0}];
var LANGDB=LANGS.map(function(l,i){return {name:l,on:true,auto:i>0,review:i>0?"待人工抽检":"源语言（中文）",done:i===0?100:[0,0,0,0,0,0,0,0][i-1]||0}});
var CURRDB=CURRS.map(function(c){return {code:c[0],name:c[1],sym:c[2],on:true,rate:c[0]==="THB"?"1（基准）":"待填汇率",round:"整数"}});
var AIQS=["普吉包船怎么订？","曼谷接机多少钱？","TDAC 入境卡怎么填？","可以免费取消吗？"];
var AIINTENTS=[
 {k:"TDAC 入境卡",hit:"tdac / 入境",act:"引导 tdac.fyi 免费填写",on:true},
 {k:"包船出海",hit:"包船 / 皮皮 / 浮潜",act:"推荐包船产品 + 问日期人数",on:true},
 {k:"接送机",hit:"接机 / 机场",act:"问航班号、酒店、人数后询价",on:true},
 {k:"取消退款",hit:"取消 / 退款 / 改期",act:"按产品取消政策回答",on:true},
 {k:"价格",hit:"多少钱 / 报价",act:"底价未确认时只询价，绝不编价",on:true},
 {k:"转人工",hit:"人工 / 投诉 / 退款争议",act:"转 Jack / 客服并带对话记录",on:true}];
var TDACDB={url:"https://tdac.fyi",nav:true,banner:true,footer:true,chat:true,
 title:"入境泰国，先填 TDAC 入境卡",
 body:"泰国数字入境卡（TDAC）出发前 3 天内填写。免费自动填写助手：上传护照和机票，自动识别填好，不用逐格打英文。",
 utm:"utm_source=hello-thailand-trip&utm_medium=banner"};
var CONTENT={heroT:"值得专程去一趟的泰国体验",
 heroS:"接送机 · 门票 · 包车 · 包船出海 · 一日游 —— 曼谷到合艾，全泰国一站预订",
 hotKeys:"曼谷, 普吉岛, 包船, 接送机, 大皇宫, 皮皮岛",
 payBadges:"VISA / Mastercard / PromptPay / 支付宝 / 微信支付（规划中）",
 cancelPol:"多数产品出发前 24 小时免费取消，以产品页为准",
 contact:"正式版公布客服微信 / LINE / WhatsApp"};
var ROLES=["超级管理员","运营","客服","财务","供应商","只读"];
var PERMS=[ /* [module, per role: 2=可编辑 1=只看 0=无] */
 ["产品 / 城市 / 分类",[2,2,1,0,0,1]],["套餐价格 / 库存日期",[2,2,1,1,1,1]],
 ["供应商底价",[2,1,0,2,0,0]],["订单确认 / 派单",[2,2,2,1,1,1]],
 ["付款 / 退款审批",[2,0,1,2,0,0]],["评价审核 / 回复",[2,2,2,0,0,1]],
 ["优惠 / 首页推荐",[2,2,0,1,0,1]],["语言货币 / 自动翻译",[2,2,0,0,0,1]],
 ["AI 客服知识库",[2,2,2,0,0,1]],["TDAC 入口 / 页面内容",[2,2,0,0,0,1]],
 ["数据统计",[2,2,1,2,0,1]],["账号权限",[2,0,0,0,0,0]]];
/* 左侧菜单按使用频率分组：日常置顶，低频组默认折叠（点组名展开/收起） */
var NAV_GROUPS=[
 {id:"daily",label:"日常",items:[
  ["dash","数据总览","compass"],
  ["orders","订单 · 派单 · 退款","wallet"],
  ["products","产品管理","ticket"]]},
 {id:"goods",label:"商品",items:[
  ["taxonomy","城市 · 分类 · 景点","pin"],
  ["packages","套餐 · 价格 · 库存","calendar"],
  ["media","图片图集","photos"],
  ["reviews","评分评价","shield"]]},
 {id:"money",label:"钱",items:[
  ["suppliers","供应商 · 底价","users"],
  ["promos","优惠 · 推荐位","trophy"],
  ["stats","数据统计","sliders"]]},
 {id:"content",label:"内容",items:[
  ["i18n","语言 · 货币 · 翻译","globe"],
  ["tdac","TDAC 入口","send"],
  ["content","页面内容 · 搜索","lang"],
  ["ai","AI 客服","chat"]]},
 {id:"system",label:"系统",items:[
  ["users","用户 · 收藏","user"],
  ["roles","权限账号","shield"],
  ["audit","操作日志 · 设置","info"],
  ["mapping","前端对照表","check"]]}];
var NAV=NAV_GROUPS.reduce(function(all,g){return all.concat(g.items)},[]);
function groupOf(view){
 var key=view==="edit"?"products":view;
 return NAV_GROUPS.filter(function(g){
  return g.items.some(function(n){return n[0]===key})})[0]||NAV_GROUPS[0];
}
function badge(txt,cls){return '<span class="pill '+(cls||"")+'">'+escA(txt)+"</span>"}
function sw(on,fn,label){return '<span class="swlab"><button class="sw'+(on?" on":"")+'" aria-pressed="'+!!on+'" aria-label="'+escA(label||"开关")+'" onclick="'+fn+'"></button>'+escA(label||"")+"</span>"}
function field(label,inner,hint,full){return '<div class="afield'+(full?" full":"")+'"><label>'+label+"</label>"+inner+(hint?"<small>"+hint+"</small>":"")+"</div>"}
function inp(id,val,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" value="'+escA(val)+'" placeholder="'+escA(ph||"")+'">'}
function sel(id,opts,val){return '<select id="'+id+'">'+opts.map(function(o){
 var v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;
 return '<option value="'+escA(v)+'"'+(String(v)===String(val)?" selected":"")+">"+escA(t)+"</option>"}).join("")+"</select>"}
function val(id){var e=document.getElementById(id);return e?e.value.trim():""}
function head(title,desc,acts){return '<div class="adm-top"><div><h1>'+title+"</h1><p>"+desc+'</p></div><div class="acts">'+(acts||"")+"</div></div>"}
function renderLogin(){
 $("admin").innerHTML='<div class="adm-login"><div class="pic"><img src="assets/hero.jpg" alt="皮皮岛海景">'
  +'<div class="cap"><b>商家后台</b><span>管理产品、价格库存、订单派单、供应商与评价 —— 游客在前台看不到这里。</span></div></div>'
  +'<div class="panel"><form onsubmit="return admLogin(event)">'
  +'<div class="brand">HELLO THAILAND<small>TRIP · ADMIN</small></div>'
  +"<h1>后台登录</h1><p>这是管理端，和游客前台完全分开：前台给游客看产品下单，后台给你上架产品、改价格库存、处理订单。</p>"
  +'<label for="admUser">管理员账号</label><input id="admUser" value="Jack" autocomplete="username">'
  +'<label for="admPass">密码</label><input id="admPass" type="password" placeholder="原型演示：任意填写" autocomplete="current-password">'
  +'<button class="go" type="submit">登录进入后台</button>'
  +'<button class="back" type="button" onclick="closeAdmin()">← 返回游客前台</button>'
  +'<div class="note">正式版：后台用独立网址 + 独立账号密码 + 权限分级（运营 / 客服 / 财务 / 供应商），游客前台不放入口。</div>'
  +"</form></div></div>";
 window.scrollTo(0,0);
}
window.admLogin=function(e){e.preventDefault();A.logged=true;alog("登录商家后台");render();toast("已进入商家后台（管理端）");return false};
window.admLogout=function(){A.logged=false;renderLogin()};
function render(){
 if(!A.logged){renderLogin();return}
 var counts={orders:ORDERS.filter(function(o){return o.status==="待确认"||o.status==="退款中"}).length,
  reviews:REVDB.filter(function(r){return r.status==="待审核"}).length};
 var curGroup=groupOf(A.view);
 var curLabel=A.view==="edit"?"编辑产品"
  :(NAV.filter(function(n){return n[0]===A.view})[0]||["",""])[1];
 $("admin").innerHTML='<div class="adm"><aside class="adm-side">'
  +'<div class="adm-brand">HELLO THAILAND<small>TRIP · 商家后台原型</small></div>'
  +'<button class="adm-back" onclick="closeAdmin()">← 返回前台看效果</button>'
  +'<nav class="adm-nav" aria-label="后台菜单">'+NAV_GROUPS.map(function(g){
    var open=!!A.openGroups[g.id];
    var gCount=g.items.reduce(function(s,n){return s+(counts[n[0]]||0)},0);
    return '<div class="adm-group'+(open?" open":"")+(g.id===curGroup.id?" has-cur":"")+'">'
     +'<button class="adm-group-head" aria-expanded="'+open+'" onclick="admToggleGroup(\''+g.id+'\')">'
     +'<span class="adm-group-name">'+g.label+"</span>"
     +(!open&&gCount?'<span class="bdg">'+gCount+"</span>":"")
     +'<span class="adm-chev">'+icon("chevD")+"</span></button>"
     +(open?'<div class="adm-group-items">'+g.items.map(function(n){
        var on=A.view===n[0]||(A.view==="edit"&&n[0]==="products");
        return '<button class="'+(on?"on":"")+'"'+(on?' aria-current="page"':"")
         +' onclick="admGo(\''+n[0]+'\')">'+icon(n[2])
         +'<span class="adm-nav-lab">'+n[1]+"</span>"
         +(counts[n[0]]?'<span class="bdg">'+counts[n[0]]+"</span>":"")+"</button>"}).join("")+"</div>":"")
     +"</div>"}).join("")+"</nav>"
  +'<div class="who"><b>Jack</b>超级管理员<br>原型：改动只在本页生效并同步前台，刷新恢复；正式版存数据库。</div></aside>'
  +'<div class="adm-main"><div class="adm-topbar"><b>商家后台 · 管理端</b><span>'
  +escA(curGroup.label+" / "+curLabel)
  +'</span><span class="sp"></span><span>Jack · 超级管理员</span>'
  +'<button onclick="closeAdmin()">前台预览</button><button onclick="admLogout()">退出登录</button></div>'
  +VIEWS[A.view]()+"</div></div>";
 window.scrollTo(0,0);
}
window.openAdmin=function(){document.body.classList.add("admin-open");try{history.replaceState(null,"","#admin")}catch(e){}render()};
window.closeAdmin=function(){document.body.classList.remove("admin-open");try{history.replaceState(null,"","#")}catch(e){}renderChips();applyFilters();window.scrollTo(0,0)};
if(location.hash==="#admin")openAdmin();
window.admGo=function(v){A.view=v;A.openGroups[groupOf(v).id]=true;render()};
window.admToggleGroup=function(id){
 A.openGroups[id]=!A.openGroups[id];
 var y=window.scrollY;render();window.scrollTo(0,y)};
function saved(msg){toast(msg+"（原型：已同步本页前台，正式版写入数据库）")}
/* ---------- dashboard ---------- */
function vDash(){
 var on=PRODUCTS.filter(function(p){return p.status==="on"}).length;
 var pend=ORDERS.filter(function(o){return o.status==="待确认"}).length;
 var refund=ORDERS.filter(function(o){return o.status==="退款中"}).length;
 var revPend=REVDB.filter(function(r){return r.status==="待审核"}).length;
 var noPrice=PRODUCTS.filter(function(p){return !PKGDB[p.id].some(function(k){return k.adult})}).length;
 var funnel=[["进入首页（演示）",100,""],["搜索 / 点城市分类（演示）",62,"org"],["看产品详情（演示）",38,""],["选日期套餐（演示）",17,"org"],["下单付款（演示）",6,"grn"]];
 return head("数据总览","左边菜单分五组：日常（总览 / 订单 / 产品）置顶，其次商品、钱、内容、系统，点组名可展开收起。带「演示」的是版式示例数据，不是真实订单；产品、城市、分类数是前台真实数据。",
   '<button class="abtn org" onclick="admNewProduct()">'+icon("plus")+'新增产品</button><button class="abtn" onclick="admGo(\'mapping\')">看前端对照表</button>')
  +'<div class="kpis">'
  +'<button class="kpi" onclick="admGo(\'products\')"><span>在售产品</span><b>'+on+" / "+PRODUCTS.length+'</b><small>前台产品卡、分类计数、地图列表共用这一份数据</small></button>'
  +'<button class="kpi" onclick="admGo(\'orders\')"><span>待处理订单（演示）</span><b>'+pend+' 待确认 · '+refund+' 退款</b><small class="warn">新订单须通知 Jack 微信 + 邮箱</small></button>'
  +'<button class="kpi" onclick="admGo(\'packages\')"><span>未定价产品</span><b>'+noPrice+' 个询价中</b><small>供应商底价确认后填售价，前台自动从「询价」变价格</small></button>'
  +'<button class="kpi" onclick="admGo(\'reviews\')"><span>待审核评价（演示）</span><b>'+revPend+' 条</b><small>真实评价只来自已完成订单，审核后才上前台</small></button></div>'
  +'<div class="grid2"><div class="acard"><h2>转化漏斗（演示版式）</h2><p class="hint">正式版按真实访问统计：哪一步掉人最多，就优化哪一步。</p><div class="bars">'
  +funnel.map(function(f){return '<div class="bar"><span>'+f[0]+'</span><span class="track"><span class="fill '+f[2]+'" style="display:block;width:'+f[1]+'%"></span></span><b>'+f[1]+"%</b></div>"}).join("")
  +'</div></div><div class="acard"><h2>今天要处理</h2><p class="hint">按前台承诺反推的待办：免费取消、先确认后付款、中文客服跟进。</p>'
  +[["确认新订单并回客户","orders","待确认"],["处理退款申请（按取消政策算）","orders","退款中"],
     ["审核新评价","reviews","待审核"],["给询价产品补供应商底价","suppliers",""],
     ["检查 AI 客服未答问题","ai",""],["核对 TDAC 入口点击","tdac",""]]
    .map(function(t){return '<div class="arow"><div class="grow"><b class="t">'+t[0]+'</b></div>'
     +(t[2]?badge(t[2],"amber"):"")+'<div class="ops"><button class="abtn sm" onclick="admGo(\''+t[1]+'\')">去处理</button></div></div>'}).join("")
  +"</div></div>"
  +'<div class="acard"><h2>各城市 / 分类产品数（前台真实数据）</h2><p class="hint">前台城市横滑、分类胶囊、筛选弹窗、页脚链接的计数都从这里来，上下架自动更新。</p><div class="bars">'
  +CATDB.map(function(c){var n=PRODUCTS.filter(function(p){return p.cat===c.name&&p.status==="on"}).length;
    return '<div class="bar"><span>'+c.name+'</span><span class="track"><span class="fill" style="display:block;width:'+(n/PRODUCTS.length*100)+'%"></span></span><b>'+n+" 个</b></div>"}).join("")
  +"</div></div>";
}
/* ---------- frontend mapping ---------- */
var MAPPING=[
 ["顶栏","Logo / 返回首页","页面内容","站点名、副标题、Logo 图"],
 ["顶栏","三段搜索：目的地·日期·人数","页面内容 + 产品","热门词、搜索同义词、日期范围、成人/儿童年龄规则"],
 ["顶栏","语言 / 货币按钮","语言货币","启用语言、启用货币、汇率、默认规则"],
 ["顶栏","我的（收藏/登录）","用户收藏","邮箱登录、收藏同步、订单查看、出发提醒"],
 ["导航","探索泰国 / 景点下拉（13 城）","城市分类","城市名中英、图片、排序、上下线、坐标"],
 ["导航","玩什么下拉（5 分类）","城市分类","分类名、图标、排序、上下线"],
 ["导航","行程灵感 / 游客评价锚点","产品 / 评价","一日游推荐位、首页精选评价"],
 ["导航+横幅+页脚","TDAC 入境卡入口","TDAC 入口","开关、文案、链接、UTM、点击统计"],
 ["首页 Hero","大标题 / 副标题 / 三段搜索","页面内容","标题文案（只填中文自动翻译）、背景图"],
 ["城市横滑","13 城卡片 + 体验数","城市分类","城市图、产品数自动统计、无产品显示即将上线"],
 ["筛选栏","分类胶囊 + 计数","城市分类","分类与在售产品计数"],
 ["筛选弹窗","排序：推荐/评分/评价/时长","产品","推荐权重、评分、评价数、时长字段"],
 ["筛选弹窗","城市 / 时长 / 评分 / 服务特色","产品","城市、时长小时、真实评分、特色标签（接送/包团/小团/免排队/中文/免费取消）"],
 ["筛选栏","打开地图 + 编号图钉","城市分类","城市经纬度、产品所属城市、地图列表排序"],
 ["产品卡","封面图 / 精选·热门·新上架徽标","图片图集 + 优惠推荐","封面图、徽标类型与生效规则"],
 ["产品卡","收藏爱心","用户收藏","游客收藏、登录后跨设备同步"],
 ["产品卡","城市英文 / 标题 / 时长 / 特色 / 中文服务","产品","英文名、中文标题、时长、特色标签、服务语言"],
 ["产品卡","评分 + 评价数 / 起价或询价","评价 + 套餐价格","真实订单评分汇总、最低套餐价、未定价显示询价"],
 ["显示更多","分页加载","产品","每页数量、排序权重"],
 ["景点区","4 个景点卡","城市分类","景点名、所属城市、图片、排序"],
 ["为什么预订","3 张信任卡","页面内容","标题文案、图标、取消/付款承诺口径"],
 ["首页评价","综合评分 + 3 条精选评价","评价","精选开关、综合分自动计算、示例/真实标识"],
 ["详情页","面包屑 城市·分类 / 标题 / 评分行","产品 + 评价","所属城市分类、标题、评分评价数"],
 ["详情页","加入收藏 / 分享","用户收藏","收藏、分享链接生成（微信/LINE/WhatsApp）"],
 ["详情页","图集大图+4小图 / 查看全部N张 / 轮播网格","图片图集","图集排序、封面、中文说明、张数"],
 ["预订卡","起价 / 每人 / 货币","套餐价格","套餐最低价、计价单位、货币换算"],
 ["预订卡","人数选择（成人/儿童+年龄）","套餐价格","年龄段价格规则、每单人数上下限"],
 ["预订卡","日期选择（日历）","库存日期","可订/已满/关闭、提前预订天数、截单时间"],
 ["预订卡","服务语言选择","产品","该产品支持的服务语言"],
 ["预订卡","套餐列表（标准/接送/包团）","套餐价格","套餐名、说明、含接送、专属包团"],
 ["预订卡","出发时段 / 已满","库存日期","时段、每时段容量、已订数"],
 ["预订卡","不可订 + 下个可订日期","库存日期","休息星期、关闭日期、自动找下个可订日"],
 ["预订卡","免费取消 / 先预订后付款","产品 + 订单","取消提前小时数、退款比例、付款时机"],
 ["预订卡","查询可订情况按钮","订单","查库存→确认→付款→派单全流程入口"],
 ["详情正文","6 个特色格（取消/付款/时长/特色/中文/多语言）","产品","逐项开关与文案"],
 ["详情正文","行程亮点 / 介绍 / 含不含 / 集合信息","产品","只填中文，自动翻译；集合点+定位"],
 ["详情评价","评分分布条 / 筛选排序搜索评价","评价","星级分布、排序规则、关键词、审核状态"],
 ["评价","有帮助按钮","评价","有帮助计数、防刷"],
 ["你可能也喜欢","同城/同类推荐 4 个","产品","推荐规则、手动置顶"],
 ["手机底栏","询价 + 查询可订","套餐价格","移动端价格与下单入口"],
 ["AI 客服","悬浮按钮 / 快捷问题 / 对话","AI 客服","快捷问题、意图知识库、转人工、未答记录"],
 ["页脚","语言 / 货币选择器","语言货币","与顶栏共用同一配置"],
 ["页脚","热门目的地 / 玩什么链接","城市分类","链接取自城市与分类表"],
 ["页脚","支持：AI客服/TDAC/取消/联系","页面内容","政策文案、联系方式"],
 ["页脚","公司：关于/供应商合作/隐私/条款","页面内容 + 供应商","静态页文案、供应商招募入口"],
 ["页脚","支付方式徽标","订单付款","启用的支付渠道（Visa/MC/PromptPay/支付宝/微信）"],
 ["全站","所有中文文案多语言","语言货币","只填中文→自动翻译→人工抽检→发布"]];
function vMapping(){
 var q=A.mapQ;
 var rows=MAPPING.filter(function(m){return !q||m.join("").indexOf(q)>=0});
 return head("前端对照表","前台每一个按钮、字段在后台都有出处。点模块名直接跳过去改；改完回前台验证。",
   '<button class="abtn" onclick="closeAdmin()">回前台逐个点</button>')
  +'<div class="acard"><div class="toolbar"><input type="search" placeholder="搜前台元素，如：图集 / 退款 / TDAC" value="'+escA(q)+'" oninput="A.mapQ=this.value;render();var e=document.querySelector(\'.toolbar input\');e.focus();e.setSelectionRange(e.value.length,e.value.length)">'
  +badge(rows.length+" / "+MAPPING.length+" 项","blue")+"</div>"
  +rows.map(function(m){var nav=NAV.filter(function(n){return m[2].indexOf(n[1].split(" ")[0])>=0||n[1].indexOf(m[2].split(" ")[0])>=0})[0];
    return '<div class="arow"><div class="grow"><b class="t">'+escA(m[0])+" · "+escA(m[1])+'</b><span class="s">后台字段：'+escA(m[3])+"</span></div>"
     +badge(m[2],"orange")+"</div>"}).join("")
  +"</div>";
}
/* ---------- products ---------- */
function prodRows(){
 return PRODUCTS.filter(function(p){
  if(A.prodQ&&(p.title+p.city+p.cat).indexOf(A.prodQ)<0)return false;
  if(A.prodCity&&p.city!==A.prodCity)return false;
  if(A.prodCat&&p.cat!==A.prodCat)return false;
  if(A.prodStatus&&p.status!==A.prodStatus)return false;
  return true}).sort(function(a,b){return a.sort-b.sort});
}
function vProducts(){
 var rows=prodRows();
 return head("产品管理","对应前台：产品卡、详情页、搜索、筛选、地图、推荐。上下架、改标题/城市/分类/徽标/时长/特色，保存后回前台立刻能看到。",
   '<button class="abtn org" onclick="admNewProduct()">'+icon("plus")+'新增产品</button>')
  +'<div class="acard"><div class="toolbar">'
  +'<input type="search" placeholder="搜产品名 / 城市 / 分类" value="'+escA(A.prodQ)+'" oninput="A.prodQ=this.value;render();var e=document.querySelector(\'.toolbar input\');e.focus();e.setSelectionRange(e.value.length,e.value.length)">'
  +sel("fCity",[["","全部城市"]].concat(CITYDB.map(function(c){return c.zh})),A.prodCity).replace('id="fCity"','id="fCity" onchange="A.prodCity=this.value;render()"')
  +sel("fCat",[["","全部分类"]].concat(CATDB.map(function(c){return c.name})),A.prodCat).replace('id="fCat"','id="fCat" onchange="A.prodCat=this.value;render()"')
  +'<span class="seg">'+[["","全部"],["on","已上架"],["off","已下架"]].map(function(s){
     return '<button class="'+(A.prodStatus===s[0]?"on":"")+'" onclick="A.prodStatus=\''+s[0]+'\';render()">'+s[1]+"</button>"}).join("")+"</span>"
  +badge(rows.length+" 个","blue")+"</div>"
  +(rows.length?rows.map(function(p){
    var priced=PKGDB[p.id].some(function(k){return k.adult});
    return '<div class="arow"><img class="thumb" src="assets/'+p.img+'" alt="">'
     +'<div class="grow"><b class="t">'+escA(p.title)+'</b><span class="s">'+p.city+" · "+p.cat+" · "+p.dur+" · "+escA(p.feat)
     +" · 评分 "+p.rate+"（"+p.rev+" 示例） · 套餐 "+PKGDB[p.id].length+" 个</span></div>"
     +(p.badge?badge(p.badge,p.bt==="hot"?"red":"blue"):"")
     +badge(priced?"已定价":"询价中",priced?"green":"amber")
     +badge(p.status==="on"?"已上架":"已下架",p.status==="on"?"green":"red")
     +'<div class="ops">'+sw(p.status==="on","admToggleProd("+p.id+")","上架")
     +'<button class="abtn sm pri" onclick="admEdit('+p.id+')">编辑</button>'
     +'<button class="abtn sm" onclick="A.pkgPid='+p.id+';admGo(\'packages\')">套餐库存</button>'
     +'<button class="abtn sm" onclick="A.mediaPid='+p.id+';admGo(\'media\')">图集</button>'
     +'<button class="abtn sm" onclick="admCopyProd('+p.id+')">复制</button>'
     +'<button class="abtn sm" onclick="closeAdmin();openDetail('+p.id+')">前台预览</button></div></div>'}).join("")
   :'<div class="empty2">没有符合条件的产品，清除筛选或新增产品。</div>')
  +"</div>";
}
window.admToggleProd=function(id){var p=prod(id);p.status=p.status==="on"?"off":"on";
 alog((p.status==="on"?"上架":"下架")+"产品："+p.title);render();applyFilters();
 toast(p.status==="on"?"已上架，前台可见":"已下架，前台已隐藏")};
window.admCopyProd=function(id){var p=prod(id),n=JSON.parse(JSON.stringify(p));
 n.id=Math.max.apply(null,PRODUCTS.map(function(x){return x.id}))+1;
 n.title=p.title+"（副本）";n.status="off";n.sort=PRODUCTS.length+1;
 PRODUCTS.push(n);PKGDB[n.id]=JSON.parse(JSON.stringify(PKGDB[id]));
 alog("复制产品："+p.title);render();toast("已复制为草稿（已下架），编辑确认后再上架")};
window.admNewProduct=function(){
 var n=ensureProd({id:Math.max.apply(null,PRODUCTS.map(function(x){return x.id}))+1,
  city:"曼谷",en:"BANGKOK",cat:"一日游",img:"bangkok.jpg",badge:"新上架",bt:"new",
  title:"新产品（点编辑改标题）",dur:"8 小时",hrs:8,feat:"中文服务",rate:"—",rev:"0"});
 n.status="off";n.sort=PRODUCTS.length+1;PRODUCTS.push(n);
 PKGDB[n.id]=PKGS.map(function(k){return {id:k.id,name:k.name,desc:k.desc,slots:k.slots.slice(),
  closedDow:k.closedDow,closedLab:k.closedLab||"",adult:"",child:"",cost:"",cap:20,booked:0,
  cutoff:12,minP:1,maxP:30,childRule:"0–2 岁免费 / 3–11 岁儿童价 / 12 岁以上成人价",on:true}});
 alog("新增产品草稿");A.editId=n.id;A.view="edit";A.openGroups.daily=true;render()};
window.admEdit=function(id){A.editId=id;A.view="edit";A.openGroups.daily=true;render()};
function vEdit(){
 var p=prod(A.editId);if(!p){A.view="products";return vProducts()}
 var cityOpts=CITYDB.map(function(c){return c.zh});
 return head("编辑产品","只填中文，保存后自动进入翻译队列（语言货币模块）。带 * 必填；价格在「套餐 · 价格 · 库存」填，这里管内容与展示。",
   '<button class="abtn" onclick="admGo(\'products\')">← 产品列表</button>'
   +'<button class="abtn" onclick="closeAdmin();openDetail('+p.id+')">前台预览</button>'
   +'<button class="abtn pri" onclick="admSaveProd()">保存并同步前台</button>')
  +'<p class="mapnote"><b>前台对应：</b>标题/城市/分类/徽标/时长/特色 → 产品卡与详情标题行；亮点/介绍/含不含/集合 → 详情正文；取消与付款 → 预订卡两条承诺；坐标 → 地图图钉；关键词 → 搜索建议与筛选。</p>'
  +'<div class="acard"><h2>基本信息（产品卡 + 详情标题）</h2><div class="formgrid">'
  +field("产品标题 <i>*</i>",inp("eTitle",p.title),"前台卡片标题与详情 H1，只填中文",true)
  +field("所属城市 <i>*</i>",sel("eCity",cityOpts,p.city),"决定城市横滑计数、筛选、地图、面包屑")
  +field("所属分类 <i>*</i>",sel("eCat",CATDB.map(function(c){return c.name}),p.cat),"决定分类胶囊、玩什么下拉、页脚链接")
  +field("城市英文（卡片小字）",inp("eEn",p.en),"如 BANGKOK / PHUKET")
  +field("徽标",sel("eBadge",[["","无徽标"],["精选","精选"],["热门","热门"],["新上架","新上架"]],p.badge),"卡片左上角 + 预订卡徽标；精选卡片浅蓝底")
  +field("排序权重（越小越靠前）",inp("eSort",p.sort,"","number"),"推荐排序与显示更多顺序")
  +field("时长文案",inp("eDur",p.dur,"如 8 小时 / 约 1 小时"),"卡片与详情特色格显示")
  +field("时长小时数（筛选用）",inp("eHrs",p.hrs,"","number"),"筛选：3 小时以内 / 3–6 / 6 小时以上")
  +field("特色文案",inp("eFeat",p.feat,"如 小团 · 酒店接送"),"卡片第二行；含接送/小团/免排队会被筛选识别",true)
  +field("服务语言",inp("eLangs",p.langs),"预订卡语言选择与详情多语言格")
  +field("搜索关键词 / 同义词",inp("eKw",p.keywords),"客户搜别名也能找到，如 皮皮岛出海")
  +"</div></div>"
  +'<div class="acard"><h2>详情正文（只填中文，自动翻译）</h2><div class="formgrid">'
  +field("行程亮点（每行一条）",'<textarea id="eHl">'+escA(p.highlights)+"</textarea>","详情「行程亮点」圆点列表",true)
  +field("行程介绍",'<textarea id="eIntro">'+escA(p.intro)+"</textarea>","逐站行程、注意事项写这里",true)
  +field("包含（每行一条）",'<textarea id="eInc">'+escA(p.includes)+"</textarea>","详情绿色对勾列表")
  +field("不包含（每行一条）",'<textarea id="eExc">'+escA(p.excludes)+"</textarea>","详情红色叉列表")
  +field("集合信息",inp("eMeet",p.meet),"集合点/上车点，确认单附定位",true)
  +field("集合点纬度",inp("eLat",p.lat),"地图图钉位置")
  +field("集合点经度",inp("eLng",p.lng),"地图图钉位置")
  +"</div></div>"
  +'<div class="acard"><h2>预订承诺与供应商</h2><div class="formgrid">'
  +field("免费取消提前小时数",inp("eCancel",p.cancelHrs,"","number"),"预订卡与详情特色格；退款按此自动算")
  +field("付款方式",sel("ePayLater",[["1","先确认后付款"],["0","下单即付款"]],p.payLater?"1":"0"),"预订卡第二条承诺")
  +field("对接供应商",sel("eSupplier",[["","待指派"]].concat(SUPPLIERS.map(function(s){return s.name})),p.supplier),"派单默认发给该供应商，底价在供应商模块管")
  +field("上架状态",sel("eStatus",[["on","已上架（前台可见）"],["off","已下架 / 草稿"]],p.status),"下架后前台列表、搜索、地图都不显示")
  +field("SEO 标题",inp("eSeo",p.seo),"搜索引擎与分享卡片标题",true)
  +"</div>"
  +'<div class="toolbar" style="margin:18px 0 0"><button class="abtn pri" onclick="admSaveProd()">保存并同步前台</button>'
  +'<button class="abtn" onclick="A.pkgPid='+p.id+';admGo(\'packages\')">去填套餐价格库存</button>'
  +'<button class="abtn" onclick="A.mediaPid='+p.id+';admGo(\'media\')">去管图集</button></div></div>';
}
window.admSaveProd=function(){
 var p=prod(A.editId);
 if(!val("eTitle")){toast("标题不能为空");return}
 p.title=val("eTitle");p.city=val("eCity");p.cat=val("eCat");p.en=val("eEn").toUpperCase();
 p.badge=val("eBadge");p.bt=p.badge==="热门"?"hot":p.badge==="新上架"?"new":"";
 p.sort=+val("eSort")||p.sort;p.dur=val("eDur");p.hrs=+val("eHrs")||p.hrs;
 p.feat=val("eFeat");p.langs=val("eLangs");p.keywords=val("eKw");
 p.highlights=val("eHl");p.intro=val("eIntro");p.includes=val("eInc");p.excludes=val("eExc");
 p.meet=val("eMeet");p.lat=val("eLat");p.lng=val("eLng");
 p.cancelHrs=+val("eCancel")||24;p.payLater=val("ePayLater")==="1";
 p.supplier=val("eSupplier");p.status=val("eStatus");p.seo=val("eSeo");
 alog("编辑产品："+p.title+"（已进翻译队列）");
 renderChips();applyFilters();render();
 saved("产品已保存，中文已进自动翻译队列")};
/* ---------- taxonomy ---------- */
function vTaxonomy(){
 return head("城市 · 分类 · 景点","对应前台：城市横滑、景点下拉、玩什么下拉、分类胶囊、筛选城市、地图图钉、页脚目的地链接、景点区。",
   '<button class="abtn org" onclick="admAddCity()">'+icon("plus")+'新增城市</button>')
  +'<div class="acard"><h2>城市（'+CITYDB.length+'）</h2><p class="hint">无在售产品的城市前台显示「即将上线」；坐标决定地图图钉；排序决定横滑与下拉顺序。</p>'
  +CITYDB.map(function(c,i){var n=PRODUCTS.filter(function(p){return p.city===c.zh&&p.status==="on"}).length;
    return '<div class="arow"><img class="thumb" src="assets/'+c.img+'" alt="">'
     +'<div class="grow"><b class="t">'+escA(c.zh)+" · "+escA(c.en)+'</b><span class="s">'+n+" 个在售体验 · 坐标 "+(c.lat||"待填")+", "+(c.lng||"待填")+" · "+escA(c.intro)+"</span></div>"
     +badge(n?n+" 个体验":"即将上线",n?"green":"amber")
     +'<div class="ops">'+sw(c.on,"CITYDB["+i+"].on=!CITYDB["+i+"].on;alog('城市上下线："+c.zh+"');render()","上线")
     +'<button class="abtn sm" onclick="admMoveCity('+i+',-1)">上移</button>'
     +'<button class="abtn sm" onclick="admMoveCity('+i+',1)">下移</button>'
     +'<button class="abtn sm" onclick="closeAdmin();quickSearch(\''+c.zh+'\')">前台看</button></div></div>'}).join("")
  +"</div>"
  +'<div class="grid2"><div class="acard"><h2>分类（'+CATDB.length+'）</h2><p class="hint">对应分类胶囊、玩什么下拉、页脚「玩什么」。关掉后前台隐藏该分类入口（产品仍在全部里）。</p>'
  +CATDB.map(function(c,i){var n=PRODUCTS.filter(function(p){return p.cat===c.name&&p.status==="on"}).length;
    return '<div class="arow"><div class="grow"><b class="t">'+icon(c.icon)+" "+c.name+'</b><span class="s">'+n+" 个在售体验</span></div>"
     +'<div class="ops">'+sw(c.on,"CATDB["+i+"].on=!CATDB["+i+"].on;alog('分类开关："+c.name+"');render()","启用")+"</div></div>"}).join("")
  +'</div><div class="acard"><h2>首页景点区（'+ATTRDB.length+'）</h2><p class="hint">对应首页「不能错过的景点」4 张卡，点卡进所属城市产品列表。</p>'
  +ATTRDB.map(function(a,i){return '<div class="arow"><img class="thumb" src="assets/'+a.img+'" alt="">'
    +'<div class="grow"><b class="t">'+escA(a.name)+'</b><span class="s">'+a.city+" · 查看相关体验</span></div>"
    +'<div class="ops">'+sw(a.on,"ATTRDB["+i+"].on=!ATTRDB["+i+"].on;render()","显示")+"</div></div>"}).join("")
  +"</div></div>";
}
window.admMoveCity=function(i,d){var j=i+d;if(j<0||j>=CITYDB.length)return;
 var t=CITYDB[i];CITYDB[i]=CITYDB[j];CITYDB[j]=t;alog("城市排序调整");render()};
window.admAddCity=function(){CITYDB.push({zh:"新城市",en:"NEW CITY",img:"bangkok.jpg",
 sort:CITYDB.length+1,on:false,lat:"",lng:"",intro:"待填城市介绍"});
 alog("新增城市草稿");render();toast("已加城市草稿（未上线），正式版在这里填中英文名、图、坐标")};
/* ---------- packages / price / inventory ---------- */
function invStatus(pid,iso,dow){
 var o=(INV[pid]||{})[iso];if(o)return o;
 var today=isoOf(new Date());if(iso<today)return "past";
 return "ok";
}
function vPackages(){
 var p=prod(A.pkgPid)||PRODUCTS[0];A.pkgPid=p.id;
 var pkgs=PKGDB[p.id];
 var now=new Date(),base=new Date(now.getFullYear(),now.getMonth()+A.invMonth,1);
 var y=base.getFullYear(),mo=base.getMonth(),firstDow=base.getDay(),dim=new Date(y,mo+1,0).getDate();
 var cal='<div class="calgrid">'+["日","一","二","三","四","五","六"].map(function(d){return '<span class="dowh">'+d+"</span>"}).join("");
 for(var i=0;i<firstDow;i++)cal+="<span></span>";
 for(var d=1;d<=dim;d++){
  var iso=y+"-"+String(mo+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
  var st=invStatus(p.id,iso,new Date(y,mo,d).getDay());
  var lab={ok:"可订",full:"已满",closed:"关闭",past:"已过"}[st];
  cal+='<button class="aday '+st+'" '+(st==="past"?"disabled":"")+' onclick="admCycleInv(\''+iso+'\')"><b>'+d+"</b><span>"+lab+"</span><small>容量 "+pkgs[0].cap+"</small></button>";
 }
 cal+="</div>";
 return head("套餐 · 价格 · 库存 · 日期","对应预订卡：选日期出套餐、时段已满、不可订与下个可订日、人数年龄计价。售价留空前台显示「询价」，填了自动显示价格；底价只在后台看，前台永不显示。",
   '<button class="abtn" onclick="closeAdmin();openDetail('+p.id+')">前台预览预订卡</button>')
  +'<div class="acard"><div class="toolbar"><span style="font-weight:800">选择产品</span>'
  +sel("pkgPid",PRODUCTS.map(function(x){return [x.id,x.city+" · "+x.title]}),p.id)
    .replace('id="pkgPid"','id="pkgPid" style="flex:1;min-width:220px" onchange="A.pkgPid=+this.value;render()"')
  +badge(p.status==="on"?"已上架":"已下架",p.status==="on"?"green":"red")+"</div>"
  +pkgs.map(function(k,i){
    var margin=(k.adult&&k.cost)?("毛利 ฿"+(k.adult-k.cost)+" / 人"):"填售价+底价后自动算毛利";
    return '<div style="border:1.5px solid #dfe5ee;border-radius:12px;padding:16px;margin-bottom:14px">'
     +'<div class="arow" style="padding-top:0"><div class="grow"><b class="t">'+escA(k.name)+'</b><span class="s">'+escA(k.desc)
     +" · 时段 "+k.slots.join(" / ")+(k.closedLab?" · "+k.closedLab:"")+"</span></div>"
     +badge(k.adult?"售价 ฿"+k.adult:"询价中",k.adult?"green":"amber")
     +'<div class="ops">'+sw(k.on,"PKGDB["+p.id+"]["+i+"].on=!PKGDB["+p.id+"]["+i+"].on;render()","启用")+"</div></div>"
     +'<div class="formgrid">'
     +field("套餐名",inp("pkName"+i,k.name),"预订卡套餐标题")
     +field("套餐说明",inp("pkDesc"+i,k.desc),"含接送/包团等写清")
     +field("成人售价 ฿（空=询价）",inp("pkAdult"+i,k.adult,"待供应商确认后填","number"),"前台起价取最低套餐价")
     +field("儿童售价 ฿",inp("pkChild"+i,k.child,"","number"),"按年龄规则计价")
     +field("供应商底价 ฿（仅后台）",inp("pkCost"+i,k.cost,"供应商确认后填","number"),margin)
     +field("每时段容量",inp("pkCap"+i,k.cap,"","number"),"订满后前台时段显示已满")
     +field("出发时段（逗号分隔）",inp("pkSlots"+i,k.slots.join(", ")),"如 08:00, 09:30, 13:00")
     +field("休息星期",sel("pkClosed"+i,[["","无休息"],["0","周日休息"],["1","周一休息"],["2","周二休息"],["3","周三休息"],["4","周四休息"],["5","周五休息"],["6","周六休息"]],
        k.closedDow===null?"":k.closedDow),"休息日不可订，前台自动给下个可订日")
     +field("截单提前小时",inp("pkCut"+i,k.cutoff,"","number"),"出发前多久停止接单")
     +field("人数范围",inp("pkRange"+i,k.minP+"-"+k.maxP),"最少-最多，如 1-30")
     +field("儿童年龄计价规则",inp("pkChildRule"+i,k.childRule),"对应人数选择里儿童年龄必填",true)
     +"</div></div>"}).join("")
  +'<div class="toolbar" style="margin:0"><button class="abtn pri" onclick="admSavePkgs()">保存套餐价格</button>'
  +'<button class="abtn" onclick="admAddPkg()">'+icon("plus")+'新增套餐</button>'
  +'<span style="color:#8494ab;font-size:13px">价格未确认前保持询价，不编价。</span></div></div>'
  +'<div class="acard"><h2>库存日历 · '+y+" 年 "+(mo+1)+' 月</h2>'
  +'<p class="hint">点日期循环切换：可订 → 已满 → 关闭。前台选到关闭/已满日期时，套餐显示不可订并推荐下个可订日。节假日涨价、包船海况停航都在这里关日期。</p>'
  +'<div class="toolbar"><button class="abtn sm" onclick="A.invMonth=Math.max(0,A.invMonth-1);render()">上个月</button>'
  +'<button class="abtn sm" onclick="A.invMonth=Math.min(11,A.invMonth+1);render()">下个月</button>'
  +badge("可订","green")+badge("已满","amber")+badge("关闭")+"</div>"+cal+"</div>";
}
window.admCycleInv=function(iso){
 INV[A.pkgPid]=INV[A.pkgPid]||{};
 var cur=INV[A.pkgPid][iso]||"ok";
 INV[A.pkgPid][iso]=cur==="ok"?"full":cur==="full"?"closed":"ok";
 alog("库存调整 "+iso+" → "+INV[A.pkgPid][iso]);render()};
window.admSavePkgs=function(){
 PKGDB[A.pkgPid].forEach(function(k,i){
  k.name=val("pkName"+i)||k.name;k.desc=val("pkDesc"+i);
  k.adult=val("pkAdult"+i);k.child=val("pkChild"+i);k.cost=val("pkCost"+i);
  k.cap=+val("pkCap"+i)||k.cap;
  k.slots=val("pkSlots"+i).split(/[,，]/).map(function(s){return s.trim()}).filter(Boolean);
  var c=val("pkClosed"+i);k.closedDow=c===""?null:+c;
  k.closedLab=c===""?"":"周"+"日一二三四五六"[+c]+"休息";
  k.cutoff=+val("pkCut"+i)||12;
  var r=val("pkRange"+i).split("-");k.minP=+r[0]||1;k.maxP=+r[1]||30;
  k.childRule=val("pkChildRule"+i)});
 alog("保存套餐价格："+prod(A.pkgPid).title);render();
 saved("套餐已保存")};
window.admAddPkg=function(){PKGDB[A.pkgPid].push({id:"pkg"+Date.now(),name:"新套餐",
 desc:"套餐说明待填",slots:["08:00"],closedDow:null,closedLab:"",adult:"",child:"",
 cost:"",cap:20,booked:0,cutoff:12,minP:1,maxP:30,
 childRule:"0–2 岁免费 / 3–11 岁儿童价 / 12 岁以上成人价",on:true});
 alog("新增套餐");render()};
/* ---------- media ---------- */
var ASSETS=["hero.jpg","bangkok.jpg","phuket.jpg","chiangmai.jpg","pattaya.jpg","hatyai.jpg",
 "huahin.jpg","samui.jpg","krabi.jpg","lipe.jpg","ayutthaya.jpg","chiangrai.jpg","kohchang.jpg",
 "pai.jpg","floating.jpg","cruise.jpg","muaythai.jpg","airport.jpg","longtail.jpg","elephant.jpg",
 "van.jpg","show.jpg"];
function vMedia(){
 var p=prod(A.mediaPid)||PRODUCTS[0];A.mediaPid=p.id;
 return head("图片图集","对应前台：产品卡封面、详情大图+4 小图、查看全部 N 张、轮播/网格、搜索建议缩略图、城市卡图。封面换了，产品卡立刻换。",
   '<button class="abtn" onclick="closeAdmin();openDetail('+p.id+')">前台预览图集</button>')
  +'<div class="acard"><div class="toolbar"><span style="font-weight:800">选择产品</span>'
  +sel("mediaPid",PRODUCTS.map(function(x){return [x.id,x.city+" · "+x.title]}),p.id)
    .replace('id="mediaPid"','id="mediaPid" style="flex:1;min-width:220px" onchange="A.mediaPid=+this.value;render()"')
  +badge(p.gallery.length+" 张","blue")+"</div>"
  +'<p class="hint">第 1 张是封面（产品卡 + 详情大图），前 5 张进详情拼图，全部进「查看全部」。说明只填中文，自动翻译成各语言 alt。</p>'
  +'<div class="mediagrid">'+p.gallery.map(function(g,i){
    return '<div class="mitem'+(i===0?" cover":"")+'"><img src="assets/'+g+'" alt="">'
     +'<div class="mb">'+(i===0?badge("封面 · 卡片+大图","blue"):badge("第 "+(i+1)+" 张"))
     +'<input value="'+escA(p.alts[i]||"")+'" aria-label="图片说明" onchange="prod('+p.id+').alts['+i+']=this.value;alog(\'改图片说明\')">'
     +'<div class="ops">'
     +(i>0?'<button class="abtn sm" onclick="admMediaMove('+i+',-1)">前移</button>':"")
     +(i<p.gallery.length-1?'<button class="abtn sm" onclick="admMediaMove('+i+',1)">后移</button>':"")
     +(i>0?'<button class="abtn sm pri" onclick="admMediaCover('+i+')">设封面</button>':"")
     +'<button class="abtn sm danger" onclick="admMediaDel('+i+')">删除</button>'
     +"</div></div></div>"}).join("")+"</div>"
  +'<h3>从图库添加（同景点高清图，建图库复用）</h3><div class="seg">'
  +ASSETS.filter(function(a){return p.gallery.indexOf(a)<0}).slice(0,12).map(function(a){
    return '<button onclick="admMediaAdd(\''+a+'\')">+ '+a+"</button>"}).join("")+"</div>"
  +'<h3>上传新图</h3><p class="hint">正式版上传后自动裁切卡片/详情/缩略图三种尺寸并压缩；原型只预览，不保存。</p>'
  +'<input type="file" accept="image/*" aria-label="上传图片" onchange="admMediaUpload(this)">'
  +'<div id="upPrev" style="margin-top:12px"></div></div>';
}
window.admMediaMove=function(i,d){var p=prod(A.mediaPid),j=i+d;
 var t=p.gallery[i];p.gallery[i]=p.gallery[j];p.gallery[j]=t;
 var a=p.alts[i];p.alts[i]=p.alts[j];p.alts[j]=a;p.img=p.gallery[0];
 alog("图集排序："+p.title);render();applyFilters()};
window.admMediaCover=function(i){var p=prod(A.mediaPid);
 var g=p.gallery.splice(i,1)[0],a=p.alts.splice(i,1)[0];
 p.gallery.unshift(g);p.alts.unshift(a);p.img=g;
 alog("换封面："+p.title);render();applyFilters();toast("封面已换，回前台看产品卡")};
window.admMediaDel=function(i){var p=prod(A.mediaPid);
 if(p.gallery.length<=1){toast("至少保留 1 张封面图");return}
 p.gallery.splice(i,1);p.alts.splice(i,1);p.img=p.gallery[0];
 alog("删图集图片："+p.title);render();applyFilters()};
window.admMediaAdd=function(a){var p=prod(A.mediaPid);
 p.gallery.push(a);p.alts.push(p.title+" 照片 "+p.gallery.length);
 alog("图集加图："+a);render();toast("已加入图集，共 "+p.gallery.length+" 张")};
window.admMediaUpload=function(input){
 if(!input.files||!input.files[0])return;
 var url=URL.createObjectURL(input.files[0]);
 document.getElementById("upPrev").innerHTML='<img src="'+url+'" alt="上传预览" style="max-width:320px;border-radius:12px"><p style="color:#5b6b82;font-size:13px">原型预览：'+escA(input.files[0].name)+'，正式版上传到图库并生成三种尺寸。</p>';
 alog("上传图片预览")};
/* ---------- reviews ---------- */
function vReviews(){
 var rows=REVDB.filter(function(r){return !A.revStatus||r.status===A.revStatus});
 var pub=REVDB.filter(function(r){return r.status==="已发布"});
 var avg=pub.length?(pub.reduce(function(s,r){return s+r.stars},0)/pub.length).toFixed(1):"—";
 var dist=[5,4,3,2,1].map(function(s){var n=pub.filter(function(r){return r.stars===s}).length;
  return [s,pub.length?Math.round(n/pub.length*100):0]});
 return head("评分评价","对应前台：卡片评分、详情综合分与星级分布、评价筛选排序搜索、首页精选评价、有帮助。真实评价只来自已完成订单；下面是演示评价，正式上线替换。",
   '<button class="abtn" onclick="closeAdmin();openReviews(null)">前台看评价</button>')
  +'<div class="kpis"><div class="kpi"><span>综合评分（已发布演示）</span><b>'+avg+" / 5</b><small>前台卡片与详情自动同步，不手填</small></div>"
  +'<div class="kpi"><span>待审核</span><b>'+REVDB.filter(function(r){return r.status==="待审核"}).length+' 条</b><small>审核通过才上前台，差评不删只回复</small></div>'
  +'<div class="kpi"><span>首页精选</span><b>'+REVDB.filter(function(r){return r.featured&&r.status==="已发布"}).length+' 条</b><small>首页「游客怎么说」取精选前 3 条</small></div>'
  +'<div class="kpi"><span>评价邀请</span><b>完成自动发</b><small>订单完成后发邮件/微信邀请，带订单验证</small></div></div>'
  +'<div class="acard"><h2>星级分布（详情页分布条）</h2><div class="bars">'
  +dist.map(function(d){return '<div class="bar"><span>'+d[0]+' 星</span><span class="track"><span class="fill org" style="display:block;width:'+d[1]+'%"></span></span><b>'+d[1]+"%</b></div>"}).join("")
  +'</div></div><div class="acard"><div class="toolbar"><span class="seg">'
  +[["","全部"],["待审核","待审核"],["已发布","已发布"],["已隐藏","已隐藏"]].map(function(s){
    return '<button class="'+(A.revStatus===s[0]?"on":"")+'" onclick="A.revStatus=\''+s[0]+'\';render()">'+s[1]+"</button>"}).join("")
  +"</span>"+badge(rows.length+" 条","blue")+"</div>"
  +rows.map(function(r){var p=prod(r.pid);
    return '<div class="arow"><div class="grow"><b class="t">'+"★".repeat(r.stars)+"☆".repeat(5-r.stars)+" · "+escA(r.who)+'</b>'
     +'<span class="s">'+escA(p?p.title:"")+" · "+r.date+" · "+escA(r.order)+" · 有帮助 "+r.helpful+'</span>'
     +'<span class="s" style="color:#1d2d50;margin-top:5px">'+escA(r.text)+"</span>"
     +(r.reply?'<span class="s" style="margin-top:5px">商家回复：'+escA(r.reply)+"</span>":"")
     +'<div style="display:flex;gap:8px;margin-top:9px;flex-wrap:wrap"><input id="rep'+r.id+'" placeholder="回复这条评价（只填中文自动翻译）" value="'+escA(r.reply)+'" style="flex:1;min-width:200px;border:1px solid #c9d2de;border-radius:9px;padding:9px 12px;font-size:13.5px">'
     +'<button class="abtn sm" onclick="admRevReply('+r.id+')">回复</button></div></div>'
     +badge(r.status,r.status==="已发布"?"green":r.status==="待审核"?"amber":"red")
     +(r.featured?badge("首页精选","orange"):"")
     +'<div class="ops">'
     +(r.status!=="已发布"?'<button class="abtn sm pri" onclick="admRevSet('+r.id+',\'已发布\')">通过</button>':"")
     +(r.status!=="已隐藏"?'<button class="abtn sm" onclick="admRevSet('+r.id+',\'已隐藏\')">隐藏</button>':"")
     +'<button class="abtn sm" onclick="admRevFeat('+r.id+')">'+(r.featured?"取消精选":"设精选")+"</button>"
     +"</div></div>"}).join("")
  +"</div>";
}
window.admRevSet=function(id,st){var r=REVDB.filter(function(x){return x.id===id})[0];
 r.status=st;alog("评价"+st+" #"+id);render();toast("评价已"+st)};
window.admRevFeat=function(id){var r=REVDB.filter(function(x){return x.id===id})[0];
 r.featured=!r.featured;alog((r.featured?"设":"取消")+"首页精选评价 #"+id);render()};
window.admRevReply=function(id){var r=REVDB.filter(function(x){return x.id===id})[0];
 r.reply=val("rep"+id);alog("回复评价 #"+id);render();saved("回复已发布")};
/* ---------- orders ---------- */
var ORD_FLOW=["待确认","待付款","已付款","已派单","已完成"];
function vOrders(){
 var rows=ORDERS.filter(function(o){return !A.ordStatus||o.status===A.ordStatus});
 var selO=ORDERS.filter(function(o){return o.id===A.ordId})[0];
 return head("订单 · 付款 · 派单 · 退款","对应前台「查询可订情况」之后的全流程：确认→付款→派单给供应商→出行→完成邀评；取消按产品政策自动算退款。下面是演示单，金额待供应商确认价后显示。",
   '<button class="abtn org" onclick="admNewOrder()">模拟新订单</button>')
  +'<div class="acard"><div class="toolbar"><span class="seg">'
  +[["","全部"]].concat(ORD_FLOW.concat(["退款中","已退款","已取消"]).map(function(s){return [s,s]}))
    .map(function(s){return '<button class="'+(A.ordStatus===s[0]?"on":"")+'" onclick="A.ordStatus=\''+s[0]+'\';render()">'+s[1]+"</button>"}).join("")
  +"</span>"+badge(rows.length+" 单","blue")+"</div>"
  +(rows.length?rows.map(function(o){var p=prod(o.pid);
    return '<div class="arow"><img class="thumb" src="assets/'+(p?p.img:"hero.jpg")+'" alt="">'
     +'<div class="grow"><b class="t">'+o.id+" · "+escA(p?p.title:"")+'</b>'
     +'<span class="s">'+o.cust+" · "+o.date+" "+o.slot+" · "+o.people+" · "+o.pkg+" · "+o.lang+'</span>'
     +'<span class="s">'+o.pay+" · 金额 "+(o.amount?"฿"+o.amount:"待确认")+" · 供应商 "+(o.supplier||"未派单")+"</span></div>"
     +badge(o.status,o.status==="已完成"?"green":o.status==="退款中"?"red":o.status==="待确认"?"amber":"blue")
     +'<div class="ops"><button class="abtn sm pri" onclick="A.ordId=\''+o.id+'\';render()">处理</button></div></div>'}).join("")
   :'<div class="empty2">该状态暂无演示订单。</div>')
  +"</div>"
  +(selO?vOrderDetail(selO):'<p class="mapnote">点任意订单「处理」，看确认、收款、派单、退款、通知客户的完整动作。</p>');
}
function vOrderDetail(o){
 var p=prod(o.pid),idx=ORD_FLOW.indexOf(o.status);
 var tl=ORD_FLOW.map(function(s,i){
   return '<div class="tl '+(i<idx||o.status==="已完成"?"done":i===idx?"now":"")+'"><span class="dot"></span><div><b>'+s+"</b><span>"
    +["核对库存与供应商，确认后通知客户付款","发付款链接：Visa/Mastercard/PromptPay/支付宝/微信","收款到账，生成确认单/电子凭证","把客户、时间、集合点发供应商，拿司机/船长信息","出行完成，自动发评价邀请与 TDAC/回程接送推荐"][i]
    +"</span></div></div>"}).join("");
 if(o.status==="退款中"||o.status==="已退款")
  tl+='<div class="tl now"><span class="dot"></span><div><b>'+o.status+'</b><span>按产品取消政策算：出发前 '+(p?p.cancelHrs:24)+' 小时以上全额退，之后按比例；原路退回支付渠道。</span></div></div>';
 return '<div class="acard"><h2>订单处理 · '+o.id+'</h2><p class="hint">'+escA(o.note)+'。正式版每一步自动通知：客户邮件/微信、Jack 微信+邮箱、供应商 LINE/WhatsApp。</p>'
  +'<div class="grid2"><div><dl class="kv">'
  +"<dt>产品</dt><dd>"+escA(p?p.title:"")+"</dd><dt>套餐</dt><dd>"+o.pkg+"</dd>"
  +"<dt>日期时段</dt><dd>"+o.date+" "+o.slot+"</dd><dt>人数</dt><dd>"+o.people+"</dd>"
  +"<dt>服务语言</dt><dd>"+o.lang+"</dd><dt>客户</dt><dd>"+o.cust+" · "+o.contact+"</dd>"
  +"<dt>出行信息</dt><dd>"+escA(o.extra)+"</dd><dt>付款</dt><dd>"+o.pay+" · 金额 "+(o.amount?"฿"+o.amount:"待供应商确认")+"</dd>"
  +"<dt>供应商</dt><dd>"+(o.supplier||"未派单")+"</dd></dl>"
  +'<h3>派单给供应商</h3><div class="toolbar">'
  +sel("ordSup",SUPPLIERS.map(function(s){return s.name}),o.supplier||SUPPLIERS[0].name)
    .replace('id="ordSup"','id="ordSup" style="flex:1"')
  +'<button class="abtn pri" onclick="admDispatch(\''+o.id+'\')">派单并通知</button></div>'
  +'<h3>金额（确认价后填）</h3><div class="toolbar">'
  +'<input id="ordAmt" type="number" placeholder="订单金额 ฿" value="'+escA(o.amount)+'" style="border:1px solid #c9d2de;border-radius:10px;padding:11px 13px;min-height:44px">'
  +'<button class="abtn" onclick="admOrdAmt(\''+o.id+'\')">保存金额</button></div></div>'
  +'<div><h3 style="margin-top:0">订单进度</h3><div class="timeline">'+tl+"</div></div></div>"
  +'<div class="toolbar" style="margin:16px 0 0">'
  +(idx>=0&&idx<ORD_FLOW.length-1?'<button class="abtn pri" onclick="admOrdNext(\''+o.id+'\')">推进到「'+ORD_FLOW[idx+1]+'」</button>':"")
  +(o.status==="退款中"?'<button class="abtn pri" onclick="admOrdSet(\''+o.id+'\',\'已退款\')">批准退款（原路退回）</button>':"")
  +(o.status!=="已取消"&&o.status!=="已完成"&&o.status!=="已退款"
    ?'<button class="abtn danger" onclick="admOrdSet(\''+o.id+'\',\'退款中\')">客户取消 → 算退款</button>':"")
  +'<button class="abtn" onclick="toast(\'原型：已给客户发确认单（邮件/微信），含集合点定位与客服联系方式\');alog(\'发确认单 '+o.id+'\')">发确认单给客户</button>'
  +'<button class="abtn" onclick="A.ordId=null;render()">关闭</button></div></div>';
}
function ord(id){return ORDERS.filter(function(o){return o.id===id})[0]}
window.admOrdNext=function(id){var o=ord(id),i=ORD_FLOW.indexOf(o.status);
 o.status=ORD_FLOW[Math.min(i+1,ORD_FLOW.length-1)];
 alog("订单 "+id+" → "+o.status);render();toast("订单已推进到「"+o.status+"」，已通知客户与 Jack")};
window.admOrdSet=function(id,st){ord(id).status=st;alog("订单 "+id+" → "+st);render();
 toast(st==="已退款"?"退款已批准，原路退回并通知客户":"已进入退款流程，按取消政策核算")};
window.admDispatch=function(id){var o=ord(id);o.supplier=val("ordSup");
 if(o.status==="已付款"||o.status==="待付款")o.status="已派单";
 alog("派单 "+id+" → "+o.supplier);render();toast("已派单给供应商，等待回司机/船长信息")};
window.admOrdAmt=function(id){ord(id).amount=val("ordAmt");alog("订单金额 "+id);render();saved("金额已保存")};
window.admNewOrder=function(){
 var p=PRODUCTS[Math.floor(Math.random()*PRODUCTS.length)];
 ORDERS.unshift({id:"HTT-DEMO-"+String(ORDERS.length+1).padStart(3,"0"),pid:p.id,
  cust:"演示新客户",contact:"邮箱（演示）",date:"明天",slot:"09:30",people:"成人 x 2",
  lang:"中文服务",pkg:"标准套餐",status:"待确认",pay:"未付款（先确认后付款）",amount:"",
  supplier:p.supplier||"",extra:"集合/酒店信息待填",note:"演示单，非真实订单"});
 alog("模拟新订单");render();toast("新订单已生成，正式版同步通知 Jack 微信 + 邮箱")};
/* ---------- suppliers ---------- */
function vSuppliers(){
 return head("供应商 · 底价","对应前台承诺的背后：本地供应商对接、确认价、派单。底价只有超级管理员/财务能看，客服和前台都看不到；售价减底价自动算毛利。",
   '<button class="abtn org" onclick="admAddSupplier()">'+icon("plus")+'新增供应商</button>')
  +'<div class="acard"><p class="hint">下面是待录入占位：把真实车队、船家、景区联系人、LINE/WhatsApp、底价表填进来，产品编辑里就能指派，订单一键派单。</p>'
  +SUPPLIERS.map(function(s,i){
    return '<div style="border:1.5px solid #dfe5ee;border-radius:12px;padding:16px;margin-bottom:14px">'
     +'<div class="arow" style="padding-top:0"><div class="grow"><b class="t">'+escA(s.name)+'</b>'
     +'<span class="s">'+s.city+" · "+s.cats+" · 结算 "+s.settle+" · 履约评分 "+s.rate+" · "+escA(s.docs)+"</span></div>"
     +badge(s.base?"底价已录":"底价待录",s.base?"green":"amber")
     +'<div class="ops">'+sw(s.on,"SUPPLIERS["+i+"].on=!SUPPLIERS["+i+"].on;render()","合作中")+"</div></div>"
     +'<div class="formgrid">'
     +field("供应商名称",inp("supName"+i,s.name))
     +field("城市 / 品类",inp("supCats"+i,s.city+" · "+s.cats))
     +field("联系人",inp("supContact"+i,s.contact))
     +field("LINE / WhatsApp",inp("supLine"+i,s.line||s.wa,"派单通知发这里"))
     +field("底价说明（仅后台）",inp("supBase"+i,s.base,"如 9座车 ฿/天、包船 ฿/趟，确认后填"))
     +field("结算方式",sel("supSettle"+i,["每单结","周结","月结","预付额度"],s.settle))
     +"</div></div>"}).join("")
  +'<button class="abtn pri" onclick="admSaveSuppliers()">保存供应商</button></div>'
  +'<div class="acard"><h2>派单记录（演示订单）</h2>'
  +ORDERS.filter(function(o){return o.supplier}).map(function(o){
    return '<div class="arow"><div class="grow"><b class="t">'+o.id+" → "+escA(o.supplier)+'</b><span class="s">'
     +escA(prod(o.pid)?prod(o.pid).title:"")+" · "+o.date+" "+o.slot+"</span></div>"
     +badge(o.status,"blue")+"</div>"}).join("")
  +'<p class="hint" style="margin-top:12px">供应商只能登录看自己的派单（权限模块），看不到售价、其他供应商和客户联系方式以外的信息。</p></div>';
}
window.admSaveSuppliers=function(){SUPPLIERS.forEach(function(s,i){
 s.name=val("supName"+i)||s.name;s.contact=val("supContact"+i);
 s.line=val("supLine"+i);s.base=val("supBase"+i);s.settle=val("supSettle"+i)});
 alog("保存供应商与底价");render();saved("供应商已保存")};
window.admAddSupplier=function(){SUPPLIERS.push({id:SUPPLIERS.length+1,
 name:"新供应商（待录入）",city:"曼谷",cats:"一日游",contact:"待录入",line:"",wa:"",
 base:"",settle:"每单结",rate:"—",on:true,docs:"证件待上传"});
 alog("新增供应商");render()};
/* ---------- promos ---------- */
function vPromos(){
 var badged=PRODUCTS.filter(function(p){return p.badge});
 return head("优惠 · 推荐位","对应前台：精选/热门/新上架徽标、推荐排序、首页展示顺序。优惠规则 Jack 定了再开，不先斩后奏。",
   '<button class="abtn org" onclick="admAddPromo()">'+icon("plus")+'新增优惠</button>')
  +'<div class="acard"><h2>优惠活动</h2><p class="hint">开启后下单页出现优惠码/自动抵扣；与供应商底价联动，毛利为负自动拦截。</p>'
  +PROMOS.map(function(pr,i){return '<div class="arow"><div class="grow"><b class="t">'+escA(pr.name)+'</b>'
    +'<span class="s">'+pr.type+" · "+escA(pr.rule)+" · 适用 "+pr.scope+" · 已用 "+pr.used+" 次</span></div>"
    +badge(pr.on?"进行中":"未开启",pr.on?"green":"")
    +'<div class="ops">'+sw(pr.on,"PROMOS["+i+"].on=!PROMOS["+i+"].on;alog('优惠开关："+pr.name+"');render()","开启")+"</div></div>"}).join("")
  +'</div><div class="acard"><h2>徽标与推荐位（前台卡片）</h2>'
  +'<p class="hint">精选=浅蓝卡+徽标，热门=红徽标，新上架=深蓝徽标。在产品编辑里逐个改，或按规则自动：新上架 30 天、热门按真实订单量、精选由 Jack 手选。</p>'
  +badged.map(function(p){return '<div class="arow"><img class="thumb" src="assets/'+p.img+'" alt="">'
    +'<div class="grow"><b class="t">'+escA(p.title)+'</b><span class="s">'+p.city+" · "+p.cat+" · 排序权重 "+p.sort+"</span></div>"
    +badge(p.badge,p.bt==="hot"?"red":"blue")
    +'<div class="ops"><button class="abtn sm" onclick="admEdit('+p.id+')">改徽标/排序</button></div></div>'}).join("")
  +"</div>";
}
window.admAddPromo=function(){PROMOS.push({id:PROMOS.length+1,name:"新优惠（待 Jack 定规则）",
 type:"优惠码",rule:"规则待定",scope:"全部产品",on:false,used:0});
 alog("新增优惠草稿");render()};
/* ---------- i18n ---------- */
function vI18n(){
 return head("语言 · 货币 · 自动翻译","对应顶栏/页脚语言货币弹窗与全站文案。后台只填中文：保存即进翻译队列，自动译英/泰/日/韩/俄等，人工抽检后发布；改中文自动重译对应字段。",
   '<button class="abtn pri" onclick="admTranslateAll()">模拟一键翻译全部</button>')
  +'<div class="grid2"><div class="acard"><h2>语言（'+LANGDB.length+'）</h2>'
  +'<p class="hint">前台按浏览器语言自动显示，未启用的不出现在弹窗里。术语表锁定：TDAC、城市名、Hello Thailand Trip 不乱译。</p>'
  +LANGDB.map(function(l,i){return '<div class="arow"><div class="grow"><b class="t">'+l.name+'</b>'
    +'<span class="s">'+(i===0?"源语言，后台只填这一份":"自动翻译 · "+l.review+" · 已译 "+l.done+"%")+"</span></div>"
    +(i===0?badge("源语言","orange"):badge(l.done+"%",l.done===100?"green":"amber"))
    +'<div class="ops">'+(i===0?"":sw(l.on,"LANGDB["+i+"].on=!LANGDB["+i+"].on;render()","启用"))+"</div></div>"}).join("")
  +'</div><div class="acard"><h2>货币（'+CURRDB.length+'）</h2>'
  +'<p class="hint">售价以泰铢为基准自动换算显示，结算以确认价为准。汇率每天更新或手动锁定，取整规则防 ฿1,999.37 这种怪价。</p>'
  +CURRDB.map(function(c,i){return '<div class="arow"><div class="grow"><b class="t">'+c.name+" "+c.sym+" ("+c.code+")</b>"
    +'<span class="s">汇率 '+c.rate+" · 取整 "+c.round+"</span></div>"
    +'<div class="ops">'+sw(c.on,"CURRDB["+i+"].on=!CURRDB["+i+"].on;render()","启用")+"</div></div>"}).join("")
  +"</div></div>"
  +'<div class="acard"><h2>翻译队列（只填中文的工作流）</h2>'
  +[["产品标题 / 亮点 / 介绍 / 含不含","产品编辑保存时自动入队"],
     ["城市 / 分类 / 景点名","术语表锁定译法"],
     ["套餐名 / 取消政策 / 集合信息","与产品一起翻译"],
     ["评价回复 / AI 客服话术","发布前翻译"],
     ["首页 / 页脚 / 政策文案","页面内容模块统一管"]]
    .map(function(r){return '<div class="arow"><div class="grow"><b class="t">'+r[0]+'</b><span class="s">'+r[1]+"</span></div>"
     +badge("中文源 → 自动译","blue")+"</div>"}).join("")
  +'<p class="hint" style="margin-top:12px">人工改过的译文会锁定，之后中文再改只提醒不覆盖，防止好译文被机器冲掉。</p></div>';
}
window.admTranslateAll=function(){LANGDB.forEach(function(l,i){if(i>0){l.done=100;l.review="已译，待抽检"}});
 alog("一键自动翻译全部语言");render();toast("原型模拟：全部语言已译完，抽检后发布到前台")};
/* ---------- AI ---------- */
function vAi(){
 return head("AI 客服","对应右下角 AI 客服：快捷问题、意图回答、转人工。知识来自产品/套餐/政策，改了产品 AI 自动知道；底价未确认时只询价，绝不编价。",
   '<button class="abtn" onclick="closeAdmin();toggleChat(true)">前台试 AI 客服</button>')
  +'<div class="grid2"><div class="acard"><h2>快捷问题（前台 4 个按钮）</h2>'
  +AIQS.map(function(q,i){return '<div class="toolbar"><input id="aiq'+i+'" value="'+escA(q)+'" style="flex:1;border:1px solid #c9d2de;border-radius:10px;padding:11px 13px;min-height:44px">'
    +'<button class="abtn sm" onclick="AIQS['+i+']=val(\'aiq'+i+'\');alog(\'改AI快捷问题\');toast(\'快捷问题已更新\')">保存</button></div>'}).join("")
  +'<h3>开场白与转人工</h3><div class="formgrid">'
  +field("开场白（只填中文）",'<textarea id="aiHello">你好，我是 Hello Thailand Trip AI 客服。接送机、门票、包车、包船、一日游都可以问我。TDAC 入境卡也可以免费帮你填。</textarea>',"",true)
  +field("转人工规则",sel("aiHandoff",["客户要求人工 / 投诉 / 退款争议时转","AI 答不上来就转","永不转人工"], "客户要求人工 / 投诉 / 退款争议时转"),"转时带完整对话记录给 Jack/客服",true)
  +"</div></div>"
  +'<div class="acard"><h2>意图知识库</h2><p class="hint">命中关键词按规则回答并引导下单/TDAC；未答问题进待补充列表。</p>'
  +AIINTENTS.map(function(t,i){return '<div class="arow"><div class="grow"><b class="t">'+t.k+'</b>'
    +'<span class="s">触发：'+t.hit+" · 动作："+t.act+"</span></div>"
    +'<div class="ops">'+sw(t.on,"AIINTENTS["+i+"].on=!AIINTENTS["+i+"].on;render()","启用")+"</div></div>"}).join("")
  +'<h3>测试一句</h3><div class="toolbar"><input id="aiTestIn" placeholder="如：普吉包船多少钱" style="flex:1;border:1px solid #c9d2de;border-radius:10px;padding:11px 13px;min-height:44px">'
  +'<button class="abtn pri" onclick="A.aiTest=botReply(val(\'aiTestIn\'));render()">测试回复</button></div>'
  +(A.aiTest?'<p class="mapnote"><b>AI 回复：</b>'+escA(A.aiTest)+"</p>":"")
  +"</div></div>";
}
/* ---------- TDAC ---------- */
function vTdac(){
 return head("TDAC 入口","TDAC 是获客入口：游客填完入境卡，顺手订接送机/门票。这里管四个入口的开关、文案和跳转，统计多少人从 TDAC 过来下单。",
   '<a class="abtn" href="https://tdac.fyi" target="_blank" rel="noopener">打开 tdac.fyi</a>')
  +'<div class="acard"><h2>入口位置</h2>'
  +[["nav","顶部导航「TDAC 入境卡免费填写」"],["banner","首页蓝色横幅"],["footer","页脚支持区链接"],["chat","AI 客服快捷问题与回答"]]
    .map(function(r){return '<div class="arow"><div class="grow"><b class="t">'+r[1]+'</b></div>'
     +'<div class="ops">'+sw(TDACDB[r[0]],"TDACDB."+r[0]+"=!TDACDB."+r[0]+";alog('TDAC入口开关');render()","显示")+"</div></div>"}).join("")
  +'<h3>横幅文案（只填中文自动翻译）</h3><div class="formgrid">'
  +field("标题",inp("tdacT",TDACDB.title),"",true)
  +field("说明",'<textarea id="tdacB">'+escA(TDACDB.body)+"</textarea>","出发前 3 天内填写的提醒保留",true)
  +field("跳转链接",inp("tdacUrl",TDACDB.url))
  +field("来源标记 UTM",inp("tdacUtm",TDACDB.utm),"统计 TDAC 带来的订单")
  +'</div><div class="toolbar" style="margin:16px 0 0"><button class="abtn pri" onclick="admSaveTdac()">保存 TDAC 入口</button></div></div>'
  +'<div class="acard"><h2>转化统计（正式版真实数据）</h2><div class="bars">'
  +[["TDAC 入口点击（演示）",100,""],["填完回站看产品（演示）",34,"org"],["下单接送机/门票（演示）",9,"grn"]]
    .map(function(f){return '<div class="bar"><span>'+f[0]+'</span><span class="track"><span class="fill '+f[2]+'" style="display:block;width:'+f[1]+'%"></span></span><b>'+f[1]+"%</b></div>"}).join("")
  +"</div></div>";
}
window.admSaveTdac=function(){TDACDB.title=val("tdacT");TDACDB.body=val("tdacB");
 TDACDB.url=val("tdacUrl");TDACDB.utm=val("tdacUtm");
 alog("保存 TDAC 入口文案");saved("TDAC 入口已保存")};
/* ---------- content ---------- */
function vContent(){
 return head("页面内容 · 搜索","对应前台：Hero 大标题、搜索热门词、为什么预订、页脚政策与支付徽标。全部只填中文，自动翻译。",
   '<button class="abtn" onclick="closeAdmin()">回前台看</button>')
  +'<div class="acard"><div class="formgrid">'
  +field("Hero 大标题",inp("cHeroT",CONTENT.heroT),"",true)
  +field("Hero 副标题",inp("cHeroS",CONTENT.heroS),"",true)
  +field("搜索热门词（逗号分隔）",inp("cHot",CONTENT.hotKeys),"搜索弹窗热门目的地/活动排序参考",true)
  +field("取消政策文案（页脚）",inp("cCancel",CONTENT.cancelPol),"与各产品取消小时数口径一致",true)
  +field("联系我们文案",inp("cContact",CONTENT.contact),"客服微信 / LINE / WhatsApp 正式版填",true)
  +field("支付方式徽标",inp("cPay",CONTENT.payBadges),"只展示已开通的渠道",true)
  +'</div><div class="toolbar" style="margin:16px 0 0"><button class="abtn pri" onclick="admSaveContent()">保存并同步前台</button></div></div>'
  +'<div class="acard"><h2>筛选选项配置</h2><p class="hint">前台筛选弹窗的选项从这里来，产品字段自动匹配计数。</p>'
  +[["排序","推荐 / 评分最高 / 评价最多 / 时长最短"],["时长","3 小时以内 / 3–6 小时 / 6 小时以上"],
     ["评分","4.7+ / 4.8+ / 4.9+"],["服务特色","含接送 / 私人包团 / 小团 / 免排队入场 / 中文服务 / 免费取消"],
     ["价格筛选","待供应商确认价上线后开放（前台已预留说明）"]]
    .map(function(r){return '<div class="arow"><div class="grow"><b class="t">'+r[0]+'</b><span class="s">'+r[1]+"</span></div>"+badge("已启用","green")+"</div>"}).join("")
  +"</div>";
}
window.admSaveContent=function(){
 CONTENT.heroT=val("cHeroT");CONTENT.heroS=val("cHeroS");CONTENT.hotKeys=val("cHot");
 CONTENT.cancelPol=val("cCancel");CONTENT.contact=val("cContact");CONTENT.payBadges=val("cPay");
 var h=document.querySelector(".hero h1"),s=document.querySelector(".hero p");
 if(h)h.textContent=CONTENT.heroT;if(s)s.textContent=CONTENT.heroS;
 alog("保存页面内容");saved("页面内容已保存，Hero 已同步前台")};
/* ---------- users ---------- */
function vUsers(){
 var favs=PRODUCTS.filter(function(p){return state.fav[p.id]});
 return head("用户 · 收藏","对应顶栏「我的」：游客收藏、邮箱登录、我的订单、出发提醒。客户资料只用于订单，不拿去做营销。",
   '<button class="abtn" onclick="closeAdmin();openProfile()">前台看我的收藏</button>')
  +'<div class="kpis"><div class="kpi"><span>本页游客收藏</span><b>'+favs.length+' 个</b><small>点前台产品卡爱心，这里实时可见</small></div>'
  +'<div class="kpi"><span>登录方式</span><b>邮箱</b><small>正式版加微信/LINE 登录，收藏跨设备同步</small></div>'
  +'<div class="kpi"><span>出发提醒</span><b>提前 1 天</b><small>集合点、司机信息、天气提醒自动发</small></div>'
  +'<div class="kpi"><span>演示客户</span><b>'+ORDERS.length+' 单</b><small>订单客户在订单模块处理</small></div></div>'
  +'<div class="acard"><h2>收藏热度（决定推荐位参考）</h2>'
  +(favs.length?favs.map(function(p){return '<div class="arow"><img class="thumb" src="assets/'+p.img+'" alt="">'
     +'<div class="grow"><b class="t">'+escA(p.title)+'</b><span class="s">'+p.city+" · "+p.cat+"</span></div>"
     +'<div class="ops"><button class="abtn sm" onclick="admEdit('+p.id+')">编辑产品</button></div></div>'}).join("")
   :'<div class="empty2">本页还没收藏。回前台点产品卡右上角爱心，再回来这里看。</div>')
  +"</div>";
}
/* ---------- roles ---------- */
function vRoles(){
 return head("权限账号","Jack 超级管理员全权；运营管产品内容，客服管订单评价，财务管付款退款与底价，供应商只看自己的派单。点格子切换：可编辑 → 只看 → 无权限。",
   '<button class="abtn org" onclick="toast(\'原型：正式版在这里邀请成员邮箱并选角色\')">邀请成员</button>')
  +'<div class="acard"><div class="matrix"><div class="mrow head"><span>模块</span>'
  +ROLES.map(function(r){return "<span>"+r+"</span>"}).join("")+"</div>"
  +PERMS.map(function(row,i){return '<div class="mrow"><b>'+row[0]+"</b>"
    +row[1].map(function(v,j){
      var lab=v===2?"可编辑":v===1?"只看":"无";
      return '<button class="mcell '+(v===2?"on":v===1?"view":"")+'" '
       +(j===0?'disabled title="超级管理员固定全权"':'onclick="admPerm('+i+","+j+')"')+">"+lab+"</button>"}).join("")
    +"</div>"}).join("")
  +'</div><p class="hint" style="margin-top:14px">底价、退款、权限三项最敏感：默认只有 Jack 和财务。所有改动进操作日志，谁改的、改了什么可追溯。</p></div>';
}
window.admPerm=function(i,j){var v=PERMS[i][1][j];
 PERMS[i][1][j]=v===2?1:v===1?0:2;
 alog("权限调整："+PERMS[i][0]+" / "+ROLES[j]);render()};
/* ---------- stats ---------- */
function vStats(){
 var mult=A.statsRange==="7天"?1:A.statsRange==="30天"?4.2:12;
 function bar(lab,n,cls){return '<div class="bar"><span>'+lab+'</span><span class="track"><span class="fill '+(cls||"")+'" style="display:block;width:'+Math.min(100,n)+'%"></span></span><b>'+Math.round(n*mult)+"</b></div>"}
 return head("数据统计","正式版接真实访问与订单数据：看哪个城市、分类、产品赚钱，哪个入口（TDAC/搜索/群组）带来订单。下面数字是演示版式。",
   '<span class="seg">'+["7天","30天","90天"].map(function(r){
     return '<button class="'+(A.statsRange===r?"on":"")+'" onclick="A.statsRange=\''+r+'\';render()">'+r+"</button>"}).join("")+"</span>")
  +'<div class="grid2"><div class="acard"><h2>热门城市（演示）</h2><div class="bars">'
  +bar("曼谷",92)+bar("普吉岛",74,"org")+bar("清迈",51)+bar("芭提雅",38)+bar("合艾",22,"grn")+bar("华欣",17,"grn")
  +'</div></div><div class="acard"><h2>热门分类（演示）</h2><div class="bars">'
  +bar("接送机",88,"org")+bar("一日游",79)+bar("包船",63)+bar("门票",55)+bar("包车",44,"grn")
  +'</div></div><div class="acard"><h2>订单来源（演示）</h2><div class="bars">'
  +bar("TDAC 跳转",46,"grn")+bar("站内搜索",38)+bar("Facebook 群组",27,"org")+bar("小红书",19)+bar("Google 搜索",15)
  +'</div></div><div class="acard"><h2>搜索无结果词（补产品清单）</h2>'
  +["曼谷到芭提雅包车","清迈夜间动物园","普吉机场到芭东","苏梅岛接机"].map(function(k){
    return '<div class="arow"><div class="grow"><b class="t">'+k+'</b><span class="s">有人搜没产品，补上就是订单</span></div>'
     +'<button class="abtn sm" onclick="admNewProduct()">建产品</button></div>'}).join("")
  +"</div></div>";
}
/* ---------- audit / settings ---------- */
function vAudit(){
 return head("操作日志 · 设置","谁在后台改了什么，全记录。正式版含账号安全、通知渠道、数据备份与发布审核。",
   '<button class="abtn" onclick="toast(\'原型：正式版导出操作日志\')">导出日志</button>')
  +'<div class="grid2"><div class="acard"><h2>操作日志（本页）</h2>'
  +(LOG.length?LOG.map(function(l){return '<div class="logrow"><time>'+l.t+'</time><b>'+escA(l.who)+'</b><span>'+escA(l.what)+"</span></div>"}).join("")
   :'<div class="empty2">还没操作。去改个产品、派个单，这里立刻记录。</div>')
  +'</div><div class="acard"><h2>系统设置</h2>'
  +[["新订单通知 Jack（微信+邮箱）",true],["退款申请通知财务",true],
     ["产品上架需 Jack 审核",true],["价格变动需二次确认",true],
     ["AI 客服自动回复",true],["每日数据报表推送",false]]
    .map(function(r,i){return '<div class="arow"><div class="grow"><b class="t">'+r[0]+'</b></div>'
     +'<div class="ops">'+sw(r[1],"toast('原型：设置开关演示，正式版保存生效')","启用")+"</div></div>"}).join("")
  +'<p class="hint" style="margin-top:12px">发布流程：草稿 → Jack 审核 → 上架。改价、退款、删产品都留痕，可回滚。</p></div></div>';
}
var VIEWS={dash:vDash,mapping:vMapping,products:vProducts,edit:vEdit,taxonomy:vTaxonomy,
 packages:vPackages,media:vMedia,reviews:vReviews,orders:vOrders,suppliers:vSuppliers,
 promos:vPromos,i18n:vI18n,ai:vAi,tdac:vTdac,content:vContent,users:vUsers,
 roles:vRoles,stats:vStats,audit:vAudit};
/* inline handlers run in global scope */
window.A=A;window.CITYDB=CITYDB;window.CATDB=CATDB;window.ATTRDB=ATTRDB;
window.PKGDB=PKGDB;window.PROMOS=PROMOS;window.LANGDB=LANGDB;window.CURRDB=CURRDB;
window.AIQS=AIQS;window.AIINTENTS=AIINTENTS;window.TDACDB=TDACDB;
window.SUPPLIERS=SUPPLIERS;window.render=render;window.val=val;window.alog=alog;window.prod=prod;
})();
