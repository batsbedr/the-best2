// === INITIAL DATA ===
const initialData = {
    users: {
        ahmed: {name:"أحمد", role:"admin", points:0, tasks:[], avatar:"https://i.ibb.co/n0gkC2V/admin.png"},
        joud: {name:"جود", role:"user", points:0, tasks:[], avatar:"https://i.ibb.co/sFv5xtQ/girl1.png"},
        malak: {name:"ملاك", role:"user", points:0, tasks:[], avatar:"https://i.ibb.co/4fz0VKr/girl2.png"}
    },
    news: []
};

let DB = loadDB();
let currentUser = null;

// === DOM ELEMENTS ===
const loginPage = document.getElementById("login-page");
const loginBtn = document.getElementById("login-btn");
const demoReset = document.getElementById("demo-reset");
const userSelect = document.getElementById("user-select");
const dashboard = document.getElementById("dashboard");
const avatar = document.getElementById("avatar");
const avatarBig = document.getElementById("avatarBig");
const welcomeEl = document.getElementById("welcome");
const nameBig = document.getElementById("nameBig");
const roleBig = document.getElementById("roleBig");
const roleEl = document.getElementById("role");
const logoutBtn = document.getElementById("logout-btn");
const menuEl = document.querySelector(".nav");
const content = document.getElementById("content");
const globalPoints = document.getElementById("globalPoints");
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menu-toggle");

// === LOCAL STORAGE FUNCTIONS ===
function saveDB(){ localStorage.setItem("taskNewsDB", JSON.stringify(DB)); }
function loadDB(){ const raw=localStorage.getItem("taskNewsDB"); return raw ? JSON.parse(raw) : structuredClone(initialData); }
function resetDB(){ if(confirm("إعادة ضبط التجريبي؟")) { DB=structuredClone(initialData); saveDB(); location.reload(); } }

// === LOGIN LOGIC ===
loginBtn.addEventListener("click",()=>{
    currentUser = userSelect.value;
    openDashboard();
});
demoReset.addEventListener("click", resetDB);
logoutBtn.addEventListener("click", ()=>{
    currentUser=null;
    dashboard.classList.add("hidden");
    loginPage.classList.remove("hidden");
});

// === SIDEBAR TOGGLE FOR MOBILE ===
menuToggle.addEventListener("click", ()=>{
    sidebar.classList.toggle("show-mobile");
});

// === DASHBOARD ===
function openDashboard(){
    loginPage.classList.add("hidden");
    dashboard.classList.remove("hidden");
    refreshHeader();
    buildMenu();
    showWelcome();
    showContent('tasks'); // default view
}

function refreshHeader(){
    const user = DB.users[currentUser];
    avatar.src = user.avatar;
    avatarBig.src = user.avatar;
    welcomeEl.textContent = user.name;
    roleEl.textContent = user.role==="admin" ? "المدير" : "المستخدم";
    nameBig.textContent = user.name;
    roleBig.textContent = user.role==="admin" ? "المدير" : "المستخدم";
    globalPoints.textContent = user.points;
}

// === MENU ===
function buildMenu(){
    menuEl.innerHTML="";
    const user = DB.users[currentUser];
    if(user.role==="admin"){
        addMenuBtn("المهام",()=>showContent('admin-tasks'));
        addMenuBtn("الأخبار",()=>showContent('admin-news'));
        addMenuBtn("لوحة الصدارة",()=>showContent('leaderboard'));
    } else {
        addMenuBtn("المهام",()=>showContent('tasks'));
        addMenuBtn("الأخبار",()=>showContent('news'));
    }
}

function addMenuBtn(name,func){
    const btn = document.createElement("button");
    btn.textContent = name;
    btn.addEventListener("click",func);
    menuEl.appendChild(btn);
}

// === CONTENT DISPLAY ===
function showContent(view){
    content.innerHTML="";
    const user = DB.users[currentUser];
    if(view==='tasks'){
        content.innerHTML=`<h2>مهامك</h2>`;
        if(user.tasks.length===0) content.innerHTML+="<p>لا توجد مهام حالياً.</p>";
        user.tasks.forEach((t,i)=>{
            const div = document.createElement("div");
            div.className="item-row";
            div.innerHTML=`<span>${t}</span><span class="badge">${user.points}⭐</span>`;
            content.appendChild(div);
        });
    }
    else if(view==='news'){
        content.innerHTML=`<h2>الأخبار</h2>`;
        if(DB.news.length===0) content.innerHTML+="<p>لا توجد أخبار حتى الآن.</p>";
        DB.news.forEach((n)=>{
            const div = document.createElement("div");
            div.className="card";
            div.textContent=n;
            content.appendChild(div);
        });
    }
    else if(view==='admin-tasks'){
        content.innerHTML=`<h2>إدارة المهام</h2>`;
        Object.keys(DB.users).forEach(u=>{
            if(u==="ahmed") return;
            const div = document.createElement("div");
            div.className="card";
            div.innerHTML=`<strong>${DB.users[u].name}</strong><br>
            <input type="text" placeholder="اكتب مهمة جديدة" id="task-${u}"/>
            <button onclick="addTask('${u}')">أضف مهمة</button>
            <button onclick="addPoints('${u}')">إعطاء نقطة</button>`;
            content.appendChild(div);
        });
    }
    else if(view==='admin-news'){
        content.innerHTML=`<h2>إضافة الأخبار</h2>
        <input type="text" placeholder="اكتب خبر" id="news-input"/>
        <button onclick="addNews()">أضف خبر</button>`;
    }
    else if(view==='leaderboard'){
        content.innerHTML=`<h2>لوحة الصدارة</h2>`;
        const sorted = Object.values(DB.users).sort((a,b)=>b.points-a.points);
        sorted.forEach((u,i)=>{
            const div = document.createElement("div");
            div.className="leaderboard row";
            let medal="";
            if(i===0) medal=`<span class="leader-medal gold">🥇</span>`;
            else if(i===1) medal=`<span class="leader-medal silver">🥈</span>`;
            else if(i===2) medal=`<span class="leader-medal bronze">🥉</span>`;
            div.innerHTML=`${medal} ${u.name} - ${u.points}⭐`;
            content.appendChild(div);
        });
    }
}

// === ADMIN ACTIONS ===
window.addTask=function(user){
    const val = document.getElementById(`task-${user}`).value.trim();
    if(val==="") return alert("اكتب المهمة أولاً");
    DB.users[user].tasks.push(val);
    saveDB();
    showContent('admin-tasks');
}

window.addPoints=function(user){
    DB.users[user].points +=1;
    saveDB();
    showContent('admin-tasks');
    if(currentUser===user) refreshHeader();
}

window.addNews=function(){
    const val = document.getElementById("news-input").value.trim();
    if(val==="") return alert("اكتب الخبر أولاً");
    DB.news.push(val);
    saveDB();
    showContent('admin-news');
}