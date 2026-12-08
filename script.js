/* 客韻互動：資料載入、詞彙查詢、創作草稿與 Prompt 複製。 */
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.querySelector('#word-search');
  const categoryFilter = document.querySelector('#category-filter');
  const wordList = document.querySelector('#word-list');
  const resultCount = document.querySelector('#result-count');
  const clearButton = document.querySelector('#clear-search');
  const themeSelect = document.querySelector('#theme-select');
  const genreSelect = document.querySelector('#genre-select');
  const moodSelect = document.querySelector('#mood-select');
  const ideaOutput = document.querySelector('#idea-output');
  const musicPrompt = document.querySelector('#music-prompt');
  const copyButton = document.querySelector('#copy-prompt');
  const copyStatus = document.querySelector('#copy-status');
  let words = [];

  // 對使用者提供的資料格式做最低限度檢查，防止缺欄資料破壞版面。
  function normalizeWord(item) {
    return {
      hanzi: String(item.hanzi || ''), romanization: String(item.romanization || ''),
      english: String(item.english || ''), mandarinPinyin: String(item.mandarinPinyin || ''),
      zhuyin: String(item.zhuyin || ''), category: String(item.category || '其他'),
      dialect: String(item.dialect || '未指定'), system: String(item.system || '未指定'),
      verification: String(item.verification || '待核對')
    };
  }

  function renderWords() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const category = categoryFilter.value;
    const matches = words.filter(word => {
      const content = [word.hanzi, word.romanization, word.english, word.mandarinPinyin, word.zhuyin, word.dialect, word.system].join(' ').toLocaleLowerCase();
      return (!query || content.includes(query)) && (category === 'all' || word.category === category);
    });
    resultCount.textContent = `找到 ${matches.length} 筆詞彙`;
    if (!matches.length) {
      wordList.innerHTML = '<p class="empty-results">找不到符合條件的詞彙，試試其他關鍵字。</p>';
      return;
    }
    wordList.innerHTML = matches.map(word => `<article class="word-card">
      <div class="word-card-top"><h3>${escapeHTML(word.hanzi)}</h3><span class="category-tag">${escapeHTML(word.category)}</span></div>
      <p class="romanization">${escapeHTML(word.romanization)} <span class="verify-tag">${escapeHTML(word.verification)}</span></p>
      <p class="word-meta">腔調：${escapeHTML(word.dialect)} ・ 拼音系統：${escapeHTML(word.system)}</p>
      <p class="word-translations">English: ${escapeHTML(word.english)}<br>漢語拼音：${escapeHTML(word.mandarinPinyin)} ・ 注音：${escapeHTML(word.zhuyin)}</p>
    </article>`).join('');
  }

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  async function loadWords() {
    try {
      const response = await fetch('data/hakka-words.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('資料格式必須是陣列');
      words = data.map(normalizeWord);
      [...new Set(words.map(word => word.category))].sort().forEach(category => {
        const option = document.createElement('option'); option.value = category; option.textContent = category; categoryFilter.append(option);
      });
      renderWords();
    } catch (error) {
      resultCount.textContent = '詞彙資料目前無法載入';
      wordList.innerHTML = '<p class="empty-results">請使用本機伺服器開啟網站，並確認 data/hakka-words.json 存在且格式正確。</p>';
      console.error('無法載入客語詞彙資料：', error);
    }
  }

  const ideas = {
    '家鄉與歸途': {scene:'傍晚搭上回家的車，窗外的山線慢慢亮起燈火；熟悉的招呼聲，讓遠行的人知道自己已經到家。', verse:['車窗映著一彎月光，山路轉過舊時庄','阿婆門前一盞燈，照著歸人行過田埂'], chorus:['行過千里路，心肝還在故鄉','一聲𠊎轉來，山歌就替我開窗']},
    '茶園與山風': {scene:'清晨的茶園還沾著露水，採茶人的歌聲沿著山坡一層一層傳開。', verse:['茶葉青青等晨光，山風吹過細細香','一簍新芽一條歌，唱到雲影落山崗'], chorus:['山風吹呀吹，吹過一片茶園香','你若聽見這條歌，就知春天在身旁']},
    '祖孫記憶': {scene:'老屋的灶腳飄著熟悉香氣，長輩一邊做菜，一邊教孩子說出記憶裡的客家話。', verse:['灶下火光暖暖紅，細人學話坐阿公旁','一字一句慢慢講，老屋留下个聲浪'], chorus:['講一聲老話，心就靠近一點','唱一條山歌，記憶又回到眼前']},
    '節慶團圓': {scene:'庄頭的節慶鼓聲響起，親友從各地回來，餐桌旁又坐滿了熟悉的笑聲。', verse:['鑼鼓聲聲過街庄，紅燈照亮老屋窗','長桌擺滿家鄉菜，親朋相見笑聲揚'], chorus:['今晡日大家來團圓，歌聲唱到月光邊','手牽手个心願，跟著鼓聲傳千年']},
    '青春與夢想': {scene:'年輕人帶著家鄉的語言出發，在陌生城市追夢，也把自己的根帶在身旁。', verse:['背起行囊向前行，山个模樣放在心肝','新个城市新个夢，家鄉話陪我作伴'], chorus:['唱出心肝个方向，行過遠遠个地方','有根就有力量，夢會開花个時光']}
  };
  const promptDetails = {
    '民謠':'acoustic guitar, moon lute, and gentle hand percussion; a relaxed 6/8 pulse; intimate folk-style vocals with natural phrasing',
    '流行':'acoustic guitar, piano, warm bass, and subtle strings; a steady mid-tempo pop groove; clear melodic lead vocals with soft harmonies',
    '抒情':'piano, acoustic guitar, and delicate string pads; a slow, spacious ballad rhythm; tender expressive vocals with a gradual emotional rise',
    '搖滾':'electric guitars, live drums, and grounded bass; an energetic driving rock beat; passionate lead vocals with a strong sing-along chorus'
  };
  const moods = { '溫暖':'warm and welcoming', '懷舊':'nostalgic and reflective', '快樂':'joyful and bright', '感動':'deeply moving and heartfelt' };
  function generateIdea(event) {
    event.preventDefault();
    const theme = themeSelect.value, genre = genreSelect.value, mood = moodSelect.value;
    const idea = ideas[theme];
    ideaOutput.innerHTML = `<div class="idea-heading"><div><p class="eyebrow">YOUR SONG STARTS HERE</p><h3>${escapeHTML(theme)}</h3></div><span>${escapeHTML(genre)}・${escapeHTML(mood)}</span></div>
      <p class="idea-scene">${escapeHTML(idea.scene)}</p>
      <div class="lyric-block"><h4>VERSE / 主歌草稿</h4><p>${escapeHTML(idea.verse.join('\n'))}</p></div>
      <div class="lyric-block"><h4>CHORUS / 副歌草稿</h4><p>${escapeHTML(idea.chorus.join('\n'))}</p></div>`;
    musicPrompt.textContent = `Create an original ${genre.toLowerCase()} song about ${theme.toLowerCase()}, with a ${moods[mood]} mood. The song must be sung in Hakka Chinese (客語), using authentic Hakka pronunciation and natural Hakka lyrics; do not substitute Mandarin. Use ${promptDetails[genre]}. Keep the arrangement rooted in Taiwanese Hakka folk colors while sounding polished and emotionally engaging. Mood: ${moods[mood]}.`;
    copyButton.disabled = false;
    copyStatus.textContent = '';
  }

  searchInput.addEventListener('input', renderWords);
  categoryFilter.addEventListener('change', renderWords);
  clearButton.addEventListener('click', () => { searchInput.value = ''; categoryFilter.value = 'all'; renderWords(); searchInput.focus(); });
  document.querySelector('#idea-form').addEventListener('submit', generateIdea);
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(musicPrompt.textContent);
      copyStatus.textContent = '已複製 Prompt！';
    } catch (error) {
      // 部分 file:// 或非安全來源不提供 Clipboard API，使用選取複製作為相容方案。
      const range = document.createRange(); range.selectNodeContents(musicPrompt);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      copyStatus.textContent = '瀏覽器未允許自動複製，Prompt 已選取，請按 Ctrl+C 複製。';
    }
  });
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? '關閉導覽選單' : '開啟導覽選單');
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) { nav.classList.remove('is-open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', '開啟導覽選單'); }
  });
  loadWords();
});
