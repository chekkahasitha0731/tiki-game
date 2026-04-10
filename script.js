let players=[];
let currentPlayer=0;
let stack=[];
let mode="single";

let colors=["red","blue","green","yellow"];

let cards=[
    {type:"UP",steps:1},
    {type:"UP",steps:2},
    {type:"DOWN",steps:1},
    {type:"DOWN",steps:2},
    {type:"TOPPLE"},
    {type:"TOAST"}
];

// START
function startSingle(){
    mode="single";
    setupPlayers(1);
}

function startMulti(){
    let n=prompt("Players (2-4)");
    setupPlayers(parseInt(n));
}

// SETUP
function setupPlayers(num){
    document.getElementById("menu").classList.add("hidden");

    let div=document.getElementById("setup");
    div.classList.remove("hidden");

    let html="";
    for(let i=0;i<num;i++){
        html+=`<input id="p${i}" placeholder="Player ${i+1}"><br>`;
    }

    html+=`<button onclick="startGame(${num})">Start</button>`;
    div.innerHTML=html;
}

// START GAME
function startGame(num){
    players=[];

    for(let i=0;i<num;i++){
        let secret=[rand(),rand(),rand()];

        players.push({
            name:document.getElementById("p"+i).value||"P"+(i+1),
            secret:secret,
            score:0
        });

        alert(players[i].name+" secret:\n"+secret.join(", "));
    }

    if(mode==="single"){
        players.push({
            name:"Computer",
            secret:[rand(),rand(),rand()],
            score:0
        });
    }

    document.getElementById("setup").classList.add("hidden");
    document.getElementById("game").classList.remove("hidden");

    init();
}

// INIT
function init(){
    stack=[
        {color:"red"},
        {color:"blue"},
        {color:"green"},
        {color:"yellow"},
        {color:"red"},
        {color:"blue"}
    ];

    drawCards();
    render();
}

// RANDOM
function rand(){
    return colors[Math.floor(Math.random()*4)];
}

// DRAW CARDS
function drawCards(){
    players[currentPlayer].cards=[];

    for(let i=0;i<3;i++){
        players[currentPlayer].cards.push(
            cards[Math.floor(Math.random()*cards.length)]
        );
    }
}

// RENDER
function render(){
    renderStack();
    renderCards();

    document.getElementById("turn").innerText=
        players[currentPlayer].name+"'s Turn";
}

// STACK
function renderStack(){
    let div=document.getElementById("stack");
    div.innerHTML="";

    stack.slice().reverse().forEach(t=>{
        let el=document.createElement("div");
        el.className="tiki "+t.color;
        el.innerText="🗿";
        div.appendChild(el);
    });
}

// CARDS
function renderCards(){
    let div=document.getElementById("cards");
    div.innerHTML="";

    players[currentPlayer].cards.forEach((c,i)=>{
        let txt="";

        if(c.type==="UP") txt=`⬆ Move Up ${c.steps}`;
        if(c.type==="DOWN") txt=`⬇ Move Down ${c.steps}`;
        if(c.type==="TOPPLE") txt="🔥 Topple";
        if(c.type==="TOAST") txt="🍞 Toast";

        let el=document.createElement("div");
        el.className="card";
        el.innerText=txt;
        el.onclick=()=>play(i);

        div.appendChild(el);
    });
}

// PLAY
function play(i){
    let c=players[currentPlayer].cards[i];

    let top=document.querySelector(".tiki");
    if(top){
        top.classList.add("pop");
    }

    setTimeout(()=>{
        if(c.type==="UP") moveUp(c.steps);
        if(c.type==="DOWN") moveDown(c.steps);
        if(c.type==="TOPPLE") topple();
        if(c.type==="TOAST") toast();

        next();
    },300);
}

// MOVES
function moveUp(s){
    let i=stack.length-1;
    let n=Math.max(0,i-s);
    let t=stack.splice(i,1)[0];
    stack.splice(n,0,t);
}

function moveDown(s){
    let i=stack.length-1;
    let n=Math.min(stack.length-1,i+s);
    let t=stack.splice(i,1)[0];
    stack.splice(n,0,t);
}

function topple(){
    let t=stack.pop();
    stack.unshift(t);
}

function toast(){
    stack.pop();
}

// NEXT
function next(){
    if(stack.length<=3){
        end();
        return;
    }

    currentPlayer=(currentPlayer+1)%players.length;
    drawCards();
    render();

    if(mode==="single" && players[currentPlayer].name==="Computer"){
        setTimeout(()=>{
            play(Math.floor(Math.random()*3));
        },800);
    }
}

// END
function end(){
    players.forEach(p=>{
        let top=stack.slice(0,3);

        if(top[0]?.color===p.secret[0]) p.score+=9;
        if(top[1]?.color===p.secret[1]) p.score+=5;
        if(top[2]?.color===p.secret[2]) p.score+=2;
    });

    let winner=players.reduce((a,b)=>a.score>b.score?a:b);

    document.getElementById("winnerText").innerText=
        winner.name+" Wins! Score: "+winner.score;

    document.getElementById("popup").classList.remove("hidden");
}