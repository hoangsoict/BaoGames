const PRAISE = ['Giỏi quá! 🎉', 'Tuyệt vời! 🌟', 'Chính xác! 👏', 'Bé thông minh ghê! 🧠', 'Siêu quá đi! 🚀', 'Đúng rồi! 💯', 'Xuất sắc! 🏆', 'Hay lắm! 😍'];
const ENCOURAGE = ['Gần đúng rồi, thử lại nhé! 💪', 'Không sao, bé suy nghĩ thêm nha 🤔', 'Cố lên, bé làm được mà! 🌱'];

/* ---------- Trò chơi ---------- */
function startGame(topic) {
  if (lockedGuard()) return;
  game = { topic, i: 0, correct: 0, streak: 0, earned: 0, tries: 0, cur: null, locked: false };
  show('game'); nextQ();
}
function makeQ() {
  const keys = GRADES[me.playGrade].topics.map(t => t[0]);
  const k = game.topic === 'mix' ? pick(keys) : game.topic;
  return GEN[k](me.level);
}
function nextQ() {
  if (game.i >= ROUND) return endRound();
  const q = game.cur = makeQ(); game.tries = 0; game.locked = false;
  $('prog').style.width = (game.i / ROUND * 100) + '%';
  $('qNum').textContent = `Câu ${game.i + 1}/${ROUND}`;
  $('roundCoins').textContent = `+${game.earned} 🪙`;
  $('qText').textContent = q.q;
  $('qVisual').innerHTML = q.vis || '';
  $('qBig').innerHTML = q.big || '';
  $('qBig').classList.toggle('long', (q.big || '').replace(/<[^>]+>/g, '').length > 16);
  $('feedback').textContent = ''; $('feedback').className = 'feedback'; $('hint').textContent = '';
  $('streak').textContent = game.streak >= 2 ? `🔥 ${game.streak}` : '';
  const box = $('choices'); box.className = 'choices' + (q.cols === 3 ? ' three' : '') + (q.ch.some(c => c.length > 8) ? ' text' : ''); box.innerHTML = '';
  q.ch.forEach(c => { const b = document.createElement('button'); b.className = 'choice'; b.textContent = c; b.onclick = () => answer(b, c); box.appendChild(b); });
}
function answer(btn, val) {
  if (game.locked) return;
  const q = game.cur;
  if (val === q.ans) {
    game.locked = true; btn.classList.add('right');
    const first = game.tries === 0;
    let pts = LEVELS[me.level - 1].pts, bonus = false;
    ensureStats(me);
    if (first) { const lv0 = lvlOf(me); game.streak++; game.correct++; me.stats.correct++; me.stats.weekCorrect++; gainPetExp(1); if (lvlOf(me) > lv0) setTimeout(() => { confetti(160); toast(`⭐ Bé lên cấp ${lvlOf(me)}! ❤️+${PER_LEVEL.hp} ⚔️+${PER_LEVEL.atk}`); }, 600); if (game.streak % 3 === 0) { pts += STREAK_BONUS; bonus = true; } } else game.streak = 0;
    game.earned += pts; addCoins(pts); save();
    sGood(); floatText(btn, `+${pts} 🪙`); confetti(bonus ? 120 : 50);
    $('feedback').className = 'feedback good'; $('feedback').textContent = pick(PRAISE) + (bonus ? ` Chuỗi ${game.streak} câu, thưởng thêm ${STREAK_BONUS} 🪙!` : '');
    $('hint').textContent = ''; renderHeader();
    game.i++; setTimeout(nextQ, 1100);
  } else {
    game.tries++; game.streak = 0; btn.classList.add('wrong'); btn.disabled = true; sBad();
    $('streak').textContent = '';
    $('feedback').className = 'feedback bad'; $('feedback').textContent = pick(ENCOURAGE);
    $('hint').textContent = '💡 Gợi ý: ' + q.hint;
    if (game.tries >= 1) {
      game.locked = true;
      [...$('choices').children].forEach(b => { if (b.textContent === q.ans) b.classList.add('right'); });
      $('feedback').textContent = `Đáp án là ${q.ans}. Câu sau bé sẽ làm được! 🌈`;
      game.i++; setTimeout(nextQ, 2600);
    }
  }
}
function endRound() {
  $('prog').style.width = '100%';
  me.stats.rounds++;
  let bonus = ROUND_BONUS; const perfect = game.correct === ROUND;
  if (perfect) { bonus += PERFECT_BONUS; me.stats.perfect++; }
  addCoins(bonus); game.earned += bonus; save(); LB.sync(true); renderHeader();
  const stars = game.correct >= 9 ? 3 : game.correct >= 6 ? 2 : game.correct >= 3 ? 1 : 0;
  const msg = stars === 3 ? 'Bé là thiên tài toán học! 🏆' : stars === 2 ? 'Giỏi lắm! Cố thêm chút nữa là 3 sao! 🌟' : stars === 1 ? 'Bé đã cố gắng rất tốt! Chơi lại nhé 💪' : 'Luyện thêm một lượt nữa là giỏi ngay! 🌱';
  sFan(); confetti(200);
  const cheapest = BOXES[0].cost;
  modal(`<div class="big">${stars === 3 ? '🏆' : stars === 2 ? '🥈' : '🎖️'}</div><h2>Hoàn thành!</h2>
    <div class="stars-row">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <p>Đúng ngay lần đầu: <span class="badge">${game.correct}/${ROUND}</span></p>
    <p>Thưởng hoàn thành: <b>+${ROUND_BONUS} 🪙</b>${perfect ? ` · Điểm tuyệt đối: <b>+${PERFECT_BONUS} 🪙</b>` : ''}</p>
    <p class="earn">Lượt này kiếm được <b>${game.earned} 🪙</b></p>
    <p>${esc(me.name)} ơi, ${msg}</p>
    <div class="row center">
      <button class="btn" id="mAgain">🔁 Chơi lại</button>
      ${me.coins >= cheapest ? '<button class="btn gold" id="mShop">🎁 Mở quà</button>' : ''}
      <button class="btn ghost" id="mHome">🏠 Về nhà</button>
    </div>`);
  $('mAgain').onclick = () => { closeModal(); startGame(game.topic); };
  $('mHome').onclick = () => { closeModal(); renderHome(); show('home'); };
  if ($('mShop')) $('mShop').onclick = () => { closeModal(); openShop(); };
}
