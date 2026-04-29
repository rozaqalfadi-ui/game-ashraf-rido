let mode="";
let board=[];
let currentPlayer="X";

let player1="";
let player2="Computer";

let history = JSON.parse(localStorage.getItem("history")) || [];

/* SOUND */
const clickSound = document.getElementById("clickSound");
const winSound = document.getElementById("winSound");
const loseSound = document.getElementById("loseSound");
const drawSound = document.getElementById("drawSound");
const bgMusic = document.getElementById("bgMusic");

let soundOn = JSON.parse(localStorage.getItem("soundOn"));
if(soundOn === null) soundOn = true;

function play(s){
  if(!s || !soundOn) return;
  s.currentTime = 0;
  s.play().catch(()=>{});
}

function handleClick(action){
  play(clickSound);
  action();
}

/* TOGGLE SOUND */
function toggleSound(){
  const icon = document.getElementById("soundControl");

  clickSound.currentTime = 0;
  clickSound.play().catch(()=>{});

  soundOn = !soundOn;
  localStorage.setItem("soundOn", soundOn);

  if(soundOn){
    icon.innerText="🔊";
    bgMusic.play().catch(()=>{});
  }else{
    icon.innerText="🔇";
    [clickSound,winSound,loseSound,drawSound,bgMusic].forEach(a=>{
      if(a){a.pause();a.currentTime=0;}
    });
  }
}

/* MUSIC */
document.body.addEventListener("click",()=>{
  if(bgMusic && soundOn){
    bgMusic.volume=0.5;
    bgMusic.play().catch(()=>{});
  }
},{once:true});

/* PAGE */
function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  if(id==="homePage") renderHistory();
}

/* HISTORY */
function renderHistory(){
  const box=document.getElementById("historyBox");
  box.innerHTML="";
  if(history.length===0){
    box.innerHTML="<p>Belum ada riwayat</p>";
    return;
  }
  history.slice().reverse().forEach(h=>{
    const div=document.createElement("div");
    div.classList.add("history-item");
    div.innerText=h;
    box.appendChild(div);
  });
}

function resetHistory(){
  if(confirm("Hapus semua riwayat?")){
    history=[];
    localStorage.removeItem("history");
    renderHistory();
  }
}

/* MODE */
function chooseMode(m){
  mode=m;
  document.getElementById("singlePlayer").classList.toggle("hidden",m!=="computer");
  document.getElementById("twoPlayers").classList.toggle("hidden",m==="computer");
  showPage("namePage");
}

/* START */
function startGame(){
  const homeName=document.getElementById("homeName").value||"Player";
  if(mode==="computer"){
    player1=homeName;
    player2="Computer";
  }else{
    player1=document.getElementById("playerOne").value||"P1";
    player2=document.getElementById("playerTwo").value||"P2";
  }

  showPage("gamePage");
  board=["","","","","","","","",""];
  currentPlayer="X";
  renderBoard();
  updateTurn();
}

/* BOARD */
function renderBoard(){
  const boardDiv=document.getElementById("board");
  boardDiv.innerHTML="";
  board.forEach((cell,i)=>{
    const div=document.createElement("div");
    div.classList.add("cell");
    div.innerText=cell;
    div.onclick=()=>move(i);
    boardDiv.appendChild(div);
  });
}

/* MOVE */
function move(i){
  if(board[i]!=="") return;
  play(clickSound);

  board[i]=currentPlayer;
  renderBoard();

  if(checkWin()){ endGame(currentPlayer); return; }
  if(board.every(c=>c!=="")){ endGame("draw"); return; }

  currentPlayer=currentPlayer==="X"?"O":"X";
  updateTurn();

  if(mode==="computer" && currentPlayer==="O"){
    setTimeout(computerMove,500);
  }
}

/* AI */
function computerMove(){
  let empty=board.map((v,i)=>v===""?i:null).filter(v=>v!==null);
  move(empty[Math.floor(Math.random()*empty.length)]);
}

/* TURN */
function updateTurn(){
  const name=currentPlayer==="X"?player1:player2;
  document.getElementById("turnInfo").innerText="Giliran: "+name;
}

/* WIN */
function checkWin(){
  const w=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return w.some(p=>p.every(i=>board[i]===currentPlayer));
}

/* END */
function endGame(result){
  const popup=document.getElementById("resultPopup");
  popup.classList.remove("hidden");

  const emoji=document.getElementById("resultEmoji");
  const text=document.getElementById("resultText");

  let resultTextFinal="";

  if(result==="draw"){
    emoji.innerText="🤝";
    text.innerText="SERI!";
    play(drawSound);
    resultTextFinal=player1+" vs "+player2+" - Seri";
  }else{
    const winner=result==="X"?player1:player2;
    emoji.innerText="🏆";
    text.innerText=winner+" MENANG!";
    play(winSound);
    resultTextFinal=player1+" vs "+player2+" - "+winner+" menang";
  }

  history.push(resultTextFinal);
  localStorage.setItem("history",JSON.stringify(history));
  renderHistory();
}

/* RESET */
function resetGame(){
  document.getElementById("resultPopup").classList.add("hidden");
  startGame();
}

/* LOAD */
window.onload=()=>{
  renderHistory();
  document.getElementById("soundControl").innerText=soundOn?"🔊":"🔇";
};