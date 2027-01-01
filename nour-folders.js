// Swaps the drawn folders for images. Text and click actions stay the same.
(() => {
const map = {'My Travels':'travels','My Challenges':'challenges','Today':'today','Calendar':'calendar','January 2027':'calendar','Goals':'goals','Vision boards':'vision','Study overview':'study','Money overview':'money','Money Overview':'money','Mood & wellness':'mood','Journal':'journal','Lists':'lists','Inbox':'inbox'};
document.head.insertAdjacentHTML('beforeend', `<style>
.folder-card.pic{background:none!important;box-shadow:none!important;height:auto!important;padding:0!important;align-items:center;justify-content:flex-start!important;text-align:center}
.folder-card.pic::before{display:none}
.folder-card.pic *{color:var(--text-primary)!important;background:none!important;border:0!important;backdrop-filter:none!important}
.folder-card.pic img{object-fit:contain;max-width:100%;filter:drop-shadow(0 10px 10px rgba(32,12,18,.3))}
</style>`);
document.querySelectorAll('.folder-card').forEach(card => {
  const t = card.querySelector('h3, p'); const file = t && map[t.textContent.trim()];
  if (!file) return;
  const height = card.classList.contains('h-52') ? 208 : card.classList.contains('h-36') ? 144 : 112;
  card.classList.remove(...[...card.classList].filter(c => c.startsWith('tex-')));
  card.classList.add('pic', 'flex', 'flex-col');
  card.insertAdjacentHTML('afterbegin', `<img src="folders/${file}.png" alt="" style="height:${height}px">`);
});
})();
